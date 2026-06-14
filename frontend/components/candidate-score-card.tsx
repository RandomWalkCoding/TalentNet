"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { RiskBadge } from "@/components/risk-badge";
import type { CandidateScore } from "@/lib/api";
import { refreshCandidateScore } from "@/lib/api";
import { REASON_CODE_LABELS } from "@/lib/labels";

type CandidateScoreCardProps = {
  candidateId: string;
  score: CandidateScore | null;
};

export function CandidateScoreCard({ candidateId, score }: CandidateScoreCardProps) {
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onRefresh() {
    setIsRefreshing(true);
    setError(null);
    try {
      await refreshCandidateScore(candidateId);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "刷新评分失败");
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <div className="rounded-lg border bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">风险评分</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            由后端规则模型根据证据链计算并持久化
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
          刷新评分
        </button>
      </div>

      {score ? (
        <div className="mt-5 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <RiskBadge level={score.risk_level} />
            <span className="text-xs text-muted-foreground">{score.model_version}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md bg-muted p-4">
              <p className="text-sm text-muted-foreground">风险分</p>
              <p className="mt-2 text-3xl font-semibold">{score.risk_score}</p>
            </div>
            <div className="rounded-md bg-muted p-4">
              <p className="text-sm text-muted-foreground">置信度</p>
              <p className="mt-2 text-3xl font-semibold">{score.confidence_score}</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">推荐窗口</p>
            <p className="mt-1 font-medium">{score.recommended_window}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">原因代码</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {score.reason_codes.length > 0 ? (
                score.reason_codes.map((code) => (
                  <span key={code} className="rounded-md border bg-white px-2 py-1 text-xs">
                    {REASON_CODE_LABELS[code] ?? code}
                  </span>
                ))
              ) : (
                <span className="rounded-md border bg-amber-50 px-2 py-1 text-xs text-amber-800">
                  证据不足
                </span>
              )}
            </div>
          </div>

          <p className="text-sm leading-6 text-slate-700">{score.explanation}</p>

          {score.limitations.length > 0 ? (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              {score.limitations.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-5 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          暂无评分。请点击刷新评分，由后端根据现有证据生成。
        </div>
      )}

      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
