from pydantic import BaseModel, Field


class AISummaryResponse(BaseModel):
    candidate_id: str
    summary: str
    risk_explanation: str
    conflict_notes: list[str] = Field(default_factory=list)
    cited_evidence_ids: list[str] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)


class OutreachVariant(BaseModel):
    tone: str
    message: str
    evidence_ids: list[str] = Field(default_factory=list)


class OutreachResponse(BaseModel):
    candidate_id: str
    variants: list[OutreachVariant]
    compliance_note: str
