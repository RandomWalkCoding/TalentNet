import Link from "next/link";
import {
  BarChart3,
  Building2,
  Crosshair,
  LayoutDashboard,
  List,
  Search,
  UserRound
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "情报总览", icon: LayoutDashboard },
  { href: "/companies", label: "竞对公司", icon: Building2 },
  { href: "/candidates", label: "候选人列表", icon: List },
  { href: "/candidates/cand_lin_chen", label: "候选人详情", icon: UserRound },
  { href: "/talent-pool", label: "人才猎场", icon: Crosshair },
  { href: "/browser-tasks", label: "浏览器任务", icon: Search },
  { href: "/analytics", label: "效能分析", icon: BarChart3 }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-white px-4 py-5 md:block">
        <div className="mb-8">
          <p className="text-lg font-semibold">TalentNet</p>
          <p className="mt-1 text-xs text-muted-foreground">竞对人才情报系统</p>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-muted"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="md:pl-64">
        <header className="sticky top-0 z-10 border-b bg-white/95 px-5 py-4 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">MVP Demo</p>
              <p className="text-xs text-muted-foreground">
                前端展示与交互，后端负责数据、AI 编排和浏览器任务
              </p>
            </div>
            <div className="rounded-md border px-3 py-1 text-xs text-muted-foreground">
              Stage 0
            </div>
          </div>
          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 md:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-sm text-slate-700"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-5">{children}</main>
      </div>
    </div>
  );
}
