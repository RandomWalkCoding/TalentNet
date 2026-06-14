from fastapi.testclient import TestClient

from app.core.database import Base, engine
from app.main import app


def reset_db() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def test_stage2_get_latest_score() -> None:
    reset_db()
    with TestClient(app) as client:
        response = client.get("/api/candidates/cand_lin_chen/score")

    assert response.status_code == 200
    payload = response.json()
    assert payload["candidate_id"] == "cand_lin_chen"
    assert payload["risk_level"] == "high"


def test_stage2_refresh_score_persists_rules_model() -> None:
    reset_db()
    with TestClient(app) as client:
        response = client.post("/api/candidates/cand_lin_chen/refresh-score")
        detail = client.get("/api/candidates/cand_lin_chen")

    assert response.status_code == 200
    payload = response.json()
    assert payload["model_version"] == "rules-v1"
    assert payload["risk_score"] >= 70
    assert "profile_activity" in payload["reason_codes"]
    assert detail.json()["latest_score"]["id"] == payload["id"]


def test_stage2_missing_candidate_returns_404() -> None:
    reset_db()
    with TestClient(app) as client:
        response = client.get("/api/candidates/missing/score")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "CANDIDATE_NOT_FOUND"
