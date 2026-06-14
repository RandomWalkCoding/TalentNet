from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Candidate, CandidateScore, Company
from app.schemas.company import CompanyRead


def list_companies(db: Session) -> list[CompanyRead]:
    companies = db.scalars(select(Company).order_by(Company.name)).all()
    candidates = db.scalars(select(Candidate)).all()
    scores = db.scalars(select(CandidateScore)).all()
    latest_score_by_candidate = {score.candidate_id: score for score in scores}

    result: list[CompanyRead] = []
    for company in companies:
        company_candidates = [
            candidate for candidate in candidates if candidate.current_company_id == company.id
        ]
        high_risk_count = sum(
            1
            for candidate in company_candidates
            if latest_score_by_candidate.get(candidate.id)
            and latest_score_by_candidate[candidate.id].risk_level in {"very_high", "high"}
        )
        result.append(
            CompanyRead(
                id=company.id,
                name=company.name,
                industry=company.industry,
                website=company.website,
                monitor_status=company.monitor_status,
                last_scanned_at=company.last_scanned_at,
                candidate_count=len(company_candidates),
                high_risk_count=high_risk_count,
            )
        )
    return result
