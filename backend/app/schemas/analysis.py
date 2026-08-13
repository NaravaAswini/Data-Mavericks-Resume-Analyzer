import json
from pydantic import BaseModel, field_validator
from datetime import datetime
from typing import Optional, List
from app.schemas.resume import ResumeResponse
from app.schemas.job import JobResponse


def _parse_json_list(value):
    if value is None or value == "":
        return []
    if isinstance(value, list):
        return value
    if isinstance(value, str):
        try:
            parsed = json.loads(value)
            return parsed if isinstance(parsed, list) else [parsed]
        except (TypeError, ValueError):
            return [value]
    return value


class AnalysisRequest(BaseModel):
    job_description: str
    target_role: Optional[str] = None
    resume_id: Optional[int] = None


class AnalysisResponse(BaseModel):
    id: int
    resume_id: int
    job_description_id: int
    fit_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    skill_score: float
    semantic_score: float
    experience_score: float
    education_score: float
    ats_score: float
    formatting_issues: List[str]
    recommendations: List[str]
    explanation: Optional[str]
    created_at: datetime
    resume: Optional[ResumeResponse] = None
    job_description: Optional[JobResponse] = None

    @field_validator("matched_skills", "missing_skills", "formatting_issues", "recommendations", mode="before")
    @classmethod
    def validate_list_fields(cls, value):
        return _parse_json_list(value)

    model_config = {"from_attributes": True}


class BulkAnalysisResponse(BaseModel):
    job_id: int
    job_title: str
    total_candidates: int
    rankings: List[AnalysisResponse]
