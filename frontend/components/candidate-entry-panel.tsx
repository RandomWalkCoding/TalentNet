"use client";

import { FileUp, Plus, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  createCandidate,
  importCandidatesCsv,
  type CandidateImportResult,
  type Company
} from "@/lib/api";

export function CandidateEntryPanel({ companies }: { companies: Company[] }) {
  const router = useRouter();
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [domain, setDomain] = useState("");
  const [profileSummary, setProfileSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<CandidateImportResult | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await createCandidate({
        name,
        current_company_id: companyId,
        title,
        department: department || null,
        location: location || null,
        domain: domain || null,
        profile_summary: profileSummary || null
      });
      setName("");
      setTitle("");
      setDepartment("");
      setLocation("");
      setDomain("");
      setProfileSummary("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "新建候选人失败");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function onImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || isImporting) return;
    setIsImporting(true);
    setError(null);
    setImportResult(null);
    try {
      const result = await importCandidatesCsv(file);
      setImportResult(result);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "导入失败");
    } finally {
      setIsImporting(false);
      event.target.value = "";
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
      <form className="tn-surface rounded-lg p-5" onSubmit={onSubmit}>
        <div className="mb-4 flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-primary" />
          <h2 className="font-black">新建候选人</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <input value={name} onChange={(event) => setName(event.target.value)} className="tn-field" placeholder="姓名" required />
          <select value={companyId} onChange={(event) => setCompanyId(event.target.value)} className="tn-field" required>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
          <input value={title} onChange={(event) => setTitle(event.target.value)} className="tn-field" placeholder="岗位" required />
          <input value={department} onChange={(event) => setDepartment(event.target.value)} className="tn-field" placeholder="部门" />
          <input value={domain} onChange={(event) => setDomain(event.target.value)} className="tn-field" placeholder="方向" />
          <input value={location} onChange={(event) => setLocation(event.target.value)} className="tn-field" placeholder="地区" />
        </div>
        <textarea
          value={profileSummary}
          onChange={(event) => setProfileSummary(event.target.value)}
          rows={3}
          className="tn-field mt-3"
          placeholder="档案摘要，可选"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {error ? <p className="text-sm font-semibold text-red-700">{error}</p> : <span />}
          <button type="submit" disabled={isSubmitting || !companyId} className="tn-button tn-button-primary">
            <Plus className="h-4 w-4" />
            {isSubmitting ? "创建中" : "创建候选人"}
          </button>
        </div>
      </form>

      <div className="tn-surface rounded-lg p-5">
        <div className="mb-4 flex items-center gap-2">
          <FileUp className="h-4 w-4 text-primary" />
          <h2 className="font-black">CSV 导入</h2>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          支持列：name, company_name, industry, title, department, location, domain, profile_summary。
        </p>
        <label className="tn-button tn-button-secondary mt-4 w-fit">
          <FileUp className="h-4 w-4" />
          {isImporting ? "导入中" : "选择 CSV"}
          <input type="file" accept=".csv,text/csv" onChange={onImport} className="hidden" />
        </label>
        {importResult ? (
          <div className="mt-4 rounded-md border bg-white p-3 text-sm leading-6">
            <p className="font-black">导入完成</p>
            <p>新增 {importResult.created_count} 条，重复 {importResult.duplicate_count} 条，失败 {importResult.failed_count} 条。</p>
            {importResult.errors.map((item) => (
              <p key={item} className="text-red-700">{item}</p>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
