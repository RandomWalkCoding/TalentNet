from collections import Counter

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Candidate, CandidateScore, Feedback, TalentPoolItem
from app.schemas.analytics import AnalyticsSummary, FunnelStep, MetricCard, TrendPoint


SUCCESS_OUTCOMES = {"in_process", "offer_sent", "hired"}
CONTACTED_OUTCOMES = {
    "contacted",
    "no_response",
    "rejected",
    "not_interested",
    "interested",
    "in_process",
    "offer_sent",
    "hired",
    "bad_prediction",
}


class AnalyticsService:
    def get_summary(self, db: Session) -> AnalyticsSummary:
        candidates = list(db.scalars(select(Candidate)).all())
        scores = list(db.scalars(select(CandidateScore)).all())
        pool_items = list(db.scalars(select(TalentPoolItem)).all())
        feedback_items = list(db.scalars(select(Feedback)).all())

        latest_scores = self._latest_scores(scores)
        high_risk_candidates = {
            candidate_id
            for candidate_id, score in latest_scores.items()
            if score.risk_level in {"very_high", "high"}
        }
        viewed_high_risk = len(high_risk_candidates)
        pool_candidate_ids = {item.candidate_id for item in pool_items}
        contacted_candidate_ids = {
            item.candidate_id for item in feedback_items if item.outcome in CONTACTED_OUTCOMES
        }
        success_candidate_ids = {
            item.candidate_id for item in feedback_items if item.outcome in SUCCESS_OUTCOMES
        }

        high_risk_coverage_rate = self._rate(viewed_high_risk, max(len(candidates), 1))
        pool_join_rate = self._rate(
            len(pool_candidate_ids & set(latest_scores.keys())), max(len(latest_scores), 1)
        )
        contact_rate = self._rate(len(contacted_candidate_ids), max(len(pool_candidate_ids), 1))
        feedback_rate = self._rate(len(feedback_items), max(len(contacted_candidate_ids), 1))
        success_rate = self._rate(len(success_candidate_ids), max(len(contacted_candidate_ids), 1))
        outreach_adoption_rate = self._rate(
            sum(1 for item in feedback_items if item.contact_channel in {"linkedin", "maimai", "email"}),
            max(len(feedback_items), 1),
        )

        metrics = [
            self._metric("high_risk_coverage_rate", "高风险覆盖率", high_risk_coverage_rate, "高风险候选人 / 总候选人"),
            self._metric("pool_join_rate", "猎场加入率", pool_join_rate, "加入猎场候选人 / 已评分候选人"),
            self._metric("contact_rate", "触达率", contact_rate, "已触达候选人 / 猎场候选人"),
            self._metric("feedback_rate", "反馈记录率", feedback_rate, "反馈记录 / 已触达候选人"),
            self._metric("success_rate", "成功转化率", success_rate, "进入流程或更后阶段 / 已触达候选人"),
            self._metric("outreach_adoption_rate", "AI 开场白采纳率", outreach_adoption_rate, "有明确触达渠道的反馈 / 总反馈"),
        ]
        funnel = [
            FunnelStep(key="high_risk", label="高风险", count=len(high_risk_candidates)),
            FunnelStep(key="in_pool", label="已入猎场", count=len(pool_candidate_ids)),
            FunnelStep(key="contacted", label="已触达", count=len(contacted_candidate_ids)),
            FunnelStep(key="success", label="进入流程+", count=len(success_candidate_ids)),
        ]
        trend = self._trend(feedback_items, len(high_risk_candidates), len(pool_candidate_ids))

        return AnalyticsSummary(metrics=metrics, funnel=funnel, trend=trend)

    def _latest_scores(self, scores: list[CandidateScore]) -> dict[str, CandidateScore]:
        latest: dict[str, CandidateScore] = {}
        for score in sorted(scores, key=lambda item: item.created_at):
            latest[score.candidate_id] = score
        return latest

    def _rate(self, numerator: int, denominator: int) -> float:
        if denominator <= 0:
            return 0
        return round(numerator / denominator, 4)

    def _metric(self, key: str, label: str, value: float, description: str) -> MetricCard:
        return MetricCard(
            key=key,
            label=label,
            value=value,
            display_value=f"{value * 100:.0f}%",
            description=description,
        )

    def _trend(
        self, feedback_items: list[Feedback], high_risk_count: int, pool_count: int
    ) -> list[TrendPoint]:
        by_day = Counter(item.created_at.date().isoformat() for item in feedback_items)
        if not by_day:
            return [
                TrendPoint(
                    label="今日",
                    high_risk=high_risk_count,
                    in_pool=pool_count,
                    contacted=0,
                )
            ]
        return [
            TrendPoint(
                label=label,
                high_risk=high_risk_count,
                in_pool=pool_count,
                contacted=count,
            )
            for label, count in sorted(by_day.items())
        ]
