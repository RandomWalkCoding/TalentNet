"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { createFeedback } from "@/lib/api";
import { OUTCOME_LABELS } from "@/lib/labels";

const QUICK_OUTCOMES = ["contacted", "no_response", "interested", "bad_prediction"];

export function QuickFeedbackControl({ candidateId }: { candidateId: string }) {
  const router = useRouter();
  const [outcome, setOutcome] = useState("contacted");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit() {
    setIsSubmitting(true);
    try {
      await createFeedback({
        candidate_id: candidateId,
        outcome,
        contact_channel: "linkedin",
        note: "人才猎场快速反馈"
      });
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={outcome}
        onChange={(event) => setOutcome(event.target.value)}
        className="rounded-md border bg-white px-2 py-1 text-sm"
      >
        {QUICK_OUTCOMES.map((item) => (
          <option key={item} value={item}>
            {OUTCOME_LABELS[item]}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={isSubmitting}
        onClick={onSubmit}
        className="rounded-md border px-2 py-1 text-sm hover:bg-muted disabled:opacity-60"
      >
        记录
      </button>
    </div>
  );
}
