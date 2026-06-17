const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

export type Company = {
  id: string;
  name: string;
  industry: string;
  website: string | null;
  monitor_status: string;
  last_scanned_at: string | null;
  candidate_count: number;
  high_risk_count: number;
};

export type CompanyCreate = {
  name: string;
  industry: string;
  website?: string | null;
  monitor_status?: string;
};

export type CandidateListItem = {
  id: string;
  name: string;
  current_company_id: string;
  company_name: string;
  title: string;
  department: string | null;
  location: string | null;
  domain: string | null;
  follow_status: string;
  risk_level: string | null;
  risk_score: number | null;
  confidence_score: number | null;
};

export type CandidateCreate = {
  name: string;
  current_company_id: string;
  title: string;
  department?: string | null;
  location?: string | null;
  domain?: string | null;
  profile_summary?: string | null;
  source_type?: string;
  follow_status?: string;
};

export type CandidateImportResult = {
  created_count: number;
  duplicate_count: number;
  failed_count: number;
  created_candidate_ids: string[];
  errors: string[];
};

export type Evidence = {
  id: string;
  candidate_id: string;
  company_id: string | null;
  source: string;
  title: string;
  url: string | null;
  screenshot_path: string | null;
  observed_at: string;
  event_time: string | null;
  summary: string;
  confidence: number;
  confirmed_by_user: boolean;
};

export type EvidenceCreate = {
  candidate_id: string;
  company_id?: string | null;
  source: string;
  title: string;
  url?: string | null;
  screenshot_path?: string | null;
  summary: string;
  raw_text?: string | null;
  confidence: number;
  confirmed_by_user?: boolean;
};

export type EvidenceDraftUpdate = Partial<Omit<EvidenceDraft, "candidate_id" | "company_id">> & {
  candidate_id?: string | null;
  company_id?: string | null;
};

export type CandidateScore = {
  id: string;
  candidate_id: string;
  risk_score: number;
  confidence_score: number;
  risk_level: string;
  recommended_window: string | null;
  reason_codes: string[];
  input_snapshot: {
    evidence_count?: number;
    confirmed_count?: number;
    unconfirmed_count?: number;
    fresh_count?: number;
    stale_count?: number;
    avg_confidence?: number;
    source_weight_total?: number;
    features?: Array<{
      code: string;
      weight: number;
      confidence_weight: number;
      summary: string;
      evidence_ids: string[];
    }>;
    evidence?: Array<{
      id: string;
      source: string;
      source_weight: number;
      confidence: number;
      confirmed_by_user: boolean;
      age_days: number;
      is_fresh: boolean;
      title: string;
    }>;
  };
  explanation: string | null;
  limitations: string[];
  model_version: string;
  created_at: string;
};

export type CandidateDetail = {
  id: string;
  name: string;
  current_company_id: string;
  company_name: string;
  title: string;
  department: string | null;
  location: string | null;
  domain: string | null;
  profile_summary: string | null;
  source_type: string;
  follow_status: string;
  created_at: string;
  updated_at: string;
  latest_score: CandidateScore | null;
  evidence: Evidence[];
};

export type TalentPoolItem = {
  id: string;
  candidate_id: string;
  candidate_name: string;
  company_id: string;
  company_name: string;
  title: string;
  department: string | null;
  domain: string | null;
  location: string | null;
  priority: string;
  status: string;
  note: string | null;
  risk_level: string | null;
  risk_score: number | null;
  confidence_score: number | null;
  recommended_window: string | null;
  added_at: string;
};

export type TalentPoolUpdate = {
  priority?: string;
  status?: string;
  note?: string;
};

export type Feedback = {
  id: string;
  candidate_id: string;
  user_id: string | null;
  outcome: string;
  contact_channel: string | null;
  note: string | null;
  contacted_at: string | null;
  created_at: string;
};

export type FeedbackCreate = {
  candidate_id: string;
  outcome: string;
  contact_channel?: string;
  note?: string;
};

export type EvidenceDraft = {
  candidate_id: string | null;
  company_id: string | null;
  source: string;
  title: string;
  url: string | null;
  screenshot_path: string | null;
  summary: string;
  raw_text: string | null;
  confidence: number;
};

export type BrowserTask = {
  id: string;
  user_id: string | null;
  task_type: string;
  query: string;
  target_site: string;
  status: string;
  result_summary: string | null;
  evidence_draft: EvidenceDraft | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
};

export type BrowserTaskCreate = {
  task_type: string;
  query: string;
  target_site: string;
  candidate_id?: string;
  company_id?: string;
};

export type AISummary = {
  candidate_id: string;
  summary: string;
  risk_explanation: string;
  conflict_notes: string[];
  cited_evidence_ids: string[];
  limitations: string[];
  model_provider: string;
  model_name: string;
  used_fallback: boolean;
};

export type OutreachVariant = {
  tone: string;
  message: string;
  evidence_ids: string[];
};

export type OutreachResponse = {
  candidate_id: string;
  variants: OutreachVariant[];
  compliance_note: string;
  model_provider: string;
  model_name: string;
  used_fallback: boolean;
};

export type LLMStatus = {
  provider: string;
  model: string;
  configured: boolean;
  base_url: string | null;
  fallback_model: string;
};

export type MetricCard = {
  key: string;
  label: string;
  value: number;
  display_value: string;
  description: string;
};

export type FunnelStep = {
  key: string;
  label: string;
  count: number;
};

export type TrendPoint = {
  label: string;
  high_risk: number;
  in_pool: number;
  contacted: number;
};

export type AnalyticsSummary = {
  metrics: MetricCard[];
  funnel: FunnelStep[];
  trend: TrendPoint[];
};

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${path}`);
  }

  return response.json() as Promise<T>;
}

export async function getHealth(): Promise<{ ok: boolean; payload: unknown }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      cache: "no-store"
    });

    const payload = await response.json();
    return {
      ok: response.ok,
      payload
    };
  } catch (error) {
    return {
      ok: false,
      payload: {
        error: {
          code: "BACKEND_UNAVAILABLE",
          message: "Backend health endpoint is not reachable.",
          details: {
            message: error instanceof Error ? error.message : "Unknown error"
          }
        }
      }
    };
  }
}

export function getCompanies() {
  return getJson<Company[]>("/api/companies");
}

export async function createCompany(payload: CompanyCreate): Promise<Company> {
  const response = await fetch(`${API_BASE_URL}/api/companies`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} create company`);
  }
  return response.json() as Promise<Company>;
}

export function getCandidates() {
  return getJson<CandidateListItem[]>("/api/candidates");
}

export async function createCandidate(payload: CandidateCreate): Promise<CandidateDetail> {
  const response = await fetch(`${API_BASE_URL}/api/candidates`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} create candidate`);
  }
  return response.json() as Promise<CandidateDetail>;
}

export async function importCandidatesCsv(file: File): Promise<CandidateImportResult> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE_URL}/api/candidates/import-csv`, {
    method: "POST",
    body: formData,
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} import candidates`);
  }
  return response.json() as Promise<CandidateImportResult>;
}

export function getCandidate(id: string) {
  return getJson<CandidateDetail>(`/api/candidates/${id}`);
}

export function getCandidateScore(id: string) {
  return getJson<CandidateScore>(`/api/candidates/${id}/score`);
}

export async function refreshCandidateScore(id: string): Promise<CandidateScore> {
  const response = await fetch(`${API_BASE_URL}/api/candidates/${id}/refresh-score`, {
    method: "POST",
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} refresh-score`);
  }

  return response.json() as Promise<CandidateScore>;
}

export function getEvidence(candidateId: string) {
  return getJson<Evidence[]>(`/api/evidence?candidate_id=${candidateId}`);
}

export async function createEvidence(payload: EvidenceCreate): Promise<Evidence> {
  const response = await fetch(`${API_BASE_URL}/api/evidence`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} create evidence`);
  }
  return response.json() as Promise<Evidence>;
}

export async function confirmEvidence(evidenceId: string): Promise<Evidence> {
  const response = await fetch(`${API_BASE_URL}/api/evidence/${evidenceId}/confirm`, {
    method: "POST",
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} confirm evidence`);
  }
  return response.json() as Promise<Evidence>;
}

export function getTalentPool(params?: {
  company_id?: string;
  risk_level?: string;
  status?: string;
  pending_feedback?: boolean;
}) {
  const search = new URLSearchParams();
  if (params?.company_id) search.set("company_id", params.company_id);
  if (params?.risk_level) search.set("risk_level", params.risk_level);
  if (params?.status) search.set("status", params.status);
  if (params?.pending_feedback) search.set("pending_feedback", "true");
  const query = search.toString();
  return getJson<TalentPoolItem[]>(`/api/talent-pool${query ? `?${query}` : ""}`);
}

export async function addCandidateToPool(candidateId: string): Promise<TalentPoolItem> {
  const response = await fetch(`${API_BASE_URL}/api/candidates/${candidateId}/add-to-pool`, {
    method: "POST",
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} add-to-pool`);
  }
  return response.json() as Promise<TalentPoolItem>;
}

export async function updateTalentPoolItem(
  itemId: string,
  payload: TalentPoolUpdate
): Promise<TalentPoolItem> {
  const response = await fetch(`${API_BASE_URL}/api/talent-pool/${itemId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} update talent pool`);
  }
  return response.json() as Promise<TalentPoolItem>;
}

export async function deleteTalentPoolItem(itemId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/talent-pool/${itemId}`, {
    method: "DELETE",
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} delete talent pool`);
  }
}

export function getFeedback(candidateId: string) {
  return getJson<Feedback[]>(`/api/feedback?candidate_id=${candidateId}`);
}

export async function createFeedback(payload: FeedbackCreate): Promise<Feedback> {
  const response = await fetch(`${API_BASE_URL}/api/feedback`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} create feedback`);
  }
  return response.json() as Promise<Feedback>;
}

export function getBrowserTasks() {
  return getJson<BrowserTask[]>("/api/browser-tasks");
}

export async function createBrowserTask(payload: BrowserTaskCreate): Promise<BrowserTask> {
  const response = await fetch(`${API_BASE_URL}/api/browser-tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} create browser task`);
  }
  return response.json() as Promise<BrowserTask>;
}

export async function cancelBrowserTask(taskId: string): Promise<BrowserTask> {
  const response = await fetch(`${API_BASE_URL}/api/browser-tasks/${taskId}/cancel`, {
    method: "POST",
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} cancel browser task`);
  }
  return response.json() as Promise<BrowserTask>;
}

export async function confirmBrowserTaskEvidence(taskId: string): Promise<Evidence> {
  const response = await fetch(`${API_BASE_URL}/api/browser-tasks/${taskId}/confirm-evidence`, {
    method: "POST",
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} confirm evidence`);
  }
  return response.json() as Promise<Evidence>;
}

export async function updateBrowserTaskEvidenceDraft(
  taskId: string,
  payload: EvidenceDraftUpdate
): Promise<BrowserTask> {
  const response = await fetch(`${API_BASE_URL}/api/browser-tasks/${taskId}/evidence-draft`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} update evidence draft`);
  }
  return response.json() as Promise<BrowserTask>;
}

export async function generateSummary(candidateId: string): Promise<AISummary> {
  const response = await fetch(`${API_BASE_URL}/api/candidates/${candidateId}/generate-summary`, {
    method: "POST",
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} generate summary`);
  }
  return response.json() as Promise<AISummary>;
}

export function getLLMStatus() {
  return getJson<LLMStatus>("/api/llm/status");
}

export async function generateOutreach(candidateId: string): Promise<OutreachResponse> {
  const response = await fetch(`${API_BASE_URL}/api/candidates/${candidateId}/generate-outreach`, {
    method: "POST",
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} generate outreach`);
  }
  return response.json() as Promise<OutreachResponse>;
}

export function getAnalyticsSummary() {
  return getJson<AnalyticsSummary>("/api/analytics/summary");
}
