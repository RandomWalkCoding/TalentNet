from datetime import datetime

from pydantic import BaseModel, ConfigDict


class BrowserTaskCreate(BaseModel):
    task_type: str
    query: str
    target_site: str
    candidate_id: str | None = None
    company_id: str | None = None


class EvidenceDraft(BaseModel):
    candidate_id: str | None = None
    company_id: str | None = None
    source: str
    title: str
    url: str | None = None
    screenshot_path: str | None = None
    summary: str
    raw_text: str | None = None
    confidence: float = 0.65


class BrowserTaskRead(BaseModel):
    id: str
    user_id: str | None
    task_type: str
    query: str
    target_site: str
    status: str
    result_summary: str | None
    evidence_draft: EvidenceDraft | None
    error_message: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
