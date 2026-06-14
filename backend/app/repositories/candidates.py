from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.errors import AppError
from app.models import Candidate, CandidateScore, Evidence
from app.schemas.candidate import CandidateDetail, CandidateListItem, CandidateScoreRead
from app.schemas.evidence import EvidenceRead


def _latest_score(candidate: Candidate) -> CandidateScore | None:
    if not candidate.scores:
        return None
    return sorted(candidate.scores, key=lambda score: score.created_at, reverse=True)[0]


def list_candidates(db: Session) -> list[CandidateListItem]:
    candidates = db.scalars(
        select(Candidate)
        .options(selectinload(Candidate.current_company), selectinload(Candidate.scores))
        .order_by(Candidate.name)
    ).all()

    items: list[CandidateListItem] = []
    for candidate in candidates:
        score = _latest_score(candidate)
        items.append(
            CandidateListItem(
                id=candidate.id,
                name=candidate.name,
                current_company_id=candidate.current_company_id,
                company_name=candidate.current_company.name,
                title=candidate.title,
                department=candidate.department,
                location=candidate.location,
                domain=candidate.domain,
                follow_status=candidate.follow_status,
                risk_level=score.risk_level if score else None,
                risk_score=score.risk_score if score else None,
                confidence_score=score.confidence_score if score else None,
            )
        )
    return items


def get_candidate_detail(db: Session, candidate_id: str) -> CandidateDetail:
    candidate = db.scalar(
        select(Candidate)
        .where(Candidate.id == candidate_id)
        .options(
            selectinload(Candidate.current_company),
            selectinload(Candidate.evidence_items),
            selectinload(Candidate.scores),
        )
    )
    if candidate is None:
        raise AppError(
            code="CANDIDATE_NOT_FOUND",
            message="Candidate does not exist.",
            status_code=404,
        )

    score = _latest_score(candidate)
    return CandidateDetail(
        id=candidate.id,
        name=candidate.name,
        current_company_id=candidate.current_company_id,
        company_name=candidate.current_company.name,
        title=candidate.title,
        department=candidate.department,
        location=candidate.location,
        domain=candidate.domain,
        profile_summary=candidate.profile_summary,
        source_type=candidate.source_type,
        follow_status=candidate.follow_status,
        created_at=candidate.created_at,
        updated_at=candidate.updated_at,
        latest_score=CandidateScoreRead.model_validate(score) if score else None,
        evidence=[
            EvidenceRead.model_validate(item)
            for item in sorted(
                candidate.evidence_items, key=lambda evidence: evidence.observed_at, reverse=True
            )
        ],
    )


def list_evidence(db: Session, candidate_id: str | None = None) -> list[EvidenceRead]:
    statement = select(Evidence).order_by(Evidence.observed_at.desc())
    if candidate_id:
        statement = statement.where(Evidence.candidate_id == candidate_id)
    evidence_items = db.scalars(statement).all()
    return [EvidenceRead.model_validate(item) for item in evidence_items]
