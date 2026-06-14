from fastapi.testclient import TestClient

from app.core.database import Base, engine
from app.main import app


def reset_db() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def test_stage6_generate_summary_cites_evidence() -> None:
    reset_db()
    with TestClient(app) as client:
        response = client.post("/api/candidates/cand_lin_chen/generate-summary")

    assert response.status_code == 200
    payload = response.json()
    assert payload["candidate_id"] == "cand_lin_chen"
    assert payload["cited_evidence_ids"]
    assert payload["limitations"]


def test_stage6_generate_outreach_variants() -> None:
    reset_db()
    with TestClient(app) as client:
        response = client.post("/api/candidates/cand_lin_chen/generate-outreach")

    assert response.status_code == 200
    payload = response.json()
    assert payload["candidate_id"] == "cand_lin_chen"
    assert len(payload["variants"]) == 3
    assert "不会自动发送" in payload["compliance_note"]


def test_stage6_missing_candidate_returns_404() -> None:
    reset_db()
    with TestClient(app) as client:
        response = client.post("/api/candidates/missing/generate-summary")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "CANDIDATE_NOT_FOUND"
