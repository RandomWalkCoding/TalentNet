import Link from "next/link";
import { Crosshair } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { QuickFeedbackControl } from "@/components/quick-feedback-control";
import { RiskBadge } from "@/components/risk-badge";
import { TalentPoolStatusControl } from "@/components/talent-pool-status-control";
import { getCompanies, getTalentPool } from "@/lib/api";
import { FOLLOW_STATUS_LABELS, PRIORITY_LABELS, RISK_LEVEL_LABELS } from "@/lib/labels";

type TalentPoolPageProps = {
  searchParams: Promise<{
    company_id?: string;
    risk_level?: string;
    status?: string;
    pending_feedback?: string;
  }>;
};

export default async function TalentPoolPage({ searchParams }: TalentPoolPageProps) {
  const params = await searchParams;
  const pendingFeedback = params.pending_feedback === "true";
  const [companies, items] = await Promise.all([
    getCompanies(),
    getTalentPool({
      company_id: params.company_id,
      risk_level: params.risk_level,
      status: params.status,
      pending_feedback: pendingFeedback
    })
  ]);

  return (
    <section className="tn-page">
      <div className="tn-page-header">
        <p className="tn-kicker">人才猎场</p>
        <h1 className="tn-title">每日行动列表</h1>
        <p className="tn-copy">
          把候选人从风险线索推进到可执行跟进。筛选后直接更新状态或记录反馈。
        </p>
      </div>

      <form className="tn-surface grid gap-3 rounded-lg p-4 md:grid-cols-4">
        <select name="company_id" defaultValue={params.company_id ?? ""} className="tn-field">
          <option value="">全部公司</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
        <select name="risk_level" defaultValue={params.risk_level ?? ""} className="tn-field">
          <option value="">全部风险</option>
          {Object.entries(RISK_LEVEL_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={params.status ?? ""} className="tn-field">
          <option value="">全部状态</option>
          {Object.entries(FOLLOW_STATUS_LABELS)
            .filter(([value]) => ["watching", "contacted", "in_process", "closed"].includes(value))
            .map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
        </select>
        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm font-bold">
            <input
              type="checkbox"
              name="pending_feedback"
              value="true"
              defaultChecked={pendingFeedback}
              className="h-4 w-4"
            />
            待反馈
          </label>
          <button type="submit" className="tn-button tn-button-primary">
            筛选
          </button>
        </div>
      </form>

      <div className="tn-surface overflow-hidden rounded-lg">
        <table className="tn-table">
          <thead>
            <tr>
              <th>候选人</th>
              <th>公司/岗位</th>
              <th>风险</th>
              <th>窗口期</th>
              <th>优先级</th>
              <th>状态</th>
              <th>反馈</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? (
              items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link href={`/candidates/${item.candidate_id}`} className="tn-link">
                      {item.candidate_name}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">{item.location}</p>
                  </td>
                  <td>
                    <p className="font-semibold">{item.company_name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.title}</p>
                  </td>
                  <td>
                    <RiskBadge level={item.risk_level} />
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.risk_score ?? "-"} / {item.confidence_score ?? "-"}
                    </p>
                  </td>
                  <td>{item.recommended_window ?? "-"}</td>
                  <td className="font-black">{PRIORITY_LABELS[item.priority] ?? item.priority}</td>
                  <td>
                    <TalentPoolStatusControl itemId={item.id} status={item.status} />
                  </td>
                  <td>
                    <QuickFeedbackControl candidateId={item.candidate_id} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-4">
                  <EmptyState
                    icon={Crosshair}
                    title="暂无猎场候选人"
                    description="请先在候选人详情页加入人才猎场，系统会按风险分和窗口期排序。"
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
