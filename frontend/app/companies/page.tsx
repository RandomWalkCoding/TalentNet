import { getCompanies } from "@/lib/api";

export default async function CompaniesPage() {
  const companies = await getCompanies();

  return (
    <section className="space-y-6">
      <p className="text-sm font-medium text-muted-foreground">竞对公司</p>
      <h1 className="mt-1 text-2xl font-semibold">公司监测列表</h1>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {companies.map((company) => (
          <div key={company.id} className="rounded-lg border bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{company.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{company.industry}</p>
              </div>
              <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-700">
                {company.monitor_status}
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-md bg-muted p-3">
                <p className="text-muted-foreground">监测候选人</p>
                <p className="mt-1 text-xl font-semibold">{company.candidate_count}</p>
              </div>
              <div className="rounded-md bg-muted p-3">
                <p className="text-muted-foreground">高风险</p>
                <p className="mt-1 text-xl font-semibold">{company.high_risk_count}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
