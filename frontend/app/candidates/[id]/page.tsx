import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { AddToPoolButton } from "@/components/add-to-pool-button";
import { AIInsightsPanel } from "@/components/ai-insights-panel";
import { CandidateScoreCard } from "@/components/candidate-score-card";
import { EvidenceConfirmButton, EvidenceForm } from "@/components/evidence-form";
import { FeedbackPanel } from "@/components/feedback-panel";
import { RiskBadge } from "@/components/risk-badge";
import { getCandidate, getFeedback } from "@/lib/api";
import { SOURCE_LABELS } from "@/lib/labels";

type CandidatePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CandidatePage({ params }: CandidatePageProps) {
  const { id } = await params;
  const [candidate, feedback] = await Promise.all([getCandidate(id), getFeedback(id)]);

  return (
    <section className="tn-page">
      <Link href="/candidates" className="tn-link inline-flex w-fit items-center gap-2 text-sm">
        <ArrowLeft className="h-4 w-4" /> 返回候选人列表
      </Link>

      <div className="tn-surface overflow-hidden rounded-lg">
        <div className="grid gap-5 border-b border-border bg-slate-950 px-5 py-5 text-white lg:grid-cols-[1fr_auto]">
          <div>
            <p className="text-xs font-black text-accent">候选人详情</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-black">{candidate.name}</h1>
              <RiskBadge level={candidate.latest_score?.risk_level ?? null} />
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {candidate.company_name} / {candidate.department ?? "未标注部门"} / {candidate.title}
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-3 lg:justify-end">
            <AddToPoolButton candidateId={candidate.id} />
          </div>
        </div>

        <div className="grid gap-px bg-border lg:grid-cols-4">
          {[
            ["技术方向", candidate.domain ?? "-"],
            ["地区", candidate.location ?? "-"],
            ["来源", candidate.source_type],
            ["证据数", String(candidate.evidence.length)]
          ].map(([label, value]) => (
            <div key={label} className="bg-white p-4">
              <p className="text-xs font-bold text-muted-foreground">{label}</p>
              <p className="mt-2 font-black">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <EvidenceForm candidateId={candidate.id} companyId={candidate.current_company_id} />

      <div className="grid gap-4 xl:grid-cols-[0.82fr_1.18fr]">
        <div className="grid gap-4">
          <div className="tn-surface rounded-lg p-5">
            <h2 className="font-black">档案摘要</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {candidate.profile_summary}
            </p>
          </div>
          <CandidateScoreCard candidateId={candidate.id} score={candidate.latest_score} />
        </div>

        <div className="tn-surface rounded-lg">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="font-black">证据链</h2>
              <p className="mt-1 text-xs text-muted-foreground">用户确认后才进入评分上下文</p>
            </div>
            <span className="rounded-md border bg-white px-2 py-1 text-xs font-black text-muted-foreground">
              {candidate.evidence.length} 条
            </span>
          </div>
          <div className="divide-y divide-border">
            {candidate.evidence.map((evidence) => (
              <article key={evidence.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-black">{evidence.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {SOURCE_LABELS[evidence.source] ?? evidence.source} /{" "}
                      {new Date(evidence.observed_at).toLocaleDateString("zh-CN")}
                    </p>
                  </div>
                  <span className="rounded-md bg-muted px-2 py-1 text-xs font-black">
                    {Math.round(evidence.confidence * 100)}%
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-black ${
                      evidence.confirmed_by_user
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {evidence.confirmed_by_user ? "已确认" : "待确认"}
                  </span>
                  {evidence.screenshot_path ? (
                    <span className="rounded-md bg-muted px-2 py-1 text-xs font-bold">
                      {evidence.screenshot_path}
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-700">{evidence.summary}</p>
                {evidence.url ? (
                  <a
                    href={evidence.url}
                    className="tn-link mt-3 inline-flex items-center gap-2 text-sm"
                    target="_blank"
                    rel="noreferrer"
                  >
                    查看来源 <ExternalLink className="h-4 w-4" />
                  </a>
                ) : null}
                {!evidence.confirmed_by_user ? <EvidenceConfirmButton evidenceId={evidence.id} /> : null}
              </article>
            ))}
          </div>
        </div>
      </div>

      <FeedbackPanel candidateId={candidate.id} feedback={feedback} />
      <AIInsightsPanel candidateId={candidate.id} />
    </section>
  );
}
