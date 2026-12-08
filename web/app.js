import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  GoogleAuthProvider,
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import {
  FIREBASE_CONFIG,
  FIRESTORE_DATABASE_ID,
  FIRESTORE_PROJECT_ID,
  HOSTED_WEB_URL,
  LEGACY_WORKSPACE_STORAGE_PREFIX,
  PLANT_SECTIONS,
  REPORT_SECTION_OPTIONS,
  TOTAL_WORKSPACE_COLLECTIONS,
  WORKSPACE_EXPLICIT_STORAGE_PREFIX,
  answerLocalAgriBotQuestion,
  availableDailyLogSections,
  availablePlantSections,
  availableSummarySections,
  buildAiPlantContextSnapshot,
  buildBatchCreatePayload,
  buildBatchUpdatePayload,
  buildBomCreatePayload,
  buildBomUpdatePayload,
  buildBreadcrumbPayload,
  buildCsvReport,
  buildLocalAgriBotInsight,
  buildCustomerCreatePayload,
  buildCustomerUpdatePayload,
  buildDailyLogCreatePayload,
  buildDailyLogCsv,
  buildDailyLogMessengerText,
  buildDailyLogSnapshotPayload,
  buildDailyLogUpdatePayload,
  buildDetailedEmailReportText,
  buildDispatchCreatePayload,
  buildDispatchUpdatePayload,
  buildFinishedGoodsSnapshotPayload,
  buildGmailWebComposeUrl,
  buildInviteDocId,
  buildInviteEmailPayload,
  buildInviteRoleUpdatePayload,
  buildMemberRoleUpdatePayload,
  buildMessengerSummaryText,
  buildOrderCreatePayload,
  buildOrderUpdatePayload,
  buildPlantReport,
  buildPlantReportCsv,
  buildPlantSnapshotPayload,
  buildRawMaterialCreatePayload,
  buildRawMaterialUpdatePayload,
  buildReprocessCreatePayload,
  buildReprocessUpdatePayload,
  buildRushOrderCode,
  buildScheduleCreatePayload,
  buildScheduleUpdatePayload,
  buildSettingsCreatePayload,
  buildSettingsUpdatePayload,
  buildSkuCreatePayload,
  buildSkuInventoryXlsHtml,
  buildSkuUpdatePayload,
  buildWebInviteLink,
  buildWorkspaceInviteCode,
  buildWorkspaceInvitePayload,
  computeDailyLogFingerprint,
  computeDailyLogs,
  computeHeaderSyncStatus,
  computeKpis,
  computeRawMaterialForecasts,
  computeSkuSummaries,
  effectiveDispatchWeightKg,
  extractPlantFromWorkspaceName,
  findMatchingInviteByCodeOrLink,
  formatPlantWorkspaceName,
  generatePendingInvitePass,
  getWorkspaceSyncErrorSummary,
  isAppCheckOrAuthError,
  isCloudAiFallbackableError,
  makeDocId,
  missingCatalogEntities,
  normalizePlantSectionTarget,
  parseBulkBatchRows,
  parseInviteQueryParams,
  readExplicitWorkspaceChoice,
  resolveRole,
  resolveWorkspaceSelection,
  resolvedDispatchStatus,
  todayIsoDate
} from "./operations.js?v=20261204f";
import {
  copySnapshotImageToClipboard,
  downloadSnapshotJpeg,
  renderSnapshotToCanvas
} from "./snapshot.js?v=20261204f";
import {
  escapeHtml,
  formatNum,
  renderAiOpsTab,
  renderBomTab,
  renderCustomersTab,
  renderDailyLogTab,
  renderDispatchedTab,
  renderFinishedGoodsSnapshotView,
  renderHistoryTab,
  renderInventoryTab,
  renderMaterialsTab,
  renderOrdersTab,
  renderRecoveryTab,
  renderReportsTab,
  renderReprocessTab,
  renderScheduleTab,
  renderSummaryTab,
  renderTeamTab
} from "./views.js?v=20261204f";
import {
  closeModal,
  openAdjustRawModal,
  openBatchModal,
  openBomModal,
  openBulkBatchModal,
  openCompleteScheduleModal,
  openConfirmModal,
  openCustomerModal,
  openDispatchModal,
  openEmailShareModal,
  openFlagReprocessModal,
  openImportSkuCsvModal,
  openInviteMemberModal,
  openMessengerShareModal,
  openMultiSkuModal,
  openOrderModal,
  openRawMaterialModal,
  openReprocessModal,
  openRestoreJsonModal,
  openScheduleModal,
  openSelectiveResetModal,
  openSkuModal,
  openSkuTemplateModal
} from "./modals.js?v=20261204f";

const firebaseApp = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp, FIRESTORE_DATABASE_ID);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const TABS = [
  { id: "summary", label: "Summary", subtitle: "Live KPIs, plant section cards & alerts" },
  { id: "daily_log", label: "Daily Log", subtitle: "Auto-saving daily plant inventory, production, dispatches & orders" },
  { id: "inventory", label: "Finished Goods", subtitle: "Real-time SKU stock, cover & milling needs" },
  { id: "snapshot", label: "Snapshot", subtitle: "Live Finished Goods inventory snapshot by plant section" },
  { id: "orders", label: "Orders", subtitle: "Customer orders & fulfillment tracking" },
  { id: "dispatched", label: "Dispatched", subtitle: "Delivery receipts, returns & gate holds" },
  { id: "schedule", label: "Schedule", subtitle: "Planned milling queue & priorities" },
  { id: "recovery", label: "Recovery & Logs", subtitle: "Production batches, daily plant log & section monitor" },
  { id: "materials", label: "Raw Materials", subtitle: "Macro/Micro stock, demand simulator & restock" },
  { id: "bom", label: "Feed BOM", subtitle: "Bill of Materials recipes, Macro/Micro breakdown & batch stock readiness" },
  { id: "reprocess", label: "Reprocess", subtitle: "Returned feed quarantine & inventory restoration" },
  { id: "customers", label: "Customers", subtitle: "Customer directory & fulfillment summary" },
  { id: "reports", label: "Reports", subtitle: "CSV, Excel, PDF, Messenger/Email sharing, JSON backup & reset" },
  { id: "ai_ops", label: "10K Agri bot", subtitle: "Intelligent Bulacan Plant diagnostics, order priorities & shift assistant" },
  { id: "team", label: "Team & Access", subtitle: "Shared workspace, invites & role permissions" },
  { id: "history", label: "History", subtitle: "Recent workspace actions & sync audit trail" }
];

const state = {
  user: null,
  activeTab: "summary",
  searchText: "",
  activeWorkspaceOwnerId: "",
  myInvites: [],
  skus: [],
  orders: [],
  dispatches: [],
  batches: [],
  schedules: [],
  rawMaterials: [],
  boms: [],
  reprocessItems: [],
  customers: [],
  breadcrumbs: [],
  savedDailyLogs: [],
  localDailyLogs: [],
  teamMembers: [],
  workspaceInvites: [],
  plantSettings: null,
  myMemberRecord: null,
  hydratedCollections: new Set(),
  hadSavedWorkspaceChoice: false,
  workspaceSync: {
    inviteError: "",
    membershipError: "",
    collectionErrors: {},
    lastSyncTime: ""
  },
  pinnedPendingInviteId: "",
  generatedPendingInvite: null,
  lastSharedWorkspaceId: "",
  deepLinkApplied: false,
  deepLinkLookupAttempted: false,
  updatingAccessKeys: new Set(),
  unsubInvites: null,
  unsubWorkspace: [],

  // Filter & simulator UI state
  sectionFilter: "ALL",
  inventoryStatusFilter: "ALL",
  inventorySubTab: "stock",
  fgSnapshotNote: "",
  simLookbackDays: 14,
  simBufferPct: null,
  settingsHydrated: false,
  orderStatusFilter: "ALL",
  dispatchStatusFilter: "ALL",
  scheduleStatusFilter: "ALL",
  recoverySubTab: "batches",
  selectedDailyLogDate: "",
  dailySectionFilter: "ALL",
  dailyActivityOnly: false,
  dailyLogViewMode: "all",
  dailyAutoSaveStatus: {
    saving: false,
    error: "",
    lastSavedDate: "",
    lastSavedTime: "",
    mode: ""
  },
  materialsSubTab: "all",
  rawSectorFilter: "ALL",
  rawRiskFilter: "ALL",
  rawDemandMultiplier: 1.0,
  rawIncludeScheduled: false,
  rawLeadOverrideDays: null,
  bomBatchScaleKg: null,
  reprocessFilter: "ALL",
  reportStartDate: todayIsoDate(),
  reportEndDate: todayIsoDate(),
  reportSectionFilter: "ALL",
  reportIncludedSections: [...REPORT_SECTION_OPTIONS],
  historyCategoryFilter: "ALL",
  aiOps: {
    analyzing: false,
    error: "",
    cloudNotice: "",
    engineMode: "auto",
    showConnectPanel: false,
    insight: null,
    messages: [],
    chatSending: false,
    draftPrompt: ""
  }
};

const deepLinkParams = parseInviteQueryParams(window.location.search);
if (deepLinkParams.action === "team_invite" || deepLinkParams.inviteId || deepLinkParams.workspaceOwnerId) {
  state.activeTab = "team";
}

function showToast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add("hidden"), 4000);
}

function isLocalOrigin() {
  const host = (window.location.hostname || "").toLowerCase();
  const protocol = (window.location.protocol || "").toLowerCase();
  return protocol === "file:" || host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

function getCurrentPortalUrl() {
  const origin = window.location.origin || "";
  if (!origin || origin === "null") return HOSTED_WEB_URL;
  const cleanPath = (window.location.pathname || "/")
    .replace(/\/index\.html$/i, "")
    .replace(/\/+$/, "");
  return `${origin}${cleanPath}`;
}

function getWebOriginBase() {
  const origin = window.location.origin || "";
  if (origin.startsWith("https://") && !isLocalOrigin()) {
    return getCurrentPortalUrl();
  }
  return HOSTED_WEB_URL;
}

function getActiveRole() {
  if (!state.user || !state.activeWorkspaceOwnerId) return resolveRole("Viewer");
  if (state.activeWorkspaceOwnerId === state.user.uid) return resolveRole("Admin");
  if (state.myMemberRecord?.role) return resolveRole(state.myMemberRecord.role);
  const activeInvite = state.myInvites.find(
    (inv) => inv.status === "Active" && inv.workspaceOwnerId === state.activeWorkspaceOwnerId
  );
  return resolveRole(activeInvite?.role || "Viewer");
}

function getAvailableWorkspaces() {
  if (!state.user) return [];
  const personal = {
    workspaceOwnerId: state.user.uid,
    label: "My Bulacan Plant Workspace (Owner)",
    role: "Admin",
    ownerEmail: state.user.email || ""
  };
  const sharedMap = new Map();
  for (const inv of state.myInvites) {
    if (inv.status === "Active" && inv.workspaceOwnerId && inv.workspaceOwnerId !== state.user.uid) {
      if (!sharedMap.has(inv.workspaceOwnerId)) {
        sharedMap.set(inv.workspaceOwnerId, {
          workspaceOwnerId: inv.workspaceOwnerId,
          label: `Shared: ${inv.workspaceName || "Bulacan Plant"} (${inv.ownerEmail || inv.invitedByEmail || "Shared"})`,
          role: resolveRole(inv.role).label,
          ownerEmail: inv.ownerEmail || inv.invitedByEmail || ""
        });
      }
    }
  }
  return [personal, ...sharedMap.values()];
}

function getPendingInvitesForMe() {
  return state.myInvites.filter((inv) => inv.status === "Pending" && inv.workspaceOwnerId);
}

function setActivePlantFilter(nextSection) {
  const normalized = PLANT_SECTIONS.includes(nextSection) ? nextSection : "ALL";
  state.sectionFilter = normalized;
  state.dailySectionFilter = normalized;
  state.reportSectionFilter = normalized;
}

async function logBreadcrumb({ category, action, details = "", entityRef = "", severity = "Info", screenTab = "" }) {
  const ownerId = state.activeWorkspaceOwnerId;
  if (!ownerId || !getActiveRole().canWriteOperations) return;
  try {
    const payload = buildBreadcrumbPayload(
      ownerId,
      {
        actorType: "User",
        category,
        action,
        details: `${details}${state.user?.email ? ` (${state.user.email})` : ""}`.trim(),
        screenTab: screenTab || TABS.find((t) => t.id === state.activeTab)?.label || "Web Portal",
        entityRef,
        trailPath: `Web > ${category}`,
        severity
      },
      serverTimestamp()
    );
    await setDoc(doc(db, "users", ownerId, "breadcrumbs", makeDocId("bc")), payload);
  } catch (err) {
    console.warn("Breadcrumb log skipped:", err);
  }
}

async function commitOperationsInChunks(ops) {
  const batchOps = [];
  const recreateOps = [];
  for (const op of ops) {
    if (op.type === "recreate") recreateOps.push(op);
    else batchOps.push(op);
  }
  for (let i = 0; i < batchOps.length; i += 350) {
    const chunk = batchOps.slice(i, i + 350);
    const batch = writeBatch(db);
    for (const op of chunk) {
      if (op.type === "set") batch.set(op.ref, op.data);
      else if (op.type === "update") batch.update(op.ref, op.data);
      else if (op.type === "delete") batch.delete(op.ref);
    }
    await batch.commit();
  }
  for (const op of recreateOps) {
    await deleteDoc(op.ref);
    await setDoc(op.ref, op.data);
  }
}

let dailyAutoSaveTimer = null;
let lastAutoSaveDateSeen = todayIsoDate();

function readLocalDailyLogs(ownerId) {
  if (!ownerId) return [];
  try {
    const raw = localStorage.getItem(`10k_daily_logs_${ownerId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writeLocalDailyLog(ownerId, record) {
  if (!ownerId || !record?.date) return;
  const existing = readLocalDailyLogs(ownerId).filter((r) => r?.date && r.date !== record.date);
  const updated = [record, ...existing].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 120);
  try {
    localStorage.setItem(`10k_daily_logs_${ownerId}`, JSON.stringify(updated));
  } catch (_) {}
  state.localDailyLogs = updated;
}

function coreCollectionsHydrated() {
  return (
    state.hydratedCollections.has("skus") &&
    state.hydratedCollections.has("orders") &&
    state.hydratedCollections.has("dispatches") &&
    state.hydratedCollections.has("production_batches") &&
    state.hydratedCollections.has("daily_logs")
  );
}

async function persistDailyLogSnapshot(targetDate = todayIsoDate(), saveMode = "Auto") {
  const ownerId = state.activeWorkspaceOwnerId;
  if (!ownerId || !state.user) return;
  const logs = computeDailyLogs({
    skus: state.skus,
    batches: state.batches,
    dispatches: state.dispatches,
    orders: state.orders,
    savedDailyLogs: state.savedDailyLogs,
    todayIso: todayIsoDate()
  });
  const dayLog = logs.find((l) => l.date === targetDate) || logs[0];
  if (!dayLog) return;

  const snapshotHash = computeDailyLogFingerprint(dayLog);
  const existingCloud = state.savedDailyLogs.find((d) => d.date === dayLog.date);
  const now = new Date();
  const savedTimeLabel = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

  const localCopy = {
    ...buildDailyLogCreatePayload(
      ownerId,
      dayLog,
      {
        saveMode,
        snapshotHash,
        savedByEmail: state.user?.email || "",
        savedTimeLabel
      },
      now.toISOString()
    ),
    id: dayLog.date
  };
  writeLocalDailyLog(ownerId, localCopy);

  if (!getActiveRole().canWriteOperations) {
    render();
    return;
  }
  if (!coreCollectionsHydrated()) return;

  if (saveMode === "Auto" && existingCloud && existingCloud.snapshotHash === snapshotHash) {
    return;
  }

  state.dailyAutoSaveStatus = {
    ...state.dailyAutoSaveStatus,
    saving: true,
    error: ""
  };
  if (state.activeTab === "daily_log") render();

  try {
    const logRef = doc(db, "users", ownerId, "daily_logs", dayLog.date);
    if (existingCloud) {
      await updateDoc(
        logRef,
        buildDailyLogUpdatePayload(
          dayLog,
          {
            saveMode,
            snapshotHash,
            savedByEmail: state.user?.email || "",
            savedTimeLabel
          },
          serverTimestamp()
        )
      );
    } else {
      await setDoc(
        logRef,
        buildDailyLogCreatePayload(
          ownerId,
          dayLog,
          {
            saveMode,
            snapshotHash,
            savedByEmail: state.user?.email || "",
            savedTimeLabel
          },
          serverTimestamp()
        )
      );
    }
    state.dailyAutoSaveStatus = {
      saving: false,
      error: "",
      lastSavedDate: dayLog.date,
      lastSavedTime: savedTimeLabel,
      mode: saveMode
    };
    if (saveMode === "Manual") {
      showToast(`Saved Daily Log snapshot for ${dayLog.date}.`);
      logBreadcrumb({
        category: "Reports",
        action: "Saved Daily Log Snapshot",
        details: `${dayLog.date} (${saveMode})`,
        entityRef: dayLog.date,
        severity: "Success"
      });
    }
  } catch (err) {
    console.warn("Daily log auto-save error:", err);
    state.dailyAutoSaveStatus = {
      saving: false,
      error: err?.message || "Could not write daily log to Firestore.",
      lastSavedDate: dayLog.date,
      lastSavedTime: savedTimeLabel,
      mode: saveMode
    };
    if (saveMode === "Manual") {
      showToast(err?.message || "Failed to save Daily Log snapshot.");
    }
  }
  render();
}

function scheduleAutoSaveDailyLogs() {
  if (!state.user || !state.activeWorkspaceOwnerId) return;
  if (!coreCollectionsHydrated()) return;
  clearTimeout(dailyAutoSaveTimer);
  dailyAutoSaveTimer = setTimeout(() => {
    persistDailyLogSnapshot(todayIsoDate(), "Auto");
  }, 1200);
}

// Roll over automatically at midnight if browser stays open
setInterval(() => {
  const nowDay = todayIsoDate();
  if (nowDay !== lastAutoSaveDateSeen) {
    const prevDay = lastAutoSaveDateSeen;
    lastAutoSaveDateSeen = nowDay;
    if (state.user && state.activeWorkspaceOwnerId && coreCollectionsHydrated()) {
      persistDailyLogSnapshot(prevDay, "Auto").then(() => persistDailyLogSnapshot(nowDay, "Auto"));
    }
  }
}, 60_000);

// 10K Agri bot Runtime (Firebase AI Logic Gemini 3.8 Flash + optional browser App Check / AI Studio Key + Live Telemetry Engine)
const WEB_APPCHECK_STORAGE_KEY = "feedmill_web_appcheck_v1";
const WEB_GEMINI_KEY_STORAGE_KEY = "feedmill_web_gemini_key_v1";

function readWebAiConnectionConfig() {
  try {
    const rawAppCheck = JSON.parse(localStorage.getItem(WEB_APPCHECK_STORAGE_KEY) || "{}");
    const geminiApiKey = String(localStorage.getItem(WEB_GEMINI_KEY_STORAGE_KEY) || "").trim();
    return {
      siteKey: String(rawAppCheck?.siteKey || "").trim(),
      providerType: rawAppCheck?.providerType === "v3" ? "v3" : "enterprise",
      debugToken: String(rawAppCheck?.debugToken || "").trim(),
      geminiApiKey
    };
  } catch (_) {
    return { siteKey: "", providerType: "enterprise", debugToken: "", geminiApiKey: "" };
  }
}

function saveWebAiConnectionConfig({ siteKey = "", providerType = "enterprise", debugToken = "", geminiApiKey = "" }) {
  try {
    const cleanSite = String(siteKey || "").trim();
    const cleanDebug = String(debugToken || "").trim();
    const cleanKey = String(geminiApiKey || "").trim();
    if (cleanSite || cleanDebug) {
      localStorage.setItem(
        WEB_APPCHECK_STORAGE_KEY,
        JSON.stringify({ siteKey: cleanSite, providerType: providerType === "v3" ? "v3" : "enterprise", debugToken: cleanDebug })
      );
    } else {
      localStorage.removeItem(WEB_APPCHECK_STORAGE_KEY);
    }
    if (cleanKey) {
      localStorage.setItem(WEB_GEMINI_KEY_STORAGE_KEY, cleanKey);
    } else {
      localStorage.removeItem(WEB_GEMINI_KEY_STORAGE_KEY);
    }
  } catch (_) {}
  aiDepsPromise = null;
  aiAppCheckInitPromise = null;
  aiBackendInstance = null;
  aiInsightModel = null;
  aiChatModel = null;
  activeAiChat = null;
}

const AGRI_BOT_SYSTEM_PROMPT =
  "You are 10K Agri bot, the Senior FeedMill Production, Inventory & Dispatch Strategist for 10K Agri Feeds – Bulacan Plant. " +
  "You oversee all 4 plant sections (SAN ROQUE, PANDACAQUI, LA UNION QUAIL FEEDS, SELECTA) and all milling lines " +
  "(MIXING/CONVEYOR, GRINDING /MIXING, GRINDING/BLOWER FAN, GRINDING/BLOWER FAN/HAMMERMILL). " +
  "Lead immediately with a decisive verdict or direct answer, then provide concise quantitative bullets citing exact product names, " +
  "plant sections, kg, bags, %, PO codes, DR references, dates, and BOM raw material run-out bottlenecks from the live snapshot. " +
  "Never invent metrics not present in the snapshot.";

let aiDepsPromise = null;
let aiAppCheckInitPromise = null;
let aiBackendInstance = null;
let aiInsightSchemaObj = null;
let aiInsightModel = null;
let aiChatModel = null;
let activeAiChat = null;

async function ensureWebAppCheckIfConfigured() {
  const cfg = readWebAiConnectionConfig();
  if (!cfg.siteKey && !cfg.debugToken) return;
  if (!aiAppCheckInitPromise) {
    aiAppCheckInitPromise = (async () => {
      if (cfg.debugToken) {
        self.FIREBASE_APPCHECK_DEBUG_TOKEN = cfg.debugToken === "true" ? true : cfg.debugToken;
      }
      const { initializeAppCheck, ReCaptchaEnterpriseProvider, ReCaptchaV3Provider, CustomProvider } =
        await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-app-check.js");
      let provider;
      if (cfg.siteKey) {
        provider = cfg.providerType === "v3"
          ? new ReCaptchaV3Provider(cfg.siteKey)
          : new ReCaptchaEnterpriseProvider(cfg.siteKey);
      } else {
        provider = new CustomProvider({
          getToken: async () => ({
            token: cfg.debugToken,
            expireTimeMillis: Date.now() + 50 * 60 * 1000
          })
        });
      }
      initializeAppCheck(firebaseApp, { provider, isTokenAutoRefreshEnabled: true });
    })().catch((err) => {
      aiAppCheckInitPromise = null;
      throw err;
    });
  }
  await aiAppCheckInitPromise;
}

async function ensureAiRuntime() {
  await ensureWebAppCheckIfConfigured();
  if (!aiDepsPromise) {
    aiDepsPromise = import("https://www.gstatic.com/firebasejs/11.10.0/firebase-ai.js");
  }
  const { GoogleAIBackend, Schema, getAI, getGenerativeModel } = await aiDepsPromise;
  if (!aiBackendInstance) {
    aiBackendInstance = getAI(firebaseApp, { backend: new GoogleAIBackend() });
  }
  if (!aiInsightSchemaObj) {
    aiInsightSchemaObj = Schema.object({
      properties: {
        executiveSummary: Schema.string({
          description: "3-sentence operational verdict for 10K Agri Feeds Bulacan Plant covering stock availability, urgent PO shortfalls, recovery rate, and immediate priority."
        }),
        stockoutAlerts: Schema.array({
          items: Schema.string(),
          description: "Top urgent SKU stockout or low-cover alerts with exact kg/bags and days of cover."
        }),
        orderPriorityAlerts: Schema.array({
          items: Schema.string(),
          description: "At-risk open, partial, or RUSH customer POs with customer, product, remaining bags/kg, due date, and stock shortfall."
        }),
        recoveryWarnings: Schema.array({
          items: Schema.string(),
          description: "Production batches below 98.5% recovery, variance losses, or reprocess/hold bottlenecks."
        }),
        rawMaterialAlerts: Schema.array({
          items: Schema.string(),
          description: "Raw materials at Order Now / Running Low risk, run-out days, recommended restock kg, and affected BOM SKUs."
        }),
        shiftRecommendations: Schema.array({
          items: Schema.string(),
          description: "Actionable next-shift production plan naming plant section, milling line, and target bags."
        })
      },
      optionalProperties: ["orderPriorityAlerts", "rawMaterialAlerts"]
    });
  }
  return { getGenerativeModel, aiBackend: aiBackendInstance, aiInsightSchema: aiInsightSchemaObj };
}

async function getAiInsightModel() {
  if (!aiInsightModel) {
    const { getGenerativeModel, aiBackend, aiInsightSchema } = await ensureAiRuntime();
    aiInsightModel = getGenerativeModel(aiBackend, {
      model: "gemini-3.8-flash",
      systemInstruction: AGRI_BOT_SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: aiInsightSchema
      }
    });
  }
  return aiInsightModel;
}

async function getAiChatModel() {
  if (!aiChatModel) {
    const { getGenerativeModel, aiBackend } = await ensureAiRuntime();
    aiChatModel = getGenerativeModel(aiBackend, {
      model: "gemini-3.8-flash",
      systemInstruction: AGRI_BOT_SYSTEM_PROMPT
    });
  }
  return aiChatModel;
}

async function callUserKeyGemini({ apiKey, contents, systemInstruction = "", jsonMode = false }) {
  const modelsToTry = ["gemini-3.8-flash", "gemini-2.5-flash"];
  let lastError = null;
  for (const modelName of modelsToTry) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const body = {
        contents,
        ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
        ...(jsonMode ? { generationConfig: { responseMimeType: "application/json" } } : {})
      };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = payload?.error?.message || `Gemini API returned HTTP ${res.status}`;
        const err = new Error(msg);
        err.status = res.status;
        if (res.status === 404 && modelName !== modelsToTry[modelsToTry.length - 1]) {
          lastError = err;
          continue;
        }
        throw err;
      }
      const text = payload?.candidates?.[0]?.content?.parts?.map((p) => p?.text || "").join("") || "";
      if (!text.trim()) throw new Error("Gemini returned an empty response.");
      return text;
    } catch (err) {
      if (err?.name === "AbortError") {
        throw new Error("Gemini request timed out after 45 seconds.");
      }
      lastError = err;
      if (err?.status !== 404 || modelName === modelsToTry[modelsToTry.length - 1]) {
        throw err;
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error("Gemini request failed.");
}

function buildCurrentAiContext() {
  const summaries = computeSkuSummaries({
    skus: state.skus,
    batches: state.batches,
    dispatches: state.dispatches,
    orders: state.orders,
    reprocessItems: state.reprocessItems,
    lookbackDays: state.simLookbackDays,
    globalSafetyBufferPct: state.simBufferPct
  });
  const kpis = computeKpis({
    summaries,
    orders: state.orders,
    dispatches: state.dispatches,
    batches: state.batches,
    rawMaterials: state.rawMaterials,
    schedules: state.schedules
  });
  const fullPayload = {
    kpis,
    summaries,
    batches: state.batches,
    schedules: state.schedules,
    orders: state.orders,
    dispatches: state.dispatches,
    rawMaterials: state.rawMaterials,
    boms: state.boms,
    reprocessItems: state.reprocessItems
  };
  return {
    summaries,
    kpis,
    fullPayload,
    contextText: buildAiPlantContextSnapshot(fullPayload)
  };
}

function normalizeParsedInsight(parsed, engineMode = "gemini") {
  return {
    executiveSummary: String(parsed?.executiveSummary || "Analysis complete."),
    stockoutAlerts: Array.isArray(parsed?.stockoutAlerts) ? parsed.stockoutAlerts.filter(Boolean) : [],
    orderPriorityAlerts: Array.isArray(parsed?.orderPriorityAlerts) ? parsed.orderPriorityAlerts.filter(Boolean) : [],
    recoveryWarnings: Array.isArray(parsed?.recoveryWarnings) ? parsed.recoveryWarnings.filter(Boolean) : [],
    rawMaterialAlerts: Array.isArray(parsed?.rawMaterialAlerts) ? parsed.rawMaterialAlerts.filter(Boolean) : [],
    shiftRecommendations: Array.isArray(parsed?.shiftRecommendations) ? parsed.shiftRecommendations.filter(Boolean) : [],
    engineMode
  };
}

async function runAiPlantAnalysis() {
  if (!state.user || state.aiOps.analyzing) return;
  const { summaries, fullPayload, contextText } = buildCurrentAiContext();
  const connCfg = readWebAiConnectionConfig();
  state.aiOps = {
    ...state.aiOps,
    analyzing: true,
    error: "",
    cloudNotice: ""
  };
  render();

  logBreadcrumb({
    category: "AI Ops",
    action: "Requested 10K Agri bot Plant Analysis",
    details: `Submitted ${summaries.length} SKUs, ${state.orders.length} orders, ${state.batches.length} batches, ${state.schedules.length} schedules`,
    screenTab: "10K Agri bot",
    entityRef: "10K Agri bot Analysis",
    severity: "Info"
  });

  try {
    const prompt =
      `Analyze this complete live 10K Agri Feeds – Bulacan Plant telemetry snapshot and return JSON with keys ` +
      `executiveSummary, stockoutAlerts, orderPriorityAlerts, recoveryWarnings, rawMaterialAlerts, shiftRecommendations:\n${contextText}`;

    let insight;
    if (connCfg.geminiApiKey) {
      const rawText = await callUserKeyGemini({
        apiKey: connCfg.geminiApiKey,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        systemInstruction: AGRI_BOT_SYSTEM_PROMPT,
        jsonMode: true
      });
      insight = normalizeParsedInsight(JSON.parse(rawText), "gemini_key");
    } else {
      const model = await getAiInsightModel();
      const result = await model.generateContent(prompt);
      const rawText = result?.response?.text?.() || "";
      if (!rawText.trim()) throw new Error("10K Agri bot received an empty response from Gemini.");
      insight = normalizeParsedInsight(JSON.parse(rawText), "gemini");
    }

    state.aiOps = {
      ...state.aiOps,
      analyzing: false,
      error: "",
      cloudNotice: "",
      engineMode: insight.engineMode,
      insight
    };
    logBreadcrumb({
      category: "AI Ops",
      action: "10K Agri bot Plant Analysis Completed",
      details: `${insight.stockoutAlerts.length} stockout alerts • ${insight.orderPriorityAlerts.length} order alerts • ${insight.shiftRecommendations.length} shift recommendations`,
      screenTab: "10K Agri bot",
      entityRef: "10K Agri bot Analysis",
      severity: "Success"
    });
  } catch (err) {
    const msg = err?.message || "10K Agri bot analysis failed.";
    if (isCloudAiFallbackableError(err, Boolean(connCfg.geminiApiKey))) {
      const localInsight = buildLocalAgriBotInsight(fullPayload);
      const reasonPrefix = isAppCheckOrAuthError(err)
        ? `Cloud Gemini on Web returned App Check attestation error (${msg}).`
        : `Cloud Gemini on Web is currently unavailable (${msg}).`;
      state.aiOps = {
        ...state.aiOps,
        analyzing: false,
        error: "",
        engineMode: "telemetry",
        cloudNotice:
          `${reasonPrefix} Running 10K Agri bot Live Telemetry Diagnostics directly from your synced Firestore workspace. ` +
          `Click "Connect Cloud AI" to add an AI Studio API key or Web App Check token.`,
        insight: localInsight
      };
      logBreadcrumb({
        category: "AI Ops",
        action: "10K Agri bot Live Telemetry Analysis",
        details: "Web Cloud AI unavailable; computed live Firestore telemetry diagnostics",
        screenTab: "10K Agri bot",
        entityRef: "10K Agri bot Analysis",
        severity: "Warning"
      });
    } else {
      state.aiOps = {
        ...state.aiOps,
        analyzing: false,
        error: msg
      };
      logBreadcrumb({
        category: "AI Ops",
        action: "10K Agri bot Plant Analysis Failed",
        details: msg,
        screenTab: "10K Agri bot",
        entityRef: "10K Agri bot Analysis",
        severity: "Error"
      });
    }
  }
  render();
}

function retryAiChatMessage(failedMsgId, prompt) {
  if (state.aiOps.chatSending || !prompt) return;
  const msgs = Array.isArray(state.aiOps.messages) ? state.aiOps.messages : [];
  const idx = msgs.findIndex((m) => m.id === failedMsgId);
  if (idx >= 0) {
    const prevUserIdx = idx > 0 && msgs[idx - 1].isUser && msgs[idx - 1].text === prompt ? idx - 1 : -1;
    state.aiOps.messages = msgs.filter((_, i) => i !== idx && i !== prevUserIdx);
  }
  sendAiChatMessage(prompt);
}

async function sendAiChatMessage(rawPrompt) {
  const trimmed = String(rawPrompt || "").trim();
  if (!trimmed || state.aiOps.chatSending || !state.user) return;
  const userMsgId = makeDocId("msg_u");
  const botMsgId = makeDocId("msg_a");
  const connCfg = readWebAiConnectionConfig();

  const priorCleanTurns = (Array.isArray(state.aiOps.messages) ? state.aiOps.messages : [])
    .filter((m) => m.text && !m.failedPrompt && !m.isStreaming && !m.text.startsWith("Error contacting "))
    .slice(-8)
    .map((m) => ({
      role: m.isUser ? "user" : "model",
      parts: [{ text: m.text }]
    }));

  state.aiOps = {
    ...state.aiOps,
    draftPrompt: "",
    chatSending: true,
    messages: [
      ...state.aiOps.messages,
      { id: userMsgId, isUser: true, text: trimmed, isStreaming: false },
      { id: botMsgId, isUser: false, text: "", isStreaming: true }
    ]
  };
  render();

  logBreadcrumb({
    category: "AI Ops",
    action: "Sent 10K Agri bot Prompt",
    details: trimmed.slice(0, 200),
    screenTab: "10K Agri bot",
    entityRef: "10K Agri bot",
    severity: "Info"
  });

  const { fullPayload, contextText } = buildCurrentAiContext();
  const fullPromptWithSnapshot = `[LIVE BULACAN PLANT TELEMETRY SNAPSHOT]\n${contextText}\n\n[OPERATOR QUESTION]\n${trimmed}`;

  try {
    let accumulated = "";
    let usedMode = "gemini";

    if (connCfg.geminiApiKey) {
      usedMode = "gemini_key";
      const contents = [
        ...priorCleanTurns,
        { role: "user", parts: [{ text: fullPromptWithSnapshot }] }
      ];
      accumulated = await callUserKeyGemini({
        apiKey: connCfg.geminiApiKey,
        contents,
        systemInstruction: AGRI_BOT_SYSTEM_PROMPT,
        jsonMode: false
      });
    } else {
      const chatModel = await getAiChatModel();
      activeAiChat = chatModel.startChat({ history: priorCleanTurns });
      const streamResult = await activeAiChat.sendMessageStream(fullPromptWithSnapshot);
      for await (const chunk of streamResult.stream) {
        const piece = chunk?.text?.() || "";
        if (piece) {
          accumulated += piece;
          state.aiOps.messages = state.aiOps.messages.map((m) =>
            m.id === botMsgId ? { ...m, text: accumulated, isStreaming: true } : m
          );
          const feedEl = document.getElementById("ai-chat-feed");
          if (feedEl) {
            const bubbles = feedEl.querySelectorAll(".ai-bubble");
            const lastBubble = bubbles[bubbles.length - 1];
            if (lastBubble) {
              lastBubble.textContent = `${accumulated} ▌`;
              feedEl.scrollTop = feedEl.scrollHeight;
            }
          }
        }
      }
      if (!accumulated.trim()) {
        const awaited = await streamResult.response;
        accumulated = awaited?.text?.() || "";
      }
      if (!accumulated.trim()) {
        throw new Error("10K Agri bot received an empty response from Gemini.");
      }
    }

    state.aiOps = {
      ...state.aiOps,
      engineMode: usedMode,
      cloudNotice: "",
      messages: state.aiOps.messages.map((m) =>
        m.id === botMsgId ? { ...m, text: accumulated, isStreaming: false, failedPrompt: "" } : m
      )
    };
    logBreadcrumb({
      category: "AI Ops",
      action: "10K Agri bot Response Received",
      details: `Responded (${accumulated.length} chars) to: ${trimmed.slice(0, 80)}`,
      screenTab: "10K Agri bot",
      entityRef: "10K Agri bot",
      severity: "Success"
    });
  } catch (err) {
    const errText = err?.message || "Failed to contact 10K Agri bot.";
    if (isCloudAiFallbackableError(err, Boolean(connCfg.geminiApiKey))) {
      const localReply = answerLocalAgriBotQuestion(trimmed, fullPayload);
      const reasonPrefix = isAppCheckOrAuthError(err)
        ? `Cloud Gemini on Web returned App Check attestation error (${errText}).`
        : `Cloud Gemini on Web is currently unavailable (${errText}).`;
      state.aiOps = {
        ...state.aiOps,
        engineMode: "telemetry",
        cloudNotice:
          `${reasonPrefix} 10K Agri bot answered using Live Telemetry Diagnostics from your synced Firestore workspace. ` +
          `Click "Connect Cloud AI" to enable Cloud Gemini on Web.`,
        messages: state.aiOps.messages.map((m) =>
          m.id === botMsgId ? { ...m, text: localReply, isStreaming: false, failedPrompt: "" } : m
        )
      };
      logBreadcrumb({
        category: "AI Ops",
        action: "10K Agri bot Answered via Live Telemetry",
        details: `Answered "${trimmed.slice(0, 60)}" from live Firestore telemetry`,
        screenTab: "10K Agri bot",
        entityRef: "10K Agri bot",
        severity: "Warning"
      });
    } else {
      state.aiOps.messages = state.aiOps.messages.map((m) =>
        m.id === botMsgId
          ? {
              ...m,
              text: `Error contacting 10K Agri bot (Gemini AI): ${errText}`,
              isStreaming: false,
              failedPrompt: trimmed
            }
          : m
      );
      logBreadcrumb({
        category: "AI Ops",
        action: "10K Agri bot Request Failed",
        details: errText,
        screenTab: "10K Agri bot",
        entityRef: "10K Agri bot",
        severity: "Error"
      });
    }
  } finally {
    state.aiOps.chatSending = false;
    render();
    const feedEl = document.getElementById("ai-chat-feed");
    if (feedEl) feedEl.scrollTop = feedEl.scrollHeight;
  }
}

function resetAiChat() {
  activeAiChat = null;
  state.aiOps = {
    ...state.aiOps,
    messages: [],
    error: state.aiOps.error
  };
  render();
}

function clearWorkspaceListeners() {
  clearTimeout(dailyAutoSaveTimer);
  for (const unsub of state.unsubWorkspace) {
    try {
      unsub();
    } catch (_) {}
  }
  state.unsubWorkspace = [];
}

function readSavedWorkspaceForUser(uid) {
  if (!uid) return { savedWorkspaceId: "", hasExplicitChoice: false };
  try {
    return readExplicitWorkspaceChoice({
      explicitValue: localStorage.getItem(`${WORKSPACE_EXPLICIT_STORAGE_PREFIX}${uid}`) || "",
      legacyValue: localStorage.getItem(`${LEGACY_WORKSPACE_STORAGE_PREFIX}${uid}`) || "",
      personalUid: uid
    });
  } catch (_) {
    return { savedWorkspaceId: "", hasExplicitChoice: false };
  }
}

function writeExplicitWorkspaceForUser(uid, ownerId) {
  if (!uid || !ownerId) return;
  try {
    localStorage.setItem(`${WORKSPACE_EXPLICIT_STORAGE_PREFIX}${uid}`, ownerId);
    localStorage.setItem(`${LEGACY_WORKSPACE_STORAGE_PREFIX}${uid}`, ownerId);
  } catch (_) {}
}

async function repairMissingMemberRecordIfActiveInvite(ownerId) {
  const user = state.user;
  if (!user || !ownerId || ownerId === user.uid) return false;
  const activeInv = state.myInvites.find(
    (inv) => inv.status === "Active" && inv.workspaceOwnerId === ownerId
  );
  if (!activeInv) return false;
  try {
    const memberRef = doc(db, "users", ownerId, "team_members", user.uid);
    const snap = await getDoc(memberRef).catch(() => null);
    if (snap?.exists()) return false;
    const emailLower = (user.email || "").trim().toLowerCase();
    const displayName = (user.displayName || activeInv.memberDisplayName || emailLower.split("@")[0] || "Member").slice(0, 120);
    await setDoc(memberRef, {
      userId: user.uid,
      workspaceOwnerId: ownerId,
      inviteId: activeInv.id,
      email: emailLower,
      displayName,
      role: resolveRole(activeInv.role).label,
      invitedByEmail: activeInv.invitedByEmail || activeInv.ownerEmail || "admin",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (err) {
    console.warn("Auto-repair team_members skipped:", err);
    return false;
  }
}

function subscribeWorkspace(ownerId, { persistChoice = false } = {}) {
  clearWorkspaceListeners();
  state.activeWorkspaceOwnerId = ownerId;
  if (state.user && ownerId && ownerId !== state.user.uid) {
    state.lastSharedWorkspaceId = ownerId;
  }
  state.settingsHydrated = false;
  state.plantSettings = null;
  state.hydratedCollections = new Set();
  state.savedDailyLogs = [];
  state.localDailyLogs = readLocalDailyLogs(ownerId);
  state.workspaceSync.membershipError = "";
  state.workspaceSync.collectionErrors = {};
  activeAiChat = null;
  state.aiOps = {
    analyzing: false,
    error: "",
    cloudNotice: "",
    engineMode: "auto",
    showConnectPanel: false,
    insight: null,
    messages: [],
    chatSending: false,
    draftPrompt: ""
  };
  if (persistChoice && state.user) {
    state.hadSavedWorkspaceChoice = true;
    writeExplicitWorkspaceForUser(state.user.uid, ownerId);
  }

  const userRef = doc(db, "users", ownerId);
  const attach = (subName, setter, triggerAutoSave = false) => {
    const unsub = onSnapshot(
      collection(userRef, subName),
      (snap) => {
        state.hydratedCollections.add(subName);
        if (state.workspaceSync.collectionErrors[subName]) {
          delete state.workspaceSync.collectionErrors[subName];
        }
        state.workspaceSync.lastSyncTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        setter(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        if (triggerAutoSave) scheduleAutoSaveDailyLogs();
        render();
      },
      (err) => {
        console.warn(`Snapshot error (${subName}):`, err);
        state.workspaceSync.collectionErrors[subName] = err?.message || "Permission or network error";
        render();
      }
    );
    state.unsubWorkspace.push(unsub);
  };

  attach("skus", (list) => {
    state.skus = list.sort((a, b) => (a.productName || "").localeCompare(b.productName || ""));
  }, true);
  attach("orders", (list) => {
    state.orders = list.sort((a, b) => (b.orderDate || "").localeCompare(a.orderDate || ""));
  }, true);
  attach("dispatches", (list) => {
    state.dispatches = list.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, true);
  attach("production_batches", (list) => {
    state.batches = list.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, true);
  attach("daily_logs", (list) => {
    state.savedDailyLogs = list.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, true);
  attach("schedules", (list) => {
    state.schedules = list.sort((a, b) => (b.scheduledDate || "").localeCompare(a.scheduledDate || ""));
  });
  attach("raw_materials", (list) => {
    state.rawMaterials = list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    window.dispatchEvent(new CustomEvent("10k:rawMaterialsUpdated"));
  });
  attach("boms", (list) => {
    state.boms = list.sort((a, b) => (a.productName || "").localeCompare(b.productName || ""));
  });
  attach("reprocess_items", (list) => {
    state.reprocessItems = list.sort((a, b) => (b.returnedDate || "").localeCompare(a.returnedDate || ""));
  });
  attach("customers", (list) => {
    state.customers = list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  });
  attach("breadcrumbs", (list) => {
    state.breadcrumbs = list.sort((a, b) => Number(b.timestampMillis || 0) - Number(a.timestampMillis || 0));
  });
  attach("team_members", (list) => {
    state.teamMembers = list.sort((a, b) => (a.email || "").localeCompare(b.email || ""));
  });

  let subTeamInvites = [];
  let rootTeamInvites = [];
  const syncMergedWorkspaceInvites = () => {
    const merged = new Map();
    for (const inv of rootTeamInvites) {
      if (inv?.id) merged.set(inv.id, inv);
    }
    for (const inv of subTeamInvites) {
      if (inv?.id) merged.set(inv.id, inv);
    }
    state.workspaceInvites = Array.from(merged.values()).sort((a, b) =>
      (a.memberEmail || "").localeCompare(b.memberEmail || "")
    );
  };

  attach("team_invites", (list) => {
    subTeamInvites = list;
    syncMergedWorkspaceInvites();
  });

  if (state.user && ownerId === state.user.uid) {
    const unsubRootInvites = onSnapshot(
      query(collection(db, "workspace_invites"), where("workspaceOwnerId", "==", ownerId)),
      (snap) => {
        rootTeamInvites = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        syncMergedWorkspaceInvites();
        render();
      },
      (err) => {
        console.warn("Owner root workspace_invites snapshot error:", err);
      }
    );
    state.unsubWorkspace.push(unsubRootInvites);
  }

  const unsubSettings = onSnapshot(
    doc(userRef, "settings", "plant_state"),
    (snap) => {
      state.plantSettings = snap.exists() ? { id: snap.id, ...snap.data() } : null;
      if (state.plantSettings && !state.settingsHydrated) {
        state.simLookbackDays = Number(state.plantSettings.lookbackDays || 14);
        state.settingsHydrated = true;
      }
      render();
    },
    (err) => {
      console.warn("Settings snapshot error:", err);
    }
  );
  state.unsubWorkspace.push(unsubSettings);

  if (state.user && ownerId !== state.user.uid) {
    let repairedOnce = false;
    const unsubSelf = onSnapshot(
      doc(userRef, "team_members", state.user.uid),
      (snap) => {
        state.workspaceSync.membershipError = "";
        state.myMemberRecord = snap.exists() ? snap.data() : null;
        if (!snap.exists() && !repairedOnce) {
          repairedOnce = true;
          repairMissingMemberRecordIfActiveInvite(ownerId).then((repaired) => {
            if (repaired && state.activeWorkspaceOwnerId === ownerId) {
              subscribeWorkspace(ownerId, { persistChoice: false });
            }
          });
        }
        render();
      },
      (err) => {
        state.workspaceSync.membershipError = err?.message || String(err);
        render();
      }
    );
    state.unsubWorkspace.push(unsubSelf);
  } else {
    state.myMemberRecord = null;
  }

  render();
}

function applyInviteSnapshotDocs(user, docs = []) {
  state.workspaceSync.inviteError = "";
  state.myInvites = docs.map((d) => ({ id: d.id, ...d.data() }));
  const { savedWorkspaceId, hasExplicitChoice } = readSavedWorkspaceForUser(user.uid);
  state.hadSavedWorkspaceChoice = hasExplicitChoice;

  const resolution = resolveWorkspaceSelection({
    savedWorkspaceId,
    personalUid: user.uid,
    myInvites: state.myInvites,
    deepLinkParams
  });
  state.pinnedPendingInviteId = resolution.pinnedPendingInvite?.id || "";

  if (
    !state.deepLinkLookupAttempted &&
    (deepLinkParams.inviteId || deepLinkParams.workspaceOwnerId) &&
    resolution.linkedOwnerPendingJoin &&
    !resolution.pinnedPendingInvite
  ) {
    state.deepLinkLookupAttempted = true;
    const rawDeepLink = deepLinkParams.inviteId || window.location.search;
    lookupInviteDirectlyWeb(rawDeepLink)
      .then((matched) => {
        if (matched?.invite) {
          state.pinnedPendingInviteId = matched.invite.id;
          render();
        }
      })
      .catch((err) => {
        if (err?.message) showToast(err.message);
      });
  }

  const workspaces = getAvailableWorkspaces();
  const currentValid = workspaces.some((w) => w.workspaceOwnerId === state.activeWorkspaceOwnerId);

  if (!currentValid) {
    subscribeWorkspace(resolution.targetWorkspaceId || user.uid, { persistChoice: false });
  } else if (!state.deepLinkApplied && deepLinkParams.workspaceOwnerId && resolution.targetWorkspaceId === deepLinkParams.workspaceOwnerId) {
    state.deepLinkApplied = true;
    if (deepLinkParams.plant && deepLinkParams.plant !== "ALL") {
      setActivePlantFilter(deepLinkParams.plant);
    }
    if (state.activeWorkspaceOwnerId !== resolution.targetWorkspaceId) {
      subscribeWorkspace(resolution.targetWorkspaceId, { persistChoice: true });
      showToast(
        deepLinkParams.plant && deepLinkParams.plant !== "ALL"
          ? `Switched to shared workspace (${deepLinkParams.plant}).`
          : "Switched to linked shared plant workspace."
      );
    } else {
      render();
    }
  } else if (!savedWorkspaceId && resolution.targetWorkspaceId && resolution.targetWorkspaceId !== state.activeWorkspaceOwnerId) {
    subscribeWorkspace(resolution.targetWorkspaceId, { persistChoice: false });
    if (resolution.targetWorkspaceId !== user.uid) {
      showToast("Connected to live shared plant workspace.");
    }
  } else {
    render();
  }
}

function subscribeUserInvites(user) {
  if (state.unsubInvites) {
    state.unsubInvites();
    state.unsubInvites = null;
  }
  const emailLower = (user.email || "").trim().toLowerCase();
  if (!emailLower) return;

  const q = query(collection(db, "workspace_invites"), where("memberEmail", "==", emailLower));
  state.unsubInvites = onSnapshot(
    q,
    (snap) => {
      applyInviteSnapshotDocs(user, snap.docs);
    },
    (err) => {
      console.warn("Invite listener error:", err);
      state.workspaceSync.inviteError = err?.message || "Could not load shared workspace invites.";
      render();
    }
  );
  // Also run a direct getDocs check so initial invite/shared workspace discovery never stalls
  getDocs(q)
    .then((snap) => {
      if (!state.myInvites.length && snap.docs.length) {
        applyInviteSnapshotDocs(user, snap.docs);
      }
    })
    .catch((err) => {
      console.warn("Initial invite getDocs error:", err);
      if (!state.myInvites.length) {
        state.workspaceSync.inviteError = err?.message || "Could not check shared workspace invites.";
        render();
      }
    });
}

async function refreshUserInvitesNow({ showToastOnResult = false } = {}) {
  const user = state.user;
  if (!user) return [];
  const emailLower = (user.email || "").trim().toLowerCase();
  if (!emailLower && !user.uid) return [];
  const mergedDocs = new Map();
  let emailErr = null;
  if (emailLower) {
    try {
      const q = query(collection(db, "workspace_invites"), where("memberEmail", "==", emailLower));
      const snap = await getDocs(q);
      for (const d of snap.docs) mergedDocs.set(d.id, d);
    } catch (err) {
      emailErr = err;
    }
  }
  if (user.uid) {
    try {
      const uidQ = query(collection(db, "workspace_invites"), where("memberUid", "==", user.uid));
      const uidSnap = await getDocs(uidQ);
      for (const d of uidSnap.docs) {
        if (!mergedDocs.has(d.id)) mergedDocs.set(d.id, d);
      }
    } catch (_) {
      // Secondary UID check supplements joined memberships
    }
  }
  if (emailErr && mergedDocs.size === 0) {
    console.warn("Manual invite refresh error:", emailErr);
    state.workspaceSync.inviteError = emailErr?.message || "Could not refresh shared workspace invites.";
    render();
    if (showToastOnResult) {
      showToast(state.workspaceSync.inviteError);
    }
    return state.myInvites;
  }
  applyInviteSnapshotDocs(user, Array.from(mergedDocs.values()));
  if (showToastOnResult) {
    const pendingCount = getPendingInvitesForMe().length;
    const activeSharedCount = state.myInvites.filter(
      (i) => i.status === "Active" && i.workspaceOwnerId && i.workspaceOwnerId !== user.uid
    ).length;
    if (pendingCount > 0) {
      showToast(`Found ${pendingCount} pending invite(s) for ${emailLower}.`);
    } else if (activeSharedCount > 0) {
      showToast(
        `Checked invites for ${emailLower} — ${activeSharedCount} shared workspace(s) already Active (see Invitations & Shared Workspaces below).`
      );
    } else {
      showToast(`Checked invites for ${emailLower} — none found in ${FIRESTORE_PROJECT_ID}.`);
    }
  }
  return state.myInvites;
}

async function lookupInviteDirectlyWeb(rawInput) {
  const user = state.user;
  const emailLower = (user?.email || "").trim().toLowerCase();
  const trimmed = String(rawInput || "").trim();
  if (!user || !emailLower || !trimmed) return null;

  const isUrlOrQuery =
    trimmed.includes("://") ||
    trimmed.includes("?") ||
    trimmed.includes("invite=") ||
    trimmed.includes("code=") ||
    trimmed.includes("workspace=");
  const searchPart = isUrlOrQuery
    ? (trimmed.includes("?") ? trimmed.slice(trimmed.indexOf("?")) : `?${trimmed}`)
    : "";
  const parsed = isUrlOrQuery ? parseInviteQueryParams(searchPart) : null;

  let explicitInviteId = "";
  if (parsed?.inviteId) explicitInviteId = parsed.inviteId;
  else if (trimmed.startsWith("inv_")) explicitInviteId = trimmed;
  else if (parsed?.workspaceOwnerId) {
    explicitInviteId = await buildInviteDocId(parsed.workspaceOwnerId, emailLower);
  }

  if (explicitInviteId) {
    const rootSnap = await getDoc(doc(db, "workspace_invites", explicitInviteId)).catch(() => null);
    if (rootSnap?.exists()) {
      const inv = { id: rootSnap.id, ...rootSnap.data() };
      if ((inv.memberEmail || "").trim().toLowerCase() === emailLower) {
        if (!state.myInvites.some((i) => i.id === inv.id)) {
          state.myInvites = [...state.myInvites, inv];
        }
        return {
          invite: inv,
          plantSection: normalizePlantSectionTarget(parsed?.plant || extractPlantFromWorkspaceName(inv.workspaceName))
        };
      }
    }
    if (parsed?.workspaceOwnerId) {
      const wsSnap = await getDoc(
        doc(db, "users", parsed.workspaceOwnerId, "team_invites", explicitInviteId)
      ).catch(() => null);
      if (wsSnap?.exists()) {
        const wsEmail = (wsSnap.data()?.memberEmail || "").trim().toLowerCase();
        if (wsEmail === emailLower) {
          throw new Error(
            "Invite was found in the workspace owner's list, but its root workspace_invites record is missing. Ask the Admin to re-send/save the invite once."
          );
        }
      }
    }
    if (parsed?.email && parsed.email !== emailLower) {
      throw new Error(`This invite link is addressed to ${parsed.email}, but you are signed in as ${emailLower}.`);
    }
  }

  await refreshUserInvitesNow({ showToastOnResult: false });
  return findMatchingInviteByCodeOrLink(state.myInvites, trimmed);
}

async function acceptInvite(invite, plantOverride = "") {
  const user = state.user;
  if (!user) return;
  const emailLower = (user.email || "").trim().toLowerCase();
  const ownerId = String(invite.workspaceOwnerId || "").trim();
  if (!ownerId || ownerId === user.uid) {
    throw new Error("You already own this workspace.");
  }
  const displayName = (user.displayName || invite.memberDisplayName || emailLower.split("@")[0] || "Member").slice(0, 120);

  const memberRef = doc(db, "users", ownerId, "team_members", user.uid);
  const rootInvRef = doc(db, "workspace_invites", invite.id);
  const wsInvRef = doc(db, "users", ownerId, "team_invites", invite.id);

  const [memberSnap, rootSnap, wsInvSnap] = await Promise.all([
    getDoc(memberRef).catch(() => null),
    getDoc(rootInvRef).catch(() => null),
    getDoc(wsInvRef).catch(() => null)
  ]);

  if (rootSnap && !rootSnap.exists() && !memberSnap?.exists()) {
    throw new Error("This workspace invite no longer exists or was cancelled by the Admin. Ask the Admin to send a fresh invite.");
  }

  const rootIsPending = rootSnap
    ? rootSnap.exists() && rootSnap.data()?.status === "Pending"
    : invite.status === "Pending";
  const wsIsPending = Boolean(wsInvSnap?.exists() && wsInvSnap.data()?.status === "Pending");

  const batch = writeBatch(db);
  let hasWrites = false;
  if (!memberSnap?.exists()) {
    hasWrites = true;
    batch.set(memberRef, {
      userId: user.uid,
      workspaceOwnerId: ownerId,
      inviteId: invite.id,
      email: emailLower,
      displayName,
      role: resolveRole(invite.role).label,
      invitedByEmail: invite.invitedByEmail || invite.ownerEmail || "admin",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }
  const inviteUpdate = {
    status: "Active",
    memberUid: user.uid,
    memberDisplayName: displayName,
    updatedAt: serverTimestamp()
  };
  if (rootIsPending) {
    hasWrites = true;
    batch.update(rootInvRef, inviteUpdate);
  }
  if (wsIsPending) {
    hasWrites = true;
    batch.update(wsInvRef, inviteUpdate);
  }
  if (hasWrites) {
    try {
      await batch.commit();
    } catch (err) {
      if (err?.code === "permission-denied") {
        throw new Error(
          `Permission denied joining this invite link for ${emailLower}. Make sure you signed in with the exact invited Google account (${invite.memberEmail || emailLower}) and the invite is still Pending.`
        );
      }
      throw err;
    }
  }
  const activated = {
    ...invite,
    status: "Active",
    memberUid: user.uid,
    memberDisplayName: displayName
  };
  state.myInvites = state.myInvites.some((i) => i.id === invite.id)
    ? state.myInvites.map((i) => (i.id === invite.id ? activated : i))
    : [...state.myInvites, activated];

  const targetPlant = normalizePlantSectionTarget(
    plantOverride || extractPlantFromWorkspaceName(invite.workspaceName)
  );
  if (targetPlant !== "ALL") {
    setActivePlantFilter(targetPlant);
  }
  showToast(
    targetPlant !== "ALL"
      ? `Joined ${invite.workspaceName || "Bulacan Plant"} (${targetPlant}) as ${resolveRole(invite.role).label}.`
      : `Joined ${invite.workspaceName || "Bulacan Plant"} as ${resolveRole(invite.role).label}.`
  );
  subscribeWorkspace(ownerId, { persistChoice: true });
}

async function declineOrLeaveInvite(invite) {
  const user = state.user;
  if (!user) return;
  const ownerId = invite.workspaceOwnerId;
  const memberRef = doc(db, "users", ownerId, "team_members", user.uid);
  const rootInvRef = doc(db, "workspace_invites", invite.id);
  const wsInvRef = doc(db, "users", ownerId, "team_invites", invite.id);
  const [memberSnap, rootSnap, wsSnap] = await Promise.all([
    getDoc(memberRef).catch(() => null),
    getDoc(rootInvRef).catch(() => null),
    getDoc(wsInvRef).catch(() => null)
  ]);
  const batch = writeBatch(db);
  let hasDeletes = false;
  if (memberSnap?.exists() && user.uid !== ownerId) {
    hasDeletes = true;
    batch.delete(memberRef);
  }
  if (!rootSnap || rootSnap.exists()) {
    hasDeletes = true;
    batch.delete(rootInvRef);
  }
  if (!wsSnap || wsSnap.exists()) {
    hasDeletes = true;
    batch.delete(wsInvRef);
  }
  if (hasDeletes) {
    await batch.commit();
  }
  showToast("Left shared workspace.");
  if (state.activeWorkspaceOwnerId === ownerId) {
    subscribeWorkspace(user.uid, { persistChoice: true });
  }
}

async function switchMemberAccessRole({ memberUid, inviteId, memberEmail, memberName, newRole }) {
  const ownerId = state.activeWorkspaceOwnerId;
  if (!ownerId || !memberUid || memberUid === ownerId) return;
  const resolvedRole = resolveRole(newRole).label;
  const lockKey = `member:${memberUid}`;
  if (state.updatingAccessKeys.has(lockKey)) return;

  state.updatingAccessKeys.add(lockKey);
  render();
  try {
    const callerEmail = (state.user?.email || "").trim().toLowerCase();
    const resolvedInviteId =
      String(inviteId || "").trim() ||
      (memberEmail ? await buildInviteDocId(ownerId, memberEmail) : "");

    const batch = writeBatch(db);
    const memberRef = doc(db, "users", ownerId, "team_members", memberUid);
    batch.update(memberRef, buildMemberRoleUpdatePayload(resolvedRole, serverTimestamp()));

    if (resolvedInviteId) {
      const inviteUpdate = buildInviteRoleUpdatePayload(resolvedRole, callerEmail, serverTimestamp());
      const wsInvRef = doc(db, "users", ownerId, "team_invites", resolvedInviteId);
      const rootInvRef = doc(db, "workspace_invites", resolvedInviteId);
      const [wsSnap, rootSnap] = await Promise.all([
        getDoc(wsInvRef).catch(() => null),
        getDoc(rootInvRef).catch(() => null)
      ]);
      if (wsSnap?.exists()) batch.update(wsInvRef, inviteUpdate);
      if (rootSnap?.exists()) batch.update(rootInvRef, inviteUpdate);
    }

    await batch.commit();
    showToast(`Switched ${memberName || memberEmail || "member"} access to ${resolvedRole}.`);
  } catch (err) {
    showToast(err?.message || "Failed to update team member access.");
  } finally {
    state.updatingAccessKeys.delete(lockKey);
    render();
  }
}

async function switchPendingInviteRole({ inviteId, memberEmail, newRole }) {
  const ownerId = state.activeWorkspaceOwnerId;
  if (!ownerId || !inviteId) return;
  const resolvedRole = resolveRole(newRole).label;
  const lockKey = `invite:${inviteId}`;
  if (state.updatingAccessKeys.has(lockKey)) return;

  state.updatingAccessKeys.add(lockKey);
  render();
  try {
    const callerEmail = (state.user?.email || "").trim().toLowerCase();
    const inviteUpdate = buildInviteRoleUpdatePayload(resolvedRole, callerEmail, serverTimestamp());
    const wsInvRef = doc(db, "users", ownerId, "team_invites", inviteId);
    const rootInvRef = doc(db, "workspace_invites", inviteId);
    const [wsSnap, rootSnap] = await Promise.all([
      getDoc(wsInvRef).catch(() => null),
      getDoc(rootInvRef).catch(() => null)
    ]);

    const batch = writeBatch(db);
    let updatedCount = 0;
    if (wsSnap?.exists()) {
      batch.update(wsInvRef, inviteUpdate);
      updatedCount++;
    }
    if (rootSnap?.exists()) {
      batch.update(rootInvRef, inviteUpdate);
      updatedCount++;
    }
    if (updatedCount > 0) await batch.commit();
    showToast(`Switched invite for ${memberEmail || "teammate"} to ${resolvedRole}.`);
  } catch (err) {
    showToast(err?.message || "Failed to update invite access.");
  } finally {
    state.updatingAccessKeys.delete(lockKey);
    render();
  }
}

function populateWorkspaceSelect(selectEl, workspaces, activeId) {
  if (!selectEl) return;
  const ownList = workspaces.filter((w) => w.workspaceOwnerId === state.user?.uid);
  const sharedList = workspaces.filter((w) => w.workspaceOwnerId !== state.user?.uid);

  const renderOpts = (list) =>
    list
      .map(
        (w) =>
          `<option value="${escapeHtml(w.workspaceOwnerId)}" ${
            w.workspaceOwnerId === activeId ? "selected" : ""
          }>${escapeHtml(w.label)}</option>`
      )
      .join("");

  const sections = [];
  if (ownList.length) {
    sections.push(`<optgroup label="Own Workspace">${renderOpts(ownList)}</optgroup>`);
  }
  if (sharedList.length) {
    sections.push(`<optgroup label="Shared Workspaces (${sharedList.length})">${renderOpts(sharedList)}</optgroup>`);
  } else {
    sections.push(`<optgroup label="Shared Workspaces"><option value="" disabled>No shared workspace joined yet</option></optgroup>`);
  }
  sections.push(
    `<optgroup label="Actions"><option value="__OPEN_TEAM__">+ Join / Manage Workspaces...</option></optgroup>`
  );

  selectEl.innerHTML = sections.join("");
  selectEl.onchange = () => {
    const val = selectEl.value;
    if (val === "__OPEN_TEAM__") {
      selectEl.value = activeId || state.user?.uid || "";
      state.activeTab = "team";
      state.searchText = "";
      render();
      return;
    }
    if (val && val !== state.activeWorkspaceOwnerId) {
      const targetWs = workspaces.find((w) => w.workspaceOwnerId === val);
      subscribeWorkspace(val, { persistChoice: true });
      showToast(
        val === state.user?.uid
          ? "Switched to Own Workspace."
          : `Switched to ${targetWs?.label || "Shared Workspace"}.`
      );
    }
  };
}

async function commitWorkspaceInvite({
  targetOwnerId = state.activeWorkspaceOwnerId,
  memberEmail,
  memberDisplayName = "",
  plantSection = "ALL",
  role = "Operator"
}) {
  const ownerId = String(targetOwnerId || state.activeWorkspaceOwnerId || "").trim();
  const cleanEmail = String(memberEmail || "").trim().toLowerCase();
  const userEmailLower = String(state.user?.email || "").trim().toLowerCase();
  if (!ownerId) throw new Error("No active workspace selected.");
  if (ownerId === state.user?.uid && cleanEmail && cleanEmail === userEmailLower) {
    throw new Error("You are already the Admin owner of your own workspace.");
  }

  const workspaces = getAvailableWorkspaces();
  const targetWs = workspaces.find((w) => w.workspaceOwnerId === ownerId);
  const ownerEmailForInvite =
    targetWs?.ownerEmail || (ownerId === state.user?.uid ? userEmailLower : "") || userEmailLower;

  const pass = await generatePendingInvitePass({
    ownerId,
    ownerEmail: ownerEmailForInvite,
    inviterEmail: userEmailLower,
    memberEmail: cleanEmail,
    memberDisplayName,
    plantSection,
    role,
    baseUrl: getWebOriginBase(),
    timestampValue: serverTimestamp()
  });

  const rootInvRef = doc(db, "workspace_invites", pass.inviteId);
  const wsInvRef = doc(db, "users", ownerId, "team_invites", pass.inviteId);
  const [rootSnap, wsSnap] = await Promise.all([
    getDoc(rootInvRef).catch(() => null),
    getDoc(wsInvRef).catch(() => null)
  ]);

  const batch = writeBatch(db);
  const existingData = wsSnap?.exists() ? wsSnap.data() : rootSnap?.exists() ? rootSnap.data() : null;
  let existingMemberExists = false;
  if (existingData?.memberUid && existingData.memberUid !== ownerId) {
    const memberRef = doc(db, "users", ownerId, "team_members", existingData.memberUid);
    const memberSnap = await getDoc(memberRef).catch(() => null);
    existingMemberExists = Boolean(memberSnap?.exists());
    if (existingMemberExists) {
      batch.update(memberRef, buildMemberRoleUpdatePayload(pass.role, serverTimestamp()));
    }
  }

  const adminUpdateFields = {
    role: pass.role,
    status: existingMemberExists ? "Active" : "Pending",
    memberUid: existingMemberExists ? existingData.memberUid : "",
    memberDisplayName: pass.memberDisplayName,
    workspaceName: pass.workspaceName,
    invitedByEmail: pass.firestorePayload.invitedByEmail,
    updatedAt: serverTimestamp()
  };
  if (pass.firestorePayload.ownerEmail) {
    adminUpdateFields.ownerEmail = pass.firestorePayload.ownerEmail;
  }

  if (rootSnap?.exists()) batch.update(rootInvRef, adminUpdateFields);
  else batch.set(rootInvRef, pass.firestorePayload);

  if (wsSnap?.exists()) batch.update(wsInvRef, adminUpdateFields);
  else batch.set(wsInvRef, pass.firestorePayload);

  try {
    await batch.commit();
  } catch (err) {
    if (err?.code === "permission-denied") {
      throw new Error(
        `Permission denied saving invite for ${pass.memberEmail}. Verify you have Admin access to workspace ${ownerId.slice(0, 8)}... in project ${FIRESTORE_PROJECT_ID}.`
      );
    }
    throw err;
  }
  const resultPass = { ...pass, alreadyActiveMember: existingMemberExists };
  state.generatedPendingInvite = resultPass;
  logBreadcrumb({
    category: "System",
    action: "Generated Workspace Invite",
    details: `${pass.memberEmail} (${pass.role}) • ${pass.workspaceName} • ${pass.inviteCode}`,
    entityRef: pass.inviteId,
    severity: "Success"
  });
  return resultPass;
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${filename}`);
}

function downloadCsv(filename, headers, rows) {
  downloadFile(filename, buildCsvReport(headers, rows), "text/csv;charset=utf-8;");
}

function getTeamSuggestedEmails() {
  const list = [];
  if (state.user?.email) list.push(state.user.email);
  for (const m of state.teamMembers) if (m.email) list.push(m.email);
  for (const inv of state.workspaceInvites) if (inv.memberEmail) list.push(inv.memberEmail);
  return list;
}

function exportReportCsv(report) {
  const filename = `bulacan_plant_report_${report.startDate}_to_${report.endDate}.csv`;
  downloadFile(filename, buildPlantReportCsv(report), "text/csv;charset=utf-8;");
  logBreadcrumb({ category: "Reports", action: "Exported Plant CSV", details: `${report.startDate} to ${report.endDate} (${report.includedSections.join(", ")})`, severity: "Info" });
}

function exportReportXls(report) {
  const inc = new Set(report.includedSections);
  const scopeLabel = report.includedSections.join(", ");
  const parts = [];

  if (inc.has("Inventory") || inc.has("Recovery")) {
    parts.push(`
      <h3>Plant Section Overview</h3>
      <table border="1" cellspacing="0" cellpadding="6">
        <thead><tr><th>Section</th><th>SKUs</th>${inc.has("Inventory") ? "<th>Available Bags</th><th>Available Kg</th>" : ""}${inc.has("Recovery") ? "<th>Produced Bags</th><th>Recovered Kg</th><th>Recovery %</th>" : ""}</tr></thead>
        <tbody>
          ${report.sectionSummaries
            .map(
              (s) => `<tr><td>${escapeHtml(s.section)}</td><td>${s.skuCount}</td>${inc.has("Inventory") ? `<td>${s.totalAvailableBags.toFixed(1)}</td><td>${s.totalAvailableStockKg.toFixed(1)}</td>` : ""}${inc.has("Recovery") ? `<td>${s.totalBags}</td><td>${s.totalRecoveredKg.toFixed(1)}</td><td>${s.recoveryPct.toFixed(2)}%</td>` : ""}</tr>`
            )
            .join("")}
        </tbody>
      </table>
    `);
  }

  if (inc.has("Inventory")) {
    parts.push(`
      <h3>Inventory Stock Breakdown</h3>
      <table border="1" cellspacing="0" cellpadding="6">
        <thead><tr><th>Product</th><th>Section</th><th>Available Bags</th><th>Available Kg</th><th>Produced Kg</th><th>Dispatched Kg</th><th>Open Orders Kg</th><th>Status</th></tr></thead>
        <tbody>
          ${report.filteredSummaries
            .map(
              (r) => `<tr><td>${escapeHtml(r.sku.productName)}</td><td>${escapeHtml(r.sku.section)}</td><td>${r.availableBags.toFixed(1)}</td><td>${r.availableStockKg.toFixed(1)}</td><td>${r.recoveredKg.toFixed(1)}</td><td>${r.dispatchedKg.toFixed(1)}</td><td>${r.openOrdersKg.toFixed(1)}</td><td>${escapeHtml(r.status)}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    `);
  }

  if (inc.has("Orders")) {
    const orderRows = [
      ...report.filteredOrders,
      ...report.activeOpenOrders.filter((ao) => !report.filteredOrders.some((fo) => fo.id === ao.id))
    ];
    parts.push(`
      <h3>Customer Orders</h3>
      <table border="1" cellspacing="0" cellpadding="6">
        <thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Ordered Bags</th><th>Total Kg</th><th>Dispatched Kg</th><th>Due Date</th><th>Status</th></tr></thead>
        <tbody>
          ${orderRows
            .map(
              (o) => `<tr><td>${escapeHtml(o.orderCode)}</td><td>${escapeHtml(o.customer)}</td><td>${escapeHtml(o.productName)}</td><td>${o.orderedBags}</td><td>${Number(o.totalWeightKg || 0).toFixed(1)}</td><td>${Number(o.dispatchedWeightKg || 0).toFixed(1)}</td><td>${escapeHtml(o.dueDate || "")}</td><td>${escapeHtml(o.status)}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    `);
  }

  if (inc.has("Schedule")) {
    parts.push(`
      <h3>Production Schedule Runs</h3>
      <table border="1" cellspacing="0" cellpadding="6">
        <thead><tr><th>Scheduled Date</th><th>Section</th><th>Product</th><th>Target Bags</th><th>Expected Kg</th><th>Priority</th><th>Linked Order</th><th>Status</th></tr></thead>
        <tbody>
          ${report.filteredSchedules
            .map(
              (sch) => `<tr><td>${escapeHtml(sch.scheduledDate)}</td><td>${escapeHtml(sch.section)}</td><td>${escapeHtml(sch.productName)}</td><td>${sch.targetBags}</td><td>${Number(sch.expectedWeightKg || 0).toFixed(1)}</td><td>${escapeHtml(sch.priority)}</td><td>${escapeHtml(sch.linkedOrderCode || "")}</td><td>${escapeHtml(sch.status)}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    `);
  }

  if (inc.has("Dispatches")) {
    parts.push(`
      <h3>Dispatches &amp; Fleet Trips</h3>
      <table border="1" cellspacing="0" cellpadding="6">
        <thead><tr><th>Date</th><th>DR Ref</th><th>Customer</th><th>Product</th><th>Bags</th><th>Net Weight Kg</th><th>Driver</th><th>Truck</th><th>Status</th></tr></thead>
        <tbody>
          ${report.filteredDispatches
            .map(
              (d) => `<tr><td>${escapeHtml(d.date)}</td><td>${escapeHtml(d.drReference)}</td><td>${escapeHtml(d.customer)}</td><td>${escapeHtml(d.productName)}</td><td>${d.bagsDispatched}</td><td>${effectiveDispatchWeightKg(d).toFixed(1)}</td><td>${escapeHtml(d.driverName || "")}</td><td>${escapeHtml(d.truckNumber || "")}</td><td>${escapeHtml(resolvedDispatchStatus(d))}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    `);
  }

  if (inc.has("Recovery")) {
    parts.push(`
      <h3>Production Recovery Batches</h3>
      <table border="1" cellspacing="0" cellpadding="6">
        <thead><tr><th>Date</th><th>Section</th><th>Product</th><th>Bags</th><th>Expected Kg</th><th>Recovered Kg</th><th>Recovery %</th><th>Remarks</th></tr></thead>
        <tbody>
          ${report.filteredBatches
            .map(
              (b) => `<tr><td>${escapeHtml(b.date)}</td><td>${escapeHtml(b.section)}</td><td>${escapeHtml(b.productName)}</td><td>${b.bagsProduced}</td><td>${Number(b.expectedWeightKg || 0).toFixed(1)}</td><td>${Number(b.actualRecoveredKg || 0).toFixed(1)}</td><td>${Number(b.recoveryPct || 100).toFixed(2)}%</td><td>${escapeHtml(b.remarks || "")}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    `);
  }

  const html = `
    <html><head><meta charset="utf-8"/></head><body>
      <h2>10K AGRI FEEDS • BULACAN PLANT REPORT (${escapeHtml(report.startDate)} to ${escapeHtml(report.endDate)})</h2>
      <p>Plant Filter: ${escapeHtml(report.sectionFilter)} | Sections: ${escapeHtml(scopeLabel)}</p>
      ${parts.join("")}
    </body></html>
  `;
  downloadFile(`bulacan_plant_report_${report.startDate}.xls`, html, "application/vnd.ms-excel");
  logBreadcrumb({ category: "Reports", action: "Exported Excel Report", details: `${report.startDate} to ${report.endDate} (${scopeLabel})`, severity: "Info" });
}

function exportDailyLogCsv(dayLog, sectionFilter = "ALL") {
  const filename = `bulacan_daily_log_${dayLog.date}.csv`;
  downloadFile(filename, buildDailyLogCsv(dayLog, sectionFilter), "text/csv;charset=utf-8;");
  logBreadcrumb({ category: "Reports", action: "Exported Daily Log CSV", details: `${dayLog.date} (${sectionFilter})`, severity: "Info" });
}

function exportDailyLogXls(dayLog, sectionFilter = "ALL") {
  const rows = (dayLog.skuRows || []).filter(
    (r) => sectionFilter === "ALL" || r.sku?.section === sectionFilter
  );
  const html = `
    <html><head><meta charset="utf-8"/></head><body>
      <h2>10K AGRI FEEDS • DAILY PLANT LOG (${escapeHtml(dayLog.date)})</h2>
      <p>Plant Filter: ${escapeHtml(sectionFilter)}</p>
      <table border="1" cellspacing="0" cellpadding="6">
        <thead><tr><th>Product</th><th>Section</th><th>Produced Bags</th><th>Produced Kg</th><th>Dispatched Bags</th><th>Dispatched Kg</th><th>Closing Bags</th><th>Closing Stock Kg</th><th>Open Orders Kg</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (r) => `<tr><td>${escapeHtml(r.sku?.productName)}</td><td>${escapeHtml(r.sku?.section)}</td><td>${r.producedDayBags || 0}</td><td>${Number(r.producedDayKg || 0).toFixed(1)}</td><td>${r.dispatchedDayBags || 0}</td><td>${Number(r.dispatchedDayKg || 0).toFixed(1)}</td><td>${Number(r.closingBags || 0).toFixed(1)}</td><td>${Number(r.closingStockKg || 0).toFixed(1)}</td><td>${Number(r.openOrdersSnapshotKg || 0).toFixed(1)}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    </body></html>
  `;
  downloadFile(`bulacan_daily_log_${dayLog.date}.xls`, html, "application/vnd.ms-excel");
  logBreadcrumb({ category: "Reports", action: "Exported Daily Log Excel", details: `${dayLog.date} (${sectionFilter})`, severity: "Info" });
}

function openPlantReportMessengerModal(report) {
  const periodLabel = report.isDailyReport ? report.startDate : `${report.startDate} to ${report.endDate}`;
  openMessengerShareModal({
    title: "Send Report to Messenger",
    defaultText: buildMessengerSummaryText(report),
    initialMode: "chat",
    initialFormat: "PDF",
    snapshotPlantOptions: availablePlantSections(report),
    onBuildSnapshotPayload: (targetPlant) => buildPlantSnapshotPayload(report, targetPlant),
    onDownloadFile: (fmt) => {
      if (fmt === "CSV") exportReportCsv(report);
      else if (fmt === "XLS") exportReportXls(report);
      else {
        window.print();
        logBreadcrumb({ category: "Reports", action: "Printed PDF Report", details: `${periodLabel} (${report.sectionFilter})`, severity: "Info" });
      }
    },
    onCopySuccess: (msg) => showToast(msg),
    onSent: (modeLabel) => {
      showToast(`Messenger ready (${modeLabel}).`);
      logBreadcrumb({
        category: "Reports",
        action: "Shared Report to Messenger",
        details: `${periodLabel} (${report.sectionFilter}) • ${modeLabel}`,
        severity: "Info"
      });
    }
  });
}

function openPlantReportEmailModal(report) {
  const periodLabel = report.isDailyReport ? report.startDate : `${report.startDate} to ${report.endDate}`;
  const subject = `10K Agri Feeds • Bulacan Plant Report (${periodLabel})`;
  openEmailShareModal({
    title: "Send Plant Report via Email",
    defaultSubject: subject,
    defaultBody: buildDetailedEmailReportText(report),
    suggestedEmails: getTeamSuggestedEmails(),
    onDownloadCsv: () => exportReportCsv(report),
    onDownloadXls: () => exportReportXls(report),
    onToast: (msg) => showToast(msg),
    onSent: (msg) => {
      showToast(msg);
      logBreadcrumb({ category: "Reports", action: "Prepared Email Report", details: `${periodLabel} (${report.sectionFilter})`, severity: "Info" });
    }
  });
}

function openDailyLogMessengerModal(dayLog) {
  const secFilter = state.sectionFilter || "ALL";
  openMessengerShareModal({
    title: "Send Daily Log to Messenger",
    defaultText: buildDailyLogMessengerText(dayLog, secFilter),
    initialMode: "chat",
    initialFormat: "PDF",
    snapshotPlantOptions: availableDailyLogSections(dayLog, secFilter),
    onBuildSnapshotPayload: (targetPlant) => buildDailyLogSnapshotPayload(dayLog, secFilter, targetPlant),
    onDownloadFile: (fmt) => {
      if (fmt === "CSV") exportDailyLogCsv(dayLog, secFilter);
      else if (fmt === "XLS") exportDailyLogXls(dayLog, secFilter);
      else {
        window.print();
        logBreadcrumb({ category: "Reports", action: "Printed Daily Log PDF", details: `${dayLog.date} (${secFilter})`, severity: "Info" });
      }
    },
    onCopySuccess: (msg) => showToast(msg),
    onSent: (modeLabel) => {
      showToast(`Messenger ready (${modeLabel}).`);
      logBreadcrumb({
        category: "Reports",
        action: "Shared Daily Log to Messenger",
        details: `${dayLog.date} (${secFilter}) • ${modeLabel}`,
        severity: "Info"
      });
    }
  });
}

function openDailyLogEmailModal(dayLog) {
  const subject = `10K Agri Feeds • Daily Plant Log (${dayLog.date})`;
  const body = buildDailyLogMessengerText(dayLog, state.sectionFilter).replace(/\*/g, "");
  openEmailShareModal({
    title: `Email Daily Plant Log (${dayLog.date})`,
    defaultSubject: subject,
    defaultBody: body,
    suggestedEmails: getTeamSuggestedEmails(),
    onToast: (msg) => showToast(msg),
    onSent: (msg) => {
      showToast(msg);
      logBreadcrumb({ category: "Reports", action: "Prepared Daily Log Email", details: dayLog.date, severity: "Info" });
    }
  });
}

function applyRecalcOrderOps(ops, ownerId, orderId, dispatchesList) {
  const ord = state.orders.find((o) => o.id === orderId);
  if (!ord) return;
  const newDispKg = Number(
    dispatchesList
      .filter((d) => d.linkedOrderId === orderId && !d.isHeld)
      .reduce((sum, d) => sum + effectiveDispatchWeightKg(d), 0)
      .toFixed(2)
  );
  const totalKg = Number(ord.totalWeightKg || 0);
  const newStatus =
    ord.status === "Cancelled"
      ? "Cancelled"
      : newDispKg >= totalKg - 0.01
      ? "Fulfilled"
      : newDispKg > 0
      ? "Partially Dispatched"
      : "Open";

  const orderRef = doc(db, "users", ownerId, "orders", ord.id);
  if (ord.status === "Open" || ord.status === "Partially Dispatched") {
    ops.push({
      type: "update",
      ref: orderRef,
      data: {
        dispatchedWeightKg: newDispKg,
        status: newStatus,
        updatedAt: serverTimestamp()
      }
    });
  } else {
    ops.push({
      type: "recreate",
      ref: orderRef,
      data: buildOrderCreatePayload(
        ownerId,
        { ...ord, dispatchedWeightKg: newDispKg, status: newStatus },
        serverTimestamp()
      )
    });
  }
}

async function persistPlantSettings(lookbackDays, safetyBufferPct) {
  const ownerId = state.activeWorkspaceOwnerId;
  if (!ownerId || !getActiveRole().canEditSettings) return;
  try {
    const ref = doc(db, "users", ownerId, "settings", "plant_state");
    const input = {
      seededOctober2026: state.plantSettings?.seededOctober2026 !== false,
      lookbackDays,
      defaultSafetyBufferPct: safetyBufferPct ?? state.plantSettings?.defaultSafetyBufferPct ?? 15
    };
    if (state.plantSettings) {
      await updateDoc(ref, buildSettingsUpdatePayload(input, serverTimestamp()));
    } else {
      await setDoc(ref, buildSettingsCreatePayload(ownerId, input, serverTimestamp()));
    }
  } catch (err) {
    console.warn("Settings sync note:", err?.message || err);
  }
}

const modalActions = {
  showToast,

  async saveSku(existingSku, input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      if (existingSku) {
        await updateDoc(
          doc(db, "users", ownerId, "skus", existingSku.id),
          buildSkuUpdatePayload(input, serverTimestamp())
        );
        closeModal();
        showToast(`Updated SKU ${input.productName}.`);
        logBreadcrumb({ category: "Inventory", action: "Updated SKU", details: input.productName, entityRef: existingSku.id, severity: "Success" });
      } else {
        const id = makeDocId("sku");
        const payload = buildSkuCreatePayload(ownerId, input, serverTimestamp());
        await setDoc(doc(db, "users", ownerId, "skus", id), payload);
        closeModal();
        showToast(`Added SKU ${payload.productName}.`);
        logBreadcrumb({ category: "Inventory", action: "Added SKU", details: payload.productName, entityRef: id, severity: "Success" });
      }
    } catch (err) {
      showToast(err?.message || "Failed to save SKU.");
    }
  },

  downloadTextFile(filename, content, mimeType = "text/csv;charset=utf-8;") {
    downloadFile(filename, content, mimeType);
  },

  async copyTextToClipboard(text, successMsg = "Copied to clipboard.") {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const tmp = document.createElement("textarea");
        tmp.value = text;
        tmp.style.position = "fixed";
        tmp.style.opacity = "0";
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      showToast(successMsg);
    } catch (_) {
      showToast("Copy blocked by browser — select text from preview and press Ctrl+C.");
    }
  },

  showToast(msg) {
    showToast(msg);
  },

  async saveBulkSkus(rows = [], { duplicateMode = "skip", sourceLabel = "Bulk Added SKUs" } = {}) {
    const ownerId = state.activeWorkspaceOwnerId;
    if (!ownerId) {
      showToast("No active workspace selected.");
      return;
    }
    try {
      const ops = [];
      let createdCount = 0;
      let updatedCount = 0;
      for (const row of rows) {
        if (!row || !String(row.productName || "").trim()) continue;
        if (row.existingMatch?.id) {
          if (duplicateMode !== "update") continue;
          ops.push({
            type: "update",
            ref: doc(db, "users", ownerId, "skus", row.existingMatch.id),
            data: buildSkuUpdatePayload(row, serverTimestamp())
          });
          updatedCount += 1;
        } else {
          ops.push({
            type: "set",
            ref: doc(db, "users", ownerId, "skus", makeDocId("sku")),
            data: buildSkuCreatePayload(ownerId, row, serverTimestamp())
          });
          createdCount += 1;
        }
      }
      if (!ops.length) {
        showToast("No new or updatable SKUs to save.");
        return;
      }
      await commitOperationsInChunks(ops);
      closeModal();
      const parts = [];
      if (createdCount > 0) parts.push(`${createdCount} added`);
      if (updatedCount > 0) parts.push(`${updatedCount} updated`);
      const summaryMsg = parts.join(", ");
      showToast(`Finished Goods SKUs saved (${summaryMsg}).`);
      logBreadcrumb({
        category: "Inventory",
        action: sourceLabel,
        details: `${ops.length} SKUs (${summaryMsg})`,
        severity: "Success"
      });
    } catch (err) {
      showToast(err?.message || "Failed to save bulk SKUs.");
    }
  },

  async saveOrder(existingOrder, input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      if (existingOrder) {
        const ref = doc(db, "users", ownerId, "orders", existingOrder.id);
        if (existingOrder.status === "Open" || existingOrder.status === "Partially Dispatched") {
          await updateDoc(ref, buildOrderUpdatePayload(input, existingOrder.dispatchedWeightKg, serverTimestamp()));
        } else {
          const ops = [
            {
              type: "recreate",
              ref,
              data: buildOrderCreatePayload(
                ownerId,
                { ...existingOrder, ...input, dispatchedWeightKg: existingOrder.dispatchedWeightKg },
                serverTimestamp()
              )
            }
          ];
          await commitOperationsInChunks(ops);
        }
        closeModal();
        showToast(`Updated order ${existingOrder.orderCode}.`);
        logBreadcrumb({ category: "Orders", action: "Updated Order", details: existingOrder.orderCode, entityRef: existingOrder.id, severity: "Success" });
      } else {
        const id = makeDocId("ord");
        const payload = buildOrderCreatePayload(ownerId, input, serverTimestamp());
        await setDoc(doc(db, "users", ownerId, "orders", id), payload);
        closeModal();
        showToast(`Saved order ${payload.orderCode}.`);
        logBreadcrumb({ category: "Orders", action: "Created Order", details: `${payload.orderCode} • ${payload.customer}`, entityRef: id, severity: "Success" });
      }
    } catch (err) {
      showToast(err?.message || "Failed to save order.");
    }
  },

  async saveDispatch(existingDispatch, input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      const dispatchId = existingDispatch?.id || makeDocId("disp");
      let effectiveLinkedId = String(input.linkedOrderId || "").trim();
      const ops = [];

      if (!existingDispatch && !effectiveLinkedId && input.createRushOrder) {
        const rushOrderId = makeDocId("ord");
        const rushPayload = buildOrderCreatePayload(
          ownerId,
          {
            orderCode: buildRushOrderCode(input.drReference),
            orderDate: input.date,
            dueDate: input.date,
            productName: input.productName,
            orderedBags: input.bagsDispatched,
            bagWeightKg: input.bagWeightKg,
            dispatchedWeightKg: Number(input.bagsDispatched) * Number(input.bagWeightKg),
            customer: input.customer,
            status: "Fulfilled",
            priority: true,
            rushOrder: true
          },
          serverTimestamp()
        );
        ops.push({ type: "set", ref: doc(db, "users", ownerId, "orders", rushOrderId), data: rushPayload });
        effectiveLinkedId = rushOrderId;
      }

      const cleanInput = { ...input, linkedOrderId: effectiveLinkedId };
      const dispRef = doc(db, "users", ownerId, "dispatches", dispatchId);

      if (existingDispatch) {
        const upd = buildDispatchUpdatePayload(cleanInput, serverTimestamp());
        ops.push({ type: "update", ref: dispRef, data: upd });

        const simulated = state.dispatches.map((d) =>
          d.id === dispatchId ? { ...d, ...upd, id: dispatchId } : d
        );
        const affectedOrderIds = new Set([existingDispatch.linkedOrderId, effectiveLinkedId].filter(Boolean));
        for (const oid of affectedOrderIds) {
          applyRecalcOrderOps(ops, ownerId, oid, simulated);
        }
      } else {
        const payload = buildDispatchCreatePayload(ownerId, cleanInput, serverTimestamp());
        ops.push({ type: "set", ref: dispRef, data: payload });
        const simulated = [...state.dispatches, { ...payload, id: dispatchId }];
        if (effectiveLinkedId) {
          applyRecalcOrderOps(ops, ownerId, effectiveLinkedId, simulated);
        }
      }

      if (cleanInput.returnConfirmed && cleanInput.autoQueueReprocess) {
        const alreadyLinked = state.reprocessItems.some((r) => r.sourceDispatchId === dispatchId);
        if (!alreadyLinked) {
          const repId = makeDocId("rep");
          const repPayload = buildReprocessCreatePayload(
            ownerId,
            {
              sourceDispatchId: dispatchId,
              drReference: cleanInput.drReference,
              customer: cleanInput.customer,
              productName: cleanInput.productName,
              section:
                cleanInput.sourcePlant ||
                state.skus.find((s) => s.productName === cleanInput.productName)?.section ||
                PLANT_SECTIONS[0],
              returnedDate: cleanInput.date,
              returnedBags: cleanInput.returnedBags,
              bagWeightKg: cleanInput.bagWeightKg,
              returnedWeightKg: cleanInput.returnedWeightKg,
              returnReason: cleanInput.returnReason,
              status: "Pending Reprocess",
              fastActionNeeded: true,
              flaggedToInventory: false
            },
            serverTimestamp()
          );
          ops.push({ type: "set", ref: doc(db, "users", ownerId, "reprocess_items", repId), data: repPayload });
        }
      }

      await commitOperationsInChunks(ops);
      closeModal();
      showToast(existingDispatch ? `Updated dispatch ${cleanInput.drReference}.` : `Logged dispatch ${cleanInput.drReference}.`);
      logBreadcrumb({
        category: "Dispatch",
        action: existingDispatch ? "Updated Dispatch" : "Logged Dispatch",
        details: `${cleanInput.drReference} • ${cleanInput.customer} • ${cleanInput.productName}`,
        entityRef: dispatchId,
        severity: cleanInput.isHeld || cleanInput.returnConfirmed ? "Warning" : "Success"
      });
    } catch (err) {
      showToast(err?.message || "Failed to save dispatch.");
    }
  },

  async saveSchedule(existingSchedule, input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      if (existingSchedule) {
        await updateDoc(
          doc(db, "users", ownerId, "schedules", existingSchedule.id),
          buildScheduleUpdatePayload(input, serverTimestamp())
        );
        closeModal();
        showToast(`Updated schedule for ${existingSchedule.productName}.`);
        logBreadcrumb({ category: "Schedule", action: "Updated Schedule", details: existingSchedule.productName, entityRef: existingSchedule.id, severity: "Success" });
      } else {
        const id = makeDocId("sch");
        const payload = buildScheduleCreatePayload(ownerId, input, serverTimestamp());
        await setDoc(doc(db, "users", ownerId, "schedules", id), payload);
        closeModal();
        showToast(`Queued ${payload.targetBags} bags of ${payload.productName}.`);
        logBreadcrumb({ category: "Schedule", action: "Scheduled Milling Run", details: `${payload.productName} (${payload.targetBags} bags)`, entityRef: id, severity: "Success" });
      }
    } catch (err) {
      showToast(err?.message || "Failed to save schedule.");
    }
  },

  async completeScheduleRun(schedule, input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      const batchId = makeDocId("bat");
      const batchPayload = buildBatchCreatePayload(
        ownerId,
        {
          date: input.date,
          section: schedule.section,
          productName: schedule.productName,
          bagsProduced: input.bagsProduced,
          bagWeightKg: schedule.bagWeightKg,
          actualRecoveredKg: input.actualRecoveredKg,
          remarks: input.remarks || schedule.lineRemarks,
          scheduleRunId: schedule.id,
          linkedOrderIds: schedule.linkedOrderIds || (schedule.linkedOrderId ? [schedule.linkedOrderId] : []),
          linkedOrderCodes: schedule.linkedOrderCodes || (schedule.linkedOrderCode ? [schedule.linkedOrderCode] : [])
        },
        serverTimestamp()
      );
      const ops = [
        {
          type: "update",
          ref: doc(db, "users", ownerId, "schedules", schedule.id),
          data: { status: "Completed", updatedAt: serverTimestamp() }
        },
        {
          type: "set",
          ref: doc(db, "users", ownerId, "production_batches", batchId),
          data: batchPayload
        }
      ];
      await commitOperationsInChunks(ops);
      closeModal();
      showToast(`Completed schedule and logged ${batchPayload.bagsProduced} bags.`);
      logBreadcrumb({ category: "Schedule", action: "Completed Milling Run", details: `${schedule.productName} (${batchPayload.bagsProduced} bags)`, entityRef: schedule.id, severity: "Success" });
    } catch (err) {
      showToast(err?.message || "Failed to complete schedule.");
    }
  },

  async saveBatch(existingBatch, input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      if (existingBatch) {
        await updateDoc(
          doc(db, "users", ownerId, "production_batches", existingBatch.id),
          buildBatchUpdatePayload(input, serverTimestamp())
        );
        closeModal();
        showToast(`Updated batch for ${input.productName}.`);
        logBreadcrumb({ category: "Recovery", action: "Updated Batch", details: input.productName, entityRef: existingBatch.id, severity: "Success" });
      } else {
        const id = makeDocId("bat");
        const payload = buildBatchCreatePayload(ownerId, input, serverTimestamp());
        await setDoc(doc(db, "users", ownerId, "production_batches", id), payload);
        closeModal();
        showToast(`Logged ${payload.bagsProduced} bags of ${payload.productName}.`);
        logBreadcrumb({ category: "Recovery", action: "Logged Batch", details: `${payload.productName} (${payload.bagsProduced} bags)`, entityRef: id, severity: "Success" });
      }
    } catch (err) {
      showToast(err?.message || "Failed to save batch.");
    }
  },

  async bulkImportBatches(rawText, defaultSection) {
    const ownerId = state.activeWorkspaceOwnerId;
    const rows = parseBulkBatchRows(rawText, defaultSection);
    if (!rows.length) {
      showToast("No valid rows parsed. Use: Date, Section, Product, Bags, BagKg, ActualKg, Remarks");
      return;
    }
    try {
      const ops = rows.map((row) => ({
        type: "set",
        ref: doc(db, "users", ownerId, "production_batches", makeDocId("bat")),
        data: buildBatchCreatePayload(ownerId, row, serverTimestamp())
      }));
      await commitOperationsInChunks(ops);
      closeModal();
      showToast(`Imported ${rows.length} production batches.`);
      logBreadcrumb({ category: "Recovery", action: "Bulk Imported Batches", details: `${rows.length} batches imported`, severity: "Success" });
    } catch (err) {
      showToast(err?.message || "Bulk import failed.");
    }
  },

  async saveRawMaterial(existingMat, input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      if (existingMat) {
        await updateDoc(
          doc(db, "users", ownerId, "raw_materials", existingMat.id),
          buildRawMaterialUpdatePayload(input, serverTimestamp())
        );
        closeModal();
        showToast(`Updated ${input.name}.`);
        logBreadcrumb({ category: "Inventory", action: "Updated Raw Material", details: input.name, entityRef: existingMat.id, severity: "Success" });
      } else {
        const id = makeDocId("raw");
        const payload = buildRawMaterialCreatePayload(ownerId, input, serverTimestamp());
        await setDoc(doc(db, "users", ownerId, "raw_materials", id), payload);
        closeModal();
        showToast(`Added raw material ${payload.name}.`);
        logBreadcrumb({ category: "Inventory", action: "Added Raw Material", details: payload.name, entityRef: id, severity: "Success" });
      }
    } catch (err) {
      showToast(err?.message || "Failed to save raw material.");
    }
  },

  async adjustRawMaterialStock(mat, deltaKg) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      const newStock = Math.max(0, Number((Number(mat.currentStockKg || 0) + Number(deltaKg || 0)).toFixed(2)));
      const upd = buildRawMaterialUpdatePayload(
        {
          ...mat,
          currentStockKg: newStock,
          lastRestockedDate: deltaKg > 0 ? todayIsoDate() : mat.lastRestockedDate || todayIsoDate()
        },
        serverTimestamp()
      );
      await updateDoc(doc(db, "users", ownerId, "raw_materials", mat.id), upd);
      closeModal();
      showToast(`${mat.name} updated to ${formatNum(newStock, 1)} kg.`);
      logBreadcrumb({
        category: "Inventory",
        action: deltaKg >= 0 ? "Restocked Raw Material" : "Consumed Raw Material",
        details: `${mat.name}: ${deltaKg >= 0 ? "+" : ""}${deltaKg} kg`,
        entityRef: mat.id,
        severity: "Success"
      });
    } catch (err) {
      showToast(err?.message || "Failed to update stock.");
    }
  },

  async createInlineRawMaterial(input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      const id = makeDocId("raw");
      const payload = buildRawMaterialCreatePayload(ownerId, input, serverTimestamp());
      await setDoc(doc(db, "users", ownerId, "raw_materials", id), payload);
      const created = { id, ...payload };
      if (!state.rawMaterials.some((m) => String(m.name || "").trim().toLowerCase() === created.name.toLowerCase())) {
        state.rawMaterials = [...state.rawMaterials, created].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      }
      window.dispatchEvent(new CustomEvent("10k:rawMaterialsUpdated"));
      showToast(`Added raw material ${payload.name} (synced for current & future BOMs).`);
      logBreadcrumb({ category: "Inventory", action: "Added Raw Material via BOM", details: payload.name, entityRef: id, severity: "Success" });
      return created;
    } catch (err) {
      showToast(err?.message || "Failed to add raw material.");
      return null;
    }
  },

  async saveBom(existingBom, input, missingInventoryToCreate = []) {
    const ownerId = state.activeWorkspaceOwnerId;
    if (!input.lines || !input.lines.length) {
      showToast("Add at least 1 ingredient line.");
      return;
    }
    try {
      const existingByLower = new Map(
        state.rawMaterials.map((m) => [String(m.name || "").trim().toLowerCase(), m])
      );
      const createdIdByLower = new Map();
      const rawOps = [];
      const createdRecords = [];

      for (const spec of missingInventoryToCreate || []) {
        const cleanName = String(spec?.name || "").trim();
        const key = cleanName.toLowerCase();
        if (!cleanName || existingByLower.has(key) || createdIdByLower.has(key)) continue;
        const rawId = makeDocId("raw");
        const rawPayload = buildRawMaterialCreatePayload(ownerId, spec, serverTimestamp());
        rawOps.push({
          type: "set",
          ref: doc(db, "users", ownerId, "raw_materials", rawId),
          data: rawPayload
        });
        createdIdByLower.set(key, rawId);
        createdRecords.push({ id: rawId, ...rawPayload });
      }

      if (rawOps.length > 0) {
        await commitOperationsInChunks(rawOps);
        state.rawMaterials = [...state.rawMaterials, ...createdRecords].sort((a, b) =>
          (a.name || "").localeCompare(b.name || "")
        );
      }

      const resolvedLines = input.lines.map((line) => {
        const key = String(line.materialName || "").trim().toLowerCase();
        const matched = existingByLower.get(key);
        const createdId = createdIdByLower.get(key);
        return {
          ...line,
          materialId: line.materialId || matched?.id || createdId || ""
        };
      });
      const resolvedInput = { ...input, lines: resolvedLines };

      if (existingBom?.id) {
        await updateDoc(
          doc(db, "users", ownerId, "boms", existingBom.id),
          buildBomUpdatePayload(resolvedInput, serverTimestamp())
        );
        closeModal();
        showToast(
          rawOps.length
            ? `Updated BOM for ${resolvedInput.productName} & synced ${rawOps.length} raw material(s).`
            : `Updated BOM for ${resolvedInput.productName}.`
        );
        logBreadcrumb({ category: "Inventory", action: "Updated Feed BOM", details: resolvedInput.productName, entityRef: existingBom.id, severity: "Success" });
      } else {
        const id = makeDocId("bom");
        const payload = buildBomCreatePayload(ownerId, resolvedInput, serverTimestamp());
        await setDoc(doc(db, "users", ownerId, "boms", id), payload);
        closeModal();
        showToast(
          rawOps.length
            ? `Created BOM for ${payload.productName} & synced ${rawOps.length} raw material(s).`
            : `Created BOM for ${payload.productName}.`
        );
        logBreadcrumb({ category: "Inventory", action: "Created Feed BOM", details: payload.productName, entityRef: id, severity: "Success" });
      }
    } catch (err) {
      showToast(err?.message || "Failed to save BOM.");
    }
  },

  async saveReprocess(existingItem, input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      if (existingItem) {
        await updateDoc(
          doc(db, "users", ownerId, "reprocess_items", existingItem.id),
          buildReprocessUpdatePayload(input, serverTimestamp())
        );
        closeModal();
        showToast(`Updated reprocess item (${input.status}).`);
        logBreadcrumb({ category: "Reprocess", action: "Updated Reprocess Item", details: `${input.productName} • ${input.status}`, entityRef: existingItem.id, severity: "Success" });
      } else {
        const id = makeDocId("rep");
        const payload = buildReprocessCreatePayload(ownerId, input, serverTimestamp());
        await setDoc(doc(db, "users", ownerId, "reprocess_items", id), payload);
        closeModal();
        showToast(`Logged reprocess item for ${payload.productName}.`);
        logBreadcrumb({ category: "Reprocess", action: "Logged Reprocess Item", details: `${payload.productName} (${payload.returnedBags} b)`, entityRef: id, severity: "Warning" });
      }
    } catch (err) {
      showToast(err?.message || "Failed to save reprocess item.");
    }
  },

  async saveCustomer(existingCustomer, input) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      if (existingCustomer) {
        await updateDoc(
          doc(db, "users", ownerId, "customers", existingCustomer.id),
          buildCustomerUpdatePayload(input, serverTimestamp())
        );
        closeModal();
        showToast(`Updated customer ${input.name}.`);
        logBreadcrumb({ category: "Customers", action: "Updated Customer", details: input.name, entityRef: existingCustomer.id, severity: "Success" });
      } else {
        const id = makeDocId("cust");
        const payload = buildCustomerCreatePayload(ownerId, input, serverTimestamp());
        await setDoc(doc(db, "users", ownerId, "customers", id), payload);
        closeModal();
        showToast(`Added customer ${payload.name}.`);
        logBreadcrumb({ category: "Customers", action: "Added Customer", details: payload.name, entityRef: id, severity: "Success" });
      }
    } catch (err) {
      showToast(err?.message || "Failed to save customer.");
    }
  },

  async sendInvite({ email, displayName, plantSection = "ALL", role, customNote, openGmail }) {
    try {
      const pass = await commitWorkspaceInvite({
        targetOwnerId: state.activeWorkspaceOwnerId,
        memberEmail: email,
        memberDisplayName: displayName,
        plantSection,
        role
      });
      closeModal();
      showToast(
        pass.alreadyActiveMember
          ? `Updated shared access for ${pass.memberEmail} to ${pass.role} (already Active in Team Members).`
          : `Invited ${pass.memberEmail} (${pass.workspaceName}) as ${pass.role}. Code: ${pass.inviteCode}`
      );

      if (openGmail) {
        const emailContent = buildInviteEmailPayload({
          recipientEmail: pass.memberEmail,
          recipientName: pass.memberDisplayName,
          role: pass.role,
          inviterEmail: state.user?.email || "",
          workspaceName: pass.workspaceName,
          workspaceOwnerId: pass.workspaceOwnerId,
          inviteId: pass.inviteId,
          plantSection: pass.plantSection,
          inviteCode: pass.inviteCode,
          customNote,
          baseUrl: getWebOriginBase()
        });
        window.open(
          buildGmailWebComposeUrl({ to: pass.memberEmail, subject: emailContent.subject, body: emailContent.body }),
          "_blank",
          "noopener"
        );
      }
      render();
    } catch (err) {
      showToast(err?.message || "Failed to send team invite.");
    }
  },

  async restoreJsonBackup(rawJson) {
    const ownerId = state.activeWorkspaceOwnerId;
    try {
      const parsed = JSON.parse(rawJson);
      const ops = [];
      const queueSet = (colName, items, builder, prefix) => {
        if (!Array.isArray(items)) return;
        for (const item of items) {
          const docId = String(item.id || "").trim() || makeDocId(prefix);
          ops.push({
            type: "set",
            ref: doc(db, "users", ownerId, colName, docId),
            data: builder(ownerId, item, serverTimestamp())
          });
        }
      };

      queueSet("skus", parsed.skus, buildSkuCreatePayload, "sku");
      queueSet("customers", parsed.customers, buildCustomerCreatePayload, "cust");
      queueSet("orders", parsed.orders, buildOrderCreatePayload, "ord");
      queueSet("dispatches", parsed.dispatches, buildDispatchCreatePayload, "disp");
      queueSet("schedules", parsed.schedules, buildScheduleCreatePayload, "sch");
      queueSet("production_batches", parsed.batches || parsed.production_batches, buildBatchCreatePayload, "bat");
      queueSet("raw_materials", parsed.rawMaterials || parsed.raw_materials, buildRawMaterialCreatePayload, "raw");
      queueSet("boms", parsed.boms, buildBomCreatePayload, "bom");
      queueSet("reprocess_items", parsed.reprocessItems || parsed.reprocess_items, buildReprocessCreatePayload, "rep");

      if (!ops.length) {
        showToast("Backup JSON contained no restorable records.");
        return;
      }
      await commitOperationsInChunks(ops);
      closeModal();
      showToast(`Restored ${ops.length} workspace records from JSON.`);
      logBreadcrumb({ category: "Reports", action: "Restored JSON Backup", details: `${ops.length} records restored`, severity: "Warning" });
    } catch (err) {
      showToast(err?.message || "Invalid JSON backup file.");
    }
  },

  async runSelectiveReset(collections) {
    const ownerId = state.activeWorkspaceOwnerId;
    if (!collections.length) {
      showToast("Select at least one collection to reset.");
      return;
    }
    const mapList = {
      skus: state.skus,
      orders: state.orders,
      dispatches: state.dispatches,
      schedules: state.schedules,
      production_batches: state.batches,
      raw_materials: state.rawMaterials,
      boms: state.boms,
      reprocess_items: state.reprocessItems,
      customers: state.customers,
      breadcrumbs: state.breadcrumbs
    };
    try {
      const ops = [];
      for (const col of collections) {
        for (const item of mapList[col] || []) {
          ops.push({ type: "delete", ref: doc(db, "users", ownerId, col, item.id) });
        }
      }
      await commitOperationsInChunks(ops);
      closeModal();
      showToast(`Deleted ${ops.length} records across ${collections.length} collections.`);
      if (!collections.includes("breadcrumbs")) {
        logBreadcrumb({ category: "System", action: "Selective Workspace Reset", details: collections.join(", "), severity: "Warning" });
      }
    } catch (err) {
      showToast(err?.message || "Selective reset failed.");
    }
  }
};

function renderPendingInvitesBanner() {
  const area = document.getElementById("pending-invites-area");
  const pending = getPendingInvitesForMe();
  if (!pending.length) {
    area.innerHTML = "";
    return;
  }
  area.innerHTML = pending
    .map(
      (inv) => `
      <div class="banner" style="margin-bottom: 10px;">
        <div>
          <strong>Workspace Invitation: ${escapeHtml(inv.workspaceName || "Bulacan Plant")}</strong>
          <div style="font-size:13px; color:#36453e;">
            Invited by ${escapeHtml(inv.invitedByEmail || inv.ownerEmail || "Admin")} • Role: <strong>${escapeHtml(inv.role)}</strong>
          </div>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-primary btn-sm" data-accept-invite="${escapeHtml(inv.id)}">Accept &amp; Switch</button>
          <button class="btn btn-sm" data-decline-invite="${escapeHtml(inv.id)}">Decline</button>
        </div>
      </div>
    `
    )
    .join("");

  area.querySelectorAll("[data-accept-invite]").forEach((btn) => {
    btn.onclick = () => {
      const inv = pending.find((i) => i.id === btn.dataset.acceptInvite);
      if (inv) acceptInvite(inv).catch((e) => showToast(e.message));
    };
  });
  area.querySelectorAll("[data-decline-invite]").forEach((btn) => {
    btn.onclick = () => {
      const inv = pending.find((i) => i.id === btn.dataset.declineInvite);
      if (inv) declineOrLeaveInvite(inv).catch((e) => showToast(e.message));
    };
  });
}

function render() {
  const authScreen = document.getElementById("auth-screen");
  const appShell = document.getElementById("app-shell");
  if (!state.user) {
    authScreen.classList.remove("hidden");
    appShell.classList.add("hidden");
    return;
  }
  authScreen.classList.add("hidden");
  appShell.classList.remove("hidden");

  const activeSearchEl = document.activeElement?.id === "tab-search";
  const searchSelStart = activeSearchEl ? document.activeElement.selectionStart : null;

  const activeRole = getActiveRole();
  const workspaces = getAvailableWorkspaces();
  const activeWorkspaceObj =
    workspaces.find((w) => w.workspaceOwnerId === state.activeWorkspaceOwnerId) || workspaces[0];
  const syncErrorSummary = getWorkspaceSyncErrorSummary(state.workspaceSync);
  const isShared = Boolean(state.activeWorkspaceOwnerId && state.activeWorkspaceOwnerId !== state.user.uid);
  const wsSelect = document.getElementById("workspace-select");
  populateWorkspaceSelect(wsSelect, workspaces, state.activeWorkspaceOwnerId);

  document.getElementById("active-role-line").textContent = `Role: ${activeRole.label}`;
  document.getElementById("signed-in-email").textContent = state.user.email || state.user.displayName || "Signed In";
  const syncLineEl = document.getElementById("sidebar-sync-line");
  if (syncLineEl) {
    syncLineEl.textContent = syncErrorSummary
      ? "Sync warning (check Team tab)"
      : `${isShared ? "Shared live workspace" : "Personal live workspace"}${state.workspaceSync.lastSyncTime ? ` • ${state.workspaceSync.lastSyncTime}` : ""}`;
  }

  const navList = document.getElementById("nav-list");
  navList.innerHTML = TABS.map(
    (tab) => `<button class="nav-btn ${state.activeTab === tab.id ? "active" : ""}" data-tab="${tab.id}">${escapeHtml(tab.label)}</button>`
  ).join("");
  navList.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.onclick = () => {
      state.activeTab = btn.dataset.tab;
      state.searchText = "";
      render();
    };
  });

  const currentTabMeta = TABS.find((t) => t.id === state.activeTab) || TABS[0];
  document.getElementById("page-title").textContent = currentTabMeta.label;
  document.getElementById("page-subtitle").textContent = currentTabMeta.subtitle;

  const headerWsBadge = document.getElementById("header-workspace-badge");
  if (headerWsBadge) {
    const sharedInvite = isShared
      ? state.myInvites.find((inv) => inv.status === "Active" && inv.workspaceOwnerId === state.activeWorkspaceOwnerId)
      : null;
    const sharedName =
      sharedInvite?.workspaceName ||
      sharedInvite?.ownerEmail ||
      activeWorkspaceObj?.ownerEmail ||
      "Shared Team";
    headerWsBadge.textContent = isShared
      ? `Shared Workspace • ${sharedName} • ${activeRole.label}`
      : `Own Workspace • ${activeRole.label}`;
    headerWsBadge.classList.toggle("shared", isShared);
    headerWsBadge.title = activeWorkspaceObj?.label || "Active Workspace";
  }

  const topWsSelect = document.getElementById("topbar-workspace-select");
  populateWorkspaceSelect(topWsSelect, workspaces, state.activeWorkspaceOwnerId);

  const quickToggleBtn = document.getElementById("topbar-quick-toggle-ws-btn");
  if (quickToggleBtn) {
    const sharedList = workspaces.filter((w) => w.workspaceOwnerId !== state.user?.uid);
    if (sharedList.length > 0 && state.user?.uid) {
      const targetShared =
        sharedList.find((w) => w.workspaceOwnerId === state.lastSharedWorkspaceId) || sharedList[0];
      const sharedShort =
        targetShared.ownerEmail ||
        targetShared.label.replace(/^Shared:\s*/i, "").slice(0, 22);
      quickToggleBtn.classList.remove("hidden", "to-shared");
      if (isShared) {
        quickToggleBtn.textContent = "↔ Own Workspace";
        quickToggleBtn.title = "Quickly switch back to your Own Workspace";
        quickToggleBtn.onclick = () => {
          subscribeWorkspace(state.user.uid, { persistChoice: true });
          showToast("Switched to Own Workspace.");
        };
      } else {
        quickToggleBtn.classList.add("to-shared");
        quickToggleBtn.textContent = `↔ Shared (${sharedShort})`;
        quickToggleBtn.title = `Quickly switch to Shared Workspace (${targetShared.label})`;
        quickToggleBtn.onclick = () => {
          subscribeWorkspace(targetShared.workspaceOwnerId, { persistChoice: true });
          showToast(`Switched to Shared Workspace (${sharedShort}).`);
        };
      }
    } else {
      quickToggleBtn.classList.add("hidden");
      quickToggleBtn.onclick = null;
    }
  }

  const topPlantSelect = document.getElementById("topbar-plant-select");
  if (topPlantSelect) {
    const activePlant = state.sectionFilter || "ALL";
    topPlantSelect.innerHTML = [
      `<option value="ALL" ${activePlant === "ALL" ? "selected" : ""}>All Plants (4 Sections)</option>`,
      ...PLANT_SECTIONS.map(
        (sec) => `<option value="${escapeHtml(sec)}" ${activePlant === sec ? "selected" : ""}>${escapeHtml(sec)}</option>`
      )
    ].join("");
    topPlantSelect.onchange = () => {
      setActivePlantFilter(topPlantSelect.value);
      render();
    };
  }

  const headerSync = computeHeaderSyncStatus({
    workspaceSync: state.workspaceSync,
    hydratedCollectionsCount: state.hydratedCollections.size,
    totalCollectionsCount: TOTAL_WORKSPACE_COLLECTIONS,
    isOnline: typeof navigator === "undefined" ? true : navigator.onLine !== false,
    isSharedWorkspace: isShared
  });
  const syncChipEl = document.getElementById("topbar-sync-status");
  const syncLabelEl = document.getElementById("topbar-sync-label");
  const syncDetailEl = document.getElementById("topbar-sync-detail");
  const syncRefreshBtn = document.getElementById("topbar-refresh-sync-btn");
  if (syncChipEl && syncLabelEl && syncDetailEl) {
    syncChipEl.className = `sync-status-chip ${headerSync.level}`;
    syncChipEl.title = headerSync.errorSummary || `${headerSync.label} — ${headerSync.detail}`;
    syncLabelEl.textContent = headerSync.label;
    syncDetailEl.textContent = headerSync.detail;
    syncChipEl.onclick = (e) => {
      if (syncRefreshBtn && e.target === syncRefreshBtn) return;
      if (headerSync.level === "warn" || headerSync.level === "offline") {
        state.activeTab = "team";
        state.searchText = "";
        render();
      }
    };
  }
  if (syncRefreshBtn) {
    syncRefreshBtn.onclick = (e) => {
      e.stopPropagation();
      if (state.user) {
        subscribeUserInvites(state.user);
        subscribeWorkspace(state.activeWorkspaceOwnerId || state.user.uid, { persistChoice: false });
        showToast("Refreshing live Firestore sync...");
        render();
      }
    };
  }

  const topbarActions = document.getElementById("topbar-actions");
  topbarActions.innerHTML = activeRole.canWriteOperations
    ? `
      <button id="top-team-btn" class="btn btn-sm">Team (${workspaces.length})</button>
      <button id="top-reports-btn" class="btn btn-sm">Reports</button>
      <button id="top-new-order" class="btn btn-sm">+ New Order</button>
      <button id="top-log-dispatch" class="btn btn-sm">+ Log Dispatch</button>
      <button id="top-log-batch" class="btn btn-primary btn-sm">+ Log Batch</button>
    `
    : `
      <button id="top-team-btn" class="btn btn-sm">Team (${workspaces.length})</button>
      <button id="top-reports-btn" class="btn btn-sm">Reports</button>
      <span class="pill pill-neutral">Read-Only (${activeRole.label})</span>
    `;

  const topTeamBtn = document.getElementById("top-team-btn");
  if (topTeamBtn) {
    topTeamBtn.onclick = () => {
      state.activeTab = "team";
      state.searchText = "";
      render();
    };
  }

  const topRepBtn = document.getElementById("top-reports-btn");
  if (topRepBtn) {
    topRepBtn.onclick = () => {
      state.activeTab = "reports";
      state.searchText = "";
      render();
    };
  }

  if (activeRole.canWriteOperations) {
    document.getElementById("top-new-order").onclick = () => openOrderModal(state, null, modalActions);
    document.getElementById("top-log-dispatch").onclick = () => openDispatchModal(state, {}, modalActions);
    document.getElementById("top-log-batch").onclick = () => openBatchModal(state, null, modalActions);
  }

  renderPendingInvitesBanner();

  const summaries = computeSkuSummaries({
    skus: state.skus,
    batches: state.batches,
    dispatches: state.dispatches,
    orders: state.orders,
    reprocessItems: state.reprocessItems,
    lookbackDays: state.simLookbackDays,
    globalSafetyBufferPct: state.simBufferPct
  });
  const kpis = computeKpis({
    summaries,
    orders: state.orders,
    dispatches: state.dispatches,
    batches: state.batches,
    rawMaterials: state.rawMaterials,
    schedules: state.schedules
  });

  const viewRoot = document.getElementById("view-root");
  if (state.activeTab === "summary") {
    viewRoot.innerHTML = renderSummaryTab(state, summaries, kpis);
  } else if (state.activeTab === "daily_log") {
    viewRoot.innerHTML = renderDailyLogTab(state, activeRole);
  } else if (state.activeTab === "inventory") {
    viewRoot.innerHTML = renderInventoryTab(state, summaries, activeRole);
  } else if (state.activeTab === "snapshot") {
    viewRoot.innerHTML = renderFinishedGoodsSnapshotView(state, summaries);
  } else if (state.activeTab === "orders") {
    viewRoot.innerHTML = renderOrdersTab(state, activeRole);
  } else if (state.activeTab === "dispatched") {
    viewRoot.innerHTML = renderDispatchedTab(state, activeRole);
  } else if (state.activeTab === "schedule") {
    viewRoot.innerHTML = renderScheduleTab(state, activeRole);
  } else if (state.activeTab === "recovery") {
    viewRoot.innerHTML = renderRecoveryTab(state, activeRole);
  } else if (state.activeTab === "materials") {
    viewRoot.innerHTML = renderMaterialsTab(state, activeRole);
  } else if (state.activeTab === "bom") {
    viewRoot.innerHTML = renderBomTab(state, activeRole);
  } else if (state.activeTab === "reprocess") {
    viewRoot.innerHTML = renderReprocessTab(state, activeRole);
  } else if (state.activeTab === "customers") {
    viewRoot.innerHTML = renderCustomersTab(state, activeRole);
  } else if (state.activeTab === "reports") {
    viewRoot.innerHTML = renderReportsTab(state, summaries, activeRole);
  } else if (state.activeTab === "ai_ops") {
    viewRoot.innerHTML = renderAiOpsTab(state, summaries, kpis, readWebAiConnectionConfig());
  } else if (state.activeTab === "team") {
    viewRoot.innerHTML = renderTeamTab(state, activeRole, {
      isLocal: isLocalOrigin(),
      currentUrl: getCurrentPortalUrl(),
      portalUrl: getWebOriginBase(),
      availableWorkspaces: workspaces,
      workspaceSync: state.workspaceSync,
      deepLinkParams,
      pinnedPendingInviteId: state.pinnedPendingInviteId
    });
  } else if (state.activeTab === "history") {
    viewRoot.innerHTML = renderHistoryTab(state, activeRole);
  }

  bindViewEvents(viewRoot, summaries, activeRole);

  if (activeSearchEl) {
    const newSearchEl = document.getElementById("tab-search");
    if (newSearchEl) {
      newSearchEl.focus();
      if (searchSelStart !== null) {
        newSearchEl.setSelectionRange(searchSelStart, searchSelStart);
      }
    }
  }
}

function bindViewEvents(viewRoot, summaries, activeRole) {
  const ownerId = state.activeWorkspaceOwnerId;

  // Shared search
  const searchEl = document.getElementById("tab-search");
  if (searchEl) {
    searchEl.oninput = (e) => {
      state.searchText = e.target.value;
      render();
    };
  }

  // Summary quick-jump, plant card switching & quick-share
  viewRoot.querySelectorAll("[data-goto-tab]").forEach((btn) => {
    btn.onclick = () => {
      state.activeTab = btn.dataset.gotoTab;
      state.searchText = "";
      render();
    };
  });

  viewRoot.querySelectorAll("[data-select-plant-card]").forEach((card) => {
    const togglePlantCard = () => {
      const sec = card.dataset.selectPlantCard;
      setActivePlantFilter(state.sectionFilter === sec ? "ALL" : sec);
      render();
    };
    card.onclick = togglePlantCard;
    card.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        togglePlantCard();
      }
    };
  });

  const sumAllPlantsBtn = document.getElementById("summary-all-plants-btn");
  if (sumAllPlantsBtn) {
    sumAllPlantsBtn.onclick = () => {
      setActivePlantFilter("ALL");
      render();
    };
  }

  viewRoot.querySelectorAll("[data-clear-plant-filter]").forEach((btn) => {
    btn.onclick = () => {
      setActivePlantFilter("ALL");
      render();
    };
  });

  const buildTodayOrCurrentReport = () =>
    buildPlantReport({
      startDate: state.reportStartDate,
      endDate: state.reportEndDate,
      sectionFilter: state.reportSectionFilter,
      includedSections: state.reportIncludedSections,
      skus: state.skus,
      batches: state.batches,
      dispatches: state.dispatches,
      orders: state.orders,
      schedules: state.schedules,
      summaries
    });

  const sumGoRepBtn = document.getElementById("summary-goto-reports-btn");
  if (sumGoRepBtn) {
    sumGoRepBtn.onclick = () => {
      state.activeTab = "reports";
      state.searchText = "";
      render();
    };
  }
  const sumMsgBtn = document.getElementById("summary-send-messenger-btn");
  if (sumMsgBtn) sumMsgBtn.onclick = () => openPlantReportMessengerModal(buildTodayOrCurrentReport());

  const sumEmailBtn = document.getElementById("summary-send-email-btn");
  if (sumEmailBtn) sumEmailBtn.onclick = () => openPlantReportEmailModal(buildTodayOrCurrentReport());

  // Inventory actions, subtabs, Finished Goods Snapshot & simulator controls
  viewRoot.querySelectorAll("[data-inv-subtab]").forEach((btn) => {
    btn.onclick = () => {
      state.inventorySubTab = btn.dataset.invSubtab;
      render();
    };
  });

  const openSnapBtn = document.getElementById("inv-open-snapshot-btn");
  if (openSnapBtn) {
    openSnapBtn.onclick = () => {
      state.inventorySubTab = "snapshot";
      render();
    };
  }

  const fgSnapshotFrame = document.getElementById("fg-snapshot-canvas-frame");
  if (fgSnapshotFrame) {
    let currentFgPayload = null;
    let currentFgCanvas = null;
    const drawFgSnapshot = () => {
      currentFgPayload = buildFinishedGoodsSnapshotPayload(
        summaries,
        state.sectionFilter || "ALL",
        todayIsoDate()
      );
      currentFgCanvas = renderSnapshotToCanvas(currentFgPayload, state.fgSnapshotNote || "");
      fgSnapshotFrame.innerHTML = "";
      fgSnapshotFrame.appendChild(currentFgCanvas);
      const metaEl = document.getElementById("fg-snapshot-meta");
      if (metaEl) {
        metaEl.textContent = `Finished Goods Snapshot (${currentFgCanvas.width}×${currentFgCanvas.height}) • Plant: ${state.sectionFilter || "ALL"}`;
      }
    };
    drawFgSnapshot();

    viewRoot.querySelectorAll("[data-fg-snap-plant]").forEach((btn) => {
      btn.onclick = () => {
        setActivePlantFilter(btn.dataset.fgSnapPlant);
        render();
      };
    });

    const noteInput = document.getElementById("fg-snapshot-note");
    if (noteInput) {
      noteInput.oninput = (e) => {
        state.fgSnapshotNote = e.target.value;
        drawFgSnapshot();
      };
    }

    const copyBtn = document.getElementById("fg-snap-copy-btn");
    if (copyBtn) {
      copyBtn.onclick = async () => {
        if (!currentFgCanvas) drawFgSnapshot();
        try {
          await copySnapshotImageToClipboard(currentFgCanvas);
          showToast("Finished goods snapshot image copied to clipboard.");
        } catch (err) {
          showToast(err?.message || "Unable to copy snapshot image.");
        }
      };
    }

    const saveBtn = document.getElementById("fg-snap-save-btn");
    if (saveBtn) {
      saveBtn.onclick = async () => {
        if (!currentFgCanvas || !currentFgPayload) drawFgSnapshot();
        try {
          await downloadSnapshotJpeg(currentFgCanvas, currentFgPayload.fileName);
          showToast(`Saved snapshot image: ${currentFgPayload.fileName}`);
        } catch (err) {
          showToast(err?.message || "Failed to save snapshot image.");
        }
      };
    }

    const msgBtn = document.getElementById("fg-snap-messenger-btn");
    if (msgBtn) {
      msgBtn.onclick = () => {
        const snapPlants = availableSummarySections(summaries);
        const filteredSum = summaries.filter(
          (s) => (state.sectionFilter || "ALL") === "ALL" || s.sku?.section === state.sectionFilter
        );
        const totalBags = filteredSum.reduce((sum, r) => sum + Math.max(0, Number(r.availableBags || 0)), 0);
        const totalKg = filteredSum.reduce((sum, r) => sum + Math.max(0, Number(r.availableStockKg || 0)), 0);
        openMessengerShareModal({
          title: "Send Finished Goods Snapshot to Messenger",
          defaultText: `10K Agri Feeds – Bulacan Plant\nFinished Goods Snapshot (${todayIsoDate()})\nPlant: ${state.sectionFilter || "ALL"}\nAvailable: ${Math.round(totalBags).toLocaleString("en-US")} bags (${Number(totalKg).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg)`,
          initialMode: "snapshot",
          initialFormat: "PDF",
          snapshotPlantOptions: snapPlants,
          onBuildSnapshotPayload: (targetPlant) =>
            buildFinishedGoodsSnapshotPayload(
              summaries,
              targetPlant || state.sectionFilter || "ALL",
              todayIsoDate()
            ),
          onDownloadFile: async () => {
            const p = buildFinishedGoodsSnapshotPayload(summaries, state.sectionFilter || "ALL", todayIsoDate());
            const c = renderSnapshotToCanvas(p, state.fgSnapshotNote || "");
            await downloadSnapshotJpeg(c, p.fileName);
          },
          onCopySuccess: (msg) => showToast(msg),
          onSent: (modeLabel) => showToast(`Messenger ready (${modeLabel}).`)
        });
      };
    }

    const printBtn = document.getElementById("fg-snap-print-btn");
    if (printBtn) printBtn.onclick = () => window.print();
  }

  const addSkuBtn = document.getElementById("add-sku-btn");
  if (addSkuBtn) addSkuBtn.onclick = () => openSkuModal(state, null, modalActions);

  const addMultiSkuBtn = document.getElementById("add-multi-sku-btn");
  if (addMultiSkuBtn) addMultiSkuBtn.onclick = () => openMultiSkuModal(state, modalActions);

  const importSkuCsvBtn = document.getElementById("import-sku-csv-btn");
  if (importSkuCsvBtn) importSkuCsvBtn.onclick = () => openImportSkuCsvModal(state, modalActions, "csv");

  const importSkuXlsBtn = document.getElementById("import-sku-xls-btn");
  if (importSkuXlsBtn) importSkuXlsBtn.onclick = () => openImportSkuCsvModal(state, modalActions, "xls");

  const downloadSkuTplBtn = document.getElementById("download-sku-template-btn");
  if (downloadSkuTplBtn) downloadSkuTplBtn.onclick = () => openSkuTemplateModal(state, modalActions);

  const exportSkuXlsBtn = document.getElementById("export-sku-xls-btn");
  if (exportSkuXlsBtn) {
    exportSkuXlsBtn.onclick = () => {
      const targetSummaries =
        state.sectionFilter && state.sectionFilter !== "ALL"
          ? summaries.filter((s) => s.sku?.section === state.sectionFilter)
          : summaries;
      const dateStr = todayIsoDate();
      const xlsHtml = buildSkuInventoryXlsHtml(targetSummaries, state.sectionFilter || "ALL", dateStr);
      downloadFile(`feedmill_inventory_${dateStr}.xls`, xlsHtml, "application/vnd.ms-excel");
      logBreadcrumb({
        category: "Inventory",
        action: "Exported Finished Goods XLS",
        details: `${targetSummaries.length} SKUs (${state.sectionFilter || "ALL"})`,
        severity: "Info"
      });
    };
  }

  const invSec = document.getElementById("inv-section-filter");
  if (invSec) invSec.onchange = () => { setActivePlantFilter(invSec.value); render(); };

  const invStatus = document.getElementById("inv-status-filter");
  if (invStatus) invStatus.onchange = () => { state.inventoryStatusFilter = invStatus.value; render(); };

  const invLookback = document.getElementById("inv-lookback-select");
  if (invLookback) {
    invLookback.onchange = () => {
      state.simLookbackDays = Number(invLookback.value || 14);
      persistPlantSettings(state.simLookbackDays, state.simBufferPct);
      render();
    };
  }

  const invBuffer = document.getElementById("inv-buffer-input");
  if (invBuffer) {
    invBuffer.onchange = () => {
      const val = invBuffer.value.trim();
      state.simBufferPct = val === "" ? null : Math.min(100, Math.max(0, Number(val)));
      if (state.simBufferPct !== null) persistPlantSettings(state.simLookbackDays, state.simBufferPct);
      render();
    };
  }

  const invReset = document.getElementById("inv-reset-sim-btn");
  if (invReset) {
    invReset.onclick = () => {
      state.simLookbackDays = Number(state.plantSettings?.lookbackDays || 14);
      state.simBufferPct = null;
      setActivePlantFilter("ALL");
      state.inventoryStatusFilter = "ALL";
      render();
    };
  }

  viewRoot.querySelectorAll("[data-quick-schedule-sku]").forEach((btn) => {
    btn.onclick = () => {
      const sku = state.skus.find((s) => s.id === btn.dataset.quickScheduleSku);
      if (sku) openScheduleModal(state, { prefillSku: sku }, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-edit-sku]").forEach((btn) => {
    btn.onclick = () => {
      const sku = state.skus.find((s) => s.id === btn.dataset.editSku);
      if (sku) openSkuModal(state, sku, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-delete-sku]").forEach((btn) => {
    btn.onclick = () => {
      const sku = state.skus.find((s) => s.id === btn.dataset.deleteSku);
      if (!sku) return;
      openConfirmModal({
        title: `Delete SKU • ${sku.productName}`,
        message: "Delete this finished goods SKU? Historical batches and orders will remain in history.",
        confirmLabel: "Delete SKU",
        danger: true,
        onConfirm: async () => {
          await deleteDoc(doc(db, "users", ownerId, "skus", sku.id));
          showToast(`Deleted SKU ${sku.productName}.`);
          logBreadcrumb({ category: "Inventory", action: "Deleted SKU", details: sku.productName, entityRef: sku.id, severity: "Warning" });
        }
      });
    };
  });

  // Orders actions
  const ordAddBtn = document.getElementById("orders-add-btn");
  if (ordAddBtn) ordAddBtn.onclick = () => openOrderModal(state, null, modalActions);

  viewRoot.querySelectorAll("[data-order-filter]").forEach((btn) => {
    btn.onclick = () => { state.orderStatusFilter = btn.dataset.orderFilter; render(); };
  });

  viewRoot.querySelectorAll("[data-dispatch-order]").forEach((btn) => {
    btn.onclick = () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.dispatchOrder);
      if (ord) openDispatchModal(state, { prefillOrder: ord }, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-schedule-order]").forEach((btn) => {
    btn.onclick = () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.scheduleOrder);
      if (ord) openScheduleModal(state, { prefillOrder: ord }, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-edit-order]").forEach((btn) => {
    btn.onclick = () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.editOrder);
      if (ord) openOrderModal(state, ord, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-cancel-order]").forEach((btn) => {
    btn.onclick = () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.cancelOrder);
      if (!ord) return;
      openConfirmModal({
        title: `Cancel Order ${ord.orderCode}?`,
        message: `Mark ${ord.orderCode} (${ord.customer}) as Cancelled? You can restore it later.`,
        confirmLabel: "Cancel Order",
        danger: true,
        onConfirm: async () => {
          await updateDoc(
            doc(db, "users", ownerId, "orders", ord.id),
            buildOrderUpdatePayload({ ...ord, status: "Cancelled" }, ord.dispatchedWeightKg, serverTimestamp())
          );
          showToast(`Cancelled order ${ord.orderCode}.`);
          logBreadcrumb({ category: "Orders", action: "Cancelled Order", details: ord.orderCode, entityRef: ord.id, severity: "Warning" });
        }
      });
    };
  });

  viewRoot.querySelectorAll("[data-restore-order]").forEach((btn) => {
    btn.onclick = async () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.restoreOrder);
      if (!ord) return;
      const disp = Number(ord.dispatchedWeightKg || 0);
      const restoredStatus = disp > 0 ? "Partially Dispatched" : "Open";
      const ref = doc(db, "users", ownerId, "orders", ord.id);
      await commitOperationsInChunks([
        {
          type: "recreate",
          ref,
          data: buildOrderCreatePayload(ownerId, { ...ord, status: restoredStatus }, serverTimestamp())
        }
      ]);
      showToast(`Restored order ${ord.orderCode} to ${restoredStatus}.`);
      logBreadcrumb({ category: "Orders", action: "Restored Order", details: ord.orderCode, entityRef: ord.id, severity: "Success" });
    };
  });

  viewRoot.querySelectorAll("[data-delete-order]").forEach((btn) => {
    btn.onclick = () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.deleteOrder);
      if (!ord) return;
      openConfirmModal({
        title: `Delete Order ${ord.orderCode}?`,
        message: "Permanently delete this customer order?",
        confirmLabel: "Delete",
        danger: true,
        onConfirm: async () => {
          await deleteDoc(doc(db, "users", ownerId, "orders", ord.id));
          showToast(`Deleted order ${ord.orderCode}.`);
          logBreadcrumb({ category: "Orders", action: "Deleted Order", details: ord.orderCode, entityRef: ord.id, severity: "Warning" });
        }
      });
    };
  });

  // Dispatches actions
  const dispAddBtn = document.getElementById("dispatches-add-btn");
  if (dispAddBtn) dispAddBtn.onclick = () => openDispatchModal(state, {}, modalActions);

  viewRoot.querySelectorAll("[data-dispatch-filter]").forEach((btn) => {
    btn.onclick = () => { state.dispatchStatusFilter = btn.dataset.dispatchFilter; render(); };
  });

  viewRoot.querySelectorAll("[data-edit-dispatch]").forEach((btn) => {
    btn.onclick = () => {
      const d = state.dispatches.find((x) => x.id === btn.dataset.editDispatch);
      if (d) openDispatchModal(state, { dispatch: d }, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-delete-dispatch]").forEach((btn) => {
    btn.onclick = () => {
      const d = state.dispatches.find((x) => x.id === btn.dataset.deleteDispatch);
      if (!d) return;
      openConfirmModal({
        title: `Delete Dispatch ${d.drReference}?`,
        message: "Deleting this dispatch will recalculate any linked customer order progress.",
        confirmLabel: "Delete Dispatch",
        danger: true,
        onConfirm: async () => {
          const ops = [{ type: "delete", ref: doc(db, "users", ownerId, "dispatches", d.id) }];
          if (d.linkedOrderId) {
            const remaining = state.dispatches.filter((x) => x.id !== d.id);
            applyRecalcOrderOps(ops, ownerId, d.linkedOrderId, remaining);
          }
          await commitOperationsInChunks(ops);
          showToast(`Deleted dispatch ${d.drReference}.`);
          logBreadcrumb({ category: "Dispatch", action: "Deleted Dispatch", details: d.drReference, entityRef: d.id, severity: "Warning" });
        }
      });
    };
  });

  // Schedule actions
  const schedAddBtn = document.getElementById("schedule-add-btn");
  if (schedAddBtn) schedAddBtn.onclick = () => openScheduleModal(state, {}, modalActions);

  viewRoot.querySelectorAll("[data-schedule-filter]").forEach((btn) => {
    btn.onclick = () => { state.scheduleStatusFilter = btn.dataset.scheduleFilter; render(); };
  });

  viewRoot.querySelectorAll("[data-start-schedule]").forEach((btn) => {
    btn.onclick = async () => {
      const sch = state.schedules.find((x) => x.id === btn.dataset.startSchedule);
      if (!sch) return;
      await updateDoc(doc(db, "users", ownerId, "schedules", sch.id), {
        status: "In Progress",
        updatedAt: serverTimestamp()
      });
      showToast(`Started milling run: ${sch.productName}.`);
      logBreadcrumb({ category: "Schedule", action: "Started Milling Run", details: sch.productName, entityRef: sch.id, severity: "Info" });
    };
  });

  viewRoot.querySelectorAll("[data-complete-schedule]").forEach((btn) => {
    btn.onclick = () => {
      const sch = state.schedules.find((x) => x.id === btn.dataset.completeSchedule);
      if (sch) openCompleteScheduleModal(sch, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-edit-schedule]").forEach((btn) => {
    btn.onclick = () => {
      const sch = state.schedules.find((x) => x.id === btn.dataset.editSchedule);
      if (sch) openScheduleModal(state, { schedule: sch }, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-cancel-schedule]").forEach((btn) => {
    btn.onclick = async () => {
      const sch = state.schedules.find((x) => x.id === btn.dataset.cancelSchedule);
      if (!sch) return;
      await updateDoc(doc(db, "users", ownerId, "schedules", sch.id), {
        status: "Cancelled",
        updatedAt: serverTimestamp()
      });
      showToast(`Cancelled schedule for ${sch.productName}.`);
      logBreadcrumb({ category: "Schedule", action: "Cancelled Schedule", details: sch.productName, entityRef: sch.id, severity: "Warning" });
    };
  });

  viewRoot.querySelectorAll("[data-delete-schedule]").forEach((btn) => {
    btn.onclick = () => {
      const sch = state.schedules.find((x) => x.id === btn.dataset.deleteSchedule);
      if (!sch) return;
      openConfirmModal({
        title: `Delete Schedule • ${sch.productName}`,
        message: "Remove this scheduled milling run?",
        confirmLabel: "Delete",
        danger: true,
        onConfirm: async () => {
          await deleteDoc(doc(db, "users", ownerId, "schedules", sch.id));
          showToast("Schedule deleted.");
          logBreadcrumb({ category: "Schedule", action: "Deleted Schedule", details: sch.productName, entityRef: sch.id, severity: "Warning" });
        }
      });
    };
  });

  // Recovery / Daily Log / Monitor actions
  viewRoot.querySelectorAll("[data-recovery-sub]").forEach((btn) => {
    btn.onclick = () => { state.recoverySubTab = btn.dataset.recoverySub; render(); };
  });

  const dailyDateSel = document.getElementById("daily-log-date-select");
  if (dailyDateSel) {
    dailyDateSel.onchange = () => { state.selectedDailyLogDate = dailyDateSel.value; render(); };
  }

  const dailyDatePicker = document.getElementById("daily-log-date-picker");
  if (dailyDatePicker) {
    dailyDatePicker.onchange = () => {
      if (dailyDatePicker.value) {
        state.selectedDailyLogDate = dailyDatePicker.value;
        render();
      }
    };
  }

  const dailyTodayBtn = document.getElementById("daily-today-btn");
  if (dailyTodayBtn) {
    dailyTodayBtn.onclick = () => {
      state.selectedDailyLogDate = todayIsoDate();
      render();
    };
  }

  const dailyActBtn = document.getElementById("daily-activity-only-toggle");
  if (dailyActBtn) {
    dailyActBtn.onclick = () => {
      state.dailyActivityOnly = !state.dailyActivityOnly;
      render();
    };
  }

  viewRoot.querySelectorAll("[data-daily-section]").forEach((btn) => {
    btn.onclick = () => {
      setActivePlantFilter(btn.dataset.dailySection);
      render();
    };
  });

  viewRoot.querySelectorAll("[data-daily-view]").forEach((btn) => {
    btn.onclick = () => {
      state.dailyLogViewMode = btn.dataset.dailyView;
      render();
    };
  });

  viewRoot.querySelectorAll("[data-open-archived-date]").forEach((btn) => {
    btn.onclick = () => {
      state.selectedDailyLogDate = btn.dataset.openArchivedDate;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  });

  viewRoot.querySelectorAll("[data-daily-dispatch-sku]").forEach((btn) => {
    btn.onclick = () => {
      const target = btn.dataset.dailyDispatchSku;
      const sku = state.skus.find((s) => s.id === target || s.productName === target);
      if (sku) openDispatchModal(state, { prefillSku: sku }, modalActions);
    };
  });

  const getActiveDailyLog = () => {
    const mergedArchive = [...(state.savedDailyLogs || [])];
    for (const localRow of state.localDailyLogs || []) {
      if (localRow?.date && !mergedArchive.some((c) => c.date === localRow.date)) {
        mergedArchive.push(localRow);
      }
    }
    const logs = computeDailyLogs({
      skus: state.skus,
      batches: state.batches,
      dispatches: state.dispatches,
      orders: state.orders,
      savedDailyLogs: mergedArchive
    });
    const activeDay = state.selectedDailyLogDate || logs[0]?.date || todayIsoDate();
    return logs.find((l) => l.date === activeDay) || logs[0];
  };

  const dailySaveSnapBtn = document.getElementById("daily-save-snapshot-btn");
  if (dailySaveSnapBtn) {
    dailySaveSnapBtn.onclick = () => {
      const log = getActiveDailyLog();
      if (log) persistDailyLogSnapshot(log.date, "Manual");
    };
  }

  const dailyMsgBtn = document.getElementById("daily-send-messenger-btn");
  if (dailyMsgBtn) {
    dailyMsgBtn.onclick = () => {
      const log = getActiveDailyLog();
      if (log) openDailyLogMessengerModal(log);
    };
  }

  const dailyEmailBtn = document.getElementById("daily-send-email-btn");
  if (dailyEmailBtn) {
    dailyEmailBtn.onclick = () => {
      const log = getActiveDailyLog();
      if (log) openDailyLogEmailModal(log);
    };
  }

  const dailyCsvBtn = document.getElementById("daily-export-csv-btn");
  if (dailyCsvBtn) {
    dailyCsvBtn.onclick = () => {
      const log = getActiveDailyLog();
      if (log) exportDailyLogCsv(log, state.dailySectionFilter || "ALL");
    };
  }

  const dailyXlsBtn = document.getElementById("daily-export-xls-btn");
  if (dailyXlsBtn) {
    dailyXlsBtn.onclick = () => {
      const log = getActiveDailyLog();
      if (log) exportDailyLogXls(log, state.dailySectionFilter || "ALL");
    };
  }

  const dailyPdfBtn = document.getElementById("daily-print-pdf-btn");
  if (dailyPdfBtn) {
    dailyPdfBtn.onclick = () => {
      window.print();
      logBreadcrumb({
        category: "Reports",
        action: "Printed Daily Log PDF",
        details: `${state.selectedDailyLogDate || todayIsoDate()} (${state.dailySectionFilter || "ALL"})`,
        severity: "Info"
      });
    };
  }

  // 10K Agri bot actions
  const aiAnalyzeBtn = document.getElementById("ai-analyze-btn");
  if (aiAnalyzeBtn) {
    aiAnalyzeBtn.onclick = () => runAiPlantAnalysis();
  }

  const aiRetryAnalyzeBtn = document.getElementById("ai-retry-analyze-btn");
  if (aiRetryAnalyzeBtn) {
    aiRetryAnalyzeBtn.onclick = () => runAiPlantAnalysis();
  }

  const aiClearBtn = document.getElementById("ai-clear-chat-btn");
  if (aiClearBtn) {
    aiClearBtn.onclick = () => resetAiChat();
  }

  const aiConnectToggleBtn = document.getElementById("ai-connect-toggle-btn");
  if (aiConnectToggleBtn) {
    aiConnectToggleBtn.onclick = () => {
      state.aiOps = { ...state.aiOps, showConnectPanel: !state.aiOps.showConnectPanel };
      render();
    };
  }

  const aiSaveConnBtn = document.getElementById("ai-save-connect-btn");
  if (aiSaveConnBtn) {
    aiSaveConnBtn.onclick = () => {
      const geminiApiKey = document.getElementById("ai-conn-api-key")?.value || "";
      const siteKey = document.getElementById("ai-conn-site-key")?.value || "";
      const debugToken = document.getElementById("ai-conn-debug-token")?.value || "";
      const providerType = document.getElementById("ai-conn-provider-type")?.value || "enterprise";
      saveWebAiConnectionConfig({ siteKey, providerType, debugToken, geminiApiKey });
      state.aiOps = { ...state.aiOps, showConnectPanel: false, cloudNotice: "", error: "" };
      showToast("Saved 10K Agri bot cloud AI settings in this browser.");
      render();
    };
  }

  const aiClearConnBtn = document.getElementById("ai-clear-connect-btn");
  if (aiClearConnBtn) {
    aiClearConnBtn.onclick = () => {
      saveWebAiConnectionConfig({ siteKey: "", providerType: "enterprise", debugToken: "", geminiApiKey: "" });
      state.aiOps = { ...state.aiOps, showConnectPanel: false, cloudNotice: "", error: "", engineMode: "auto" };
      showToast("Cleared saved browser cloud AI keys.");
      render();
    };
  }

  viewRoot.querySelectorAll("[data-ai-quick-prompt]").forEach((btn) => {
    btn.onclick = () => sendAiChatMessage(btn.dataset.aiQuickPrompt);
  });

  viewRoot.querySelectorAll("[data-ai-retry-prompt]").forEach((btn) => {
    btn.onclick = () => retryAiChatMessage(btn.dataset.aiRetryId || "", btn.dataset.aiRetryPrompt || "");
  });

  const aiInputEl = document.getElementById("ai-chat-input");
  if (aiInputEl) {
    aiInputEl.oninput = (e) => {
      state.aiOps.draftPrompt = e.target.value;
    };
  }

  const aiFormEl = document.getElementById("ai-chat-form");
  if (aiFormEl) {
    aiFormEl.onsubmit = (e) => {
      e.preventDefault();
      const val = document.getElementById("ai-chat-input")?.value || state.aiOps.draftPrompt;
      sendAiChatMessage(val);
    };
  }

  const batchAddBtn = document.getElementById("batch-add-btn");
  if (batchAddBtn) batchAddBtn.onclick = () => openBatchModal(state, null, modalActions);

  const batchBulkBtn = document.getElementById("batch-bulk-btn");
  if (batchBulkBtn) batchBulkBtn.onclick = () => openBulkBatchModal(modalActions);

  viewRoot.querySelectorAll("[data-edit-batch]").forEach((btn) => {
    btn.onclick = () => {
      const b = state.batches.find((x) => x.id === btn.dataset.editBatch);
      if (b) openBatchModal(state, b, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-delete-batch]").forEach((btn) => {
    btn.onclick = () => {
      const b = state.batches.find((x) => x.id === btn.dataset.deleteBatch);
      if (!b) return;
      openConfirmModal({
        title: `Delete Batch • ${b.productName}`,
        message: `Delete production batch (${b.bagsProduced} bags on ${b.date})?`,
        confirmLabel: "Delete Batch",
        danger: true,
        onConfirm: async () => {
          await deleteDoc(doc(db, "users", ownerId, "production_batches", b.id));
          showToast("Production batch deleted.");
          logBreadcrumb({ category: "Recovery", action: "Deleted Batch", details: `${b.productName} (${b.date})`, entityRef: b.id, severity: "Warning" });
        }
      });
    };
  });

  // Materials & BOM actions
  viewRoot.querySelectorAll("[data-materials-sub]").forEach((btn) => {
    btn.onclick = () => { state.materialsSubTab = btn.dataset.materialsSub; render(); };
  });

  const restoreCatBtn = document.getElementById("restore-raw-catalog-btn");
  if (restoreCatBtn) {
    restoreCatBtn.onclick = async () => {
      const sub = state.materialsSubTab;
      const isMicro = sub === "micro" ? true : sub === "macro" ? false : null;
      const missing = missingCatalogEntities(state.rawMaterials, isMicro);
      if (!missing.length) return;
      const existingIds = new Set(state.rawMaterials.map((m) => m.id));
      const ops = missing.map((spec) => {
        const docId = existingIds.has(spec.idHint) ? makeDocId("raw") : spec.idHint;
        return {
          type: "set",
          ref: doc(db, "users", ownerId, "raw_materials", docId),
          data: buildRawMaterialCreatePayload(
            ownerId,
            {
              name: spec.name,
              category: spec.category,
              currentStockKg: spec.defaultStockKg,
              reorderThresholdKg: spec.defaultReorderKg,
              usageSharePct: spec.defaultInclusionPct,
              leadTimeDays: spec.defaultLeadDays,
              safetyDays: 2,
              supplierName: spec.defaultSupplier,
              alertsEnabled: true
            },
            serverTimestamp()
          )
        };
      });
      await commitOperationsInChunks(ops);
      showToast(`Added ${missing.length} catalog raw materials.`);
      logBreadcrumb({ category: "Inventory", action: "Restored Raw Material Catalog", details: `${missing.length} items added`, severity: "Success" });
    };
  }

  const rawAddBtn = document.getElementById("raw-add-btn");
  if (rawAddBtn) rawAddBtn.onclick = () => openRawMaterialModal(null, modalActions);

  const rawMultSel = document.getElementById("raw-mult-select");
  if (rawMultSel) rawMultSel.onchange = () => { state.rawDemandMultiplier = Number(rawMultSel.value || 1); render(); };

  const rawSchedToggle = document.getElementById("raw-sched-toggle");
  if (rawSchedToggle) rawSchedToggle.onchange = () => { state.rawIncludeScheduled = rawSchedToggle.checked; render(); };

  const rawLeadInput = document.getElementById("raw-lead-input");
  if (rawLeadInput) {
    rawLeadInput.onchange = () => {
      const v = rawLeadInput.value.trim();
      state.rawLeadOverrideDays = v === "" ? null : Math.min(60, Math.max(1, Number(v)));
      render();
    };
  }

  const rawRiskSel = document.getElementById("raw-risk-select");
  if (rawRiskSel) rawRiskSel.onchange = () => { state.rawRiskFilter = rawRiskSel.value; render(); };

  viewRoot.querySelectorAll("[data-adjust-raw]").forEach((btn) => {
    btn.onclick = () => {
      const m = state.rawMaterials.find((x) => x.id === btn.dataset.adjustRaw);
      if (m) openAdjustRawModal(m, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-edit-raw]").forEach((btn) => {
    btn.onclick = () => {
      const m = state.rawMaterials.find((x) => x.id === btn.dataset.editRaw);
      if (m) openRawMaterialModal(m, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-delete-raw]").forEach((btn) => {
    btn.onclick = () => {
      const m = state.rawMaterials.find((x) => x.id === btn.dataset.deleteRaw);
      if (!m) return;
      openConfirmModal({
        title: `Delete Raw Material • ${m.name}`,
        message: "Remove this ingredient from raw material tracking?",
        confirmLabel: "Delete",
        danger: true,
        onConfirm: async () => {
          await deleteDoc(doc(db, "users", ownerId, "raw_materials", m.id));
          showToast(`Deleted ${m.name}.`);
          logBreadcrumb({ category: "Inventory", action: "Deleted Raw Material", details: m.name, entityRef: m.id, severity: "Warning" });
        }
      });
    };
  });

  const bomAddBtn = document.getElementById("bom-add-btn");
  if (bomAddBtn) bomAddBtn.onclick = () => openBomModal(state, null, modalActions);

  const bomAddRawBtn = document.getElementById("bom-add-raw-btn");
  if (bomAddRawBtn) bomAddRawBtn.onclick = () => openRawMaterialModal(null, modalActions);

  const bomSecFilter = document.getElementById("bom-section-filter");
  if (bomSecFilter) bomSecFilter.onchange = () => { setActivePlantFilter(bomSecFilter.value); render(); };

  const bomScaleSel = document.getElementById("bom-scale-select");
  if (bomScaleSel) {
    bomScaleSel.onchange = () => {
      const val = Number(bomScaleSel.value || 0);
      state.bomBatchScaleKg = val > 0 ? val : null;
      render();
    };
  }

  viewRoot.querySelectorAll("[data-edit-bom]").forEach((btn) => {
    btn.onclick = () => {
      const bom = state.boms.find((x) => x.id === btn.dataset.editBom);
      if (bom) openBomModal(state, bom, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-clone-bom]").forEach((btn) => {
    btn.onclick = () => {
      const bom = state.boms.find((x) => x.id === btn.dataset.cloneBom);
      if (!bom) return;
      openBomModal(
        state,
        {
          ...bom,
          id: "",
          productName: `${bom.productName} (Variant)`
        },
        modalActions
      );
    };
  });

  viewRoot.querySelectorAll("[data-delete-bom]").forEach((btn) => {
    btn.onclick = () => {
      const bom = state.boms.find((x) => x.id === btn.dataset.deleteBom);
      if (!bom) return;
      openConfirmModal({
        title: `Delete BOM Formula • ${bom.productName}`,
        message: "Delete this feed formulation?",
        confirmLabel: "Delete BOM",
        danger: true,
        onConfirm: async () => {
          await deleteDoc(doc(db, "users", ownerId, "boms", bom.id));
          showToast(`Deleted BOM for ${bom.productName}.`);
          logBreadcrumb({ category: "Inventory", action: "Deleted Feed BOM", details: bom.productName, entityRef: bom.id, severity: "Warning" });
        }
      });
    };
  });

  // Reprocess actions
  const repAddBtn = document.getElementById("reprocess-add-btn");
  if (repAddBtn) repAddBtn.onclick = () => openReprocessModal(state, {}, modalActions);

  viewRoot.querySelectorAll("[data-queue-return-dispatch]").forEach((btn) => {
    btn.onclick = () => {
      const d = state.dispatches.find((x) => x.id === btn.dataset.queueReturnDispatch);
      if (d) openReprocessModal(state, { prefillDispatch: d }, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-reprocess-filter]").forEach((btn) => {
    btn.onclick = () => { state.reprocessFilter = btn.dataset.reprocessFilter; render(); };
  });

  viewRoot.querySelectorAll("[data-start-reprocess]").forEach((btn) => {
    btn.onclick = async () => {
      const item = state.reprocessItems.find((x) => x.id === btn.dataset.startReprocess);
      if (!item) return;
      await updateDoc(
        doc(db, "users", ownerId, "reprocess_items", item.id),
        buildReprocessUpdatePayload({ ...item, status: "Reprocessing", flaggedToInventory: false }, serverTimestamp())
      );
      showToast(`Started reprocessing for ${item.productName}.`);
    };
  });

  viewRoot.querySelectorAll("[data-flag-reprocess]").forEach((btn) => {
    btn.onclick = () => {
      const item = state.reprocessItems.find((x) => x.id === btn.dataset.flagReprocess);
      if (item) openFlagReprocessModal(item, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-damage-reprocess]").forEach((btn) => {
    btn.onclick = () => {
      const item = state.reprocessItems.find((x) => x.id === btn.dataset.damageReprocess);
      if (!item) return;
      openConfirmModal({
        title: `Mark Damaged • ${item.productName}`,
        message: "Mark this returned feed as Damaged (write-off, will NOT return to finished stock)?",
        confirmLabel: "Mark Damaged",
        danger: true,
        onConfirm: async () => {
          await updateDoc(
            doc(db, "users", ownerId, "reprocess_items", item.id),
            buildReprocessUpdatePayload(
              { ...item, status: "Damaged", flaggedToInventory: false, fastActionNeeded: false },
              serverTimestamp()
            )
          );
          showToast(`Marked ${item.productName} return as Damaged.`);
          logBreadcrumb({ category: "Reprocess", action: "Marked Return Damaged", details: `${item.productName} (${item.returnedBags} b)`, entityRef: item.id, severity: "Warning" });
        }
      });
    };
  });

  viewRoot.querySelectorAll("[data-edit-reprocess]").forEach((btn) => {
    btn.onclick = () => {
      const item = state.reprocessItems.find((x) => x.id === btn.dataset.editReprocess);
      if (item) openReprocessModal(state, { item }, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-delete-reprocess]").forEach((btn) => {
    btn.onclick = () => {
      const item = state.reprocessItems.find((x) => x.id === btn.dataset.deleteReprocess);
      if (!item) return;
      openConfirmModal({
        title: `Delete Reprocess Record • ${item.productName}`,
        message: "Remove this reprocess entry?",
        confirmLabel: "Delete",
        danger: true,
        onConfirm: async () => {
          await deleteDoc(doc(db, "users", ownerId, "reprocess_items", item.id));
          showToast("Reprocess item deleted.");
          logBreadcrumb({ category: "Reprocess", action: "Deleted Reprocess Item", details: item.productName, entityRef: item.id, severity: "Warning" });
        }
      });
    };
  });

  // Customers actions
  const custAddBtn = document.getElementById("customer-add-btn");
  if (custAddBtn) custAddBtn.onclick = () => openCustomerModal(null, modalActions);

  viewRoot.querySelectorAll("[data-edit-customer]").forEach((btn) => {
    btn.onclick = () => {
      const c = state.customers.find((x) => x.id === btn.dataset.editCustomer);
      if (c) openCustomerModal(c, modalActions);
    };
  });

  viewRoot.querySelectorAll("[data-delete-customer]").forEach((btn) => {
    btn.onclick = () => {
      const c = state.customers.find((x) => x.id === btn.dataset.deleteCustomer);
      if (!c) return;
      openConfirmModal({
        title: `Delete Customer • ${c.name}`,
        message: "Remove this customer from the directory?",
        confirmLabel: "Delete",
        danger: true,
        onConfirm: async () => {
          await deleteDoc(doc(db, "users", ownerId, "customers", c.id));
          showToast(`Deleted customer ${c.name}.`);
          logBreadcrumb({ category: "Customers", action: "Deleted Customer", details: c.name, entityRef: c.id, severity: "Warning" });
        }
      });
    };
  });

  // Reports & Backup actions
  const buildCurrentReport = () =>
    buildPlantReport({
      startDate: state.reportStartDate,
      endDate: state.reportEndDate,
      sectionFilter: state.reportSectionFilter,
      includedSections: state.reportIncludedSections,
      skus: state.skus,
      batches: state.batches,
      dispatches: state.dispatches,
      orders: state.orders,
      schedules: state.schedules,
      summaries
    });

  const repStart = document.getElementById("report-start-date");
  if (repStart) repStart.onchange = () => { state.reportStartDate = repStart.value; render(); };

  const repEnd = document.getElementById("report-end-date");
  if (repEnd) repEnd.onchange = () => { state.reportEndDate = repEnd.value; render(); };

  const repSec = document.getElementById("report-section-select");
  if (repSec) repSec.onchange = () => { setActivePlantFilter(repSec.value); render(); };

  const repToday = document.getElementById("report-today-btn");
  if (repToday) {
    repToday.onclick = () => {
      const t = todayIsoDate();
      state.reportStartDate = t;
      state.reportEndDate = t;
      render();
    };
  }

  const repAllSecBtn = document.getElementById("report-all-sections-btn");
  if (repAllSecBtn) {
    repAllSecBtn.onclick = () => {
      state.reportIncludedSections = [...REPORT_SECTION_OPTIONS];
      render();
    };
  }

  viewRoot.querySelectorAll("[data-toggle-report-section]").forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.toggleReportSection;
      const cur = new Set(state.reportIncludedSections);
      if (cur.has(key) && cur.size > 1) cur.delete(key);
      else cur.add(key);
      state.reportIncludedSections = REPORT_SECTION_OPTIONS.filter((o) => cur.has(o));
      render();
    };
  });

  const repSendMsgBtn = document.getElementById("report-send-messenger-btn");
  if (repSendMsgBtn) {
    repSendMsgBtn.onclick = () => openPlantReportMessengerModal(buildCurrentReport());
  }

  const repSendEmailBtn = document.getElementById("report-send-email-btn");
  if (repSendEmailBtn) {
    repSendEmailBtn.onclick = () => openPlantReportEmailModal(buildCurrentReport());
  }

  const repCsvBtn = document.getElementById("report-download-csv-btn");
  if (repCsvBtn) {
    repCsvBtn.onclick = () => exportReportCsv(buildCurrentReport());
  }

  const repXlsBtn = document.getElementById("report-download-xls-btn");
  if (repXlsBtn) {
    repXlsBtn.onclick = () => exportReportXls(buildCurrentReport());
  }

  const repPdfBtn = document.getElementById("report-print-pdf-btn");
  if (repPdfBtn) {
    repPdfBtn.onclick = () => {
      window.print();
      logBreadcrumb({ category: "Reports", action: "Printed PDF Report", details: `${state.reportStartDate} to ${state.reportEndDate}`, severity: "Info" });
    };
  }

  const repMsgBtn = document.getElementById("report-copy-messenger-btn");
  if (repMsgBtn) {
    repMsgBtn.onclick = async () => {
      const text = buildMessengerSummaryText(buildCurrentReport());
      await navigator.clipboard.writeText(text);
      showToast("Copied formatted Messenger summary to clipboard.");
    };
  }

  const exportJsonBtn = document.getElementById("export-json-backup-btn");
  if (exportJsonBtn) {
    exportJsonBtn.onclick = () => {
      const snapshot = {
        exportedAt: new Date().toISOString(),
        workspaceOwnerId: ownerId,
        skus: state.skus,
        customers: state.customers,
        orders: state.orders,
        dispatches: state.dispatches,
        schedules: state.schedules,
        batches: state.batches,
        rawMaterials: state.rawMaterials,
        boms: state.boms,
        reprocessItems: state.reprocessItems
      };
      downloadFile(`feedmill_backup_${todayIsoDate()}.json`, JSON.stringify(snapshot, null, 2), "application/json");
      logBreadcrumb({ category: "Reports", action: "Exported JSON Backup", details: `${state.skus.length} SKUs, ${state.orders.length} orders`, severity: "Info" });
    };
  }

  const restoreJsonBtn = document.getElementById("restore-json-backup-btn");
  if (restoreJsonBtn) restoreJsonBtn.onclick = () => openRestoreJsonModal(modalActions);

  const selectiveResetBtn = document.getElementById("selective-reset-btn");
  if (selectiveResetBtn) selectiveResetBtn.onclick = () => openSelectiveResetModal(modalActions);

  // Per-tab quick CSV export button
  const csvBtn = document.getElementById("export-csv-btn");
  if (csvBtn) {
    csvBtn.onclick = () => {
      if (state.activeTab === "inventory") {
        downloadCsv(
          `feedmill_inventory_${todayIsoDate()}.csv`,
          ["Product", "Section", "Available Bags", "Available Kg", "Open Orders Kg", "Need Kg", "Cover Days", "Status"],
          summaries.map((s) => [
            s.sku.productName,
            s.sku.section,
            s.availableBags.toFixed(1),
            s.availableStockKg.toFixed(1),
            s.openOrdersKg.toFixed(1),
            s.netProductionNeededKg.toFixed(1),
            Number.isFinite(s.daysOfCover) ? s.daysOfCover.toFixed(1) : "Inf",
            s.status
          ])
        );
      } else if (state.activeTab === "orders") {
        downloadCsv(
          `feedmill_orders_${todayIsoDate()}.csv`,
          ["Order Code", "Customer", "Product", "Ordered Bags", "Total Kg", "Dispatched Kg", "Due Date", "Status"],
          state.orders.map((o) => [o.orderCode, o.customer, o.productName, o.orderedBags, o.totalWeightKg, o.dispatchedWeightKg, o.dueDate, o.status])
        );
      } else if (state.activeTab === "dispatched") {
        downloadCsv(
          `feedmill_dispatches_${todayIsoDate()}.csv`,
          ["Date", "DR Ref", "Customer", "Product", "Bags", "Net Weight Kg", "Driver", "Truck", "Status"],
          state.dispatches.map((d) => [d.date, d.drReference, d.customer, d.productName, d.bagsDispatched, effectiveDispatchWeightKg(d), d.driverName || "", d.truckNumber || "", resolvedDispatchStatus(d)])
        );
      } else if (state.activeTab === "recovery") {
        downloadCsv(
          `feedmill_batches_${todayIsoDate()}.csv`,
          ["Date", "Section", "Product", "Bags", "Expected Kg", "Recovered Kg", "Recovery %", "Remarks"],
          state.batches.map((b) => [b.date, b.section, b.productName, b.bagsProduced, b.expectedWeightKg, b.actualRecoveredKg, b.recoveryPct, b.remarks])
        );
      } else if (state.activeTab === "materials") {
        const forecasts = computeRawMaterialForecasts({
          materials: state.rawMaterials,
          batches: state.batches,
          schedules: state.schedules,
          boms: state.boms,
          lookbackDays: state.simLookbackDays,
          demandMultiplier: state.rawDemandMultiplier,
          includeScheduledDemand: state.rawIncludeScheduled,
          leadTimeOverrideDays: state.rawLeadOverrideDays
        });
        downloadCsv(
          `feedmill_raw_materials_${todayIsoDate()}.csv`,
          ["Material", "Sector", "Movement", "On Hand Kg", "Usage/Day Kg", "Runway", "Restock Kg", "Status"],
          forecasts.map((f) => [
            f.material.name,
            f.sector.label,
            f.movementTag,
            f.material.currentStockKg,
            f.simulatedAvgDailyKg.toFixed(1),
            f.projectedRunOutLabel,
            f.recommendedRestockKg.toFixed(0),
            f.status
          ])
        );
      } else if (state.activeTab === "bom") {
        const bomRows = [];
        for (const bom of state.boms) {
          const baseKg = Number(state.bomBatchScaleKg || bom.batchBaseKg || 1000);
          for (const l of bom.lines || []) {
            const pct = Number(l.inclusionPct || 0);
            const reqKg = (baseKg * pct) / 100;
            bomRows.push([
              bom.productName,
              bom.section,
              baseKg,
              bom.yieldLossPct ?? 1.5,
              l.materialName,
              l.category || "",
              pct.toFixed(2),
              reqKg.toFixed(2)
            ]);
          }
        }
        downloadCsv(
          `feedmill_feed_boms_${todayIsoDate()}.csv`,
          ["Product", "Section", "Batch Base Kg", "Yield Loss %", "Ingredient", "Category", "Inclusion %", "Required Kg"],
          bomRows
        );
      }
    };
  }

  // Team & Access bindings
  const refreshWsBtn = document.getElementById("refresh-workspaces-btn");
  if (refreshWsBtn) {
    refreshWsBtn.onclick = async () => {
      if (state.user) {
        subscribeUserInvites(state.user);
        subscribeWorkspace(state.activeWorkspaceOwnerId || state.user.uid, { persistChoice: false });
        await refreshUserInvitesNow({ showToastOnResult: true });
      }
    };
  }

  const refreshInvitesBtn = document.getElementById("refresh-invites-btn");
  const teamRefreshInvitesBtn = document.getElementById("team-refresh-invites-btn");
  const wireRefreshInvitesBtn = (btn) => {
    if (!btn) return;
    btn.onclick = async () => {
      if (state.user) {
        btn.disabled = true;
        btn.textContent = "Checking...";
        await refreshUserInvitesNow({ showToastOnResult: true });
        render();
      }
    };
  };
  wireRefreshInvitesBtn(refreshInvitesBtn);
  wireRefreshInvitesBtn(teamRefreshInvitesBtn);

  viewRoot.querySelectorAll("[data-accept-invite]").forEach((btn) => {
    btn.onclick = () => {
      const inv = state.myInvites.find((i) => i.id === btn.dataset.acceptInvite);
      if (inv) acceptInvite(inv).catch((e) => showToast(e?.message || "Failed to accept invite."));
    };
  });

  viewRoot.querySelectorAll("[data-decline-invite]").forEach((btn) => {
    btn.onclick = () => {
      const inv = state.myInvites.find((i) => i.id === btn.dataset.declineInvite);
      if (inv) declineOrLeaveInvite(inv).catch((e) => showToast(e?.message || "Failed to decline invite."));
    };
  });

  viewRoot.querySelectorAll("[data-switch-workspace]").forEach((btn) => {
    btn.onclick = () => {
      const targetId = btn.dataset.switchWorkspace;
      if (targetId && targetId !== state.activeWorkspaceOwnerId) {
        subscribeWorkspace(targetId, { persistChoice: true });
        showToast("Switched active Bulacan Plant workspace.");
      }
    };
  });

  viewRoot.querySelectorAll("[data-leave-workspace]").forEach((btn) => {
    btn.onclick = () => {
      const targetOwnerId = btn.dataset.leaveWorkspace;
      const inv = state.myInvites.find((i) => i.workspaceOwnerId === targetOwnerId);
      if (!inv) return;
      openConfirmModal({
        title: `Leave Shared Workspace?`,
        message: `Leave ${inv.workspaceName || "Bulacan Plant"} (${inv.ownerEmail || targetOwnerId})? You will return to your personal workspace until re-invited.`,
        confirmLabel: "Leave Workspace",
        danger: true,
        onConfirm: async () => {
          await declineOrLeaveInvite(inv);
        }
      });
    };
  });

  const joinByCodeForm = document.getElementById("join-by-code-form");
  if (joinByCodeForm) {
    joinByCodeForm.onsubmit = async (e) => {
      e.preventDefault();
      const raw = document.getElementById("join-code-input")?.value || "";
      const submitBtn = document.getElementById("join-by-code-btn");
      let match = findMatchingInviteByCodeOrLink(state.myInvites, raw);
      if (!match) {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Checking...";
        }
        try {
          match = await lookupInviteDirectlyWeb(raw);
        } catch (err) {
          showToast(err?.message || "Failed to look up invite.");
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Join by Code / Link";
          }
          return;
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Join by Code / Link";
        }
      }
      if (!match) {
        const pendingCount = getPendingInvitesForMe().length;
        showToast(
          pendingCount
            ? "No pending invite matched that code/link. Check the code or click Accept & Switch above."
            : `No invite for ${state.user?.email || "your email"} matched that code/link in ${FIRESTORE_PROJECT_ID}.`
        );
        return;
      }
      const { invite, plantSection } = match;
      if (invite.status === "Active") {
        if (plantSection && plantSection !== "ALL") setActivePlantFilter(plantSection);
        subscribeWorkspace(invite.workspaceOwnerId, { persistChoice: true });
        showToast(
          plantSection && plantSection !== "ALL"
            ? `Switched to shared workspace (${plantSection}).`
            : "Switched to shared workspace."
        );
      } else {
        try {
          await acceptInvite(invite, plantSection);
        } catch (err) {
          showToast(err?.message || "Failed to accept workspace invite.");
        }
      }
    };
  }

  const pendingGenForm = document.getElementById("pending-invite-generator-form");
  if (pendingGenForm) {
    pendingGenForm.onsubmit = async (e) => {
      e.preventDefault();
      const targetOwnerId =
        pendingGenForm.querySelector("[name='workspaceOwnerId']")?.value || ownerId;
      const plantSection = pendingGenForm.querySelector("[name='plantSection']")?.value || "ALL";
      const role = pendingGenForm.querySelector("[name='role']")?.value || "Operator";
      const memberEmail = pendingGenForm.querySelector("[name='memberEmail']")?.value || "";
      const memberDisplayName = pendingGenForm.querySelector("[name='memberDisplayName']")?.value || "";
      const submitBtn = pendingGenForm.querySelector("#pending-gen-submit-btn");
      if (submitBtn) submitBtn.disabled = true;
      try {
        const pass = await commitWorkspaceInvite({
          targetOwnerId,
          memberEmail,
          memberDisplayName,
          plantSection,
          role
        });
        showToast(
          pass.alreadyActiveMember
            ? `Updated active teammate ${pass.memberEmail} (${pass.workspaceName}) to ${pass.role}.`
            : `Generated invite ${pass.inviteCode} for ${pass.memberEmail} (${pass.workspaceName}).`
        );
        render();
      } catch (err) {
        showToast(err?.message || "Failed to generate invite link & code.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    };
  }

  const pendingSwitchOwnBtn = document.getElementById("pending-switch-own-btn");
  if (pendingSwitchOwnBtn && state.user?.uid) {
    pendingSwitchOwnBtn.onclick = () => {
      subscribeWorkspace(state.user.uid, { persistChoice: true });
      showToast("Switched to Own Workspace.");
    };
  }

  const genPass = state.generatedPendingInvite;
  if (genPass) {
    const copyCodeBtn = document.getElementById("copy-generated-code-btn");
    if (copyCodeBtn) {
      copyCodeBtn.onclick = async () => {
        await navigator.clipboard.writeText(genPass.inviteCode);
        showToast(`Copied invite code: ${genPass.inviteCode}`);
      };
    }
    const copyLinkBtn = document.getElementById("copy-generated-link-btn");
    if (copyLinkBtn) {
      copyLinkBtn.onclick = async () => {
        await navigator.clipboard.writeText(genPass.inviteLink);
        showToast(`Copied plant invite link for ${genPass.memberEmail}.`);
      };
    }
    const shareGenBtn = document.getElementById("share-generated-invite-btn");
    if (shareGenBtn && typeof navigator.share === "function") {
      shareGenBtn.onclick = async () => {
        try {
          await navigator.share({
            title: `${genPass.workspaceName} Invite (${genPass.inviteCode})`,
            text: genPass.shareText,
            url: genPass.inviteLink
          });
        } catch (_) {}
      };
    }
    const gmailGenBtn = document.getElementById("gmail-generated-invite-btn");
    if (gmailGenBtn) {
      gmailGenBtn.onclick = () => {
        const mail = buildInviteEmailPayload({
          recipientEmail: genPass.memberEmail,
          recipientName: genPass.memberDisplayName,
          role: genPass.role,
          inviterEmail: state.user?.email || "",
          workspaceName: genPass.workspaceName,
          workspaceOwnerId: genPass.workspaceOwnerId,
          inviteId: genPass.inviteId,
          plantSection: genPass.plantSection,
          inviteCode: genPass.inviteCode,
          baseUrl: getWebOriginBase()
        });
        window.open(
          buildGmailWebComposeUrl({ to: genPass.memberEmail, subject: mail.subject, body: mail.body }),
          "_blank",
          "noopener"
        );
      };
    }
    const dismissGenBtn = document.getElementById("dismiss-generated-invite-btn");
    if (dismissGenBtn) {
      dismissGenBtn.onclick = () => {
        state.generatedPendingInvite = null;
        render();
      };
    }
  }

  const copyWebBtn = document.getElementById("copy-web-url-btn");
  if (copyWebBtn) {
    copyWebBtn.onclick = async () => {
      const urlToCopy = getCurrentPortalUrl();
      await navigator.clipboard.writeText(urlToCopy);
      showToast(`Copied URL: ${urlToCopy}`);
    };
  }
  const teamInviteBtn = document.getElementById("team-invite-btn");
  if (teamInviteBtn) teamInviteBtn.onclick = () => openInviteMemberModal(modalActions);

  viewRoot.querySelectorAll("[data-copy-invite-code]").forEach((btn) => {
    btn.onclick = async () => {
      const inv = state.workspaceInvites.find((i) => i.id === btn.dataset.copyInviteCode);
      if (!inv) return;
      const plantScope = extractPlantFromWorkspaceName(inv.workspaceName);
      const code = buildWorkspaceInviteCode({
        inviteId: inv.id,
        workspaceOwnerId: inv.workspaceOwnerId || ownerId,
        plantSection: plantScope
      });
      await navigator.clipboard.writeText(code);
      showToast(`Copied invite code: ${code}`);
    };
  });

  viewRoot.querySelectorAll("[data-gmail-invite]").forEach((btn) => {
    btn.onclick = () => {
      const inv = state.workspaceInvites.find((i) => i.id === btn.dataset.gmailInvite);
      if (!inv) return;
      const plantScope = extractPlantFromWorkspaceName(inv.workspaceName);
      const inviteCode = buildWorkspaceInviteCode({
        inviteId: inv.id,
        workspaceOwnerId: inv.workspaceOwnerId || ownerId,
        plantSection: plantScope
      });
      const mail = buildInviteEmailPayload({
        recipientEmail: inv.memberEmail,
        recipientName: inv.memberDisplayName,
        role: inv.role,
        inviterEmail: state.user?.email || "",
        workspaceName: inv.workspaceName || formatPlantWorkspaceName(plantScope),
        workspaceOwnerId: inv.workspaceOwnerId || ownerId,
        inviteId: inv.id,
        plantSection: plantScope,
        inviteCode,
        baseUrl: getWebOriginBase()
      });
      window.open(buildGmailWebComposeUrl({ to: inv.memberEmail, subject: mail.subject, body: mail.body }), "_blank", "noopener");
    };
  });

  viewRoot.querySelectorAll("[data-copy-invite-link]").forEach((btn) => {
    btn.onclick = async () => {
      const inv = state.workspaceInvites.find((i) => i.id === btn.dataset.copyInviteLink);
      if (!inv) return;
      const plantScope = extractPlantFromWorkspaceName(inv.workspaceName);
      const inviteCode = buildWorkspaceInviteCode({
        inviteId: inv.id,
        workspaceOwnerId: inv.workspaceOwnerId || ownerId,
        plantSection: plantScope
      });
      const link = buildWebInviteLink({
        baseUrl: getWebOriginBase(),
        workspaceOwnerId: inv.workspaceOwnerId || ownerId,
        recipientEmail: inv.memberEmail,
        role: inv.role,
        inviteId: inv.id,
        plantSection: plantScope,
        inviteCode
      });
      await navigator.clipboard.writeText(link);
      showToast(`Invite link copied for ${inv.memberEmail}.`);
    };
  });

  viewRoot.querySelectorAll("[data-cancel-invite]").forEach((btn) => {
    btn.onclick = async () => {
      try {
        const invId = btn.dataset.cancelInvite;
        const rootRef = doc(db, "workspace_invites", invId);
        const wsRef = doc(db, "users", ownerId, "team_invites", invId);
        const [rootSnap, wsSnap] = await Promise.all([
          getDoc(rootRef).catch(() => null),
          getDoc(wsRef).catch(() => null)
        ]);
        const batch = writeBatch(db);
        let hasDeletes = false;
        if (!rootSnap || rootSnap.exists()) {
          hasDeletes = true;
          batch.delete(rootRef);
        }
        if (!wsSnap || wsSnap.exists()) {
          hasDeletes = true;
          batch.delete(wsRef);
        }
        if (hasDeletes) await batch.commit();
        if (state.generatedPendingInvite?.inviteId === invId) {
          state.generatedPendingInvite = null;
        }
        showToast("Invite cancelled.");
      } catch (err) {
        showToast(err?.message || "Failed to cancel invite.");
      }
    };
  });

  viewRoot.querySelectorAll("[data-switch-member-role]").forEach((btn) => {
    btn.onclick = () => {
      const targetRole = btn.dataset.switchMemberRole;
      const memberUid = btn.dataset.memberUid;
      const existing = state.teamMembers.find((m) => m.userId === memberUid);
      if (existing && resolveRole(existing.role).label === resolveRole(targetRole).label) return;
      switchMemberAccessRole({
        memberUid,
        inviteId: btn.dataset.inviteId || "",
        memberEmail: btn.dataset.memberEmail || "",
        memberName: btn.dataset.memberName || "",
        newRole: targetRole
      });
    };
  });

  viewRoot.querySelectorAll("[data-switch-invite-role]").forEach((btn) => {
    btn.onclick = () => {
      const targetRole = btn.dataset.switchInviteRole;
      const inviteId = btn.dataset.inviteId;
      const existing = state.workspaceInvites.find((i) => i.id === inviteId);
      if (existing && resolveRole(existing.role).label === resolveRole(targetRole).label) return;
      switchPendingInviteRole({
        inviteId,
        memberEmail: btn.dataset.memberEmail || "",
        newRole: targetRole
      });
    };
  });

  viewRoot.querySelectorAll("[data-remove-member]").forEach((btn) => {
    btn.onclick = async () => {
      try {
        const memberUid = btn.dataset.removeMember;
        const invId = btn.dataset.inviteId;
        const memberRef = doc(db, "users", ownerId, "team_members", memberUid);
        const batch = writeBatch(db);
        batch.delete(memberRef);
        if (invId) {
          const rootRef = doc(db, "workspace_invites", invId);
          const wsRef = doc(db, "users", ownerId, "team_invites", invId);
          const [rootSnap, wsSnap] = await Promise.all([
            getDoc(rootRef).catch(() => null),
            getDoc(wsRef).catch(() => null)
          ]);
          if (!rootSnap || rootSnap.exists()) batch.delete(rootRef);
          if (!wsSnap || wsSnap.exists()) batch.delete(wsRef);
        }
        await batch.commit();
        showToast("Team member removed.");
      } catch (err) {
        showToast(err?.message || "Failed to remove team member.");
      }
    };
  });

  // History actions
  viewRoot.querySelectorAll("[data-history-cat]").forEach((btn) => {
    btn.onclick = () => { state.historyCategoryFilter = btn.dataset.historyCat; render(); };
  });

  viewRoot.querySelectorAll("[data-delete-breadcrumb]").forEach((btn) => {
    btn.onclick = async () => {
      await deleteDoc(doc(db, "users", ownerId, "breadcrumbs", btn.dataset.deleteBreadcrumb));
      showToast("History entry deleted.");
    };
  });

  const clearHistBtn = document.getElementById("clear-history-btn");
  if (clearHistBtn && activeRole.canResetWorkspace) {
    clearHistBtn.onclick = () => {
      openConfirmModal({
        title: "Clear All Activity History?",
        message: `Permanently delete ${state.breadcrumbs.length} history logs from this workspace?`,
        confirmLabel: "Clear History",
        danger: true,
        onConfirm: async () => {
          const ops = state.breadcrumbs.map((b) => ({
            type: "delete",
            ref: doc(db, "users", ownerId, "breadcrumbs", b.id)
          }));
          await commitOperationsInChunks(ops);
          showToast("Cleared activity history.");
        }
      });
    };
  }
}

getRedirectResult(auth).catch((err) => {
  const errEl = document.getElementById("auth-error");
  if (err && errEl) {
    errEl.textContent = err?.message || "Google redirect sign-in failed.";
    errEl.classList.remove("hidden");
  }
});

document.getElementById("google-signin-btn").onclick = async () => {
  const errEl = document.getElementById("auth-error");
  errEl.classList.add("hidden");
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    const code = err?.code || "";
    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
      try {
        await signInWithRedirect(auth, googleProvider);
        return;
      } catch (redirErr) {
        errEl.textContent = redirErr?.message || "Google Sign-In redirect failed.";
        errEl.classList.remove("hidden");
        return;
      }
    }
    if (code === "auth/unauthorized-domain") {
      const host = window.location.hostname || "localhost";
      errEl.innerHTML =
        `Domain <strong>${escapeHtml(host)}</strong> is not authorized yet in Firebase Auth. ` +
        `Open <a href="https://console.firebase.google.com/project/${FIRESTORE_PROJECT_ID}/authentication/settings" target="_blank" rel="noopener">Firebase Authentication Settings</a> ` +
        `→ <strong>Authorized domains</strong> → click <strong>Add domain</strong> → add <strong>${escapeHtml(host)}</strong>, then try Sign in again.`;
    } else {
      errEl.textContent = err?.message || "Google Sign-In failed.";
    }
    errEl.classList.remove("hidden");
  }
};

document.getElementById("signout-btn").onclick = async () => {
  clearWorkspaceListeners();
  if (state.unsubInvites) state.unsubInvites();
  await signOut(auth);
};

onAuthStateChanged(auth, (user) => {
  state.user = user;
  if (!user) {
    clearWorkspaceListeners();
    if (state.unsubInvites) state.unsubInvites();
    state.hadSavedWorkspaceChoice = false;
    state.deepLinkApplied = false;
    render();
    return;
  }
  const { savedWorkspaceId, hasExplicitChoice } = readSavedWorkspaceForUser(user.uid);
  state.hadSavedWorkspaceChoice = hasExplicitChoice;
  const initialWs = savedWorkspaceId || user.uid;
  subscribeWorkspace(initialWs, { persistChoice: false });
  subscribeUserInvites(user);
  render();
});

window.addEventListener("online", () => {
  if (state.user) render();
});

window.addEventListener("offline", () => {
  if (state.user) render();
});
