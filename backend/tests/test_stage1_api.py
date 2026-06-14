from fastapi.testclient import TestClient

from app.core.database import Base, engine
from app.core.seed import seed_demo_data
from app.main import app


def reset_db() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def test_stage1_list_companies_and_candidates() -> None:
    reset_db()
    with TestClient(app) as client:
        companies = client.get("/api/companies")
        candidates = client.get("/api/candidates")

    assert companies.status_code == 200
    assert candidates.status_code == 200
    assert len(companies.json()) >= 3
    assert any(item["id"] == "cand_lin_chen" for item in candidates.json())


def test_stage1_candidate_detail_and_evidence() -> None:
    reset_db()
    with TestClient(app) as client:
        detail = client.get("/api/candidates/cand_lin_chen")
        evidence = client.get("/api/evidence?candidate_id=cand_lin_chen")

    assert detail.status_code == 200
    payload = detail.json()
    assert payload["name"] == "林晨"
    assert payload["latest_score"]["risk_level"] == "high"
    assert len(payload["evidence"]) >= 2
    assert evidence.status_code == 200
    assert len(evidence.json()) >= 2
