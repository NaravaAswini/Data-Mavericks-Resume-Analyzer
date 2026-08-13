import json
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.analysis import AnalysisResult
from app.utils.auth import get_current_user
from app.services.pdf_generator import generate_pdf_report
from app.services.resume_builder import build_tailored_resume_data, generate_tailored_resume_pdf

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/{analysis_id}")
def download_analysis_report(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analysis = db.query(AnalysisResult).filter(AnalysisResult.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis result not found")

    candidate_name = "Candidate"
    if analysis.resume and analysis.resume.profile:
        candidate_name = analysis.resume.profile.name or candidate_name
    elif analysis.resume and analysis.resume.user:
        candidate_name = analysis.resume.user.name

    target_role = analysis.job_description.title if analysis.job_description else "Target Role"

    data = {
        "candidate_name": candidate_name,
        "target_role": target_role,
        "fit_score": analysis.fit_score,
        "explanation": analysis.explanation or "",
        "skill_score": analysis.skill_score,
        "semantic_score": analysis.semantic_score,
        "experience_score": analysis.experience_score,
        "education_score": analysis.education_score,
        "ats_score": analysis.ats_score,
        "matched_skills": json.loads(analysis.matched_skills) if analysis.matched_skills else [],
        "missing_skills": json.loads(analysis.missing_skills) if analysis.missing_skills else [],
        "formatting_issues": json.loads(analysis.formatting_issues) if analysis.formatting_issues else [],
        "recommendations": json.loads(analysis.recommendations) if analysis.recommendations else []
    }

    pdf_buffer = generate_pdf_report(data)
    filename = f"ResumeIQ_Report_{analysis_id}.pdf"

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@router.get("/{analysis_id}/tailored-resume")
def download_tailored_resume(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Build a job-tailored version of the candidate's resume: same real skills,
    experience, education, and projects as their uploaded resume, reordered
    to foreground what matches this job. It never invents skills or
    experience the candidate doesn't already have.
    """
    analysis = db.query(AnalysisResult).filter(AnalysisResult.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis result not found")

    if not analysis.resume or not analysis.resume.profile:
        raise HTTPException(
            status_code=400,
            detail="No parsed profile found for this resume. Re-upload the resume and try again."
        )

    profile = analysis.resume.profile
    profile_data = {
        "name": profile.name,
        "email": profile.email,
        "phone": profile.phone,
        "skills": json.loads(profile.skills) if profile.skills else [],
        "education": profile.education,
        "experience": profile.experience,
        "projects": profile.projects,
        "certifications": profile.certifications,
    }

    target_role = analysis.job_description.title if analysis.job_description else "Target Role"
    matched_skills = json.loads(analysis.matched_skills) if analysis.matched_skills else []
    missing_skills = json.loads(analysis.missing_skills) if analysis.missing_skills else []

    tailored_data = build_tailored_resume_data(profile_data, target_role, matched_skills, missing_skills)
    pdf_buffer = generate_tailored_resume_pdf(tailored_data)
    filename = f"Tailored_Resume_{analysis_id}.pdf"

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
