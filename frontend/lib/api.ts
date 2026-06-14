const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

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
