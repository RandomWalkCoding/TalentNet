import { HealthStatus } from "@/components/health-status";

export default function DashboardPage() {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">情报总览</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal">TalentNet 工作台</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["今日新增信号", "0"],
          ["高风险候选人", "0"],
          ["待核实证据", "0"],
          ["猎场人数", "0"]
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <HealthStatus />
    </section>
  );
}
