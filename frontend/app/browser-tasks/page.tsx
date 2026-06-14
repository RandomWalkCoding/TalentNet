import { Search } from "lucide-react";

import { BrowserTaskActions } from "@/components/browser-task-actions";
import { BrowserTaskForm } from "@/components/browser-task-form";
import { EmptyState } from "@/components/empty-state";
import { getBrowserTasks, getCandidates, getCompanies } from "@/lib/api";
import {
  BROWSER_TASK_STATUS_LABELS,
  BROWSER_TASK_TYPE_LABELS,
  SOURCE_LABELS,
  TARGET_SITE_LABELS
} from "@/lib/labels";

export default async function BrowserTasksPage() {
  const [tasks, candidates, companies] = await Promise.all([
    getBrowserTasks(),
    getCandidates(),
    getCompanies()
  ]);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">AI 浏览器任务</p>
        <h1 className="mt-1 text-2xl font-semibold">网页证据采集任务</h1>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        当前为 Demo 辅助搜索：不批量抓取、不绕过验证码、不保存密码。证据草稿必须人工确认后才会入库。
      </div>

      <BrowserTaskForm candidates={candidates} companies={companies} />

      <div className="space-y-4">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <div key={task.id} className="rounded-lg border bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium">{task.query}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {BROWSER_TASK_TYPE_LABELS[task.task_type] ?? task.task_type} /{" "}
                    {TARGET_SITE_LABELS[task.target_site] ?? task.target_site}
                  </p>
                </div>
                <span className="rounded-md bg-muted px-2 py-1 text-xs">
                  {BROWSER_TASK_STATUS_LABELS[task.status] ?? task.status}
                </span>
              </div>
              {task.result_summary ? (
                <p className="mt-3 text-sm text-muted-foreground">{task.result_summary}</p>
              ) : null}
              {task.evidence_draft ? (
                <div className="mt-4 rounded-md border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{task.evidence_draft.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {SOURCE_LABELS[task.evidence_draft.source] ?? task.evidence_draft.source} · 置信度{" "}
                        {Math.round(task.evidence_draft.confidence * 100)}%
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6">{task.evidence_draft.summary}</p>
                  {task.evidence_draft.url ? (
                    <a
                      href={task.evidence_draft.url}
                      className="mt-3 inline-block text-sm text-primary hover:underline"
                      target="_blank"
                      rel="noreferrer"
                    >
                      查看来源
                    </a>
                  ) : null}
                </div>
              ) : null}
              <BrowserTaskActions
                taskId={task.id}
                canConfirm={task.status === "waiting_user" && Boolean(task.evidence_draft?.candidate_id)}
                canCancel={!["completed", "failed", "cancelled"].includes(task.status)}
              />
            </div>
          ))
        ) : (
          <EmptyState
            icon={Search}
            title="暂无浏览器任务"
            description="创建一个 Demo 搜索任务后，后端会生成待确认的证据草稿。"
          />
        )}
      </div>
    </section>
  );
}
