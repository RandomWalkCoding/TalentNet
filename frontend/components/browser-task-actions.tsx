"use client";

import { Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { cancelBrowserTask, confirmBrowserTaskEvidence } from "@/lib/api";

export function BrowserTaskActions({
  taskId,
  canConfirm,
  canCancel
}: {
  taskId: string;
  canConfirm: boolean;
  canCancel: boolean;
}) {
  const router = useRouter();
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onConfirm() {
    if (isWorking) return;
    setIsWorking(true);
    setError(null);
    try {
      await confirmBrowserTaskEvidence(taskId);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "确认证据失败");
    } finally {
      setIsWorking(false);
    }
  }

  async function onCancel() {
    if (isWorking) return;
    setIsWorking(true);
    setError(null);
    try {
      await cancelBrowserTask(taskId);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "取消任务失败");
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {canConfirm ? (
        <button
          type="button"
          onClick={onConfirm}
          disabled={isWorking}
          className="tn-button tn-button-primary"
        >
          <Check className="h-4 w-4" />
          确认入库
        </button>
      ) : null}
      {canCancel ? (
        <button
          type="button"
          onClick={onCancel}
          disabled={isWorking}
          className="tn-button tn-button-secondary"
        >
          <X className="h-4 w-4" />
          取消
        </button>
      ) : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
