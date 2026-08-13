import os
import uuid
import json
from collections import Counter
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from app.database import get_db
from app.models.user import User
from app.models.resume import Resume, ParsedProfile
from app.models.job import JobDescription
from app.models.analysis import AnalysisResult
from app.schemas.analysis import AnalysisResponse, BulkAnalysisResponse
from app.utils.auth import get_current_user, require_role
from app.config import UPLOAD_DIR
from app.services.parser import parse_resume_file
from app.ai.analyzer import calculate_fit_score
from app.ai.skill_extractor import extract_skills_from_text
from app.routers.analysis import build_analysis_response

router = APIRouter(prefix="/recruiter", tags=["Recruiter Portal"])

@router.post("/bulk-analyze", response_model=BulkAnalysisResponse)
async def bulk_analyze(
    job_id: Optional[int] = Form(None),
    job_title: Optional[str] = Form("Software Engineering Role"),
    job_description: str = Form(...),
    files: List[UploadFile] = File(...),
    current_user: User = Depends(require_role(["recruiter", "admin"])),
    db: Session = Depends(get_db)
):
    if not files:
        raise HTTPException(status_code=400, detail="No resume files uploaded.")

    if not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description text is required.")

    # Fetch or Create Job Description
    if job_id:
        job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
        if not job:
            raise HTTPException(status_code=404, detail="Job description not found.")
    else:
        job_skills = extract_skills_from_text(job_description)
        job = JobDescription(
            user_id=current_user.id,
            title=job_title.strip() if job_title else "Software Developer Role",
            description=job_description.strip(),
            extracted_skills=json.dumps(job_skills)
        )
        db.add(job)
        db.commit()
        db.refresh(job)

    results = []

    for file in files:
        if not file.filename:
            continue

        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in [".pdf", ".docx", ".doc"]:
            continue

        unique_filename = f"recruiter_{uuid.uuid4().hex}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)

        contents = await file.read()
        if len(contents) == 0:
            continue

        with open(file_path, "wb") as f:
            f.write(contents)

        try:
            parsed_data = parse_resume_file(file_path)

            resume = Resume(
                user_id=current_user.id,
                filename=file.filename,
                file_path=file_path,
                extracted_text=parsed_data["clean_text"]
            )
            db.add(resume)
            db.commit()
            db.refresh(resume)

            profile = ParsedProfile(
                resume_id=resume.id,
                name=parsed_data["name"],
                email=parsed_data["email"],
                phone=parsed_data["phone"],
                skills=json.dumps(parsed_data["skills"]),
                education=parsed_data["education"],
                experience=parsed_data["experience"],
                projects=parsed_data["projects"],
                certifications=parsed_data["certifications"]
            )
            db.add(profile)
            db.commit()

            # Calculate score
            res = calculate_fit_score(parsed_data["clean_text"], job_description)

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

            results.append(build_analysis_response(analysis))
        except Exception as e:
            if os.path.exists(file_path):
                os.remove(file_path)
            continue

    # Rank candidates by fit_score descending
    results.sort(key=lambda x: x.fit_score, reverse=True)

    return BulkAnalysisResponse(
        job_id=job.id,
        job_title=job.title,
        total_candidates=len(results),
        rankings=results
    )

@router.get("/candidates", response_model=List[AnalysisResponse])
def get_candidates(
    job_id: Optional[int] = None,
    current_user: User = Depends(require_role(["recruiter", "admin"])),
    db: Session = Depends(get_db)
):
    query = db.query(AnalysisResult)
    if job_id:
        query = query.filter(AnalysisResult.job_description_id == job_id)

    analyses = query.order_by(AnalysisResult.fit_score.desc()).all()
    return [build_analysis_response(a) for a in analyses]

@router.get("/analytics")
def get_recruiter_analytics(
    current_user: User = Depends(require_role(["recruiter", "admin"])),
    db: Session = Depends(get_db)
):
    analyses = db.query(AnalysisResult).all()
    total_candidates = len(analyses)

    if total_candidates == 0:
        return {
            "total_candidates": 0,
            "average_fit_score": 0.0,
            "highest_fit_score": 0.0,
            "high_performers_count": 0,
            "score_distribution": {
                "Low Match (0-39)": 0,
                "Weak Match (40-59)": 0,
                "Moderate Match (60-74)": 0,
                "Strong Match (75-89)": 0,
                "Excellent Match (90-100)": 0
            },
            "most_missing_skills": []
        }

    scores = [a.fit_score for a in analyses]
    avg_score = round(sum(scores) / total_candidates, 1)
    max_score = max(scores)
    high_performers = len([s for s in scores if s >= 80.0])

    # Score distribution
    dist = {
        "Low Match (0-39)": len([s for s in scores if s < 40]),
        "Weak Match (40-59)": len([s for s in scores if 40 <= s < 60]),
        "Moderate Match (60-74)": len([s for s in scores if 60 <= s < 75]),
        "Strong Match (75-89)": len([s for s in scores if 75 <= s < 90]),
        "Excellent Match (90-100)": len([s for s in scores if s >= 90])
    }

    # Commonly missing skills counter
    missing_counter = Counter()
    for a in analyses:
        if a.missing_skills:
            ms_list = json.loads(a.missing_skills)
            for s in ms_list:
                missing_counter[s] += 1

    top_missing = [{"skill": k, "count": v} for k, v in missing_counter.most_common(8)]

    return {
        "total_candidates": total_candidates,
        "average_fit_score": avg_score,
        "highest_fit_score": max_score,
        "high_performers_count": high_performers,
        "score_distribution": dist,
        "most_missing_skills": top_missing
    }
