"use client";

import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { createFeedback, type Feedback } from "@/lib/api";
import { CONTACT_CHANNEL_LABELS, OUTCOME_LABELS } from "@/lib/labels";

const OUTCOMES = [
  "contacted",
  "no_response",
  "rejected",
  "not_interested",
  "interested",
  "in_process",
  "offer_sent",
  "hired",
  "bad_prediction"
];

const CHANNELS = ["linkedin", "maimai", "email", "phone", "wechat", "other"];

export function FeedbackPanel({
  candidateId,
  feedback
}: {
  candidateId: string;
  feedback: Feedback[];
}) {
  const router = useRouter();
  const [outcome, setOutcome] = useState("contacted");
  const [contactChannel, setContactChannel] = useState("linkedin");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await createFeedback({
        candidate_id: candidateId,
        outcome,
        contact_channel: contactChannel,
        note
      });
      setNote("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "记录反馈失败");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-lg border bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">反馈闭环</h2>
      <form className="mt-4 space-y-3" onSubmit={onSubmit}>
        <div className="grid gap-3 md:grid-cols-2">
          <select
            value={outcome}
            onChange={(event) => setOutcome(event.target.value)}
            className="rounded-md border px-3 py-2 text-sm"
          >
            {OUTCOMES.map((item) => (
              <option key={item} value={item}>
                {OUTCOME_LABELS[item]}
              </option>
            ))}
          </select>
          <select
            value={contactChannel}
            onChange={(event) => setContactChannel(event.target.value)}
            className="rounded-md border px-3 py-2 text-sm"
          >
            {CHANNELS.map((item) => (
              <option key={item} value={item}>
                {CONTACT_CHANNEL_LABELS[item]}
              </option>
            ))}
          </select>
        </div>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          placeholder="记录候选人反馈、原话或判断偏差"
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        <div className="flex items-center justify-between gap-3">
          {error ? <p className="text-sm text-red-700">{error}</p> : <span />}
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? "提交中" : "记录反馈"}
          </button>
        </div>
      </form>

      <div className="mt-5 border-t pt-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-medium">反馈历史</p>
          <span className="text-sm text-muted-foreground">{feedback.length} 条</span>
        </div>
        <div className="space-y-3">
          {feedback.length > 0 ? (
            feedback.map((item) => (
              <div key={item.id} className="rounded-md border p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{OUTCOME_LABELS[item.outcome] ?? item.outcome}</p>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleString("zh-CN")}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.contact_channel
                    ? CONTACT_CHANNEL_LABELS[item.contact_channel] ?? item.contact_channel
                    : "未记录渠道"}
                </p>
                {item.note ? <p className="mt-2 leading-6">{item.note}</p> : null}
              </div>
            ))
          ) : (
            <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
              暂无反馈。触达候选人后在这里补全 Outcome。
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
