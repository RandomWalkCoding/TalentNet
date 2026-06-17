from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.models import BrowserTask, Evidence
from app.repositories.evidence import EvidenceRepository
from app.schemas.browser_task import BrowserTaskCreate, BrowserTaskRead, EvidenceDraftUpdate
from app.schemas.evidence import EvidenceCreate

TARGET_SITE_TO_SOURCE = {
    "linkedin": "linkedin_visible",
    "maimai": "maimai_visible",
    "search_engine": "manual",
    "arxiv": "arxiv",
    "company_site": "company_site",
}


class BrowserTaskService:
    def __init__(self) -> None:
        self.evidence_repository = EvidenceRepository()

    def create_task(self, db: Session, payload: BrowserTaskCreate) -> BrowserTaskRead:
        task = BrowserTask(
            id=f"task_{uuid4().hex}",
            task_type=payload.task_type,
            query=payload.query,
            target_site=payload.target_site,
            status="pending",
        )
        db.add(task)
        db.commit()
        db.refresh(task)

        self.run_demo_task(db, task.id, payload)
        return self.get_task(db, task.id)

    def get_task(self, db: Session, task_id: str) -> BrowserTaskRead:
        task = db.get(BrowserTask, task_id)
        if task is None:
            raise AppError(
                code="BROWSER_TASK_NOT_FOUND",
                message="Browser task does not exist.",
                status_code=404,
            )
        return BrowserTaskRead.model_validate(task)

    def list_tasks(self, db: Session) -> list[BrowserTaskRead]:
        tasks = db.scalars(select(BrowserTask).order_by(BrowserTask.created_at.desc())).all()
        return [BrowserTaskRead.model_validate(task) for task in tasks]

    def cancel_task(self, db: Session, task_id: str) -> BrowserTaskRead:
        task = db.get(BrowserTask, task_id)
        if task is None:
            raise AppError(
                code="BROWSER_TASK_NOT_FOUND",
                message="Browser task does not exist.",
                status_code=404,
            )
        if task.status in {"completed", "failed", "cancelled"}:
            return BrowserTaskRead.model_validate(task)
        task.status = "cancelled"
        db.commit()
        db.refresh(task)
        return BrowserTaskRead.model_validate(task)

    def update_evidence_draft(
        self, db: Session, task_id: str, payload: EvidenceDraftUpdate
    ) -> BrowserTaskRead:
        task = db.get(BrowserTask, task_id)
        if task is None:
            raise AppError(
                code="BROWSER_TASK_NOT_FOUND",
                message="Browser task does not exist.",
                status_code=404,
            )
        if task.status != "waiting_user" or not task.evidence_draft:
            raise AppError(
                code="EVIDENCE_DRAFT_NOT_EDITABLE",
                message="Evidence draft can only be edited before confirmation.",
                status_code=400,
            )
        task.evidence_draft = {
            **task.evidence_draft,
            **payload.model_dump(exclude_unset=True),
        }
        db.commit()
        db.refresh(task)
        return BrowserTaskRead.model_validate(task)

    def confirm_evidence(self, db: Session, task_id: str) -> Evidence:
        task = db.get(BrowserTask, task_id)
        if task is None:
            raise AppError(
                code="BROWSER_TASK_NOT_FOUND",
                message="Browser task does not exist.",
                status_code=404,
            )
        if not task.evidence_draft:
            raise AppError(
                code="EVIDENCE_DRAFT_NOT_READY",
                message="Browser task has no evidence draft to confirm.",
                status_code=400,
            )
        draft = task.evidence_draft
        candidate_id = draft.get("candidate_id")
        if not candidate_id:
            raise AppError(
                code="CANDIDATE_REQUIRED",
                message="Evidence draft requires a candidate before confirmation.",
                status_code=400,
            )

        evidence = self.evidence_repository.create(
            db,
            EvidenceCreate(
                candidate_id=candidate_id,
                company_id=draft.get("company_id"),
                source=draft["source"],
                title=draft["title"],
                url=draft.get("url"),
                screenshot_path=draft.get("screenshot_path"),
                observed_at=datetime.now(timezone.utc),
                event_time=datetime.now(timezone.utc),
                summary=draft["summary"],
                raw_text=draft.get("raw_text"),
                confidence=float(draft.get("confidence", 0.65)),
                confirmed_by_user=True,
            ),
        )
        task.status = "completed"
        task.result_summary = f"已确认并保存证据：{evidence.title}"
        db.commit()
        db.refresh(evidence)
        return evidence

    def run_demo_task(
        self, db: Session, task_id: str, payload: BrowserTaskCreate
    ) -> None:
        task = db.get(BrowserTask, task_id)
        if task is None:
            return

        task.status = "running"
        db.commit()

        source = TARGET_SITE_TO_SOURCE.get(payload.target_site, "manual")
        task.evidence_draft = {
            "candidate_id": payload.candidate_id,
            "company_id": payload.company_id,
            "source": source,
            "title": f"Demo 网页搜索任务：{payload.query}",
            "url": self._demo_url(payload.target_site, payload.query),
            "screenshot_path": self._demo_screenshot_path(task_id),
            "summary": (
                "Demo 阶段由后端网页任务服务生成证据草稿。"
                "真实 Playwright 会话将在用户授权登录后读取用户可见页面，"
                "当前结果需要用户确认后才会写入证据库。"
            ),
            "raw_text": f"target_site={payload.target_site}; query={payload.query}",
            "confidence": 0.66,
        }
        task.result_summary = "已生成待确认的证据草稿"
        task.status = "waiting_user"
        db.commit()

    def _demo_url(self, target_site: str, query: str) -> str:
        encoded = query.replace(" ", "+")
        if target_site == "linkedin":
            return f"https://www.linkedin.com/search/results/all/?keywords={encoded}"
        if target_site == "maimai":
            return f"https://maimai.cn/search?query={encoded}"
        if target_site == "arxiv":
            return f"https://arxiv.org/search/?query={encoded}&searchtype=all"
        return f"https://www.google.com/search?q={encoded}"

    def _demo_screenshot_path(self, task_id: str) -> str:
        path = Path("artifacts") / "browser-tasks" / f"{task_id}.png"
        return str(path).replace("\\", "/")
