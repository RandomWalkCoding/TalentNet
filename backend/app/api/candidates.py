from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.repositories.candidates import (
    create_candidate,
    get_candidate_detail,
    import_candidates_csv,
    list_candidates,
    update_candidate,
)
from app.schemas.candidate import (
    CandidateCreate,
    CandidateDetail,
    CandidateImportResult,
    CandidateListItem,
    CandidateUpdate,
)

router = APIRouter(prefix="/candidates", tags=["candidates"])


@router.get("", response_model=list[CandidateListItem])
def get_candidates(db: Session = Depends(get_db)) -> list[CandidateListItem]:
    return list_candidates(db)


@router.post("", response_model=CandidateDetail, status_code=201)
def post_candidate(
    payload: CandidateCreate, db: Session = Depends(get_db)
) -> CandidateDetail:
    return create_candidate(db, payload)


@router.post("/import-csv", response_model=CandidateImportResult)
async def post_candidates_import_csv(
    file: UploadFile = File(...), db: Session = Depends(get_db)
) -> CandidateImportResult:
    content = (await file.read()).decode("utf-8-sig")
    return import_candidates_csv(db, content)


@router.get("/{candidate_id}", response_model=CandidateDetail)
def get_candidate(candidate_id: str, db: Session = Depends(get_db)) -> CandidateDetail:
    return get_candidate_detail(db, candidate_id)


@router.patch("/{candidate_id}", response_model=CandidateDetail)
def patch_candidate(
    candidate_id: str,
    payload: CandidateUpdate,
    db: Session = Depends(get_db),
) -> CandidateDetail:
    return update_candidate(db, candidate_id, payload)
