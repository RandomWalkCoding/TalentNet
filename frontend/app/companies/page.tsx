import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";

import { CompanyForm } from "@/components/company-form";
import { getCompanies } from "@/lib/api";

export default async function CompaniesPage() {
  const companies = await getCompanies();

  return (
    <section className="tn-page">
      <div className="tn-page-header">
        <p className="tn-kicker">竞对公司</p>
        <h1 className="tn-title">公司监测列表</h1>
        <p className="tn-copy">
          查看当前被持续观察的组织，以及每家公司下的候选人风险分布。新公司创建后即可录入候选人和证据。
        </p>
      </div>

      <CompanyForm />

      <div className="grid gap-4 lg:grid-cols-3">
        {companies.map((company) => (
          <article key={company.id} className="tn-surface rounded-lg">
            <div className="border-b border-border px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Building2 className="mb-3 h-5 w-5 text-primary" />
                  <h2 className="text-lg font-black">{company.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{company.industry}</p>
                </div>
                <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-black text-emerald-800">
                  {company.monitor_status}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 divide-x divide-border">
              <div className="p-5">
                <p className="text-sm font-bold text-muted-foreground">监测候选人</p>
                <p className="mt-2 text-3xl font-black">{company.candidate_count}</p>
              </div>
              <div className="p-5">
                <p className="text-sm font-bold text-muted-foreground">高风险</p>
                <p className="mt-2 text-3xl font-black text-red-700">{company.high_risk_count}</p>
              </div>
            </div>
            <div className="border-t border-border px-5 py-4">
              <Link
                href={`/candidates?company_id=${company.id}`}
                className="tn-link inline-flex items-center gap-2 text-sm"
              >
                查看相关候选人 <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
