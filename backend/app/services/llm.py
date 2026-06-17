from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.errors import AppError
from app.models import Candidate, Evidence
from app.schemas.llm import AISummaryResponse, OutreachResponse, OutreachVariant


class LLMService:
    model_version = "local-structured-v1"

    def generate_summary(self, db: Session, candidate_id: str) -> AISummaryResponse:
        candidate = self._get_candidate(db, candidate_id)
        evidence_items = self._get_evidence(db, candidate_id)
        if not evidence_items:
            raise AppError(
                code="EVIDENCE_REQUIRED",
                message="Cannot generate deterministic AI summary without evidence.",
                status_code=400,
            )

        latest_score = (
            sorted(candidate.scores, key=lambda score: score.created_at, reverse=True)[0]
            if candidate.scores
            else None
        )
        evidence_ids = [item.id for item in evidence_items[:3]]
        evidence_text = "；".join(item.summary for item in evidence_items[:3])

        conflict_notes: list[str] = []
        if latest_score and latest_score.risk_level == "needs_review":
            conflict_notes.append("当前评分置信度不足，需要人工核实后再作为触达依据。")
        if (
            any(item.source == "company_site" for item in evidence_items)
            and latest_score
            and latest_score.risk_score >= 70
        ):
            conflict_notes.append("存在公司官网或公开项目页证据，需要确认候选人是否仍在核心项目中。")

        return AISummaryResponse(
            candidate_id=candidate.id,
            summary=(
                f"{candidate.name} 当前任职于 {candidate.current_company.name}，"
                f"方向为 {candidate.domain or '未标注'}。近期证据显示：{evidence_text}"
            ),
            risk_explanation=(
                latest_score.explanation
                if latest_score
                else "当前尚未生成风险评分，建议先刷新评分后再判断。"
            ),
            conflict_notes=conflict_notes,
            cited_evidence_ids=evidence_ids,
            limitations=[
                "本输出由后端结构化 LLM 服务生成，仅引用系统已保存证据。",
                "不得将该判断作为确定离职结论或自动外发内容。",
            ],
        )

    def generate_outreach(self, db: Session, candidate_id: str) -> OutreachResponse:
        candidate = self._get_candidate(db, candidate_id)
        evidence_items = self._get_evidence(db, candidate_id)
        if not evidence_items:
            raise AppError(
                code="EVIDENCE_REQUIRED",
                message="Cannot generate outreach variants without evidence.",
                status_code=400,
            )

        cited = [item.id for item in evidence_items[:2]]
        topic = candidate.domain or candidate.title
        company = candidate.current_company.name
        variants = [
            OutreachVariant(
                tone="专业直接",
                message=(
                    f"你好 {candidate.name}，最近关注到你在 {topic} 方向的经历。"
                    "我们正在看一个和大规模 AI 系统落地相关的机会，"
                    "想请教你是否愿意做一次低压力交流。"
                ),
                evidence_ids=cited,
            ),
            OutreachVariant(
                tone="研究交流",
                message=(
                    f"你好 {candidate.name}，看到你在 {company} 的公开经历和近期相关信号，"
                    f"我对你在 {topic} 方向的判断很感兴趣。"
                    "如果方便，想约 20 分钟交流行业和技术趋势。"
                ),
                evidence_ids=cited,
            ),
            OutreachVariant(
                tone="机会探索",
                message=(
                    f"你好 {candidate.name}，我们在搭建一个需要 {topic} 经验的核心团队。"
                    "不确定你近期是否开放了解外部机会，"
                    "如果时机合适，我可以先发一份简短背景给你。"
                ),
                evidence_ids=cited,
            ),
        ]
        return OutreachResponse(
            candidate_id=candidate.id,
            variants=variants,
            compliance_note="开场白仅供用户编辑参考，系统不会自动发送给候选人。",
        )

    def _get_candidate(self, db: Session, candidate_id: str) -> Candidate:
        candidate = db.scalar(
            select(Candidate)
            .where(Candidate.id == candidate_id)
            .options(selectinload(Candidate.current_company), selectinload(Candidate.scores))
        )
        if candidate is None:
            raise AppError(
                code="CANDIDATE_NOT_FOUND",
                message="Candidate does not exist.",
                status_code=404,
            )
        return candidate

    def _get_evidence(self, db: Session, candidate_id: str) -> list[Evidence]:
        return list(
            db.scalars(
                select(Evidence)
                .where(Evidence.candidate_id == candidate_id)
                .order_by(Evidence.observed_at.desc())
            ).all()
        )
