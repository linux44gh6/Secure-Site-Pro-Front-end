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
  getUptimeOverview: (orgId?: string) =>
    apiRequestStrict<{
      source: string;
      totalChecks: number;
      monitors: any[];
      chartData: { time: string; responseMs: number; domain: string; isUp: boolean }[];
    }>("/monitoring/uptime", { organizationId: orgId }),
  getPerformanceHistory: (orgId?: string) =>
    apiRequestStrict<{ source: string; websites: any[] }>("/monitoring/performance", {
      organizationId: orgId,
    }),
  runPerformanceCheck: (payload: { url?: string; websiteId?: string }, orgId?: string) =>
    apiRequestStrict<any>("/monitoring/performance", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  runSeoAudit: (payload: { url?: string; websiteId?: string }, orgId?: string) =>
    apiRequestStrict<any>("/monitoring/seo", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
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
  getFindings: (orgId?: string) =>
    apiRequestStrict<{ source: string; workspaceSecurityScore: number; websiteCount: number; findings: any[] }>(
      "/security/findings",
      { organizationId: orgId }
    ),
  updateFindingStatus: (id: string, status: string, orgId?: string) =>
    apiRequestStrict<{ updated: boolean; finding: any }>(`/security/findings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      organizationId: orgId,
    }),
  getMalwareBaselines: (orgId?: string) =>
    apiRequestStrict<{ source: string; trackedFiles: number; driftedFiles: number; baselines: any[] }>(
      "/security/malware",
      { organizationId: orgId }
    ),
  getChanges: (orgId?: string) =>
    apiRequestStrict<{ source: string; changes: any[] }>("/security/changes", {
      organizationId: orgId,
    }),
  captureChangeSnapshot: (websiteId: string, orgId?: string) =>
    apiRequestStrict<{ captured: boolean; changed: boolean; snapshot: any }>("/security/changes/snapshot", {
      method: "POST",
      body: JSON.stringify({ websiteId }),
      organizationId: orgId,
    }),
  updateChangeStatus: (id: string, status: string, orgId?: string) =>
    apiRequestStrict(`/security/changes/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      organizationId: orgId,
    }),
  checkReputation: (domain: string, orgId?: string) =>
    apiRequestStrict<any>(`/security/reputation?domain=${encodeURIComponent(domain)}`, {
      organizationId: orgId,
    }),
  runSafeScan: (url: string, authorized: boolean, profile: "SAFE" | "DEEP" = "DEEP", orgId?: string) =>
    apiRequestStrict<any>("/security/scans", {
      method: "POST",
      body: JSON.stringify({ url, authorized, profile }),
      organizationId: orgId,
    }),
  getIncidents: (orgId?: string) =>
    apiRequestStrict<{ source: string; incidents: any[] }>("/operations/incidents", {
      organizationId: orgId,
    }),
  createIncident: (
    payload: { title: string; website: string; severity?: string; summary?: string },
    orgId?: string
  ) =>
    apiRequestStrict<{ incident: any }>("/operations/incidents", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  updateIncidentStage: (id: string, stage: string, orgId?: string) =>
    apiRequestStrict<{ updated: boolean; incident: any }>(`/operations/incidents/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ stage }),
      organizationId: orgId,
    }),
  deleteIncident: (id: string, orgId?: string) =>
    apiRequestStrict(`/operations/incidents/${id}`, {
      method: "DELETE",
      organizationId: orgId,
    }),
  sendTestWebhook: (webhookUrl: string, message?: string, orgId?: string) =>
    apiRequestStrict<{ delivered: boolean; statusCode: number; target: string; sentAt: string }>(
      "/operations/alerts/test-webhook",
      {
        method: "POST",
        body: JSON.stringify({ webhookUrl, message }),
        organizationId: orgId,
      }
    ),
  getApiMonitors: (orgId?: string) =>
    apiRequestStrict<{ source: string; monitors: any[] }>("/operations/api-monitors", {
      organizationId: orgId,
    }),
  createApiMonitor: (
    payload: { name: string; endpoint: string; method?: string; environment?: string; expectedStatus?: number },
    orgId?: string
  ) =>
    apiRequestStrict<{ monitor: any; liveTest: any }>("/operations/api-monitors", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  testStoredApiMonitor: (id: string, orgId?: string) =>
    apiRequestStrict<{ monitor: any; liveTest: any }>(`/operations/api-monitors/${id}/test`, {
      method: "POST",
      organizationId: orgId,
    }),
  deleteApiMonitor: (id: string, orgId?: string) =>
    apiRequestStrict(`/operations/api-monitors/${id}`, {
      method: "DELETE",
      organizationId: orgId,
    }),
  discoverOpenApi: (
    payload: { url?: string; rawJson?: string; baseUrl?: string },
    orgId?: string
  ) =>
    apiRequestStrict<{
      specUrl?: string;
      title: string;
      version: string;
      baseUrl: string;
      totalFound: number;
      endpoints: { name: string; method: string; endpoint: string; path: string; tag: string }[];
    }>("/operations/api-monitors/discover", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  bulkImportApiMonitors: (
    endpoints: { name: string; endpoint: string; method?: string; expectedStatus?: number }[],
    orgId?: string
  ) =>
    apiRequestStrict<{ importedCount: number; skippedDuplicates: number }>("/operations/api-monitors/bulk", {
      method: "POST",
      body: JSON.stringify({ endpoints }),
      organizationId: orgId,
    }),
  getClients: (orgId?: string) =>
    apiRequestStrict<{ source: string; clients: any[] }>("/agency/clients", { organizationId: orgId }),
  registerClient: (
    payload: { name: string; company: string; email: string; country?: string; notes?: string },
    orgId?: string
  ) =>
    apiRequestStrict<{ client: any }>("/agency/clients", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  deleteClient: (id: string, orgId?: string) =>
    apiRequestStrict(`/agency/clients/${id}`, { method: "DELETE", organizationId: orgId }),
  getWhiteLabel: (orgId?: string) =>
    apiRequestStrict<{ source: string; config: any }>("/agency/white-label", { organizationId: orgId }),
  updateWhiteLabel: (
    payload: { brandName: string; customDomain?: string; primaryColor?: string; hideBranding?: boolean },
    orgId?: string
  ) =>
    apiRequestStrict<{ updated: boolean; config: any }>("/agency/white-label", {
      method: "PUT",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  getStatusPages: (orgId?: string) =>
    apiRequestStrict<{ source: string; pages: any[] }>("/agency/status-pages", { organizationId: orgId }),
  createStatusPage: (
    payload: { title: string; customDomain?: string; visibility?: string },
    orgId?: string
  ) =>
    apiRequestStrict<{ page: any }>("/agency/status-pages", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  deleteStatusPage: (id: string, orgId?: string) =>
    apiRequestStrict(`/agency/status-pages/${id}`, { method: "DELETE", organizationId: orgId }),
  getTeamMembers: (orgId?: string) =>
    apiRequestStrict<{ source: string; members: any[] }>("/agency/team", { organizationId: orgId }),
  inviteTeamMember: (payload: { email: string; role: string; fullName?: string }, orgId?: string) =>
    apiRequestStrict<{ member: any }>("/agency/team/invite", {
      method: "POST",
      body: JSON.stringify(payload),
      organizationId: orgId,
    }),
  removeTeamMember: (id: string, orgId?: string) =>
    apiRequestStrict(`/agency/team/${id}`, { method: "DELETE", organizationId: orgId }),
  getAuditLogs: (orgId?: string) =>
    apiRequestStrict<{ source: string; retentionDays: number; immutable: boolean; logs: any[] }>(
      "/platform/audit-logs",
      { organizationId: orgId }
    ),
  getApiKeys: (orgId?: string) =>
    apiRequestStrict<{ source: string; apiKeys: any[] }>("/platform/developer/api-keys", {
      organizationId: orgId,
    }),
  generateApiKey: (name: string, scopes: string[], orgId?: string) =>
    apiRequestStrict<{ apiKey: any; secretOnce: string }>("/platform/developer/api-keys", {
      method: "POST",
      body: JSON.stringify({ name, scopes }),
      organizationId: orgId,
    }),
  revokeApiKey: (id: string, orgId?: string) =>
    apiRequestStrict(`/platform/developer/api-keys/${id}`, {
      method: "DELETE",
      organizationId: orgId,
    }),
  testSignedWebhook: (url: string, orgId?: string) =>
    apiRequestStrict<{ targetUrl: string; signature: string; delivered: boolean; httpStatus: number }>(
      "/platform/developer/webhooks/test",
      {
        method: "POST",
        body: JSON.stringify({ url }),
        organizationId: orgId,
      }
    ),
  getSupportTickets: (orgId?: string) =>
    apiRequestStrict<{ source: string; tickets: any[] }>("/platform/support", {
      organizationId: orgId,
    }),
  createSupportTicket: (subject: string, priority: string, orgId?: string) =>
    apiRequestStrict<{ ticket: any }>("/platform/support", {
      method: "POST",
      body: JSON.stringify({ subject, priority }),
      organizationId: orgId,
    }),
  deleteSupportTicket: (id: string, orgId?: string) =>
    apiRequestStrict(`/platform/support/${id}`, {
      method: "DELETE",
      organizationId: orgId,
    }),
  exportReport: (type: string, orgId?: string) =>
    apiRequestStrict<any>(`/platform/reports/export?type=${encodeURIComponent(type)}`, {
      organizationId: orgId,
    }),
  getAdminOverview: () => apiRequestStrict<any>("/platform/admin/overview"),
  getAdminUsers: () => apiRequestStrict<{ source: string; users: any[] }>("/platform/admin/users"),
  toggleAdminUserStatus: (id: string) =>
    apiRequestStrict<{ updated: boolean; status: string }>(`/platform/admin/users/${id}/toggle`, {
      method: "PATCH",
    }),
  checkPasswordLeak: (password: string) =>
    apiRequestStrict<{
      source: string;
      prefixSent: string;
      leaked: boolean;
      occurrences: number;
      checkedAt: string;
    }>("/nextgen/dark-web/check-password", {
      method: "POST",
      body: JSON.stringify({ password }),
    }),
  checkEmailBreach: (email: string) =>
    apiRequestStrict<{
      source: string;
      email: string;
      breached: boolean;
      breaches: string[];
      breachDetails: {
        name: string;
        date: string;
        exposedData: string;
        industry: string | null;
        domain: string | null;
        details: string | null;
      }[];
      checkedAt: string;
    }>(`/nextgen/dark-web/check-email?email=${encodeURIComponent(email)}`),
  checkDomainBreaches: (domain: string) =>
    apiRequestStrict<{
      source: string;
      domain: string;
      breached: boolean;
      breachCount: number;
      totalExposedRecords: number;
      breaches: {
        name: string;
        domain: string;
        breachDate: string;
        pwnCount: number;
        dataClasses: string[];
        isVerified: boolean;
        isSensitive: boolean;
      }[];
      note: string;
      checkedAt: string;
    }>(`/nextgen/dark-web/check-domain?domain=${encodeURIComponent(domain)}`),
  scanDomainExposure: (url: string) =>
    apiRequestStrict<{
      domain: string;
      origin: string;
      riskLevel: string;
      exposedCount: number;
      totalPathsChecked: number;
      checks: {
        path: string;
        label: string;
        severity: string;
        statusCode: number;
        contentType: string;
        exposed: boolean;
        present?: boolean;
      }[];
      scannedAt: string;
    }>("/nextgen/dark-web/scan-domain", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),
  runVerifiedBreachWatch: (orgId?: string) =>
    apiRequestStrict<{
      schedule: string;
      checkedDomains: number;
      newAlertsTriggered: number;
      results: { domain: string; breachCount: number; newIncidents: number; status: string }[];
      checkedAt: string;
    }>("/monitoring/breach-watch/run", {
      method: "POST",
      organizationId: orgId,
    }),
  getHealth: () => apiRequestStrict<any>("/health"),
  enqueueAllJobs: () => apiRequestStrict<any>("/monitoring/jobs/enqueue-all", { method: "POST" }),
};
