from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.repositories.candidates import list_evidence
from app.schemas.evidence import EvidenceRead

router = APIRouter(prefix="/evidence", tags=["evidence"])


@router.get("", response_model=list[EvidenceRead])
def get_evidence(
    candidate_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[EvidenceRead]:
    return list_evidence(db, candidate_id=candidate_id)
