from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CompanyRead(BaseModel):
    id: str
    name: str
    industry: str
    website: str | None
    monitor_status: str
    last_scanned_at: datetime | None
    candidate_count: int = 0
    high_risk_count: int = 0

    model_config = ConfigDict(from_attributes=True)
