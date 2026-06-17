from fastapi.testclient import TestClient

from app.core.database import Base, engine
from app.main import app


def reset_db() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def test_stage5_create_and_list_browser_task() -> None:
    reset_db()
    with TestClient(app) as client:
        created = client.post(
            "/api/browser-tasks",
            json={
                "task_type": "verify_profile",
                "query": "林晨 OpenAI post-training",
                "target_site": "linkedin",
                "candidate_id": "cand_lin_chen",
                "company_id": "company_openai",
            },
        )
        listed = client.get("/api/browser-tasks")

    assert created.status_code == 200
    payload = created.json()
    assert payload["status"] == "waiting_user"
    assert payload["evidence_draft"]["source"] == "linkedin_visible"
    assert listed.status_code == 200
    assert listed.json()[0]["id"] == payload["id"]


def test_stage5_confirm_evidence_refreshes_score() -> None:
    reset_db()
    with TestClient(app) as client:
        created = client.post(
            "/api/browser-tasks",
            json={
                "task_type": "verify_profile",
                "query": "周宇 ByteDance AI Infra",
                "target_site": "maimai",
                "candidate_id": "cand_zhou_yu",
                "company_id": "company_bytedance",
            },
        ).json()
        confirmed = client.post(f"/api/browser-tasks/{created['id']}/confirm-evidence")
        evidence = client.get("/api/evidence?candidate_id=cand_zhou_yu")
        score = client.get("/api/candidates/cand_zhou_yu/score")

    assert confirmed.status_code == 200
    assert confirmed.json()["source"] == "maimai_visible"
    assert len(evidence.json()) >= 2
    assert score.json()["model_version"] == "rules-v2"


def test_stage5_edit_evidence_draft_before_confirming() -> None:
    reset_db()
    with TestClient(app) as client:
        created = client.post(
            "/api/browser-tasks",
            json={
                "task_type": "verify_profile",
                "query": "Maya Singh agent systems",
                "target_site": "company_site",
                "candidate_id": "cand_maya_singh",
                "company_id": "company_deepmind",
            },
        ).json()
        edited = client.patch(
            f"/api/browser-tasks/{created['id']}/evidence-draft",
            json={
                "title": "Edited public page signal",
                "summary": "User reviewed the draft and corrected the public page evidence.",
                "confidence": 0.91,
            },
        )
        confirmed = client.post(f"/api/browser-tasks/{created['id']}/confirm-evidence")

    assert edited.status_code == 200
    assert edited.json()["evidence_draft"]["title"] == "Edited public page signal"
    assert confirmed.status_code == 200
    assert confirmed.json()["title"] == "Edited public page signal"
    assert confirmed.json()["confidence"] == 0.91


def test_stage5_cancel_browser_task() -> None:
    reset_db()
    with TestClient(app) as client:
        created = client.post(
            "/api/browser-tasks",
            json={
                "task_type": "search_candidate",
                "query": "Agent research scientist",
                "target_site": "search_engine",
            },
        ).json()
        cancelled = client.post(f"/api/browser-tasks/{created['id']}/cancel")

    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"
