import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.user import User
from app.models.resume import Resume
from app.models.job import JobDescription
from app.models.analysis import AnalysisResult
from app.schemas.analysis import AnalysisRequest, AnalysisResponse
from app.schemas.resume import ResumeResponse, ParsedProfileResponse
from app.schemas.job import JobResponse
from app.utils.auth import get_current_user
from app.ai.analyzer import calculate_fit_score
from app.ai.skill_extractor import extract_skills_from_text

router = APIRouter(prefix="/analysis", tags=["Analysis"])

def build_analysis_response(a: AnalysisResult) -> AnalysisResponse:
    matched = json.loads(a.matched_skills) if a.matched_skills else []
    missing = json.loads(a.missing_skills) if a.missing_skills else []
    issues = json.loads(a.formatting_issues) if a.formatting_issues else []
    recs = json.loads(a.recommendations) if a.recommendations else []

    resume_resp = None
    if a.resume:
        prof = a.resume.profile
        prof_resp = None
        if prof:
            skills_list = json.loads(prof.skills) if prof.skills else []
            prof_resp = ParsedProfileResponse(
                id=prof.id,
                name=prof.name,
                email=prof.email,
                phone=prof.phone,
                skills=skills_list,
                education=prof.education,
                experience=prof.experience,
                projects=prof.projects,
                certifications=prof.certifications
            )
        resume_resp = ResumeResponse(
            id=a.resume.id,
            user_id=a.resume.user_id,
            filename=a.resume.filename,
            uploaded_at=a.resume.uploaded_at,
            extracted_text=a.resume.extracted_text,
            profile=prof_resp
        )

    job_resp = None
    if a.job_description:
        job_skills = json.loads(a.job_description.extracted_skills) if a.job_description.extracted_skills else []
        job_resp = JobResponse(
            id=a.job_description.id,
            user_id=a.job_description.user_id,
            title=a.job_description.title,
            description=a.job_description.description,
            extracted_skills=job_skills,
            created_at=a.job_description.created_at
        )

    return AnalysisResponse(
        id=a.id,
        resume_id=a.resume_id,
        job_description_id=a.job_description_id,
        fit_score=a.fit_score,
        matched_skills=matched,
        missing_skills=missing,
        skill_score=a.skill_score,
        semantic_score=a.semantic_score,
        experience_score=a.experience_score,
        education_score=a.education_score,
        ats_score=a.ats_score,
        formatting_issues=issues,
        recommendations=recs,
        explanation=a.explanation,
        created_at=a.created_at,
        resume=resume_resp,
        job_description=job_resp
    )

@router.post("", response_model=AnalysisResponse, status_code=status.HTTP_201_CREATED)
def analyze_resume(req: AnalysisRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not req.job_description.strip():
        raise HTTPException(status_code=400, detail="Job description text is required.")

    # Find candidate resume
    if req.resume_id:
        resume = db.query(Resume).filter(Resume.id == req.resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail="Specified resume not found.")
    else:
        # Get user's most recent resume
        resume = db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.uploaded_at.desc()).first()
        if not resume:
            raise HTTPException(status_code=400, detail="No resume uploaded yet. Please upload a resume first.")

    title = req.target_role or "Target Job Role"
    job_skills = extract_skills_from_text(req.job_description)
    job = JobDescription(
        user_id=current_user.id,
        title=title,
        description=req.job_description.strip(),
        extracted_skills=json.dumps(job_skills)
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    # Perform AI NLP Analysis
    res = calculate_fit_score(resume.extracted_text, req.job_description)

    analysis = AnalysisResult(
        resume_id=resume.id,
        job_description_id=job.id,
        fit_score=res["fit_score"],
        matched_skills=json.dumps(res["matched_skills"]),
        missing_skills=json.dumps(res["missing_skills"]),
        skill_score=res["skill_score"],
        semantic_score=res["semantic_score"],
        experience_score=res["experience_score"],
        education_score=res["education_score"],
        ats_score=res["ats_score"],
        formatting_issues=json.dumps(res["formatting_issues"]),
        recommendations=json.dumps(res["recommendations"]),
        explanation=res["explanation"]
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return build_analysis_response(analysis)

@router.get("/history", response_model=List[AnalysisResponse])
def get_history(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "admin":
        analyses = db.query(AnalysisResult).order_by(AnalysisResult.created_at.desc()).all()
    else:
        user_resume_ids = [r.id for r in db.query(Resume.id).filter(Resume.user_id == current_user.id).all()]
        analyses = db.query(AnalysisResult).filter(AnalysisResult.resume_id.in_(user_resume_ids)).order_by(AnalysisResult.created_at.desc()).all()

    return [build_analysis_response(a) for a in analyses]

@router.get("/{analysis_id}", response_model=AnalysisResponse)
def get_analysis(analysis_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    analysis = db.query(AnalysisResult).filter(AnalysisResult.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis result not found")

    return build_analysis_response(analysis)
