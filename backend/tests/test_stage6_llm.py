from fastapi.testclient import TestClient

from app.core.database import Base, engine
from app.main import app
from app.services import llm_gateway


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
    assert payload["model_provider"] == "local"
    assert payload["used_fallback"] is True


def test_stage6_generate_outreach_variants() -> None:
    reset_db()
    with TestClient(app) as client:
        response = client.post("/api/candidates/cand_lin_chen/generate-outreach")

    assert response.status_code == 200
    payload = response.json()
    assert payload["candidate_id"] == "cand_lin_chen"
    assert len(payload["variants"]) == 3
    assert "不会自动发送" in payload["compliance_note"]
    assert all(item["evidence_ids"] for item in payload["variants"])


def test_stage6_missing_candidate_returns_404() -> None:
    reset_db()
    with TestClient(app) as client:
        response = client.post("/api/candidates/missing/generate-summary")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "CANDIDATE_NOT_FOUND"


def test_stage6_llm_status_exposes_configuration() -> None:
    reset_db()
    with TestClient(app) as client:
        response = client.get("/api/llm/status")

    assert response.status_code == 200
    payload = response.json()
    assert payload["fallback_model"] == "local-structured-v1"
    assert "configured" in payload


def test_stage6_gateway_accepts_openai_compatible_json(monkeypatch) -> None:
    reset_db()
    monkeypatch.setattr(llm_gateway.settings, "llm_provider", "openai")
    monkeypatch.setattr(llm_gateway.settings, "llm_model", "test-model")
    monkeypatch.setattr(llm_gateway.settings, "llm_api_key", "test-key")
    monkeypatch.setattr(llm_gateway.settings, "llm_base_url", "https://llm.example.test/v1")

    def fake_chat_json(self, messages):
        return {
            "summary": "Model summary cited current evidence.",
            "risk_explanation": "Model explanation cited current evidence.",
            "conflict_notes": [],
            "cited_evidence_ids": ["ev_lin_profile"],
            "limitations": ["Human review required."],
        }

    monkeypatch.setattr(llm_gateway.LLMGateway, "_chat_json", fake_chat_json)

    with TestClient(app) as client:
        response = client.post("/api/candidates/cand_lin_chen/generate-summary")

    assert response.status_code == 200
    payload = response.json()
    assert payload["model_provider"] == "openai"
    assert payload["model_name"] == "test-model"
    assert payload["used_fallback"] is False
    assert payload["cited_evidence_ids"] == ["ev_lin_profile"]
