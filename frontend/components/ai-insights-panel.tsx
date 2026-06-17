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
    if (isLoading) return;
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
    <div className="tn-surface rounded-lg">
      <div className="grid gap-4 border-b border-border px-5 py-4 md:grid-cols-[1fr_auto]">
        <div>
          <h2 className="font-black">AI 时机诊断</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            后端生成结构化解释和可编辑开场白，不自动发送。
          </p>
        </div>
        <button type="button" onClick={onGenerate} disabled={isLoading} className="tn-button tn-button-primary">
          <Brain className="h-4 w-4" />
          {isLoading ? "生成中" : "生成建议"}
        </button>
      </div>

      <div className="grid gap-4 p-5">
        {error ? <p className="text-sm font-semibold text-red-700">{error}</p> : null}

        {summary ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-md border bg-muted/40 p-4">
              <p className="font-black">证据摘要</p>
              <p className="mt-2 text-sm leading-7">{summary.summary}</p>
            </div>
            <div className="rounded-md border bg-muted/40 p-4">
              <p className="font-black">风险解释</p>
              <p className="mt-2 text-sm leading-7">{summary.risk_explanation}</p>
            </div>
          </div>
        ) : (
          <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
            点击生成建议后，后端会返回摘要、风险解释和 3 个可编辑触达话术。
          </p>
        )}

        {summary?.conflict_notes.length ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            {summary.conflict_notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        ) : null}

        {outreach ? (
          <div className="grid gap-4">
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-950">
              {outreach.compliance_note}
            </div>
            {outreach.variants.map((variant, index) => (
              <div key={variant.tone} className="rounded-md border bg-white p-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="font-black">{variant.tone}</p>
                  <button
                    type="button"
                    onClick={() => copyMessage(index)}
                    className="tn-button tn-button-secondary min-h-8 px-2 py-1"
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
                  className="tn-field leading-7"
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
    </div>
  );
}
