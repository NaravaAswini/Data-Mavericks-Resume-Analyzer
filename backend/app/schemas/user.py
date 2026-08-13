import re
from pydantic import BaseModel, ConfigDict, EmailStr, field_validator
from datetime import datetime
from typing import Optional


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Optional[str] = "student"

    @field_validator("email")
    @classmethod
    def email_local_part_not_numeric_only(cls, value: str) -> str:
        """
        Reject email addresses whose local part (before the @) is made up
        of digits only, e.g. '12345@gmail.com'. The local part must contain
        at least one letter — either letters only, or a mix of letters and
        numbers (e.g. 'john99@gmail.com').
        """
        local_part = value.split("@", 1)[0]
        if re.fullmatch(r"\d+", local_part):
            raise ValueError(
                "Email is invalid: the part before '@' cannot be numbers only. "
                "It must include letters (e.g. 'john99@gmail.com')."
            )
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    role: str
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
