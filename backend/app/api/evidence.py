from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.repositories.evidence import EvidenceRepository
from app.schemas.evidence import EvidenceCreate, EvidenceRead, EvidenceUpdate

router = APIRouter(prefix="/evidence", tags=["evidence"])
repository = EvidenceRepository()


@router.get("", response_model=list[EvidenceRead])
def get_evidence(
    candidate_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[EvidenceRead]:
    return repository.list(db, candidate_id=candidate_id)


@router.post("", response_model=EvidenceRead, status_code=status.HTTP_201_CREATED)
def create_evidence(
    payload: EvidenceCreate,
    db: Session = Depends(get_db),
) -> EvidenceRead:
    return EvidenceRead.model_validate(repository.create(db, payload))


@router.patch("/{evidence_id}", response_model=EvidenceRead)
def update_evidence(
    evidence_id: str,
    payload: EvidenceUpdate,
    db: Session = Depends(get_db),
) -> EvidenceRead:
    return EvidenceRead.model_validate(repository.update(db, evidence_id, payload))


@router.post("/{evidence_id}/confirm", response_model=EvidenceRead)
def confirm_evidence(
    evidence_id: str,
    db: Session = Depends(get_db),
) -> EvidenceRead:
    return EvidenceRead.model_validate(repository.confirm(db, evidence_id))
