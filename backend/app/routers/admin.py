from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.resume import Resume
from app.models.job import JobDescription
from app.models.analysis import AnalysisResult
from app.schemas.user import UserResponse
from app.utils.auth import get_current_user, require_role

router = APIRouter(prefix="/admin", tags=["Admin Portal"])

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    return db.query(User).order_by(User.created_at.desc()).all()

@router.get("/analytics")
def get_admin_analytics(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    total_users = db.query(User).count()
    total_students = db.query(User).filter(User.role == "student").count()
    total_recruiters = db.query(User).filter(User.role == "recruiter").count()
    total_resumes = db.query(Resume).count()
    total_jobs = db.query(JobDescription).count()
    total_analyses = db.query(AnalysisResult).count()

    analyses = db.query(AnalysisResult).all()
    avg_score = round(sum([a.fit_score for a in analyses]) / len(analyses), 1) if analyses else 0.0

    return {
        "total_users": total_users,
        "students": total_students,
        "recruiters": total_recruiters,
        "total_resumes": total_resumes,
        "total_jobs": total_jobs,
        "total_analyses": total_analyses,
        "average_fit_score": avg_score
    }

@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account.")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    db.delete(user)
    db.commit()
    return None
