"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Building2,
  Crosshair,
  LayoutDashboard,
  ListChecks,
  Radar,
  Search,
  UserRound
} from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "情报总览", icon: LayoutDashboard },
  { href: "/companies", label: "竞对公司", icon: Building2 },
  { href: "/candidates", label: "候选人列表", icon: ListChecks },
  { href: "/candidates/cand_lin_chen", label: "候选人详情", icon: UserRound },
  { href: "/talent-pool", label: "人才猎场", icon: Crosshair },
  { href: "/browser-tasks", label: "网页搜索任务", icon: Search },
  { href: "/analytics", label: "效能分析", icon: BarChart3 }
];

function isActivePath(pathname: string, href: string) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-[100dvh]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        跳到主内容
      </a>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 bg-[#071014] text-white shadow-[24px_0_80px_hsl(207_70%_8%_/_0.22)] lg:block">
        <div className="flex h-full flex-col">
          <div className="border-b border-white/10 px-5 py-5">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-accent text-slate-950 shadow-[inset_0_1px_1px_hsl(0_0%_100%_/_0.35)]">
                <Radar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-black leading-none">TalentNet</p>
                <p className="mt-1 text-xs text-slate-400">competitive talent intel</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-white/10 bg-white/[0.045] p-2 shadow-[inset_0_1px_1px_hsl(0_0%_100%_/_0.06)]">
                <p className="text-slate-500">模式</p>
                <p className="mt-1 font-bold text-slate-200">Demo</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.045] p-2 shadow-[inset_0_1px_1px_hsl(0_0%_100%_/_0.06)]">
                <p className="text-slate-500">阶段</p>
                <p className="mt-1 font-bold text-slate-200">Stage 8</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4" aria-label="主导航">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-slate-300 transition duration-300 [transition-timing-function:cubic-bezier(0.32,0.72,0,1)] hover:bg-white/[0.07] hover:text-white active:scale-[0.99]",
                    active &&
                      "bg-white text-slate-950 shadow-[0_12px_28px_hsl(0_0%_0%_/_0.24)] hover:bg-white hover:text-slate-950"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={2.1} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/10 px-5 py-4 text-xs leading-5 text-slate-400">
            AI 能力、网页搜索任务和评分逻辑全部在后端执行。前端只负责展示、确认和反馈。
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-border bg-background/88 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <div>
              <p className="text-sm font-black">TalentNet 控制台</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                后端 API: 127.0.0.1:8000 / 前端: Next.js
              </p>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                API online
              </span>
              <span className="rounded-md border bg-white px-2.5 py-1 text-xs font-bold text-muted-foreground">
                Demo seed
              </span>
            </div>
          </div>
          <nav className="flex gap-2 overflow-x-auto border-t border-border px-4 py-2 lg:hidden" aria-label="移动端导航">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm font-bold text-slate-700 active:scale-[0.99]",
                    active && "border-primary bg-primary text-primary-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.1} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main id="main-content" className="mx-auto max-w-[1500px] px-4 py-5 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
