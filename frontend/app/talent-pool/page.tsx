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
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">人才猎场</p>
        <h1 className="mt-1 text-2xl font-semibold">每日行动列表</h1>
      </div>

      <form className="grid gap-3 rounded-lg border bg-white p-4 shadow-sm md:grid-cols-4">
        <select name="company_id" defaultValue={params.company_id ?? ""} className="rounded-md border px-3 py-2 text-sm">
          <option value="">全部公司</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
        <select name="risk_level" defaultValue={params.risk_level ?? ""} className="rounded-md border px-3 py-2 text-sm">
          <option value="">全部风险</option>
          {Object.entries(RISK_LEVEL_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={params.status ?? ""} className="rounded-md border px-3 py-2 text-sm">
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
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="pending_feedback"
              value="true"
              defaultChecked={pendingFeedback}
              className="h-4 w-4"
            />
            待反馈
          </label>
          <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            筛选
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">候选人</th>
              <th className="px-4 py-3 font-medium">公司/岗位</th>
              <th className="px-4 py-3 font-medium">风险</th>
              <th className="px-4 py-3 font-medium">窗口期</th>
              <th className="px-4 py-3 font-medium">优先级</th>
              <th className="px-4 py-3 font-medium">状态</th>
              <th className="px-4 py-3 font-medium">反馈</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? (
              items.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-4 py-3">
                    <Link href={`/candidates/${item.candidate_id}`} className="font-medium hover:underline">
                      {item.candidate_name}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">{item.location}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{item.company_name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.title}</p>
                  </td>
                  <td className="px-4 py-3">
                    <RiskBadge level={item.risk_level} />
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.risk_score ?? "-"} / {item.confidence_score ?? "-"}
                    </p>
                  </td>
                  <td className="px-4 py-3">{item.recommended_window ?? "-"}</td>
                  <td className="px-4 py-3">{PRIORITY_LABELS[item.priority] ?? item.priority}</td>
                  <td className="px-4 py-3">
                    <TalentPoolStatusControl itemId={item.id} status={item.status} />
                  </td>
                  <td className="px-4 py-3">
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
