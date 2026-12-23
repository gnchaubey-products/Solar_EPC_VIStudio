/**
 * VI Studio — Solar EPC Management (VI-Solar-Mgmt)
 * Cloudflare Worker API + SPA Static Asset Router
 *
 * Mirrors every /api/* route of the Express backend using Web Crypto HS256 JWT
 * and in-memory state (automatically backed by Cloudflare KV if env.SOLAR_STORE is bound).
 */

const PIPELINE_STAGES = [
  "Project Initiated",
  "Proposal",
  "Document Collection",
  "Login Required",
  "Login Complete",
  "Problemeting File",
  "Document Generation",
  "Digital Approval Pending",
  "Digital Approval Complete",
  "Need to Bank Submit",
  "Submitted in Bank",
  "Waiting for Disbursement",
  "Loan Disbursement Complete",
  "Installation Pending",
  "Installation Complete",
  "Demand Note Generation",
  "Demand Note Payment Complete",
  "Inspection Process",
  "Inspection Complete",
  "Document Upload in MNRE Portal",
  "Inspection Pending / Complete",
  "Subsidy Apply Pending",
  "Subsidy Redeemed",
  "Subsidy Disbursed"
];

const LEAD_STATUSES = ["New", "Qualified", "Site Survey", "Proposal Sent", "Negotiation", "Confirmed", "Lost"];

const COMPANY_DEFAULT = "Virtual Intelligence Studio";
const STORE_KEY = "vi_solar_mgmt_state_v1";

function createInitialState() {
  const now = new Date().toISOString();
  return {
    users: [
      { _id: "USR-001", name: "VI Studio Admin", company: COMPANY_DEFAULT, email: "admin@vistudio.com", password: "admin123", role: "admin", phone: "+91 98765 00001", designation: "Super Admin", isActive: true, createdAt: now },
      { _id: "USR-002", name: "Operations Lead", company: COMPANY_DEFAULT, email: "ops@vistudio.com", password: "ops123", role: "operations", phone: "+91 98765 00002", designation: "Operations Manager", isActive: true, createdAt: now },
      { _id: "USR-003", name: "BDM Executive", company: COMPANY_DEFAULT, email: "bdm@vistudio.com", password: "bdm123", role: "bdm", phone: "+91 98765 00003", designation: "Business Development", isActive: true, createdAt: now },
      { _id: "USR-004", name: "Admin User", company: COMPANY_DEFAULT, email: "admin@solar.com", password: "admin123", role: "admin", phone: "+91 98765 00004", designation: "Admin", isActive: true, createdAt: now },
      { _id: "USR-005", name: "Operations User", company: COMPANY_DEFAULT, email: "ops@solar.com", password: "ops123", role: "operations", phone: "+91 98765 00005", designation: "Operations", isActive: true, createdAt: now },
      { _id: "USR-006", name: "BDM User", company: COMPANY_DEFAULT, email: "bdm@solar.com", password: "bdm123", role: "bdm", phone: "+91 98765 00006", designation: "BDM", isActive: true, createdAt: now }
    ],
    customers: [
      { _id: "CUS-001", company: COMPANY_DEFAULT, name: "Amit Kumar", mobileNumber: "9876543210", emailAddress: "amit.kumar@email.com", discom: "TPCODL", address: "Bhubaneswar, Odisha", consumerNumber: "TPC10021", leadBy: "Sanjay", createdAt: "2026-03-01T10:00:00.000Z" },
      { _id: "CUS-002", company: COMPANY_DEFAULT, name: "Priya Das", mobileNumber: "9123456780", emailAddress: "priya.das@email.com", discom: "TPSODL", address: "Berhampur, Odisha", consumerNumber: "TPS20411", leadBy: "Rina", createdAt: "2026-03-10T10:00:00.000Z" },
      { _id: "CUS-003", company: COMPANY_DEFAULT, name: "Green Foods Pvt Ltd", mobileNumber: "9000011111", emailAddress: "accounts@greenfoods.com", discom: "TPNODL", address: "Cuttack, Odisha", consumerNumber: "TPN30077", leadBy: "Arjun", createdAt: "2026-03-15T10:00:00.000Z" }
    ],
    projects: [
      {
        _id: "PRJ-001", company: COMPANY_DEFAULT, projectCode: "PRJ-20260305-A1B2", customerId: "CUS-001",
        name: "Amit Kumar Rooftop Solar", customerName: "Amit Kumar", mobileNumber: "9876543210",
        emailAddress: "amit.kumar@email.com", discom: "TPCODL", projectSize: "5kW", projectType: "On-Grid",
        projectCost: 325000, panelBrand: "Waaree", inverterBrand: "Growatt", panelType: "DCR",
        address: "Bhubaneswar, Odisha", consumerNumber: "TPC10021", leadBy: "Sanjay",
        status: "Installation Pending", installedCapacity: 5, installationDate: "2026-04-10",
        installationTeam: "Team Alpha",
        documents: [
          { _id: "DOC-001", type: "Aadhaar", fileName: "amit-aadhaar.pdf", path: "/uploads/amit-aadhaar.pdf" },
          { _id: "DOC-002", type: "Electricity Bill", fileName: "amit-bill.pdf", path: "/uploads/amit-bill.pdf" }
        ],
        createdAt: "2026-03-05T10:00:00.000Z"
      },
      {
        _id: "PRJ-002", company: COMPANY_DEFAULT, projectCode: "PRJ-20260312-C3D4", customerId: "CUS-002",
        name: "Priya Das Hybrid System", customerName: "Priya Das", mobileNumber: "9123456780",
        emailAddress: "priya.das@email.com", discom: "TPSODL", projectSize: "3kW", projectType: "Hybrid",
        projectCost: 240000, panelBrand: "Adani", inverterBrand: "Sungrow", panelType: "NON-DCR",
        address: "Berhampur, Odisha", consumerNumber: "TPS20411", leadBy: "Rina",
        status: "Submitted in Bank", installedCapacity: 3, installationDate: "2026-04-15",
        installationTeam: "Team Beta",
        documents: [{ _id: "DOC-003", type: "Agreement", fileName: "priya-agreement.pdf", path: "/uploads/priya-agreement.pdf" }],
        createdAt: "2026-03-12T12:30:00.000Z"
      },
      {
        _id: "PRJ-003", company: COMPANY_DEFAULT, projectCode: "PRJ-20260318-E5F6", customerId: "CUS-003",
        name: "Green Foods Commercial Plant", customerName: "Green Foods Pvt Ltd", mobileNumber: "9000011111",
        emailAddress: "accounts@greenfoods.com", discom: "TPNODL", projectSize: "10kW", projectType: "On-Grid",
        projectCost: 610000, panelBrand: "Tata Power Solar", inverterBrand: "Fronius", panelType: "DCR",
        address: "Cuttack, Odisha", consumerNumber: "TPN30077", leadBy: "Arjun",
        status: "Subsidy Apply Pending", installedCapacity: 10, installationDate: "2026-04-22",
        installationTeam: "Commercial Crew",
        documents: [{ _id: "DOC-004", type: "Bank Details", fileName: "green-bank.pdf", path: "/uploads/green-bank.pdf" }],
        createdAt: "2026-03-18T09:15:00.000Z"
      }
    ],
    expenses: [
      { _id: "EXP-001", company: COMPANY_DEFAULT, projectId: "PRJ-001", projectName: "Amit Kumar Rooftop Solar", materialCost: 180000, laborCost: 25000, transportCost: 8000, totalCost: 213000, createdAt: now },
      { _id: "EXP-002", company: COMPANY_DEFAULT, projectId: "PRJ-002", projectName: "Priya Das Hybrid System", materialCost: 120000, laborCost: 18000, transportCost: 6000, totalCost: 144000, createdAt: now },
      { _id: "EXP-003", company: COMPANY_DEFAULT, projectId: "PRJ-003", projectName: "Green Foods Commercial Plant", materialCost: 390000, laborCost: 42000, transportCost: 17000, totalCost: 449000, createdAt: now }
    ],
    stock: [
      { _id: "STK-001", company: COMPANY_DEFAULT, itemName: "Solar Panels 550W", category: "Solar Panels", availableQuantity: 120, unit: "pcs", stockIn: 150, stockOut: 30, createdAt: now },
      { _id: "STK-002", company: COMPANY_DEFAULT, itemName: "String Inverter 5kW", category: "Inverters", availableQuantity: 22, unit: "pcs", stockIn: 30, stockOut: 8, createdAt: now },
      { _id: "STK-003", company: COMPANY_DEFAULT, itemName: "Galvanized Structure Kit", category: "Structure Materials", availableQuantity: 40, unit: "sets", stockIn: 52, stockOut: 12, createdAt: now }
    ],
    invoices: [
      { _id: "INV-001", company: COMPANY_DEFAULT, invoiceNumber: "INV-1001", customerName: "Amit Kumar", customerAddress: "Bhubaneswar, Odisha", customerPhone: "9876543210", projectName: "Amit Kumar Rooftop Solar", projectSize: "5kW", amount: 325000, status: "Paid", payments: [{ amount: 325000, date: "2026-03-08" }], items: [{ name: "5kW On-Grid Solar System", hsn: "8541", qty: 1, unit: "Set", rate: 289285.71, gst: 12 }], createdAt: "2026-03-08T11:00:00.000Z" },
      { _id: "INV-002", company: COMPANY_DEFAULT, invoiceNumber: "INV-1002", customerName: "Priya Das", customerAddress: "Berhampur, Odisha", customerPhone: "9123456780", projectName: "Priya Das Hybrid System", projectSize: "3kW", amount: 240000, status: "Pending", payments: [], items: [{ name: "3kW Hybrid Solar System", hsn: "8541", qty: 1, unit: "Set", rate: 214285.71, gst: 12 }], createdAt: "2026-03-15T10:00:00.000Z" }
    ],
    leads: [
      {
        _id: "LD-001", company: COMPANY_DEFAULT, leadCode: "LD-20260512-0001", customerName: "Ananya Mishra",
        phoneNumber: "9876501234", email: "ananya@example.com", address: "Bhubaneswar, Odisha",
        cityState: "Bhubaneswar, Odisha", discom: "TPCODL", systemRequirementKw: 5, roofType: "RCC",
        electricityBill: { fileName: "ananya-bill.pdf", path: "/uploads/ananya-bill.pdf", mimeType: "application/pdf" },
        leadSource: "Website", notes: "Interested in rooftop solar for home",
        assignedSalespersonId: "USR-003", assignedSalespersonName: "BDM Executive", assignedSalespersonEmail: "bdm@vistudio.com",
        status: "Qualified",
        communicationHistory: [{ channel: "Call", note: "Discussed available subsidy options.", by: "BDM Executive", at: now }],
        siteSurvey: { surveyDate: "2026-05-10", surveyor: "Ops Team", roofCondition: "Good", shadowAnalysis: "Low", notes: "Ready for survey" },
        proposal: { amount: 325000, validity: "15 days", notes: "Preliminary proposal shared", fileName: "", path: "" },
        activityTimeline: [{ type: "Created", message: "Lead created for Ananya Mishra.", by: "VI Studio Admin", at: now }],
        createdBy: "VI Studio Admin", createdAt: "2026-05-12T08:00:00.000Z", updatedAt: "2026-05-12T08:00:00.000Z"
      },
      {
        _id: "LD-002", company: COMPANY_DEFAULT, leadCode: "LD-20260512-0002", customerName: "Rahul Singh",
        phoneNumber: "9000123456", email: "rahul@example.com", address: "Cuttack, Odisha",
        cityState: "Cuttack, Odisha", discom: "TPNODL", systemRequirementKw: 3, roofType: "Tin Shed",
        electricityBill: { fileName: "rahul-bill.pdf", path: "/uploads/rahul-bill.pdf", mimeType: "application/pdf" },
        leadSource: "Referral", notes: "Corporate rooftop opportunity",
        assignedSalespersonId: "USR-003", assignedSalespersonName: "BDM Executive", assignedSalespersonEmail: "bdm@vistudio.com",
        status: "Proposal Sent", communicationHistory: [],
        siteSurvey: { surveyDate: "", surveyor: "", roofCondition: "", shadowAnalysis: "", notes: "" },
        proposal: { amount: 240000, validity: "10 days", notes: "Proposal emailed", fileName: "", path: "" },
        activityTimeline: [], createdBy: "VI Studio Admin", createdAt: "2026-05-11T11:30:00.000Z", updatedAt: "2026-05-12T09:20:00.000Z"
      }
    ],
    leadAuditLogs: [
      {
        _id: "AUD-001", company: COMPANY_DEFAULT, leadId: "LD-001", leadCode: "LD-20260512-0001",
        action: "Lead Created", fromStatus: "", toStatus: "New", actorId: "USR-001",
        actorName: "VI Studio Admin", actorRole: "admin", note: "Lead captured from website enquiry.",
        metadata: {}, createdAt: now
      }
    ],
    settings: null
  };
}

let memoryState = null;

async function getState(env) {
  if (env?.SOLAR_STORE) {
    try {
      const saved = await env.SOLAR_STORE.get(STORE_KEY, "json");
      if (saved) return saved;
    } catch {
      // fall through to initial state
    }
    const init = createInitialState();
    await env.SOLAR_STORE.put(STORE_KEY, JSON.stringify(init));
    return init;
  }
  if (!memoryState) {
    memoryState = createInitialState();
  }
  return memoryState;
}

async function saveState(env, state) {
  memoryState = state;
  if (env?.SOLAR_STORE) {
    await env.SOLAR_STORE.put(STORE_KEY, JSON.stringify(state));
  }
}

const uid = () => (typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);

const base64url = (input) => {
  const bytes = input instanceof Uint8Array ? input : new TextEncoder().encode(input);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const base64urlDecode = (str) => {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
};

async function signJwt(payload, secret) {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64url(JSON.stringify({ ...payload, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 7 * 86400 }));
  const data = `${header}.${body}`;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)));
  return `${data}.${base64url(sig)}`;
}

async function verifyJwt(token, secret) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const data = `${parts[0]}.${parts[1]}`;
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("HMAC", key, base64urlDecode(parts[2]), new TextEncoder().encode(data));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64urlDecode(parts[1])));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS }
  });
}

async function parseBody(request) {
  const ct = request.headers.get("content-type") || "";
  if (ct.includes("multipart/form-data")) {
    const form = await request.formData();
    const obj = {};
    for (const [k, v] of form.entries()) {
      if (v && typeof v === "object" && "name" in v) {
        obj._file = { fileName: v.name || "document.pdf", mimeType: v.type || "application/pdf", path: `/uploads/${encodeURIComponent(v.name || "document.pdf")}` };
      } else {
        obj[k] = v;
      }
    }
    return obj;
  }
  try {
    return await request.json();
  } catch {
    return {};
  }
}

const formatUser = (u) => ({
  id: u._id || u.id,
  name: u.name,
  company: u.company || COMPANY_DEFAULT,
  email: u.email,
  role: u.role,
  phone: u.phone || "",
  designation: u.designation || "",
  logo: u.logo || "",
  isActive: u.isActive !== false,
  createdAt: u.createdAt
});

function defaultSettings(user, state) {
  return {
    profile: {
      fullName: user?.name || "VI Studio Admin",
      role: user?.designation || "Super Admin",
      email: user?.email || "admin@vistudio.com",
      phone: user?.phone || "+91 98765 00001",
      companyName: user?.company || COMPANY_DEFAULT,
      logo: user?.logo || "",
      gstNumber: "21AABCV1234F1Z5",
      officeAddress: "Virtual Intelligence Studio HQ, India",
      timezone: "Asia/Kolkata",
      language: "English (India)"
    },
    account: {
      storageUsedGb: 82,
      storageTotalGb: 500,
      teamMembersActive: state.users.filter((u) => u.isActive !== false).length,
      projectsManaged: state.projects.length,
      subscriptionPlan: "Enterprise",
      apiUsagePct: 68,
      whatsappCreditsRemaining: 12480,
      monthlyLoginActivity: [34, 41, 38, 44, 47, 28, 25]
    },
    notifications: {
      emailNotifications: true,
      whatsappAlerts: true,
      invoiceReminders: true,
      discomUpdates: true,
      subsidyAlerts: true,
      installationNotifications: true,
      teamActivityNotifications: false
    },
    automation: {
      autoInvoiceGeneration: true,
      autoProjectAssignment: true,
      installationScheduling: true,
      paymentReminderAutomation: true,
      subsidyFollowupAutomation: true,
      autoBackup: true,
      dailyReportsEmail: true
    },
    preferences: {
      darkMode: false,
      compactDashboardLayout: false,
      defaultDashboardView: "Pipeline First",
      currencyFormat: "INR (₹)",
      dateFormat: "DD/MM/YYYY",
      languageSelection: "English (India)",
      themeAccentColor: "VI Electric Blue & Violet"
    },
    integrations: {
      razorpay: "Connected",
      gmailSmtp: "Active",
      whatsappApi: "Connected",
      awsS3: "Connected",
      googleMapsApi: "Enabled",
      mongodbAtlas: "Edge Ready"
    },
    backup: {
      lastBackup: "Today 02:00 AM",
      backupFrequency: "Daily",
      backupStatus: "Successful",
      disasterRecovery: "Enabled"
    },
    bankDetails: {
      accountName: user?.company || COMPANY_DEFAULT,
      bankName: "",
      accountNumber: "",
      ifscCode: "",
      branch: "",
      upiId: ""
    }
  };
}

function deepMerge(base, override) {
  if (!override || typeof override !== "object") return base;
  const out = { ...base };
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (val && typeof val === "object" && !Array.isArray(val) && base[key] && typeof base[key] === "object") {
      out[key] = deepMerge(base[key], val);
    } else {
      out[key] = val;
    }
  }
  return out;
}

function buildDashboardStats(state, company) {
  const projects = state.projects.filter((p) => !company || p.company === company);
  const customers = state.customers.filter((c) => !company || c.company === company);
  const expenses = state.expenses.filter((e) => !company || e.company === company);
  const invoices = state.invoices.filter((i) => !company || i.company === company);

  const totalRevenue = projects.reduce((sum, p) => sum + Number(p.projectCost || 0), 0);
  const totalInstalledCapacity = projects.reduce((sum, p) => sum + Number(p.installedCapacity || parseInt(p.projectSize, 10) || 0), 0);
  const expenseTotal = expenses.reduce((sum, e) => sum + Number(e.totalCost || 0), 0);
  const now = Date.now();
  const stageIndex = (status) => Math.max(0, PIPELINE_STAGES.indexOf(status));
  const progressFromStatus = (status) => Math.round((stageIndex(status) / Math.max(1, PIPELINE_STAGES.length - 1)) * 100);

  const stageSlaDays = {
    "Document Collection": 3,
    "Inspection Process": 5,
    "Login Required": 2,
    "Installation Pending": 7,
    "Subsidy Apply Pending": 10,
    "Document Upload in MNRE Portal": 4
  };
  const keyStages = ["Document Collection", "Inspection Process", "Login Required", "Installation Pending", "Subsidy Processing"];
  const keyStageCounts = Object.fromEntries(keyStages.map((k) => [k, 0]));
  const keyStageDelays = Object.fromEntries(keyStages.map((k) => [k, 0]));

  const normalize = (status) => {
    if (["Document Collection", "Inspection Process", "Login Required", "Installation Pending"].includes(status)) return status;
    if (["Subsidy Apply Pending", "Subsidy Redeemed", "Demand Note Generation", "Demand Note Payment Complete", "Document Upload in MNRE Portal", "Inspection Pending / Complete", "Submitted in Bank"].includes(status)) return "Subsidy Processing";
    return null;
  };

  for (const p of projects) {
    const k = normalize(p.status);
    if (!k) continue;
    keyStageCounts[k] += 1;
    const sla = stageSlaDays[p.status] ?? 5;
    const ageDays = Math.floor((now - new Date(p.createdAt || now).getTime()) / 86400000);
    if (ageDays > sla) keyStageDelays[k] += 1;
  }

  const pipelineAnalytics = keyStages.map((k, idx) => {
    const count = keyStageCounts[k];
    const prev = idx === 0 ? Math.max(1, count) : Math.max(1, keyStageCounts[keyStages[idx - 1]]);
    const conversionPct = count ? Math.min(100, Math.round((count / prev) * 100)) : 40 + idx * 5;
    return {
      stage: k,
      projects: count,
      conversionPct,
      delays: keyStageDelays[k],
      trend: Math.max(45, Math.min(92, 58 + count * 8)),
      funnelPct: idx === 0 ? 100 : Math.round((count / Math.max(1, keyStageCounts[keyStages[0]])) * 100)
    };
  });

  const recentProjects = projects.slice(0, 4).map((p) => ({
    id: p._id,
    customer: p.customerName,
    size: p.projectSize,
    type: p.projectType,
    discom: p.discom,
    stage: p.status,
    progress: progressFromStatus(p.status),
    stageTone: p.status.includes("Subsidy") ? "purple" : p.status.includes("Installation") ? "emerald" : "blue"
  }));

  const installationSchedule = projects
    .filter((p) => p.installationDate)
    .slice(0, 5)
    .map((p) => ({ id: p._id, customerName: p.customerName, installationDate: p.installationDate, team: p.installationTeam, status: p.status }));

  const pendingTasks = projects.slice(0, 3).map((p) => ({
    id: p._id,
    title: p.customerName,
    stage: p.status,
    detail: "Operational follow-up scheduled",
    priority: p.status.includes("Inspection") ? "high" : "medium",
    due: p.installationDate || new Date(now + 2 * 86400000).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
  }));

  const pendingInvoices = invoices.filter((i) => i.status === "Pending" || i.status === "Overdue");
  const pendingAmount = pendingInvoices.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  if (pendingAmount > 0) {
    pendingTasks.push({
      id: "INVOICE",
      title: "Invoice Follow-up",
      stage: `₹${pendingAmount.toLocaleString("en-IN")} Pending`,
      detail: "Receivables follow-up for pending / overdue invoices",
      priority: "medium",
      due: new Date(now + 2 * 86400000).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    });
  }

  return {
    totals: {
      totalProjects: projects.length,
      totalCustomers: customers.length,
      totalInstalledCapacity,
      totalRevenue,
      totalExpense: expenseTotal,
      profitEstimate: totalRevenue - expenseTotal
    },
    pipelineAnalytics,
    recentProjects,
    pendingTasks: pendingTasks.slice(0, 5),
    installationSchedule,
    projectsByStatus: Object.entries(
      projects.reduce((acc, p) => {
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, value]) => ({ name, value }))
  };
}

async function handleApi(request, env, url) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const secret = env?.JWT_SECRET || "vi-studio-solar-epc-secret-2026";
  const path = url.pathname;
  const method = request.method;
  const state = await getState(env);

  if (path === "/api/health" && method === "GET") {
    return json({ status: "ok", message: "VI Studio Solar EPC API is running", brand: COMPANY_DEFAULT, runtime: "cloudflare-workers", kvEnabled: Boolean(env?.SOLAR_STORE) });
  }

  // Auth routes (public)
  if (path === "/api/auth/login" && method === "POST") {
    const { email = "", password = "" } = await parseBody(request);
    if (!email || !password) return json({ message: "Email and password are required." }, 400);
    const user = state.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase() && u.password === String(password));
    if (!user) return json({ message: "Invalid credentials." }, 401);
    if (user.isActive === false) return json({ message: "Your account is inactive. Please contact the admin team." }, 403);
    const token = await signJwt({ id: user._id, name: user.name, company: user.company, email: user.email, role: user.role }, secret);
    return json({ token, user: formatUser(user) });
  }

  if (path === "/api/auth/register" && method === "POST") {
    const { name, company, email, password, role, phone, designation } = await parseBody(request);
    if (!name || !company || !email || !password) return json({ message: "Name, company, email, and password are required." }, 400);
    if (String(password).length < 6) return json({ message: "Password must be at least 6 characters long." }, 400);
    const normalizedEmail = String(email).toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) return json({ message: "User already exists." }, 400);
    const safeRole = ["admin", "operations", "bdm"].includes(role) ? role : "admin";
    const user = { _id: uid(), name, company, email: normalizedEmail, password: String(password), role: safeRole, phone: phone || "", designation: designation || "", isActive: true, createdAt: new Date().toISOString() };
    state.users.push(user);
    await saveState(env, state);
    const token = await signJwt({ id: user._id, name: user.name, company: user.company, email: user.email, role: user.role }, secret);
    return json({ token, user: formatUser(user) }, 201);
  }

  if (path === "/api/auth/forgot-password" && method === "POST") {
    const { email } = await parseBody(request);
    if (!email) return json({ message: "Email is required." }, 400);
    return json({ message: "If the email exists, a reset link has been sent." });
  }

  if (path.startsWith("/api/auth/reset-password/") && method === "POST") {
    const { password } = await parseBody(request);
    if (!password || String(password).length < 6) return json({ message: "Password must be at least 6 characters long." }, 400);
    return json({ message: "Reset token is invalid or has expired." }, 400);
  }

  // PDF inspection fallback signal (client uses jsPDF when 501)
  if (path === "/api/pdf/generate-inspection" && method === "POST") {
    return json({ fallback: "client", message: "Using client-side PDF generator on Cloudflare Workers." }, 501);
  }

  // Auth middleware for protected routes
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const reqUser = token ? await verifyJwt(token, secret) : null;
  if (!reqUser) {
    return json({ message: "Unauthorized. Please sign in." }, 401);
  }

  const company = reqUser.company || "";
  const isRole = (...roles) => roles.includes(reqUser.role);

  if (path === "/api/auth/me" && method === "GET") {
    const fresh = state.users.find((u) => String(u._id) === String(reqUser.id));
    return json({ user: fresh ? formatUser(fresh) : reqUser });
  }

  // Dashboard
  if (path === "/api/dashboard/stats" && method === "GET") {
    return json(buildDashboardStats(state, company));
  }

  // System
  if (path === "/api/system/status" && method === "GET") {
    return json({
      databaseConnected: Boolean(env?.SOLAR_STORE),
      mode: env?.SOLAR_STORE ? "cloudflare-kv" : "demo",
      publicRegistrationEnabled: true,
      remindersEnabled: false,
      storage: env?.SOLAR_STORE ? "cloudflare-kv" : "edge-memory",
      userCount: state.users.length,
      environment: "production",
      brand: COMPANY_DEFAULT
    });
  }

  if (path === "/api/system/settings" && method === "GET") {
    const user = state.users.find((u) => String(u._id) === String(reqUser.id)) || reqUser;
    const defaults = defaultSettings(user, state);
    return json(state.settings ? deepMerge(defaults, state.settings) : defaults);
  }

  if (path === "/api/system/settings" && method === "PUT") {
    const payload = await parseBody(request);
    const user = state.users.find((u) => String(u._id) === String(reqUser.id));
    const defaults = defaultSettings(user || reqUser, state);
    const merged = deepMerge(defaults, payload);
    state.settings = merged;
    if (user) {
      user.name = merged.profile.fullName || user.name;
      user.phone = merged.profile.phone || user.phone;
      user.designation = merged.profile.role || user.designation;
      user.company = merged.profile.companyName || user.company;
      user.logo = merged.profile.logo || user.logo;
    }
    await saveState(env, state);
    return json(merged);
  }

  // Projects
  if (path === "/api/projects/pipeline/stages" && method === "GET") {
    return json(PIPELINE_STAGES);
  }

  if (path === "/api/projects/export/csv" && method === "GET") {
    const rows = state.projects.filter((p) => !company || p.company === company);
    const headers = ["Customer Name", "Mobile", "DISCOM", "Project Size", "Type", "Cost", "Status"];
    const csv = [headers, ...rows.map((p) => [p.customerName, p.mobileNumber, p.discom, p.projectSize, p.projectType, p.projectCost, p.status])].map((r) => r.join(",")).join("\n");
    return new Response(csv, {
      status: 200,
      headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=vi-solar-projects.csv", ...CORS_HEADERS }
    });
  }

  if (path === "/api/projects" && method === "GET") {
    const search = (url.searchParams.get("search") || "").toLowerCase();
    const status = url.searchParams.get("status") || "";
    const discom = url.searchParams.get("discom") || "";
    const list = [...state.projects].reverse().filter((p) => {
      if (company && p.company !== company) return false;
      const matchesSearch = !search || [p.customerName, p.name, p.mobileNumber, p.consumerNumber].filter(Boolean).some((v) => String(v).toLowerCase().includes(search));
      return matchesSearch && (!status || p.status === status) && (!discom || p.discom === discom);
    });
    return json(list);
  }

  if (path === "/api/projects" && method === "POST") {
    if (!isRole("admin", "bdm")) return json({ message: "Forbidden" }, 403);
    const body = await parseBody(request);
    const customer = { _id: uid(), company: company || COMPANY_DEFAULT, name: body.name, mobileNumber: body.mobileNumber, emailAddress: body.emailAddress, discom: body.discom, address: body.address, consumerNumber: body.consumerNumber, leadBy: body.leadBy, createdAt: new Date().toISOString() };
    state.customers.push(customer);
    const project = {
      _id: uid(), ...body, company: company || COMPANY_DEFAULT,
      projectCode: body.projectCode || `PRJ-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      customerId: customer._id, customerName: body.name,
      projectCost: Number(body.projectCost || 0),
      installedCapacity: parseInt(String(body.projectSize || "0").replace(/[^\d]/g, ""), 10) || 0,
      status: body.status || "Proposal", documents: [], createdAt: new Date().toISOString()
    };
    state.projects.push(project);
    await saveState(env, state);
    return json(project, 201);
  }

  const projectStatusMatch = path.match(/^\/api\/projects\/([^/]+)\/status$/);
  if (projectStatusMatch && method === "PUT") {
    const id = decodeURIComponent(projectStatusMatch[1]);
    const { status } = await parseBody(request);
    if (!PIPELINE_STAGES.includes(status)) return json({ message: "Invalid pipeline stage." }, 400);
    const project = state.projects.find((p) => String(p._id) === id);
    if (!project) return json({ message: "Project not found." }, 404);
    project.status = status;
    await saveState(env, state);
    return json(project);
  }

  const projectScheduleMatch = path.match(/^\/api\/projects\/([^/]+)\/schedule$/);
  if (projectScheduleMatch && method === "POST") {
    if (!isRole("admin", "operations")) return json({ message: "Forbidden" }, 403);
    const id = decodeURIComponent(projectScheduleMatch[1]);
    const { installationDate, installationTeam } = await parseBody(request);
    const project = state.projects.find((p) => String(p._id) === id);
    if (!project) return json({ message: "Project not found." }, 404);
    project.installationDate = installationDate;
    project.installationTeam = installationTeam;
    await saveState(env, state);
    return json({ message: "Installation scheduled.", project });
  }

  const projectDocMatch = path.match(/^\/api\/projects\/([^/]+)\/documents$/);
  if (projectDocMatch && method === "POST") {
    const id = decodeURIComponent(projectDocMatch[1]);
    const body = await parseBody(request);
    const project = state.projects.find((p) => String(p._id) === id);
    if (!project) return json({ message: "Project not found." }, 404);
    const doc = { _id: uid(), type: body.type || "General Document", fileName: body._file?.fileName || body.fileName || "document.pdf", path: body._file?.path || body.path || "/uploads/document.pdf" };
    project.documents = project.documents || [];
    project.documents.push(doc);
    await saveState(env, state);
    return json({ message: "Document uploaded.", document: doc }, 201);
  }

  const projectIdMatch = path.match(/^\/api\/projects\/([^/]+)$/);
  if (projectIdMatch) {
    const id = decodeURIComponent(projectIdMatch[1]);
    if (method === "GET") {
      const project = state.projects.find((p) => String(p._id) === id);
      return project ? json(project) : json({ message: "Project not found." }, 404);
    }
    if (method === "DELETE") {
      if (!isRole("admin", "operations")) return json({ message: "Forbidden" }, 403);
      const idx = state.projects.findIndex((p) => String(p._id) === id);
      if (idx === -1) return json({ message: "Project not found." }, 404);
      state.projects.splice(idx, 1);
      await saveState(env, state);
      return json({ message: "Project deleted successfully." });
    }
  }

  // Customers
  if (path === "/api/customers" && method === "GET") {
    return json([...state.customers].reverse().filter((c) => !company || c.company === company));
  }

  if (path === "/api/customers" && method === "POST") {
    if (!isRole("admin", "bdm")) return json({ message: "Forbidden" }, 403);
    const body = await parseBody(request);
    const customer = { _id: uid(), ...body, company: company || COMPANY_DEFAULT, createdAt: new Date().toISOString() };
    state.customers.push(customer);
    await saveState(env, state);
    return json(customer, 201);
  }

  const customerDetailsMatch = path.match(/^\/api\/customers\/([^/]+)\/details$/);
  if (customerDetailsMatch && method === "GET") {
    const id = decodeURIComponent(customerDetailsMatch[1]);
    const customer = state.customers.find((c) => String(c._id) === id);
    const projects = state.projects.filter((p) => String(p.customerId) === id);
    const documents = projects.flatMap((p) => p.documents || []);
    return json({ customer, documents, projects });
  }

  const customerIdMatch = path.match(/^\/api\/customers\/([^/]+)$/);
  if (customerIdMatch && method === "PUT") {
    if (!isRole("admin", "bdm")) return json({ message: "Forbidden" }, 403);
    const id = decodeURIComponent(customerIdMatch[1]);
    const body = await parseBody(request);
    const idx = state.customers.findIndex((c) => String(c._id) === id);
    if (idx === -1) return json({ error: "Customer not found" }, 404);
    state.customers[idx] = { ...state.customers[idx], ...body };
    await saveState(env, state);
    return json(state.customers[idx]);
  }

  // Expenses
  if (path === "/api/expenses" && method === "GET") {
    const list = [...state.expenses].reverse().filter((e) => !company || e.company === company).map((exp) => {
      const project = state.projects.find((p) => String(p._id) === String(exp.projectId) || p.name === exp.projectName);
      const projectCost = Number(project?.projectCost || 0);
      return { ...exp, totalCost: Number(exp.totalCost || 0), projectCost, profitOrLoss: projectCost - Number(exp.totalCost || 0) };
    });
    return json(list);
  }

  if (path === "/api/expenses" && method === "POST") {
    if (!isRole("admin", "operations")) return json({ message: "Forbidden" }, 403);
    const body = await parseBody(request);
    const totalCost = Number(body.materialCost || 0) + Number(body.laborCost || 0) + Number(body.transportCost || 0);
    const exp = { _id: uid(), ...body, company: company || COMPANY_DEFAULT, totalCost, createdAt: new Date().toISOString() };
    state.expenses.push(exp);
    await saveState(env, state);
    return json(exp, 201);
  }

  // Stock
  if (path === "/api/stock" && method === "GET") {
    return json([...state.stock].reverse().filter((s) => !company || s.company === company));
  }

  if (path === "/api/stock" && method === "POST") {
    if (!isRole("admin", "operations")) return json({ message: "Forbidden" }, 403);
    const body = await parseBody(request);
    const item = {
      _id: uid(), ...body, company: company || COMPANY_DEFAULT,
      availableQuantity: Number(body.availableQuantity || 0),
      stockIn: Number(body.stockIn || 0),
      stockOut: Number(body.stockOut || 0),
      createdAt: new Date().toISOString()
    };
    state.stock.push(item);
    await saveState(env, state);
    return json(item, 201);
  }

  const stockMoveMatch = path.match(/^\/api\/stock\/([^/]+)\/movement$/);
  if (stockMoveMatch && method === "PUT") {
    if (!isRole("admin", "operations")) return json({ message: "Forbidden" }, 403);
    const id = decodeURIComponent(stockMoveMatch[1]);
    const body = await parseBody(request);
    const item = state.stock.find((s) => String(s._id) === id);
    if (!item) return json({ message: "Stock item not found." }, 404);
    const qty = Number(body.quantity || 0);
    if ((body.type || "out") === "in") {
      item.stockIn += qty;
      item.availableQuantity += qty;
    } else {
      item.stockOut += qty;
      item.availableQuantity -= qty;
    }
    await saveState(env, state);
    return json(item);
  }

  // Invoices
  if (path === "/api/invoices" && method === "GET") {
    return json([...state.invoices].reverse().filter((i) => !company || i.company === company));
  }

  if (path === "/api/invoices" && method === "POST") {
    if (!isRole("admin", "bdm")) return json({ message: "Forbidden" }, 403);
    const body = await parseBody(request);
    const invoice = {
      _id: uid(), ...body, company: company || COMPANY_DEFAULT,
      amount: Number(body.amount || 0),
      invoiceNumber: body.invoiceNumber || `INV-${Date.now().toString().slice(-6)}`,
      payments: body.payments || [],
      createdAt: new Date().toISOString()
    };
    state.invoices.push(invoice);
    await saveState(env, state);
    return json(invoice, 201);
  }

  const invPayMatch = path.match(/^\/api\/invoices\/([^/]+)\/payments$/);
  if (invPayMatch && method === "POST") {
    if (!isRole("admin", "bdm")) return json({ message: "Forbidden" }, 403);
    const id = decodeURIComponent(invPayMatch[1]);
    const body = await parseBody(request);
    const inv = state.invoices.find((i) => String(i._id) === id);
    if (!inv) return json({ message: "Invoice not found." }, 404);
    inv.payments = inv.payments || [];
    inv.payments.push({ amount: Number(body.amount || 0), date: body.date || new Date().toISOString() });
    const paid = inv.payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    if (paid >= Number(inv.amount || 0)) inv.status = "Paid";
    await saveState(env, state);
    return json(inv);
  }

  const invIdMatch = path.match(/^\/api\/invoices\/([^/]+)$/);
  if (invIdMatch && method === "PUT") {
    if (!isRole("admin", "bdm")) return json({ message: "Forbidden" }, 403);
    const id = decodeURIComponent(invIdMatch[1]);
    const body = await parseBody(request);
    const idx = state.invoices.findIndex((i) => String(i._id) === id);
    if (idx === -1) return json({ message: "Invoice not found." }, 404);
    state.invoices[idx] = { ...state.invoices[idx], ...body };
    await saveState(env, state);
    return json(state.invoices[idx]);
  }

  // Leads
  if (path === "/api/leads" && method === "GET") {
    const search = (url.searchParams.get("search") || "").toLowerCase();
    const status = url.searchParams.get("status") || "";
    const source = url.searchParams.get("source") || "";
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const limit = Math.max(1, Number(url.searchParams.get("limit") || 10));
    const list = state.leads.filter((l) => {
      if (company && l.company !== company) return false;
      if (reqUser.role === "bdm" && String(l.assignedSalespersonId) !== String(reqUser.id)) return false;
      const matchesSearch = !search || [l.leadCode, l.customerName, l.phoneNumber, l.email, l.address].filter(Boolean).some((v) => String(v).toLowerCase().includes(search));
      return matchesSearch && (!status || l.status === status) && (!source || l.leadSource === source);
    });
    const start = (page - 1) * limit;
    return json({ items: list.slice(start, start + limit), total: list.length, page, pages: Math.max(1, Math.ceil(list.length / limit)) });
  }

  if (path === "/api/leads" && method === "POST") {
    const body = await parseBody(request);
    const now = new Date().toISOString();
    const lead = {
      _id: uid(), company: company || COMPANY_DEFAULT,
      leadCode: `LD-${now.slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      customerName: body.customerName, phoneNumber: body.mobileNumber || body.phoneNumber, email: body.email || "",
      address: body.address || "", cityState: body.cityState || "", discom: body.discom || "TPCODL",
      systemRequirementKw: Number(body.systemRequirementKw || 0), roofType: body.roofType || "",
      electricityBill: body._file || { fileName: "", path: "", mimeType: "" },
      leadSource: body.leadSource || "Website", notes: body.notes || "",
      assignedSalespersonId: body.assignedSalespersonId || (reqUser.role === "bdm" ? reqUser.id : ""),
      assignedSalespersonName: body.assignedSalespersonName || reqUser.name || "",
      assignedSalespersonEmail: body.assignedSalespersonEmail || reqUser.email || "",
      status: "New", communicationHistory: [],
      siteSurvey: { surveyDate: "", surveyor: "", roofCondition: "", shadowAnalysis: "", notes: "" },
      proposal: { amount: Number(body.proposalValue || 0), validity: "", notes: "", fileName: "", path: "" },
      activityTimeline: [{ type: "Created", message: `Lead created for ${body.customerName}.`, by: reqUser.name, at: now }],
      createdBy: reqUser.name, createdAt: now, updatedAt: now
    };
    state.leads.unshift(lead);
    state.leadAuditLogs.unshift({ _id: uid(), company: lead.company, leadId: lead._id, leadCode: lead.leadCode, action: "Lead Created", toStatus: "New", actorName: reqUser.name, actorRole: reqUser.role, note: "New lead created", metadata: {}, createdAt: now });
    await saveState(env, state);
    return json(lead, 201);
  }

  const leadStatusMatch = path.match(/^\/api\/leads\/([^/]+)\/status$/);
  if (leadStatusMatch && method === "PUT") {
    const id = decodeURIComponent(leadStatusMatch[1]);
    const { status, note = "" } = await parseBody(request);
    if (!LEAD_STATUSES.includes(status)) return json({ message: "Invalid lead status." }, 400);
    const lead = state.leads.find((l) => String(l._id) === id);
    if (!lead) return json({ message: "Lead not found." }, 404);
    const prev = lead.status;
    lead.status = status;
    lead.updatedAt = new Date().toISOString();
    lead.activityTimeline = lead.activityTimeline || [];
    lead.activityTimeline.unshift({ type: "Status Changed", message: `${lead.customerName} moved from ${prev} to ${status}.`, by: reqUser.name, at: lead.updatedAt });
    state.leadAuditLogs.unshift({ _id: uid(), company: lead.company, leadId: lead._id, leadCode: lead.leadCode, action: "Status Updated", fromStatus: prev, toStatus: status, actorName: reqUser.name, actorRole: reqUser.role, note, metadata: { note }, createdAt: lead.updatedAt });
    await saveState(env, state);
    return json(lead);
  }

  const leadCommMatch = path.match(/^\/api\/leads\/([^/]+)\/communication$/);
  if (leadCommMatch && method === "POST") {
    const id = decodeURIComponent(leadCommMatch[1]);
    const { channel = "Note", note = "" } = await parseBody(request);
    if (!note.trim()) return json({ message: "Communication note is required." }, 400);
    const lead = state.leads.find((l) => String(l._id) === id);
    if (!lead) return json({ message: "Lead not found." }, 404);
    const now = new Date().toISOString();
    lead.communicationHistory.unshift({ channel, note, by: reqUser.name, at: now });
    lead.activityTimeline.unshift({ type: "Communication", message: note, by: reqUser.name, at: now });
    await saveState(env, state);
    return json(lead);
  }

  const leadConvertMatch = path.match(/^\/api\/leads\/([^/]+)\/convert$/);
  if (leadConvertMatch && method === "POST") {
    if (!isRole("admin", "operations")) return json({ message: "Forbidden" }, 403);
    const id = decodeURIComponent(leadConvertMatch[1]);
    const lead = state.leads.find((l) => String(l._id) === id);
    if (!lead) return json({ message: "Lead not found." }, 404);
    if (lead.status !== "Confirmed") return json({ message: "Only confirmed leads can be converted." }, 400);
    if (lead.convertedProjectId) return json({ message: "Lead is already converted into a project." }, 400);
    const now = new Date().toISOString();
    const customer = { _id: uid(), company: lead.company || company, name: lead.customerName, mobileNumber: lead.phoneNumber, emailAddress: lead.email, address: lead.address, consumerNumber: "", leadBy: lead.assignedSalespersonName, createdAt: now };
    state.customers.unshift(customer);
    const project = {
      _id: uid(), company: lead.company || company,
      projectCode: `PRJ-${now.slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      customerId: customer._id, name: lead.customerName, customerName: lead.customerName, mobileNumber: lead.phoneNumber,
      emailAddress: lead.email, discom: lead.discom || "TPCODL", projectSize: `${Number(lead.systemRequirementKw || 0)}kW`,
      projectType: "On-Grid", projectCost: Number(lead.proposal?.amount || 0), panelType: "DCR", address: lead.address,
      leadBy: lead.assignedSalespersonName, status: "Project Initiated", installedCapacity: Number(lead.systemRequirementKw || 0),
      documents: lead.electricityBill?.path ? [{ _id: uid(), type: "Electricity Bill", fileName: lead.electricityBill.fileName, path: lead.electricityBill.path }] : [],
      createdAt: now
    };
    state.projects.unshift(project);
    lead.convertedProjectId = project._id;
    lead.convertedAt = now;
    lead.activityTimeline.unshift({ type: "Converted", message: `Converted to project ${project.projectCode}.`, by: reqUser.name, at: now });
    await saveState(env, state);
    return json({ message: "Lead converted successfully.", lead, project });
  }

  const leadDocMatch = path.match(/^\/api\/leads\/([^/]+)\/documents$/);
  if (leadDocMatch && method === "POST") {
    const id = decodeURIComponent(leadDocMatch[1]);
    const body = await parseBody(request);
    const lead = state.leads.find((l) => String(l._id) === id);
    if (!lead) return json({ message: "Lead not found." }, 404);
    const doc = { type: body.type || "General Document", fileName: body._file?.fileName || body.fileName || "document.pdf", path: body._file?.path || body.path || "/uploads/document.pdf" };
    lead.electricityBill = { ...doc, mimeType: body._file?.mimeType || "application/pdf" };
    await saveState(env, state);
    return json({ message: "Document uploaded.", document: doc }, 201);
  }

  const leadIdMatch = path.match(/^\/api\/leads\/([^/]+)$/);
  if (leadIdMatch) {
    const id = decodeURIComponent(leadIdMatch[1]);
    if (method === "GET") {
      const lead = state.leads.find((l) => String(l._id) === id);
      if (!lead) return json({ message: "Lead not found." }, 404);
      const auditLogs = state.leadAuditLogs.filter((a) => String(a.leadId) === id);
      return json({ ...lead, auditLogs });
    }
    if (method === "DELETE") {
      if (!isRole("admin", "operations")) return json({ message: "Forbidden" }, 403);
      const idx = state.leads.findIndex((l) => String(l._id) === id);
      if (idx === -1) return json({ message: "Lead not found." }, 404);
      state.leads.splice(idx, 1);
      await saveState(env, state);
      return json({ message: "Lead deleted successfully." });
    }
  }

  // Users / Team
  if (path === "/api/users" && method === "GET") {
    if (!isRole("admin")) return json({ message: "Forbidden" }, 403);
    return json(state.users.filter((u) => !company || u.company === company).map(formatUser));
  }

  if (path === "/api/users" && method === "POST") {
    if (!isRole("admin")) return json({ message: "Forbidden" }, 403);
    const { name, email, password, role, phone, designation } = await parseBody(request);
    if (!name || !email || !password) return json({ message: "Name, email, and password are required." }, 400);
    const normalizedEmail = String(email).toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) return json({ message: "A user with this email already exists." }, 400);
    const user = { _id: uid(), name, company: company || COMPANY_DEFAULT, email: normalizedEmail, password: String(password), role: ["admin", "operations", "bdm"].includes(role) ? role : "bdm", phone: phone || "", designation: designation || "", isActive: true, createdAt: new Date().toISOString() };
    state.users.push(user);
    await saveState(env, state);
    return json(formatUser(user), 201);
  }

  const userStatusMatch = path.match(/^\/api\/users\/([^/]+)\/status$/);
  if (userStatusMatch && method === "PUT") {
    if (!isRole("admin")) return json({ message: "Forbidden" }, 403);
    const id = decodeURIComponent(userStatusMatch[1]);
    const { isActive } = await parseBody(request);
    const user = state.users.find((u) => String(u._id) === id);
    if (!user) return json({ message: "User not found." }, 404);
    user.isActive = Boolean(isActive);
    await saveState(env, state);
    return json(formatUser(user));
  }

  const userIdMatch = path.match(/^\/api\/users\/([^/]+)$/);
  if (userIdMatch) {
    if (!isRole("admin")) return json({ message: "Forbidden" }, 403);
    const id = decodeURIComponent(userIdMatch[1]);
    if (method === "PUT") {
      const { name, phone, designation, role } = await parseBody(request);
      const user = state.users.find((u) => String(u._id) === id);
      if (!user) return json({ message: "User not found." }, 404);
      user.name = name || user.name;
      user.phone = phone ?? user.phone;
      user.designation = designation ?? user.designation;
      user.role = ["admin", "operations", "bdm"].includes(role) ? role : user.role;
      await saveState(env, state);
      return json(formatUser(user));
    }
    if (method === "DELETE") {
      if (String(reqUser.id) === id) return json({ message: "You cannot delete your own account." }, 400);
      const idx = state.users.findIndex((u) => String(u._id) === id);
      if (idx === -1) return json({ message: "User not found." }, 404);
      state.users.splice(idx, 1);
      await saveState(env, state);
      return json({ message: "User deleted successfully." });
    }
  }

  return json({ message: "Route not found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env, url);
    }
    return env.ASSETS.fetch(request);
  }
};
