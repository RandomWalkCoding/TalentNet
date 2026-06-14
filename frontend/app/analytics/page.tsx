import { getAnalyticsSummary } from "@/lib/api";

export default async function AnalyticsPage() {
  const analytics = await getAnalyticsSummary();
  const maxFunnel = Math.max(...analytics.funnel.map((item) => item.count), 1);
  const maxTrend = Math.max(
    ...analytics.trend.flatMap((item) => [item.high_risk, item.in_pool, item.contacted]),
    1
  );

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">效能分析</p>
        <h1 className="mt-1 text-2xl font-semibold">MVP 指标看板</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          指标基于当前 Demo 数据实时计算，重置种子数据后会回到初始状态。
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {analytics.metrics.map((metric) => (
          <div key={metric.key} className="rounded-lg border bg-white p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">{metric.label}</p>
            <p className="mt-2 text-3xl font-semibold">{metric.display_value}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {metric.description}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">反馈漏斗</h2>
          <div className="mt-5 space-y-4">
            {analytics.funnel.map((step) => (
              <div key={step.key}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>{step.label}</span>
                  <span className="font-medium">{step.count}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.max((step.count / maxFunnel) * 100, step.count ? 8 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">简单趋势</h2>
          <div className="mt-5 space-y-4">
            {analytics.trend.map((point) => (
              <div key={point.label} className="rounded-md border p-4">
                <p className="mb-3 text-sm font-medium">{point.label}</p>
                {[
                  ["高风险", point.high_risk, "bg-red-500"],
                  ["已入猎场", point.in_pool, "bg-orange-500"],
                  ["已触达", point.contacted, "bg-primary"]
                ].map(([label, value, color]) => (
                  <div key={label} className="mb-3 last:mb-0">
                    <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{label}</span>
                      <span>{value}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${color}`}
                        style={{
                          width: `${Math.max((Number(value) / maxTrend) * 100, Number(value) ? 8 : 0)}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
