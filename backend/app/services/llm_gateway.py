import json
from dataclasses import dataclass
from typing import Any

import httpx
from pydantic import BaseModel, Field, ValidationError

from app.core.config import settings
from app.models import Candidate, CandidateScore, Evidence
from app.schemas.llm import AISummaryResponse, OutreachResponse, OutreachVariant


class GatewaySummaryPayload(BaseModel):
    summary: str = Field(min_length=1)
    risk_explanation: str = Field(min_length=1)
    conflict_notes: list[str] = Field(default_factory=list)
    cited_evidence_ids: list[str] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)


class GatewayOutreachVariant(BaseModel):
    tone: str = Field(min_length=1)
    message: str = Field(min_length=1)
    evidence_ids: list[str] = Field(default_factory=list)


class GatewayOutreachPayload(BaseModel):
    variants: list[GatewayOutreachVariant] = Field(min_length=1, max_length=3)
    compliance_note: str = Field(min_length=1)


@dataclass(frozen=True)
class LLMRuntime:
    provider: str
    model: str
    used_fallback: bool


class LLMGateway:
    fallback_provider = "local"
    fallback_model = "local-structured-v1"

    def configured(self) -> bool:
        return bool(settings.llm_api_key) and settings.llm_provider != "local"

    def status(self) -> dict[str, Any]:
        return {
            "provider": settings.llm_provider,
            "model": settings.llm_model,
            "configured": self.configured(),
            "base_url": self._redact_base_url(settings.llm_base_url),
            "fallback_model": self.fallback_model,
        }

    def generate_summary(
        self,
        candidate: Candidate,
        evidence_items: list[Evidence],
        latest_score: CandidateScore | None,
    ) -> AISummaryResponse:
        allowed_ids = {item.id for item in evidence_items}
        if self.configured():
            try:
                payload = self._chat_json(
                    [
                        self._system_prompt(),
                        {
                            "role": "user",
                            "content": self._summary_prompt(candidate, evidence_items, latest_score),
                        },
                    ]
                )
                parsed = GatewaySummaryPayload.model_validate(payload)
                cited = self._valid_ids(parsed.cited_evidence_ids, allowed_ids)
                if not cited:
                    raise ValueError("LLM summary did not cite current evidence.")
                return AISummaryResponse(
                    candidate_id=candidate.id,
                    summary=parsed.summary,
                    risk_explanation=parsed.risk_explanation,
                    conflict_notes=parsed.conflict_notes,
                    cited_evidence_ids=cited,
                    limitations=parsed.limitations,
                    model_provider=settings.llm_provider,
                    model_name=settings.llm_model,
                    used_fallback=False,
                )
            except (httpx.HTTPError, ValueError, ValidationError, KeyError, json.JSONDecodeError):
                pass
        return self._local_summary(candidate, evidence_items, latest_score)

    def generate_outreach(
        self,
        candidate: Candidate,
        evidence_items: list[Evidence],
        latest_score: CandidateScore | None,
    ) -> OutreachResponse:
        allowed_ids = {item.id for item in evidence_items}
        if self.configured():
            try:
                payload = self._chat_json(
                    [
                        self._system_prompt(),
                        {
                            "role": "user",
                            "content": self._outreach_prompt(candidate, evidence_items, latest_score),
                        },
                    ]
                )
                parsed = GatewayOutreachPayload.model_validate(payload)
                variants = [
                    OutreachVariant(
                        tone=item.tone,
                        message=item.message,
                        evidence_ids=self._valid_ids(item.evidence_ids, allowed_ids),
                    )
                    for item in parsed.variants
                ]
                if not variants or any(not item.evidence_ids for item in variants):
                    raise ValueError("LLM outreach did not cite current evidence.")
                return OutreachResponse(
                    candidate_id=candidate.id,
                    variants=variants,
                    compliance_note=parsed.compliance_note,
                    model_provider=settings.llm_provider,
                    model_name=settings.llm_model,
                    used_fallback=False,
                )
            except (httpx.HTTPError, ValueError, ValidationError, KeyError, json.JSONDecodeError):
                pass
        return self._local_outreach(candidate, evidence_items, latest_score)

    def _chat_json(self, messages: list[dict[str, str]]) -> dict[str, Any]:
        url = f"{settings.llm_base_url.rstrip('/')}/chat/completions"
        with httpx.Client(timeout=settings.llm_timeout_seconds) as client:
            response = client.post(
                url,
                headers={
                    "Authorization": f"Bearer {settings.llm_api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.llm_model,
                    "messages": messages,
                    "temperature": 0.2,
                    "response_format": {"type": "json_object"},
                },
            )
            response.raise_for_status()
        content = response.json()["choices"][0]["message"]["content"]
        return json.loads(content)

    def _system_prompt(self) -> dict[str, str]:
        return {
            "role": "system",
            "content": (
                "You are TalentNet's backend-only recruiting intelligence assistant. "
                "Return strict JSON only. Every claim must cite evidence IDs from the provided list. "
                "Do not infer private attributes, do not claim resignation certainty, and do not output uncited facts."
            ),
        }

    def _summary_prompt(
        self,
        candidate: Candidate,
        evidence_items: list[Evidence],
        latest_score: CandidateScore | None,
    ) -> str:
        return json.dumps(
            {
                "task": "generate_candidate_summary",
                "schema": {
                    "summary": "string",
                    "risk_explanation": "string",
                    "conflict_notes": ["string"],
                    "cited_evidence_ids": ["evidence_id"],
                    "limitations": ["string"],
                },
                "candidate": self._candidate_payload(candidate),
                "latest_score": self._score_payload(latest_score),
                "evidence": self._evidence_payload(evidence_items),
            },
            ensure_ascii=False,
        )

    def _outreach_prompt(
        self,
        candidate: Candidate,
        evidence_items: list[Evidence],
        latest_score: CandidateScore | None,
    ) -> str:
        return json.dumps(
            {
                "task": "generate_outreach_variants",
                "schema": {
                    "variants": [
                        {"tone": "string", "message": "string", "evidence_ids": ["evidence_id"]}
                    ],
                    "compliance_note": "string",
                },
                "rules": [
                    "Return exactly three editable first-message drafts.",
                    "Messages must be respectful, low-pressure, and not overstate risk.",
                    "Each variant must cite at least one evidence ID.",
                ],
                "candidate": self._candidate_payload(candidate),
                "latest_score": self._score_payload(latest_score),
                "evidence": self._evidence_payload(evidence_items),
            },
            ensure_ascii=False,
        )

    def _local_summary(
        self,
        candidate: Candidate,
        evidence_items: list[Evidence],
        latest_score: CandidateScore | None,
    ) -> AISummaryResponse:
        selected = evidence_items[:3]
        evidence_ids = [item.id for item in selected]
        evidence_text = "；".join(item.summary for item in selected)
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
                f"方向为 {candidate.domain or candidate.title}。近期已确认或待确认信号包括：{evidence_text}"
            ),
            risk_explanation=(
                latest_score.explanation
                if latest_score and latest_score.explanation
                else "当前尚未生成风险评分，建议先刷新评分后再判断触达优先级。"
            ),
            conflict_notes=conflict_notes,
            cited_evidence_ids=evidence_ids,
            limitations=[
                "本输出由后端 LLM Gateway 生成，仅引用系统已保存证据。",
                "不得将该判断作为确定离职结论或自动外发内容。",
            ],
            model_provider=self.fallback_provider,
            model_name=self.fallback_model,
            used_fallback=True,
        )

    def _local_outreach(
        self,
        candidate: Candidate,
        evidence_items: list[Evidence],
        latest_score: CandidateScore | None,
    ) -> OutreachResponse:
        cited = [item.id for item in evidence_items[:2]]
        topic = candidate.domain or candidate.title
        company = candidate.current_company.name
        variants = [
            OutreachVariant(
                tone="专业直接",
                message=(
                    f"你好 {candidate.name}，最近关注到你在 {topic} 方向的公开经历。"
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
                    "不确定你近期是否开放了解外部机会，如果时机合适，"
                    "我可以先发一份简短背景给你。"
                ),
                evidence_ids=cited,
            ),
        ]
        return OutreachResponse(
            candidate_id=candidate.id,
            variants=variants,
            compliance_note="开场白仅供用户编辑参考，系统不会自动发送给候选人。",
            model_provider=self.fallback_provider,
            model_name=self.fallback_model,
            used_fallback=True,
        )

    def _candidate_payload(self, candidate: Candidate) -> dict[str, Any]:
        return {
            "id": candidate.id,
            "name": candidate.name,
            "company": candidate.current_company.name,
            "title": candidate.title,
            "department": candidate.department,
            "domain": candidate.domain,
            "location": candidate.location,
        }

    def _score_payload(self, score: CandidateScore | None) -> dict[str, Any] | None:
        if score is None:
            return None
        return {
            "risk_score": score.risk_score,
            "confidence_score": score.confidence_score,
            "risk_level": score.risk_level,
            "reason_codes": score.reason_codes,
            "explanation": score.explanation,
            "limitations": score.limitations,
        }

    def _evidence_payload(self, evidence_items: list[Evidence]) -> list[dict[str, Any]]:
        return [
            {
                "id": item.id,
                "source": item.source,
                "title": item.title,
                "url": item.url,
                "summary": item.summary,
                "confidence": item.confidence,
                "confirmed_by_user": item.confirmed_by_user,
                "observed_at": item.observed_at.isoformat(),
            }
            for item in evidence_items[:8]
        ]

    def _valid_ids(self, ids: list[str], allowed_ids: set[str]) -> list[str]:
        result: list[str] = []
        for item in ids:
            if item in allowed_ids and item not in result:
                result.append(item)
        return result

    def _redact_base_url(self, value: str) -> str | None:
        if not value:
            return None
        return value.rstrip("/")
