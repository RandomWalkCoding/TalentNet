"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { createBrowserTask, type CandidateListItem, type Company } from "@/lib/api";
import { BROWSER_TASK_TYPE_LABELS, TARGET_SITE_LABELS } from "@/lib/labels";

const TASK_TYPES = ["verify_profile", "search_candidate", "search_company_signal"];
const TARGET_SITES = ["linkedin", "maimai", "search_engine", "arxiv", "company_site"];

export function BrowserTaskForm({
  candidates,
  companies
}: {
  candidates: CandidateListItem[];
  companies: Company[];
}) {
  const router = useRouter();
  const [taskType, setTaskType] = useState("verify_profile");
  const [targetSite, setTargetSite] = useState("linkedin");
  const [candidateId, setCandidateId] = useState(candidates[0]?.id ?? "");
  const [companyId, setCompanyId] = useState(candidates[0]?.current_company_id ?? "");
  const [query, setQuery] = useState("林晨 OpenAI post-training");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await createBrowserTask({
        task_type: taskType,
        target_site: targetSite,
        query,
        candidate_id: candidateId || undefined,
        company_id: companyId || undefined
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "创建任务失败");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="rounded-lg border bg-white p-5 shadow-sm" onSubmit={onSubmit}>
      <div className="mb-4">
        <h2 className="text-lg font-semibold">新建 AI 浏览器任务</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Demo 阶段仅生成待确认的证据草稿，不批量抓取、不绕过平台权限。
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <select value={taskType} onChange={(event) => setTaskType(event.target.value)} className="rounded-md border px-3 py-2 text-sm">
          {TASK_TYPES.map((item) => (
            <option key={item} value={item}>
              {BROWSER_TASK_TYPE_LABELS[item]}
            </option>
          ))}
        </select>
        <select value={targetSite} onChange={(event) => setTargetSite(event.target.value)} className="rounded-md border px-3 py-2 text-sm">
          {TARGET_SITES.map((item) => (
            <option key={item} value={item}>
              {TARGET_SITE_LABELS[item]}
            </option>
          ))}
        </select>
        <select
          value={candidateId}
          onChange={(event) => {
            setCandidateId(event.target.value);
            const candidate = candidates.find((item) => item.id === event.target.value);
            if (candidate) setCompanyId(candidate.current_company_id);
          }}
          className="rounded-md border px-3 py-2 text-sm"
        >
          <option value="">不绑定候选人</option>
          {candidates.map((candidate) => (
            <option key={candidate.id} value={candidate.id}>
              {candidate.name} / {candidate.company_name}
            </option>
          ))}
        </select>
        <select value={companyId} onChange={(event) => setCompanyId(event.target.value)} className="rounded-md border px-3 py-2 text-sm">
          <option value="">不绑定公司</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </div>
      <textarea
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        rows={3}
        className="mt-3 w-full rounded-md border px-3 py-2 text-sm"
        placeholder="输入搜索关键词或验证任务"
      />
      <div className="mt-3 flex items-center justify-between">
        {error ? <p className="text-sm text-red-700">{error}</p> : <span />}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          <Search className="h-4 w-4" />
          {isSubmitting ? "创建中" : "创建任务"}
        </button>
      </div>
    </form>
  );
}
