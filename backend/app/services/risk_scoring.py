from dataclasses import dataclass
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.models import Candidate, CandidateScore, Evidence

PROFILE_SOURCES = {"linkedin_visible", "maimai_visible", "manual"}
RESEARCH_SOURCES = {"arxiv", "patent"}
TEAM_SOURCES = {"job_site", "company_site"}


@dataclass(frozen=True)
class ScoreFeature:
    code: str
    weight: int
    confidence_weight: int
    summary: str


class RiskScoringService:
    model_version = "rules-v1"

    def refresh_candidate_score(self, db: Session, candidate_id: str) -> CandidateScore:
        candidate = db.get(Candidate, candidate_id)
        if candidate is None:
            raise AppError(
                code="CANDIDATE_NOT_FOUND",
                message="Candidate does not exist.",
                status_code=404,
            )

        evidence_items = db.scalars(
            select(Evidence)
            .where(Evidence.candidate_id == candidate_id)
            .order_by(Evidence.observed_at.desc())
        ).all()
        score = self._calculate(candidate=candidate, evidence_items=list(evidence_items))
        db.add(score)
        db.commit()
        db.refresh(score)
        return score

    def get_latest_score(self, db: Session, candidate_id: str) -> CandidateScore:
        candidate = db.get(Candidate, candidate_id)
        if candidate is None:
            raise AppError(
                code="CANDIDATE_NOT_FOUND",
                message="Candidate does not exist.",
                status_code=404,
            )

        score = db.scalar(
            select(CandidateScore)
            .where(CandidateScore.candidate_id == candidate_id)
            .order_by(CandidateScore.created_at.desc())
        )
        if score is None:
            return self.refresh_candidate_score(db, candidate_id)
        return score

    def _calculate(
        self, candidate: Candidate, evidence_items: list[Evidence]
    ) -> CandidateScore:
        features = self._extract_features(evidence_items)

        if not evidence_items:
            return CandidateScore(
                id=f"score_{uuid4().hex}",
                candidate_id=candidate.id,
                risk_score=20,
                confidence_score=35,
                risk_level="needs_review",
                recommended_window="证据不足，需要先补充可确认信号",
                reason_codes=[],
                explanation=(
                    "当前候选人缺少可确认的证据，系统无法形成可靠的流动倾向判断。"
                ),
                limitations=["无证据时必须人工核实，不能输出确定性判断。"],
                model_version=self.model_version,
            )

        base_score = 25 + sum(feature.weight for feature in features)
        evidence_bonus = min(len(evidence_items) * 4, 16)
        risk_score = max(0, min(100, base_score + evidence_bonus))

        avg_evidence_confidence = sum(item.confidence for item in evidence_items) / len(
            evidence_items
        )
        confidence_score = int(
            max(
                0,
                min(
                    100,
                    avg_evidence_confidence * 70
                    + min(len(evidence_items), 4) * 6
                    + sum(feature.confidence_weight for feature in features),
                ),
            )
        )

        risk_level = self._risk_level(risk_score=risk_score, confidence_score=confidence_score)
        recommended_window = self._recommended_window(risk_level)
        reason_codes = [feature.code for feature in features]
        explanation = self._explanation(candidate, features, risk_level)

        return CandidateScore(
            id=f"score_{uuid4().hex}",
            candidate_id=candidate.id,
            risk_score=risk_score,
            confidence_score=confidence_score,
            risk_level=risk_level,
            recommended_window=recommended_window,
            reason_codes=reason_codes,
            explanation=explanation,
            limitations=[
                "Demo 阶段评分仅基于种子证据与用户可见网页摘要。",
                "风险分用于排序和提示，不代表确定离职判断。",
            ],
            model_version=self.model_version,
        )

    def _extract_features(self, evidence_items: list[Evidence]) -> list[ScoreFeature]:
        sources = {item.source for item in evidence_items}
        summaries = " ".join(item.summary for item in evidence_items)
        features: list[ScoreFeature] = []

        if sources & PROFILE_SOURCES or any("资料" in item.title for item in evidence_items):
            features.append(
                ScoreFeature(
                    code="profile_activity",
                    weight=22,
                    confidence_weight=5,
                    summary="公开履历或资料出现活跃变化",
                )
            )
        if sources & RESEARCH_SOURCES or "论文" in summaries or "专利" in summaries:
            features.append(
                ScoreFeature(
                    code="research_silence",
                    weight=16,
                    confidence_weight=4,
                    summary="公开科研或专利产出节奏变化",
                )
            )
        if sources & TEAM_SOURCES or "招聘" in summaries or "团队" in summaries:
            features.append(
                ScoreFeature(
                    code="team_signal",
                    weight=14,
                    confidence_weight=3,
                    summary="团队或岗位投放出现变化",
                )
            )
        if "入职周年" in summaries or "期权" in summaries:
            features.append(
                ScoreFeature(
                    code="career_anniversary",
                    weight=12,
                    confidence_weight=2,
                    summary="职业周期或潜在期权窗口接近",
                )
            )
        if "同事" in summaries or "合作者" in summaries:
            features.append(
                ScoreFeature(
                    code="peer_movement",
                    weight=12,
                    confidence_weight=2,
                    summary="同事或合作者出现流动信号",
                )
            )
        return features

    def _risk_level(self, risk_score: int, confidence_score: int) -> str:
        if confidence_score < 60:
            return "needs_review"
        if risk_score >= 85:
            return "very_high"
        if risk_score >= 70:
            return "high"
        if risk_score >= 40:
            return "medium"
        return "low"

    def _recommended_window(self, risk_level: str) -> str:
        return {
            "very_high": "未来 1 周内优先触达",
            "high": "未来 2 周内",
            "medium": "未来 1 个月观察",
            "low": "暂不建议主动触达",
            "needs_review": "证据不足，需要人工核实",
        }[risk_level]

    def _explanation(
        self, candidate: Candidate, features: list[ScoreFeature], risk_level: str
    ) -> str:
        if not features:
            return f"{candidate.name} 当前证据较少，系统将其标记为待核实。"
        feature_text = "；".join(feature.summary for feature in features)
        return (
            f"{candidate.name} 的当前判断依据包括：{feature_text}。"
            f"系统按规则模型计算后标记为 {risk_level}。"
        )
