import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.job import JobDescription
from app.schemas.job import JobCreate, JobResponse
from app.utils.auth import get_current_user
from app.ai.skill_extractor import extract_skills_from_text

router = APIRouter(prefix="/jobs", tags=["Job Descriptions"])

@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(job_data: JobCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not job_data.title.strip() or not job_data.description.strip():
        raise HTTPException(status_code=400, detail="Title and description cannot be empty.")

    extracted = extract_skills_from_text(job_data.description)
    job = JobDescription(
        user_id=current_user.id,
        title=job_data.title.strip(),
        description=job_data.description.strip(),
        extracted_skills=json.dumps(extracted)
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    # Attach list format for pydantic response
    job.extracted_skills = extracted
    return job

@router.get("", response_model=List[JobResponse])
def get_jobs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "recruiter":
        jobs = db.query(JobDescription).filter(JobDescription.user_id == current_user.id).all()
    else:
        jobs = db.query(JobDescription).all()

    res = []
    for j in jobs:
        skills = json.loads(j.extracted_skills) if j.extracted_skills else []
        res.append(JobResponse(
            id=j.id,
            user_id=j.user_id,
            title=j.title,
            description=j.description,
            extracted_skills=skills,
            created_at=j.created_at
        ))
    return res

@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job description not found")
    skills = json.loads(job.extracted_skills) if job.extracted_skills else []
    return JobResponse(
        id=job.id,
        user_id=job.user_id,
        title=job.title,
        description=job.description,
        extracted_skills=skills,
        created_at=job.created_at
    )
