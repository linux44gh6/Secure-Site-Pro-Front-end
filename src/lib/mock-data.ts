export interface Workspace {
  id: string;
  name: string;
  type: "Personal" | "Agency" | "Business" | "Enterprise";
  plan: string;
  websitesCount: number;
  clientsCount: number;
  membersCount: number;
}

export interface Website {
  id: string;
  name: string;
  domain: string;
  category: string;
  client: string;
  workspaceId: string;
  status: "Online" | "Degraded" | "Offline";
  uptime24h: number;
  uptime7d: number;
  uptime30d: number;
  uptime90d: number;
  securityScore: number;
  performanceScore: number;
  sslStatus: "Valid" | "Expiring Soon" | "Expired";
  sslExpiryDays: number;
  sslIssuer: string;
  domainExpiryDays: number;
  responseTimeMs: number;
  lastChecked: string;
  verified: boolean;
  lcp: number;
  inp: number;
  cls: number;
  openFindings: number;
}

export interface SecurityFinding {
  id: string;
  title: string;
  websiteId: string;
  websiteName: string;
  domain: string;
  category: "OWASP" | "Headers" | "SSL/TLS" | "Malware" | "File Integrity" | "DNS" | "Exposed Files";
  severity: "Critical" | "High" | "Medium" | "Low" | "Informational";
  status: "Open" | "Investigating" | "Resolved" | "Accepted Risk";
  detectedAt: string;
  assignee: string;
  description: string;
  evidence: string;
  recommendation: string;
  confidence: number;
}

export interface ApiMonitor {
  id: string;
  name: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  endpoint: string;
  collection: string;
  environment: "Production" | "Staging";
  status: "Online" | "Degraded" | "Offline";
  statusCode: number;
  latencyMs: number;
  uptime: number;
  schemaValid: boolean;
  regions: string[];
  lastChecked: string;
}

export interface Incident {
  id: string;
  title: string;
  website: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  stage: "Detected" | "Alerted" | "Investigating" | "Resolved" | "Closed";
  startedAt: string;
  duration: string;
  assignee: string;
  channels: string[];
  summary: string;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  country: string;
  websitesCount: number;
  avgSecurityScore: number;
  avgUptime: number;
  status: "Active" | "Onboarding" | "Paused";
  portalEnabled: boolean;
  assignedLead: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Manager" | "Security Analyst" | "Developer" | "Viewer" | "Client";
  status: "Active" | "Invited";
  lastActive: string;
  mfaEnabled: boolean;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: "Security & DNS" | "Notifications" | "Developer" | "Billing & Cloud" | "Analytics & SEO" | "CMS";
  description: string;
  connected: boolean;
  lastSync?: string;
}

export const WORKSPACES: Workspace[] = [
  { id: "ws-agency", name: "ABC Digital Agency", type: "Agency", plan: "Agency ($49/mo)", websitesCount: 24, clientsCount: 12, membersCount: 8 },
  { id: "ws-personal", name: "Personal Workspace", type: "Personal", plan: "Pro ($19/mo)", websitesCount: 6, clientsCount: 0, membersCount: 1 },
  { id: "ws-xyz", name: "XYZ Development Agency", type: "Agency", plan: "Business ($99/mo)", websitesCount: 48, clientsCount: 20, membersCount: 14 },
  { id: "ws-ent", name: "Global Enterprise Ops", type: "Enterprise", plan: "Enterprise", websitesCount: 142, clientsCount: 35, membersCount: 32 },
];

export const WEBSITES: Website[] = [
  {
    id: "site-1",
    name: "Apex Commerce Store",
    domain: "shop.apexcommerce.io",
    category: "E-Commerce",
    client: "Apex Retail Ltd",
    workspaceId: "ws-agency",
    status: "Online",
    uptime24h: 100,
    uptime7d: 99.98,
    uptime30d: 99.96,
    uptime90d: 99.95,
    securityScore: 94,
    performanceScore: 92,
    sslStatus: "Valid",
    sslExpiryDays: 142,
    sslIssuer: "Let's Encrypt R11",
    domainExpiryDays: 290,
    responseTimeMs: 148,
    lastChecked: "24 sec ago",
    verified: true,
    lcp: 1.4,
    inp: 85,
    cls: 0.03,
    openFindings: 1,
  },
  {
    id: "site-2",
    name: "FinPulse SaaS Portal",
    domain: "app.finpulse.com",
    category: "SaaS",
    client: "FinPulse Inc.",
    workspaceId: "ws-agency",
    status: "Degraded",
    uptime24h: 98.4,
    uptime7d: 99.12,
    uptime30d: 99.64,
    uptime90d: 99.81,
    securityScore: 68,
    performanceScore: 74,
    sslStatus: "Expiring Soon",
    sslExpiryDays: 9,
    sslIssuer: "DigiCert Global G2",
    domainExpiryDays: 112,
    responseTimeMs: 642,
    lastChecked: "12 sec ago",
    verified: true,
    lcp: 3.1,
    inp: 210,
    cls: 0.14,
    openFindings: 4,
  },
  {
    id: "site-3",
    name: "Nova Health Clinic",
    domain: "novahealth.org",
    category: "Healthcare",
    client: "Nova Medical Group",
    workspaceId: "ws-agency",
    status: "Online",
    uptime24h: 100,
    uptime7d: 100,
    uptime30d: 99.99,
    uptime90d: 99.99,
    securityScore: 98,
    performanceScore: 96,
    sslStatus: "Valid",
    sslExpiryDays: 215,
    sslIssuer: "Cloudflare Inc ECC CA-3",
    domainExpiryDays: 410,
    responseTimeMs: 112,
    lastChecked: "41 sec ago",
    verified: true,
    lcp: 1.1,
    inp: 62,
    cls: 0.01,
    openFindings: 0,
  },
  {
    id: "site-4",
    name: "Orbit Logistics API Hub",
    domain: "portal.orbitlogistics.net",
    category: "Enterprise",
    client: "Orbit Freight",
    workspaceId: "ws-agency",
    status: "Offline",
    uptime24h: 91.2,
    uptime7d: 97.4,
    uptime30d: 98.9,
    uptime90d: 99.2,
    securityScore: 54,
    performanceScore: 61,
    sslStatus: "Expired",
    sslExpiryDays: -2,
    sslIssuer: "Sectigo RSA",
    domainExpiryDays: 45,
    responseTimeMs: 0,
    lastChecked: "8 sec ago",
    verified: true,
    lcp: 4.2,
    inp: 340,
    cls: 0.22,
    openFindings: 6,
  },
  {
    id: "site-5",
    name: "CloudCraft Marketing",
    domain: "cloudcraft.dev",
    category: "Marketing",
    client: "CloudCraft Labs",
    workspaceId: "ws-agency",
    status: "Online",
    uptime24h: 100,
    uptime7d: 99.95,
    uptime30d: 99.94,
    uptime90d: 99.91,
    securityScore: 89,
    performanceScore: 95,
    sslStatus: "Valid",
    sslExpiryDays: 68,
    sslIssuer: "Let's Encrypt E5",
    domainExpiryDays: 190,
    responseTimeMs: 129,
    lastChecked: "19 sec ago",
    verified: true,
    lcp: 1.3,
    inp: 74,
    cls: 0.02,
    openFindings: 1,
  },
  {
    id: "site-6",
    name: "Lumina Studio Portfolio",
    domain: "luminastudio.design",
    category: "Agency",
    client: "Lumina Creative",
    workspaceId: "ws-agency",
    status: "Online",
    uptime24h: 100,
    uptime7d: 100,
    uptime30d: 99.97,
    uptime90d: 99.96,
    securityScore: 91,
    performanceScore: 88,
    sslStatus: "Valid",
    sslExpiryDays: 84,
    sslIssuer: "Google Trust Services",
    domainExpiryDays: 320,
    responseTimeMs: 176,
    lastChecked: "33 sec ago",
    verified: true,
    lcp: 1.8,
    inp: 96,
    cls: 0.04,
    openFindings: 2,
  },
];

export const SECURITY_FINDINGS: SecurityFinding[] = [
  {
    id: "FND-1042",
    title: "Exposed .env Configuration File Accessible via Public HTTP",
    websiteId: "site-4",
    websiteName: "Orbit Logistics API Hub",
    domain: "portal.orbitlogistics.net",
    category: "Exposed Files",
    severity: "Critical",
    status: "Open",
    detectedAt: "14 mins ago",
    assignee: "Sarah Chen",
    description: "An environment configuration file containing sensitive database and third-party API keys is publicly readable at /.env.",
    evidence: "HTTP/2 200 OK — GET https://portal.orbitlogistics.net/.env returned 1,428 bytes matching pattern DB_PASSWORD=***",
    recommendation: "Immediately block access to dotfiles in Nginx/Apache config, rotate all exposed credentials, and remove .env from the web root.",
    confidence: 99,
  },
  {
    id: "FND-1041",
    title: "Reflected XSS Vulnerability in Search Query Parameter",
    websiteId: "site-2",
    websiteName: "FinPulse SaaS Portal",
    domain: "app.finpulse.com",
    category: "OWASP",
    severity: "Critical",
    status: "Investigating",
    detectedAt: "2 hours ago",
    assignee: "Marcus Vance",
    description: "Unsanitized user input in the `q` parameter is reflected directly into the DOM without HTML entity encoding.",
    evidence: "Safe probe payload reflected unencoded in response body at /search?q=securesitepro_probe_%3Ctest%3E",
    recommendation: "Implement strict output encoding, enforce a strong Content-Security-Policy (CSP), and sanitize query inputs.",
    confidence: 96,
  },
  {
    id: "FND-1039",
    title: "SSL/TLS Certificate Expired & Weak TLS 1.1 Protocol Enabled",
    websiteId: "site-4",
    websiteName: "Orbit Logistics API Hub",
    domain: "portal.orbitlogistics.net",
    category: "SSL/TLS",
    severity: "High",
    status: "Open",
    detectedAt: "5 hours ago",
    assignee: "Sarah Chen",
    description: "The TLS certificate expired 2 days ago and the server still negotiates deprecated TLS 1.1 cipher suites.",
    evidence: "X.509 NotAfter: 2026-12-13 00:00:00 UTC | Negotiated Protocol: TLSv1.1",
    recommendation: "Renew the SSL certificate immediately with auto-renewal enabled and restrict server configuration to TLS 1.2 and TLS 1.3.",
    confidence: 100,
  },
  {
    id: "FND-1035",
    title: "Missing Content-Security-Policy & HSTS Security Headers",
    websiteId: "site-2",
    websiteName: "FinPulse SaaS Portal",
    domain: "app.finpulse.com",
    category: "Headers",
    severity: "Medium",
    status: "Open",
    detectedAt: "1 day ago",
    assignee: "Elena Rostova",
    description: "Critical HTTP response headers (Strict-Transport-Security, Content-Security-Policy, X-Frame-Options) are missing.",
    evidence: "Response headers missing: strict-transport-security, content-security-policy, x-frame-options",
    recommendation: "Configure HSTS with max-age=31536000; includeSubDomains and deploy an enforced CSP header at the edge or origin.",
    confidence: 100,
  },
  {
    id: "FND-1031",
    title: "Unexpected File Modification Detected in /wp-includes/version.php",
    websiteId: "site-6",
    websiteName: "Lumina Studio Portfolio",
    domain: "luminastudio.design",
    category: "File Integrity",
    severity: "High",
    status: "Investigating",
    detectedAt: "1 day ago",
    assignee: "Marcus Vance",
    description: "Authorized integrity agent detected a SHA-256 checksum mismatch outside a scheduled deployment window.",
    evidence: "Baseline SHA-256: 9f84a2... != Current SHA-256: 3b71e9... (Modified by www-data)",
    recommendation: "Inspect the file diff immediately, verify against official core files, and audit server SSH/SFTP logs.",
    confidence: 94,
  },
  {
    id: "FND-1028",
    title: "DMARC Policy Missing on Root Domain DNS",
    websiteId: "site-5",
    websiteName: "CloudCraft Marketing",
    domain: "cloudcraft.dev",
    category: "DNS",
    severity: "Low",
    status: "Resolved",
    detectedAt: "3 days ago",
    assignee: "Elena Rostova",
    description: "No _dmarc.cloudcraft.dev TXT record found, increasing domain spoofing and phishing risk.",
    evidence: "DNS TXT lookup for _dmarc.cloudcraft.dev returned NXDOMAIN",
    recommendation: "Publish a DMARC TXT record starting with v=DMARC1; p=quarantine; rua=mailto:dmarc@cloudcraft.dev.",
    confidence: 100,
  },
];

export const API_MONITORS: ApiMonitor[] = [
  {
    id: "api-1",
    name: "Checkout Payment Intent",
    method: "POST",
    endpoint: "https://api.apexcommerce.io/v2/checkout/intent",
    collection: "Core E-Commerce",
    environment: "Production",
    status: "Online",
    statusCode: 200,
    latencyMs: 184,
    uptime: 99.99,
    schemaValid: true,
    regions: ["US-East", "EU-West", "Asia-SG"],
    lastChecked: "15s ago",
  },
  {
    id: "api-2",
    name: "User Auth Token Refresh",
    method: "POST",
    endpoint: "https://api.finpulse.com/v1/auth/refresh",
    collection: "FinPulse Auth",
    environment: "Production",
    status: "Degraded",
    statusCode: 200,
    latencyMs: 892,
    uptime: 99.42,
    schemaValid: true,
    regions: ["US-East", "US-West", "EU-Central"],
    lastChecked: "22s ago",
  },
  {
    id: "api-3",
    name: "Shipment Tracking Feed",
    method: "GET",
    endpoint: "https://api.orbitlogistics.net/v1/shipments/status",
    collection: "Logistics Core",
    environment: "Production",
    status: "Offline",
    statusCode: 503,
    latencyMs: 0,
    uptime: 96.8,
    schemaValid: false,
    regions: ["US-East", "EU-West"],
    lastChecked: "9s ago",
  },
  {
    id: "api-4",
    name: "Patient Appointments Sync",
    method: "GET",
    endpoint: "https://api.novahealth.org/v3/appointments",
    collection: "Healthcare API",
    environment: "Production",
    status: "Online",
    statusCode: 200,
    latencyMs: 118,
    uptime: 100,
    schemaValid: true,
    regions: ["US-East", "EU-West", "Asia-SG"],
    lastChecked: "31s ago",
  },
  {
    id: "api-5",
    name: "Webhook Delivery Health",
    method: "PUT",
    endpoint: "https://staging.cloudcraft.dev/api/webhooks/ping",
    collection: "Internal Tools",
    environment: "Staging",
    status: "Online",
    statusCode: 204,
    latencyMs: 95,
    uptime: 99.95,
    schemaValid: true,
    regions: ["EU-West"],
    lastChecked: "48s ago",
  },
];

export const INCIDENTS: Incident[] = [
  {
    id: "INC-409",
    title: "Origin 503 Service Unavailable & Expired SSL",
    website: "portal.orbitlogistics.net",
    severity: "Critical",
    stage: "Investigating",
    startedAt: "Today, 13:42 UTC",
    duration: "51m",
    assignee: "Sarah Chen",
    channels: ["Slack", "Email", "SMS"],
    summary: "Multiple global probes reported TLS handshake failure followed by HTTP 503 from upstream origin.",
  },
  {
    id: "INC-408",
    title: "Elevated Response Time (>600ms) in EU-West",
    website: "app.finpulse.com",
    severity: "High",
    stage: "Alerted",
    startedAt: "Today, 12:15 UTC",
    duration: "2h 18m",
    assignee: "Marcus Vance",
    channels: ["Slack", "Discord"],
    summary: "API auth endpoint latency spiked 4.2x above baseline across Frankfurt and Dublin monitoring nodes.",
  },
  {
    id: "INC-407",
    title: "Unexpected File Checksum Drift on Production",
    website: "luminastudio.design",
    severity: "Medium",
    stage: "Investigating",
    startedAt: "Yesterday, 21:08 UTC",
    duration: "17h",
    assignee: "Marcus Vance",
    channels: ["Email", "Telegram"],
    summary: "File integrity monitor flagged modification in /wp-includes/version.php.",
  },
  {
    id: "INC-405",
    title: "Brief DNS Propagation Delay on TXT Verification",
    website: "cloudcraft.dev",
    severity: "Low",
    stage: "Resolved",
    startedAt: "Dec 12, 09:20 UTC",
    duration: "14m",
    assignee: "Elena Rostova",
    channels: ["Email"],
    summary: "Authoritative nameserver sync resolved automatically after TTL expiry.",
  },
];

export const CLIENTS: Client[] = [
  { id: "cl-1", name: "Daniel Brooks", company: "Apex Retail Ltd", email: "daniel@apexcommerce.io", country: "United States", websitesCount: 5, avgSecurityScore: 94, avgUptime: 99.97, status: "Active", portalEnabled: true, assignedLead: "Sarah Chen" },
  { id: "cl-2", name: "Priya Nair", company: "FinPulse Inc.", email: "priya@finpulse.com", country: "United Kingdom", websitesCount: 4, avgSecurityScore: 76, avgUptime: 99.62, status: "Active", portalEnabled: true, assignedLead: "Marcus Vance" },
  { id: "cl-3", name: "Dr. Liam Foster", company: "Nova Medical Group", email: "lfoster@novahealth.org", country: "Canada", websitesCount: 3, avgSecurityScore: 98, avgUptime: 99.99, status: "Active", portalEnabled: true, assignedLead: "Elena Rostova" },
  { id: "cl-4", name: "Henrik Lindqvist", company: "Orbit Freight", email: "henrik@orbitlogistics.net", country: "Germany", websitesCount: 6, avgSecurityScore: 62, avgUptime: 98.45, status: "Active", portalEnabled: false, assignedLead: "Sarah Chen" },
  { id: "cl-5", name: "Sofia Alvarez", company: "Lumina Creative", email: "sofia@luminastudio.design", country: "Spain", websitesCount: 6, avgSecurityScore: 90, avgUptime: 99.95, status: "Onboarding", portalEnabled: true, assignedLead: "Elena Rostova" },
];

export const TEAM_MEMBERS: TeamMember[] = [
  { id: "tm-1", name: "Milon Hossain", email: "milon@abcdigital.agency", role: "Owner", status: "Active", lastActive: "Online now", mfaEnabled: true },
  { id: "tm-2", name: "Sarah Chen", email: "sarah@abcdigital.agency", role: "Security Analyst", status: "Active", lastActive: "4 mins ago", mfaEnabled: true },
  { id: "tm-3", name: "Marcus Vance", email: "marcus@abcdigital.agency", role: "Developer", status: "Active", lastActive: "18 mins ago", mfaEnabled: true },
  { id: "tm-4", name: "Elena Rostova", email: "elena@abcdigital.agency", role: "Manager", status: "Active", lastActive: "1 hour ago", mfaEnabled: true },
  { id: "tm-5", name: "Alex Rivera", email: "alex@abcdigital.agency", role: "Admin", status: "Active", lastActive: "3 hours ago", mfaEnabled: false },
  { id: "tm-6", name: "Daniel Brooks", email: "daniel@apexcommerce.io", role: "Client", status: "Active", lastActive: "Yesterday", mfaEnabled: true },
  { id: "tm-7", name: "Jordan Kim", email: "jordan@abcdigital.agency", role: "Viewer", status: "Invited", lastActive: "Pending invite", mfaEnabled: false },
];

export const INTEGRATIONS: IntegrationItem[] = [
  { id: "int-cf", name: "Cloudflare", category: "Security & DNS", description: "Sync DNS records, SSL/TLS settings, WAF events, and edge security insights.", connected: true, lastSync: "3 mins ago" },
  { id: "int-slack", name: "Slack", category: "Notifications", description: "Stream real-time downtime, SSL expiry, and critical security alerts to channels.", connected: true, lastSync: "Live" },
  { id: "int-wp", name: "WordPress", category: "CMS", description: "Connect authorized plugin for file integrity baselines, core/plugin version checks.", connected: true, lastSync: "12 mins ago" },
  { id: "int-gh", name: "GitHub", category: "Developer", description: "Correlate deployments with performance regressions and create security issues.", connected: true, lastSync: "28 mins ago" },
  { id: "int-stripe", name: "Stripe", category: "Billing & Cloud", description: "Automated subscription billing, invoices, tax/VAT, and payment webhooks.", connected: true, lastSync: "Live" },
  { id: "int-discord", name: "Discord", category: "Notifications", description: "Deliver formatted incident and uptime webhooks to engineering servers.", connected: false },
  { id: "int-tg", name: "Telegram", category: "Notifications", description: "Instant mobile incident alerts and bot commands for on-call responders.", connected: false },
  { id: "int-aws", name: "AWS", category: "Billing & Cloud", description: "Monitor S3 backup health, CloudFront distributions, and Route 53 DNS.", connected: false },
  { id: "int-ga4", name: "Google Analytics", category: "Analytics & SEO", description: "Overlay traffic impact on downtime and performance degradation reports.", connected: false },
  { id: "int-gsc", name: "Google Search Console", category: "Analytics & SEO", description: "Import indexability, 404 crawl errors, sitemap, and Core Web Vitals data.", connected: true, lastSync: "1 hour ago" },
  { id: "int-smtp", name: "Custom SMTP", category: "Notifications", description: "Send white-label client notifications and PDF reports from your own domain.", connected: true, lastSync: "Verified" },
  { id: "int-wh", name: "Webhooks", category: "Developer", description: "Trigger custom automation workflows in Zapier, n8n, or internal services.", connected: true, lastSync: "Live" },
];

export const MONITORING_CHART_DATA = [
  { time: "00:00", responseMs: 145, uptime: 100, checks: 1240, threats: 2 },
  { time: "04:00", responseMs: 138, uptime: 100, checks: 1280, threats: 1 },
  { time: "08:00", responseMs: 192, uptime: 99.9, checks: 1490, threats: 5 },
  { time: "12:00", responseMs: 268, uptime: 99.4, checks: 1620, threats: 9 },
  { time: "16:00", responseMs: 215, uptime: 99.8, checks: 1580, threats: 4 },
  { time: "20:00", responseMs: 162, uptime: 99.95, checks: 1410, threats: 3 },
  { time: "Now", responseMs: 154, uptime: 99.92, checks: 1510, threats: 2 },
];

export const PLANS = [
  {
    id: "free",
    name: "Free",
    target: "Individuals",
    monthly: 0,
    annual: 0,
    popular: false,
    limits: { websites: "1 Website", team: "1 Member", scans: "2 / month", uptime: "5-min interval", whiteLabel: false, api: "Basic (1)", reports: "Basic" },
    features: ["1 Website monitored", "5-minute uptime checks", "Basic SSL & security headers", "Email alerts", "7-day history retention"],
  },
  {
    id: "starter",
    name: "Starter",
    target: "Small Websites",
    monthly: 9,
    annual: 7,
    popular: false,
    limits: { websites: "5 Websites", team: "2 Members", scans: "10 / month", uptime: "1-min interval", whiteLabel: false, api: "5 Endpoints", reports: "Standard PDF" },
    features: ["5 Websites monitored", "1-minute global uptime checks", "SSL & domain expiry alerts", "Weekly vulnerability scans", "Slack & Discord alerts"],
  },
  {
    id: "pro",
    name: "Pro",
    target: "Developers & Freelancers",
    monthly: 19,
    annual: 15,
    popular: true,
    limits: { websites: "15 Websites", team: "5 Members", scans: "Unlimited safe scans", uptime: "30-sec interval", whiteLabel: false, api: "25 Endpoints", reports: "Advanced PDF/CSV" },
    features: ["15 Websites + 25 API monitors", "30-sec multi-region checks", "Full OWASP Vulnerability Scanner", "Core Web Vitals & SEO Health", "AI Security Assistant (100/mo)", "Public Status Page"],
  },
  {
    id: "agency",
    name: "Agency",
    target: "Digital & Dev Agencies",
    monthly: 49,
    annual: 39,
    popular: false,
    limits: { websites: "50 Websites", team: "15 Members", scans: "Unlimited", uptime: "30-sec interval", whiteLabel: true, api: "100 Endpoints", reports: "White-Label Branded" },
    features: ["50 Websites & Unlimited Clients", "Full White-Label & Custom Domain", "Restricted Client Portal", "Scheduled Branded PDF Reports", "AI Assistant (500 queries/mo)", "Priority Support"],
  },
  {
    id: "business",
    name: "Business",
    target: "Growing Businesses",
    monthly: 99,
    annual: 79,
    popular: false,
    limits: { websites: "150 Websites", team: "40 Members", scans: "Unlimited", uptime: "15-sec interval", whiteLabel: true, api: "300 Endpoints", reports: "Custom Templates" },
    features: ["150 Websites & 300 API monitors", "15-sec global checks + SMS alerts", "File Integrity & Malware Agent", "Custom RBAC Roles & Audit Logs", "Backup & Recovery Monitoring", "SLA & Escalation Policies"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    target: "Large Organizations",
    monthly: null,
    annual: null,
    popular: false,
    limits: { websites: "Unlimited", team: "Unlimited", scans: "Custom SLA", uptime: "10-sec dedicated", whiteLabel: true, api: "Unlimited", reports: "Enterprise BI" },
    features: ["Dedicated DB & Worker Isolation", "Enterprise SSO (SAML / OIDC)", "Custom Data Retention Policies", "Dedicated Solutions Engineer", "99.99% Uptime SLA", "Custom Billing & Procurement"],
  },
];

export const ADMIN_STATS = {
  totalUsers: 18420,
  activeUsers: 12940,
  totalOrgs: 3812,
  totalWebsites: 64920,
  activeMonitors: 194500,
  mrr: 148920,
  arr: 1787040,
  churnRate: 1.8,
  failedPayments: 23,
  activeWorkers: 48,
  queueLength: 142,
  avgExecMs: 186,
};

export const REVENUE_GROWTH = [
  { month: "Jul", mrr: 94200, users: 11200 },
  { month: "Aug", mrr: 105400, users: 12600 },
  { month: "Sep", mrr: 116800, users: 13900 },
  { month: "Oct", mrr: 127500, users: 15400 },
  { month: "Nov", mrr: 138100, users: 16900 },
  { month: "Dec", mrr: 148920, users: 18420 },
];
