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

export type CandidateScore = {
  id: string;
  candidate_id: string;
  risk_score: number;
  confidence_score: number;
  risk_level: string;
  recommended_window: string | null;
  reason_codes: string[];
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

export function getCandidates() {
  return getJson<CandidateListItem[]>("/api/candidates");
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
