import { RiskBadge } from "@/components/risk-badge";
import { getCandidate } from "@/lib/api";
import { SOURCE_LABELS } from "@/lib/labels";

type CandidatePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CandidatePage({ params }: CandidatePageProps) {
  const { id } = await params;
  const candidate = await getCandidate(id);

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">候选人详情</p>
          <h1 className="mt-1 text-2xl font-semibold">{candidate.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {candidate.company_name} / {candidate.department} / {candidate.title}
          </p>
        </div>
        <RiskBadge level={candidate.latest_score?.risk_level ?? null} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <div className="rounded-lg border bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">基础信息</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">技术方向</dt>
                <dd className="font-medium">{candidate.domain}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">地区</dt>
                <dd className="font-medium">{candidate.location}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">来源</dt>
                <dd className="font-medium">{candidate.source_type}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">简介</dt>
                <dd className="leading-6">{candidate.profile_summary}</dd>
              </div>
            </dl>
          </div>
          <div className="rounded-lg border bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">当前评分</h2>
            {candidate.latest_score ? (
              <div className="mt-4 space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md bg-muted p-3">
                    <p className="text-muted-foreground">风险分</p>
                    <p className="text-2xl font-semibold">
                      {candidate.latest_score.risk_score}
                    </p>
                  </div>
                  <div className="rounded-md bg-muted p-3">
                    <p className="text-muted-foreground">置信度</p>
                    <p className="text-2xl font-semibold">
                      {candidate.latest_score.confidence_score}
                    </p>
                  </div>
                </div>
                <p className="leading-6">{candidate.latest_score.explanation}</p>
                <p className="text-muted-foreground">
                  推荐窗口：{candidate.latest_score.recommended_window}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">暂无评分</p>
            )}
          </div>
        </div>
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">证据列表</h2>
            <span className="text-sm text-muted-foreground">
              {candidate.evidence.length} 条
            </span>
          </div>
          <div className="space-y-3">
            {candidate.evidence.map((evidence) => (
              <div key={evidence.id} className="rounded-md border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{evidence.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {SOURCE_LABELS[evidence.source] ?? evidence.source} ·{" "}
                      {new Date(evidence.observed_at).toLocaleDateString("zh-CN")}
                    </p>
                  </div>
                  <span className="rounded-md bg-muted px-2 py-1 text-xs">
                    {Math.round(evidence.confidence * 100)}%
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-700">{evidence.summary}</p>
                {evidence.url ? (
                  <a
                    href={evidence.url}
                    className="mt-3 inline-block text-sm text-primary hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    查看来源
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
