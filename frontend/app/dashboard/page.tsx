import { HealthStatus } from "@/components/health-status";
import { RiskBadge } from "@/components/risk-badge";
import { getCandidates, getCompanies } from "@/lib/api";

export default async function DashboardPage() {
  const [companies, candidates] = await Promise.all([getCompanies(), getCandidates()]);
  const highRiskCandidates = candidates.filter((candidate) =>
    ["very_high", "high"].includes(candidate.risk_level ?? "")
  );

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">情报总览</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal">TalentNet 工作台</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["监测公司", String(companies.length)],
          ["候选人", String(candidates.length)],
          ["高风险候选人", String(highRiskCandidates.length)],
          ["待核实证据", "0"]
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">竞对公司</h2>
            <span className="text-sm text-muted-foreground">种子数据</span>
          </div>
          <div className="grid gap-3">
            {companies.map((company) => (
              <div key={company.id} className="rounded-md border p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{company.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{company.industry}</p>
                  </div>
                  <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-700">
                    {company.monitor_status}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">监测人数</p>
                    <p className="font-semibold">{company.candidate_count}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">高风险</p>
                    <p className="font-semibold">{company.high_risk_count}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">高风险预警</h2>
            <span className="text-sm text-muted-foreground">{highRiskCandidates.length} 人</span>
          </div>
          <div className="space-y-3">
            {highRiskCandidates.map((candidate) => (
              <a
                key={candidate.id}
                href={`/candidates/${candidate.id}`}
                className="block rounded-md border p-4 hover:bg-muted"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{candidate.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {candidate.company_name} / {candidate.title}
                    </p>
                  </div>
                  <RiskBadge level={candidate.risk_level} />
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  风险分 {candidate.risk_score ?? "-"} · 置信度{" "}
                  {candidate.confidence_score ?? "-"}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
      <HealthStatus />
    </section>
  );
}
