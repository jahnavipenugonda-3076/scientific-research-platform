
from pydantic import BaseModel
from datetime import datetime


class HealthResponse(BaseModel):
    status: str
    message: str
    version: str


class ResearchRequest(BaseModel):
    topic: str


class ResearchResponse(BaseModel):
    id: int
    status: str
    topic: str
    message: str


class ResearchRecord(BaseModel):
    id: int
    topic: str
    status: str
    created_at: datetime

