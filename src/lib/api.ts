const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("ssp-token");
}

export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem("ssp-token", token);
  else window.localStorage.removeItem("ssp-token");
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  mfaEnabled?: boolean;
  emailVerified?: boolean;
  platformRole?: string;
}

export interface LiveWebsite {
  id: string;
  organizationId: string;
  name: string;
  domain: string;
  url: string;
  category: string;
  environment: string;
  client: string;
  status: "Online" | "Degraded" | "Offline";
  statusCode: number;
  responseTimeMs: number;
  uptime24h: number;
  uptime7d: number;
  uptime30d: number;
  uptime90d: number;
  securityScore: number;
  sslStatus: "Valid" | "Expiring Soon" | "Expired";
  sslExpiryDays: number;
  sslIssuer: string;
  sslGrade: string;
  sslAuthorized?: boolean;
  sslValidFrom?: string | null;
  sslValidTo?: string | null;
  waf?: { detected: boolean; provider: string; confidence?: string };
  dns?: {
    a: string[];
    aaaa: string[];
    cname: string[];
    mx: string[];
    txt: string[];
    ns: string[];
  };
  securityHeaders?: Record<string, boolean>;
  missingHeaders?: string[];
  emailSecurity?: { hasSpf: boolean; hasDmarc: boolean };
  cookies?: { total: number; missingHttpOnly: number; missingSecure: number; missingSameSite: number };
  cors?: { allowOrigin: string | null; wildcardWithCredentials: boolean };
  serverHeader?: string | null;
  openFindings: number;
  verified: boolean;
  verifyToken: string;
  lastChecked: string;
  createdAt?: string;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { organizationId?: string } = {}
): Promise<T | null> {
  const { organizationId = "ws-agency", headers, ...rest } = options;
  const token = getAuthToken();
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        "x-organization-id": organizationId,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers || {}),
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

export async function apiRequestStrict<T>(
  path: string,
  options: RequestInit & { organizationId?: string } = {}
): Promise<ApiResult<T>> {
  const { organizationId = "ws-agency", headers, ...rest } = options;
  const token = getAuthToken();
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        "x-organization-id": organizationId,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers || {}),
      },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = Array.isArray(body?.message)
        ? body.message.join(", ")
        : body?.message || `Request failed with HTTP ${res.status}`;
      return { ok: false, status: res.status, error: msg };
    }
    return { ok: true, data: body as T };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Backend server (:4000) is offline or unreachable. Start the NestJS backend to load live data.",
    };
  }
}

export const backendApi = {
  register: (payload: { fullName: string; email: string; password: string; workspaceName?: string }) =>
    apiRequestStrict<{ accessToken: string; user: AuthUser; workspaces: any[] }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    apiRequestStrict<{ accessToken: string; user: AuthUser; workspaces: any[] }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMe: () =>
    apiRequestStrict<{ user: AuthUser; workspaces: any[]; sessions: any[]; loginHistory: any[] }>("/auth/me"),
  logout: () => apiRequestStrict<{ loggedOut: boolean }>("/auth/logout", { method: "POST" }),
  getWebsites: (orgId?: string) =>
    apiRequestStrict<{ organizationId: string; source: string; websites: LiveWebsite[] }>("/websites", {
      organizationId: orgId,
    }),
  getWebsiteById: (id: string, orgId?: string) =>
    apiRequestStrict<{ website: LiveWebsite; findings: any[] }>(`/websites/${id}`, {
      organizationId: orgId,
    }),
  addWebsite: (
    payload: { name?: string; url: string; category?: string; environment?: string },
    orgId?: string
  ) =>
    apiRequestStrict<{
      website: LiveWebsite;
      probe: any;
      level2Verification: {
        dnsTxt: { host: string; value: string };
        htmlFile: string;
      };
    }>("/websites", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  checkWebsite: (id: string, orgId?: string) =>
    apiRequestStrict<{ website: LiveWebsite; probe: any }>(`/websites/${id}/check`, {
      method: "POST",
      organizationId: orgId,
    }),
  verifyWebsite: (id: string, orgId?: string) =>
    apiRequestStrict<{
      websiteId: string;
      domain: string;
      verified: boolean;
      dnsRecordMatchedLive: boolean;
      htmlFileMatchedLive: boolean;
      expectedDnsTxt: { host: string; value: string };
      expectedHtmlFile: string;
      message: string;
    }>(`/websites/${id}/verify`, {
      method: "POST",
      organizationId: orgId,
    }),
  removeWebsite: (id: string, orgId?: string) =>
    apiRequestStrict<{ removed: boolean; websiteId: string }>(`/websites/${id}`, {
      method: "DELETE",
      organizationId: orgId,
    }),
  getDashboardSummary: (orgId?: string) =>
    apiRequestStrict<any>("/monitoring/summary", { organizationId: orgId }),
  probeUrl: (url: string) =>
    apiRequestStrict<any>("/monitoring/probe", {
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
    apiRequestStrict<any>("/security/scans", {
      method: "POST",
      body: JSON.stringify({ url, authorized, profile }),
    }),
  getHealth: () => apiRequestStrict<any>("/health"),
  enqueueAllJobs: () => apiRequestStrict<any>("/monitoring/jobs/enqueue-all", { method: "POST" }),
};
