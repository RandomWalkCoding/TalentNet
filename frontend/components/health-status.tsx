import { getHealth } from "@/lib/api";

export async function HealthStatus() {
  const health = await getHealth();

  return (
    <div className="rounded-lg border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">后端 API 状态</p>
          <h2 className="mt-1 text-lg font-semibold">
            {health.ok ? "已连接" : "未连接"}
          </h2>
        </div>
        <span
          className={
            health.ok
              ? "rounded-md bg-emerald-100 px-3 py-1 text-sm text-emerald-800"
              : "rounded-md bg-amber-100 px-3 py-1 text-sm text-amber-800"
          }
        >
          {health.ok ? "healthy" : "offline"}
        </span>
      </div>
      <pre className="mt-4 overflow-auto rounded-md bg-slate-950 p-4 text-xs text-slate-100">
        {JSON.stringify(health.payload, null, 2)}
      </pre>
    </div>
  );
}
