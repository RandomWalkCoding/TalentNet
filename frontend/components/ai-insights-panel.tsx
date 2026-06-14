"use client";

import { Brain, Copy } from "lucide-react";
import { useState } from "react";

import {
  generateOutreach,
  generateSummary,
  type AISummary,
  type OutreachResponse
} from "@/lib/api";

export function AIInsightsPanel({ candidateId }: { candidateId: string }) {
  const [summary, setSummary] = useState<AISummary | null>(null);
  const [outreach, setOutreach] = useState<OutreachResponse | null>(null);
  const [editableMessages, setEditableMessages] = useState<Record<number, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  async function onGenerate() {
    setIsLoading(true);
    setError(null);
    try {
      const [summaryResult, outreachResult] = await Promise.all([
        generateSummary(candidateId),
        generateOutreach(candidateId)
      ]);
      setSummary(summaryResult);
      setOutreach(outreachResult);
      setEditableMessages(
        Object.fromEntries(
          outreachResult.variants.map((variant, index) => [index, variant.message])
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyMessage(index: number) {
    const message = editableMessages[index] ?? "";
    try {
      await navigator.clipboard.writeText(message);
      setCopiedIndex(index);
    } catch {
      setCopiedIndex(null);
    }
  }

  return (
    <div className="rounded-lg border bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">AI 时机诊断</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            后端生成结构化解释和可编辑开场白，不自动发送。
          </p>
        </div>
        <button
          type="button"
          onClick={onGenerate}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          <Brain className="h-4 w-4" />
          {isLoading ? "生成中" : "生成建议"}
        </button>
      </div>

      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}

      {summary ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-md border p-4">
            <p className="font-medium">证据摘要</p>
            <p className="mt-2 text-sm leading-6">{summary.summary}</p>
            <p className="mt-3 font-medium">风险解释</p>
            <p className="mt-2 text-sm leading-6">{summary.risk_explanation}</p>
          </div>
          {summary.conflict_notes.length > 0 ? (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              {summary.conflict_notes.map((note) => (
                <p key={note}>{note}</p>
              ))}
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {summary.cited_evidence_ids.map((id) => (
              <span key={id} className="rounded-md border px-2 py-1">
                引用 {id}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {outreach ? (
        <div className="mt-6 space-y-4">
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {outreach.compliance_note}
          </div>
          {outreach.variants.map((variant, index) => (
            <div key={variant.tone} className="rounded-md border p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="font-medium">{variant.tone}</p>
                <button
                  type="button"
                  onClick={() => copyMessage(index)}
                  className="inline-flex items-center gap-2 rounded-md border px-2 py-1 text-sm hover:bg-muted"
                >
                  <Copy className="h-4 w-4" />
                  {copiedIndex === index ? "已复制" : "复制"}
                </button>
              </div>
              <textarea
                value={editableMessages[index] ?? variant.message}
                onChange={(event) =>
                  setEditableMessages((current) => ({
                    ...current,
                    [index]: event.target.value
                  }))
                }
                rows={4}
                className="w-full rounded-md border px-3 py-2 text-sm leading-6"
              />
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                {variant.evidence_ids.map((id) => (
                  <span key={id} className="rounded-md border px-2 py-1">
                    引用 {id}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
