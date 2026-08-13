import os
import uuid
import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.resume import Resume, ParsedProfile
from app.schemas.resume import ResumeResponse
from app.utils.auth import get_current_user
from app.config import UPLOAD_DIR
from app.services.parser import parse_resume_file

router = APIRouter(prefix="/resumes", tags=["Resumes"])

@router.post("/upload", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename missing.")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".pdf", ".docx", ".doc"]:
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF and DOCX formats are supported.")

    unique_filename = f"{uuid.uuid4().hex}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(contents) > 10 * 1024 * 1024: # 10MB limit
        raise HTTPException(status_code=400, detail="File size exceeds maximum 10MB limit.")

    with open(file_path, "wb") as f:
        f.write(contents)

    try:
        parsed_data = parse_resume_file(file_path)
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=400, detail=f"Failed to parse resume: {str(e)}")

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
    db.refresh(profile)

    return resume

@router.get("", response_model=List[ResumeResponse])
def get_resumes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role == "admin":
        resumes = db.query(Resume).all()
    else:
        resumes = db.query(Resume).filter(Resume.user_id == current_user.id).all()
    return resumes

@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(resume_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    if current_user.role != "admin" and resume.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    return resume
