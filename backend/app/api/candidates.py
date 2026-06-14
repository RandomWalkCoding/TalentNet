from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.repositories.candidates import get_candidate_detail, list_candidates
from app.schemas.candidate import CandidateDetail, CandidateListItem

router = APIRouter(prefix="/candidates", tags=["candidates"])


@router.get("", response_model=list[CandidateListItem])
def get_candidates(db: Session = Depends(get_db)) -> list[CandidateListItem]:
    return list_candidates(db)


@router.get("/{candidate_id}", response_model=CandidateDetail)
def get_candidate(candidate_id: str, db: Session = Depends(get_db)) -> CandidateDetail:
    return get_candidate_detail(db, candidate_id)
