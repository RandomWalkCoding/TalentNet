import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Crosshair,
  Radar,
  ShieldAlert,
  Sparkles,
  UsersRound
} from "lucide-react";

import { HealthStatus } from "@/components/health-status";
import { RiskBadge } from "@/components/risk-badge";
import { getCandidates, getCompanies } from "@/lib/api";

export default async function DashboardPage() {
  const [companies, candidates] = await Promise.all([getCompanies(), getCandidates()]);
  const highRiskCandidates = candidates.filter((candidate) =>
    ["very_high", "high"].includes(candidate.risk_level ?? "")
  );
  const activeCompanies = companies.filter((company) => company.monitor_status === "active");
  const poolReady = candidates.filter((candidate) => candidate.follow_status !== "new");
  const averageRisk =
    candidates.length > 0
      ? Math.round(
          candidates.reduce((total, candidate) => total + (candidate.risk_score ?? 0), 0) /
            candidates.length
        )
      : 0;

  const metrics = [
    {
      label: "监测公司",
      value: companies.length,
      hint: `${activeCompanies.length} 家 active`,
      icon: Building2
    },
    {
      label: "候选人样本",
      value: candidates.length,
      hint: "已接入种子数据",
      icon: UsersRound
    },
    {
      label: "高风险",
      value: highRiskCandidates.length,
      hint: "建议今日核实",
      icon: ShieldAlert
    },
    {
      label: "已入猎场",
      value: poolReady.length,
      hint: "跟进队列",
      icon: Crosshair
    }
  ];

  return (
    <section className="tn-page">
      <div className="grid gap-4 xl:grid-cols-[1.12fr_0.88fr]">
        <div className="tn-surface overflow-hidden rounded-lg">
          <div className="border-b border-border bg-slate-950 px-5 py-5 text-white">
            <div className="grid gap-5 lg:grid-cols-[1fr_auto]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs font-black text-accent">
                  <Sparkles className="h-3.5 w-3.5" />
                  情报总览
                </div>
                <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
                  今日人才风险雷达
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                  聚合竞对公司、候选人风险、证据链和触达反馈。先核实高风险，再进入猎场执行。
                </p>
              </div>
              <div className="grid min-w-64 grid-cols-2 gap-2">
                <div className="rounded-md border border-white/10 bg-white/[0.06] p-3">
                  <Radar className="h-5 w-5 text-accent" />
                  <p className="mt-3 text-xs text-slate-400">review queue</p>
                  <p className="text-2xl font-black">{highRiskCandidates.length}</p>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.06] p-3">
                  <ShieldAlert className="h-5 w-5 text-accent" />
                  <p className="mt-3 text-xs text-slate-400">avg risk</p>
                  <p className="text-2xl font-black">{averageRisk}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="tn-stat-strip md:grid-cols-4">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <div key={metric.label} className="bg-white p-4 transition duration-150 hover:bg-slate-50">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-bold text-muted-foreground">{metric.label}</p>
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <p className="mt-3 text-3xl font-black">{metric.value}</p>
                  <p className="mt-1 text-xs font-semibold text-muted-foreground">{metric.hint}</p>
                </div>
              );
            })}
          </div>
        </div>

        <HealthStatus />
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="tn-surface rounded-lg">
          <div className="tn-section-bar">
            <div>
              <h2 className="font-black">竞对覆盖</h2>
              <p className="mt-1 text-xs text-muted-foreground">按公司聚合当前监测状态</p>
            </div>
            <Link href="/companies" className="tn-button tn-button-secondary">
              查看全部 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {companies.map((company) => (
              <div key={company.id} className="grid gap-4 px-5 py-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-black">{company.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{company.industry}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-right text-sm">
                  <div>
                    <p className="text-muted-foreground">监测</p>
                    <p className="font-black">{company.candidate_count}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">高风险</p>
                    <p className="font-black text-red-700">{company.high_risk_count}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="tn-surface rounded-lg">
          <div className="tn-section-bar">
            <div>
              <h2 className="font-black">高风险预警</h2>
              <p className="mt-1 text-xs text-muted-foreground">单击候选人进入证据和触达工作流</p>
            </div>
            <Link href="/candidates" className="tn-button tn-button-secondary">
              候选人列表 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {highRiskCandidates.map((candidate) => (
              <Link
                key={candidate.id}
                href={`/candidates/${candidate.id}`}
                className="grid gap-4 px-5 py-4 transition duration-150 hover:bg-muted/60 sm:grid-cols-[1fr_auto]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-black">{candidate.name}</p>
                    <RiskBadge level={candidate.risk_level} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {candidate.company_name} / {candidate.title}
                  </p>
                </div>
                <div className="text-left text-sm sm:text-right">
                  <p className="font-black">风险 {candidate.risk_score ?? "-"}</p>
                  <p className="mt-1 text-muted-foreground">
                    置信度 {candidate.confidence_score ?? "-"}
                  </p>
                </div>
              </Link>
            ))}
            {highRiskCandidates.length === 0 ? (
              <div className="px-5 py-8 text-sm text-muted-foreground">
                当前没有高风险候选人。
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
