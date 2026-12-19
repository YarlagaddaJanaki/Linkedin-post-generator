
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Literal, Optional


class SavedPostCreate(BaseModel):
    content: str = Field(min_length=1)
    post_type: Literal["generated", "improved"] = "generated"

    topic: Optional[str] = None
    tone: Optional[str] = None
    length: Optional[str] = None
    language: Optional[str] = None
    audience: Optional[str] = None
    requirements: Optional[str] = None


class SavedPostResponse(BaseModel):
    id: int
    content: str
    post_type: str

    topic: Optional[str] = None
    tone: Optional[str] = None
    length: Optional[str] = None
    language: Optional[str] = None
    audience: Optional[str] = None
    requirements: Optional[str] = None

    created_at: datetime

    class Config:
        from_attributes = True
