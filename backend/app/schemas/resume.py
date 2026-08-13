import json
from pydantic import BaseModel, field_validator
from datetime import datetime
from typing import Optional, List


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


class ParsedProfileResponse(BaseModel):
    id: int
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    skills: List[str] = []
    education: Optional[str] = None
    experience: Optional[str] = None
    projects: Optional[str] = None
    certifications: Optional[str] = None

    @field_validator("skills", mode="before")
    @classmethod
    def validate_skills(cls, value):
        return _parse_json_list(value)

    model_config = {"from_attributes": True}


class ResumeResponse(BaseModel):
    id: int
    user_id: int
    filename: str
    uploaded_at: datetime
    extracted_text: Optional[str] = None
    profile: Optional[ParsedProfileResponse] = None

    model_config = {"from_attributes": True}
