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


class JobCreate(BaseModel):
    title: str
    description: str


class JobResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: str
    extracted_skills: List[str] = []
    created_at: datetime

    @field_validator("extracted_skills", mode="before")
    @classmethod
    def validate_extracted_skills(cls, value):
        return _parse_json_list(value)

    model_config = {"from_attributes": True}
