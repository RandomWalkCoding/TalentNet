import Link from "next/link";

import { CandidateEntryPanel } from "@/components/candidate-entry-panel";
import { RiskBadge } from "@/components/risk-badge";
import { getCandidates, getCompanies } from "@/lib/api";

export default async function CandidatesPage() {
  const [candidates, companies] = await Promise.all([getCandidates(), getCompanies()]);

  return (
    <section className="tn-page">
      <div className="tn-page-header">
        <p className="tn-kicker">候选人</p>
        <h1 className="tn-title">候选人监测列表</h1>
        <p className="tn-copy">
          可以手动录入候选人，也可以通过 CSV 批量导入。评分由后端规则引擎生成，前端只展示和触发操作。
        </p>
      </div>

      <CandidateEntryPanel companies={companies} />

      <div className="tn-surface overflow-hidden rounded-lg">
        <table className="tn-table">
          <thead>
            <tr>
              <th>候选人</th>
              <th>公司</th>
              <th>岗位</th>
              <th>方向</th>
              <th>风险</th>
              <th>风险/置信度</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate) => (
              <tr key={candidate.id}>
                <td>
                  <Link href={`/candidates/${candidate.id}`} className="tn-link">
                    {candidate.name}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">{candidate.location ?? "-"}</p>
                </td>
                <td className="font-semibold">{candidate.company_name}</td>
                <td>{candidate.title}</td>
                <td>{candidate.domain ?? "-"}</td>
                <td>
                  <RiskBadge level={candidate.risk_level} />
                </td>
                <td>
                  <span className="font-black">{candidate.risk_score ?? "-"}</span>
                  <span className="text-muted-foreground"> / {candidate.confidence_score ?? "-"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
