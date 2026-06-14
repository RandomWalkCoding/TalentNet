"use client";

import { Crosshair } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { addCandidateToPool } from "@/lib/api";

export function AddToPoolButton({ candidateId }: { candidateId: string }) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onAdd() {
    setIsAdding(true);
    setMessage(null);
    try {
      await addCandidateToPool(candidateId);
      setMessage("已加入人才猎场");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "加入失败");
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={onAdd}
        disabled={isAdding}
        className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Crosshair className="h-4 w-4" />
        {isAdding ? "加入中" : "加入人才猎场"}
      </button>
      {message ? <p className="text-xs text-muted-foreground">{message}</p> : null}
    </div>
  );
}
