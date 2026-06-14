import Link from "next/link";

import { RiskBadge } from "@/components/risk-badge";
import { getCandidates } from "@/lib/api";

export default async function CandidatesPage() {
  const candidates = await getCandidates();

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">候选人</p>
        <h1 className="mt-1 text-2xl font-semibold">候选人监测列表</h1>
      </div>
      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">候选人</th>
              <th className="px-4 py-3 font-medium">公司</th>
              <th className="px-4 py-3 font-medium">岗位</th>
              <th className="px-4 py-3 font-medium">领域</th>
              <th className="px-4 py-3 font-medium">风险</th>
              <th className="px-4 py-3 font-medium">分数</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate) => (
              <tr key={candidate.id} className="border-t">
                <td className="px-4 py-3">
                  <Link href={`/candidates/${candidate.id}`} className="font-medium hover:underline">
                    {candidate.name}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">{candidate.location}</p>
                </td>
                <td className="px-4 py-3">{candidate.company_name}</td>
                <td className="px-4 py-3">{candidate.title}</td>
                <td className="px-4 py-3">{candidate.domain}</td>
                <td className="px-4 py-3">
                  <RiskBadge level={candidate.risk_level} />
                </td>
                <td className="px-4 py-3">
                  {candidate.risk_score ?? "-"} / {candidate.confidence_score ?? "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
