from datetime import datetime

from pydantic import BaseModel, ConfigDict


class EvidenceRead(BaseModel):
    id: str
    candidate_id: str
    company_id: str | None
    source: str
    title: str
    url: str | None
    screenshot_path: str | None
    observed_at: datetime
    event_time: datetime | None
    summary: str
    confidence: float
    confirmed_by_user: bool

    model_config = ConfigDict(from_attributes=True)
