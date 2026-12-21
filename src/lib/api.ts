const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { organizationId?: string } = {}
): Promise<T | null> {
  const { organizationId = "ws-agency", headers, ...rest } = options;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        "x-organization-id": organizationId,
        ...(headers || {}),
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    // Graceful fallback when backend server is not running locally
    return null;
  }
}

export const backendApi = {
  getWebsites: (orgId?: string) =>
    apiRequest<{ websites: any[] }>("/websites", { organizationId: orgId }),
  addWebsite: (payload: { name: string; url: string; category?: string }, orgId?: string) =>
    apiRequest<{ website: any; probe?: any; level2Verification?: any }>("/websites", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  probeUrl: (url: string) =>
    apiRequest<any>("/monitoring/probe", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),
  askAi: (question: string, orgId?: string) =>
    apiRequest<{ answer: string; evidence: string; confidence: number; actions: string[] }>("/platform/ai/ask", {
      method: "POST",
      body: JSON.stringify({ question }),
      organizationId: orgId,
    }),
  updateFindingStatus: (id: string, status: string) =>
    apiRequest(`/security/findings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  runSafeScan: (url: string, authorized: boolean, profile: "SAFE" | "DEEP" = "DEEP") =>
    apiRequest<any>("/security/scans", {
      method: "POST",
      body: JSON.stringify({ url, authorized, profile }),
    }),
  getHealth: () => apiRequest<any>("/health"),
  enqueueAllJobs: () => apiRequest<any>("/monitoring/jobs/enqueue-all", { method: "POST" }),
  verifyWebsite: (id: string) => apiRequest<any>(`/websites/${id}/verify`, { method: "POST" }),
  removeWebsite: (id: string) => apiRequest<any>(`/websites/${id}`, { method: "DELETE" }),
};
