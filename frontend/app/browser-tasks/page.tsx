import { Search } from "lucide-react";

import { BrowserTaskActions } from "@/components/browser-task-actions";
import { BrowserTaskDraftEditor } from "@/components/browser-task-draft-editor";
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
    <section className="tn-page">
      <div className="tn-page-header">
        <p className="tn-kicker">AI 网页搜索任务</p>
        <h1 className="tn-title">网页证据采集任务</h1>
        <p className="tn-copy">
          Demo 阶段只生成待确认的证据草稿。不批量抓取，不绕过验证码，不保存平台密码。
        </p>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-semibold leading-6 text-amber-950">
        所有网页结果必须人工确认后才会入库。后端负责任务编排、草稿保存和状态流转，前端只提交任务和确认结果。
      </div>

      <BrowserTaskForm candidates={candidates} companies={companies} />

      <div className="grid gap-4">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <article key={task.id} className="tn-surface rounded-lg">
              <div className="grid gap-4 border-b border-border px-5 py-4 lg:grid-cols-[1fr_auto]">
                <div>
                  <h2 className="font-black">{task.query}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {BROWSER_TASK_TYPE_LABELS[task.task_type] ?? task.task_type} /{" "}
                    {TARGET_SITE_LABELS[task.target_site] ?? task.target_site}
                  </p>
                </div>
                <span className="h-fit rounded-md border bg-white px-2 py-1 text-xs font-black text-muted-foreground">
                  {BROWSER_TASK_STATUS_LABELS[task.status] ?? task.status}
                </span>
              </div>

              <div className="px-5 py-4">
                {task.result_summary ? (
                  <p className="text-sm font-semibold text-muted-foreground">{task.result_summary}</p>
                ) : null}

                {task.evidence_draft ? (
                  <div className="mt-4 rounded-md border border-border bg-muted/40 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-black">{task.evidence_draft.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {SOURCE_LABELS[task.evidence_draft.source] ?? task.evidence_draft.source} / 置信度{" "}
                          {Math.round(task.evidence_draft.confidence * 100)}%
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-7">{task.evidence_draft.summary}</p>
                    {task.evidence_draft.url ? (
                      <a
                        href={task.evidence_draft.url}
                        className="tn-link mt-3 inline-block text-sm"
                        target="_blank"
                        rel="noreferrer"
                      >
                        查看来源
                      </a>
                    ) : null}
                    {task.status === "waiting_user" ? (
                      <BrowserTaskDraftEditor taskId={task.id} draft={task.evidence_draft} />
                    ) : null}
                  </div>
                ) : null}

                <BrowserTaskActions
                  taskId={task.id}
                  canConfirm={task.status === "waiting_user" && Boolean(task.evidence_draft?.candidate_id)}
                  canCancel={!["completed", "failed", "cancelled"].includes(task.status)}
                />
              </div>
            </article>
          ))
        ) : (
          <EmptyState
            icon={Search}
            title="暂无网页搜索任务"
            description="创建一个 Demo 搜索任务后，后端会生成待确认的证据草稿。"
          />
        )}
      </div>
    </section>
  );
}
