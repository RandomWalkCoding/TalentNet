from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.evidence import EvidenceRead


class CandidateScoreRead(BaseModel):
    id: str
    candidate_id: str
    risk_score: int
    confidence_score: int
    risk_level: str
    recommended_window: str | None
    reason_codes: list[str]
    input_snapshot: dict
    explanation: str | None
    limitations: list[str]
    model_version: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CandidateListItem(BaseModel):
    id: str
    name: str
    current_company_id: str
    company_name: str
    title: str
    department: str | None
    location: str | None
    domain: str | None
    follow_status: str
    risk_level: str | None = None
    risk_score: int | None = None
    confidence_score: int | None = None


class CandidateDetail(BaseModel):
    id: str
    name: str
    current_company_id: str
    company_name: str
    title: str
    department: str | None
    location: str | None
    domain: str | None
    profile_summary: str | None
    source_type: str
    follow_status: str
    created_at: datetime
    updated_at: datetime
    latest_score: CandidateScoreRead | None
    evidence: list[EvidenceRead]
