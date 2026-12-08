import test from "node:test";
import assert from "node:assert/strict";
import {
  FIREBASE_CONFIG,
  FIRESTORE_DATABASE_ID,
  HOSTED_WEB_URL,
  TOTAL_WORKSPACE_COLLECTIONS,
  WORKSPACE_ROLE_OPTIONS,
  answerLocalAgriBotQuestion,
  availableDailyLogSections,
  availablePlantSections,
  availableSummarySections,
  buildFinishedGoodsSnapshotPayload,
  buildLocalAgriBotInsight,
  getWorkspaceSyncErrorSummary,
  isAppCheckOrAuthError,
  isCloudAiFallbackableError,
  readExplicitWorkspaceChoice,
  buildAiPlantContextSnapshot,
  buildBatchCreatePayload,
  buildBomCreatePayload,
  buildBreadcrumbPayload,
  buildCsvReport,
  buildCustomerCreatePayload,
  buildDailyLogCreatePayload,
  buildDailyLogCsv,
  buildDailyLogMessengerText,
  buildDailyLogSnapshotPayload,
  buildDailyLogUpdatePayload,
  buildDetailedEmailReportText,
  buildDispatchCreatePayload,
  buildGmailWebComposeUrl,
  buildInviteDocId,
  buildInviteEmailPayload,
  buildInviteRoleUpdatePayload,
  buildMailtoUrl,
  buildMemberRoleUpdatePayload,
  buildMessengerSummaryText,
  buildOrderCreatePayload,
  buildOrderUpdatePayload,
  buildPlantReport,
  buildPlantReportCsv,
  buildPlantSnapshotPayload,
  buildRawMaterialCreatePayload,
  buildReprocessCreatePayload,
  buildScheduleCreatePayload,
  buildSettingsCreatePayload,
  buildSkuCreatePayload,
  buildSkuImportCsvTemplate,
  buildSkuImportTemplateHeadersTsv,
  buildSkuImportTemplateTsv,
  buildSkuImportTemplateXls,
  buildSkuInventoryTsv,
  buildSkuInventoryXlsHtml,
  buildSkuUpdatePayload,
  buildUnifiedBomMaterialList,
  buildWebInviteLink,
  buildWorkspaceInviteCode,
  buildWorkspaceInvitePayload,
  computeDailyLogFingerprint,
  computeDailyLogs,
  computeHeaderSyncStatus,
  computeKpis,
  computeRawMaterialForecasts,
  computeSkuSummaries,
  displayProductNameForSection,
  extractPlantFromWorkspaceName,
  filterUnifiedBomMaterials,
  findMatchingExistingSku,
  findMatchingInviteByCodeOrLink,
  formatBags,
  formatKg,
  formatPlantWorkspaceName,
  generatePendingInvitePass,
  missingCatalogEntities,
  normalizePlantSectionTarget,
  orderedSectionsForNames,
  parseBulkBatchRows,
  parseBulkSkuCsv,
  parseCsvTable,
  parseHtmlTableToRows,
  parseInviteQueryParams,
  parseSpreadsheetXmlTable,
  resolvePlantSectionInput,
  resolveWorkspaceSelection,
  wrapTextLines
} from "../operations.js";

test("targets the exact named Firestore database ID", () => {
  assert.equal(
    FIRESTORE_DATABASE_ID,
    "ai-studio-android-feedmill-ebaf442b-0447-4046-8dd2-306eb64b2b23"
  );
});

test("buildInviteDocId matches deterministic SHA-256 format used by Android PlantRepository", async () => {
  const id1 = await buildInviteDocId("owner_1", " Teammate@Gmail.com ");
  const id2 = await buildInviteDocId("owner_1", "teammate@gmail.com");
  assert.equal(id1, id2);
  assert.match(id1, /^inv_owner_1_[0-9a-f]{24}$/);
});

test("buildWebInviteLink and parseInviteQueryParams round-trip cleanly", () => {
  const url = new URL(
    buildWebInviteLink({
      baseUrl: HOSTED_WEB_URL,
      workspaceOwnerId: "owner_abc",
      recipientEmail: "Worker@Gmail.com",
      role: "Operator",
      inviteId: "inv_123"
    })
  );
  const parsed = parseInviteQueryParams(url.search);
  assert.equal(parsed.action, "team_invite");
  assert.equal(parsed.workspaceOwnerId, "owner_abc");
  assert.equal(parsed.email, "worker@gmail.com");
  assert.equal(parsed.role, "Operator");
  assert.equal(parsed.inviteId, "inv_123");
});

test("buildInviteEmailPayload and buildGmailWebComposeUrl include web portal invite link", () => {
  const payload = buildInviteEmailPayload({
    recipientEmail: "op@10kfeeds.ph",
    recipientName: "Maria",
    role: "Operator",
    inviterEmail: "admin@10kfeeds.ph",
    workspaceOwnerId: "owner_1",
    inviteId: "inv_1"
  });
  assert.match(payload.body, /https:\/\/gen-lang-client-0885674879\.web\.app\/\?action=team_invite/);
  const gmailUrl = buildGmailWebComposeUrl({
    to: "op@10kfeeds.ph",
    subject: payload.subject,
    body: payload.body
  });
  assert.ok(gmailUrl.startsWith("https://mail.google.com/mail/?"));
  assert.match(gmailUrl, /to=op%4010kfeeds\.ph/);
});

test("computeSkuSummaries and computeKpis match Android stock math", () => {
  const skus = [
    {
      productName: "Hog Starter Crumble",
      section: "SAN ROQUE",
      openingStockKg: 500,
      standardBagWeightKg: 25,
      safetyBufferPct: 20
    }
  ];
  const batches = [
    { productName: "Hog Starter Crumble", date: "2026-11-20", actualRecoveredKg: 1000 }
  ];
  const dispatches = [
    {
      productName: "Hog Starter Crumble",
      date: "2026-11-21",
      totalWeightKg: 300,
      returnConfirmed: false,
      returnedWeightKg: 0
    }
  ];
  const orders = [
    {
      productName: "Hog Starter Crumble",
      status: "Open",
      totalWeightKg: 400,
      dispatchedWeightKg: 100
    }
  ];

  const summaries = computeSkuSummaries({ skus, batches, dispatches, orders });
  assert.equal(summaries.length, 1);
  assert.equal(summaries[0].availableStockKg, 1200);
  assert.equal(summaries[0].availableBags, 48);
  assert.equal(summaries[0].openOrdersKg, 300);

  const kpis = computeKpis({ summaries, orders, dispatches, batches, rawMaterials: [], schedules: [] });
  assert.equal(kpis.totalStockKg, 1200);
  assert.equal(kpis.openOrdersCount, 1);
  assert.equal(kpis.openOrderKg, 300);
  assert.equal(kpis.totalDispatchedKg, 300);
});

test("Firestore create payload builders emit exact allowed schema keys", () => {
  const ts = "SERVER_TS";
  const sku = buildSkuCreatePayload("uid_1", { productName: "Chick Booster" }, ts);
  assert.deepEqual(
    Object.keys(sku).sort(),
    [
      "createdAt",
      "defaultRemarks",
      "openingStockKg",
      "productName",
      "safetyBufferPct",
      "section",
      "standardBagWeightKg",
      "targetRecoveryPct",
      "updatedAt",
      "userId"
    ]
  );

  const order = buildOrderCreatePayload("uid_1", { productName: "Chick Booster", customer: "Farm A", orderedBags: 10, bagWeightKg: 25 }, ts);
  assert.equal(order.totalWeightKg, 250);
  assert.equal(order.status, "Open");

  const dispatch = buildDispatchCreatePayload("uid_1", { productName: "Chick Booster", customer: "Farm A", bagsDispatched: 4, bagWeightKg: 25, drReference: "DR-1" }, ts);
  assert.equal(dispatch.totalWeightKg, 100);
  assert.equal(dispatch.dispatchStatus, "Delivered");

  const batch = buildBatchCreatePayload("uid_1", { productName: "Chick Booster", bagsProduced: 10, bagWeightKg: 25, actualRecoveredKg: 245 }, ts);
  assert.equal(batch.varianceKg, -5);
  assert.equal(batch.recoveryPct, 98);

  const sched = buildScheduleCreatePayload("uid_1", { productName: "Chick Booster", targetBags: 10, bagWeightKg: 25 }, ts);
  assert.equal(sched.status, "Scheduled");

  const raw = buildRawMaterialCreatePayload("uid_1", { name: "Yellow Corn", currentStockKg: 5000, reorderThresholdKg: 1000 }, ts);
  assert.equal(raw.category, "Grains & Energy");

  const invite = buildWorkspaceInvitePayload({ workspaceOwnerId: "uid_1", memberEmail: "New@Gmail.com", invitedByEmail: "owner@10kfeeds.ph" }, ts);
  assert.equal(invite.memberEmail, "new@gmail.com");
  assert.equal(invite.status, "Pending");
});

test("buildCsvReport escapes commas and quotes properly", () => {
  const csv = buildCsvReport(["Name", "Notes"], [['Farm "Alpha", Inc.', "25kg"]]);
  assert.equal(csv, 'Name,Notes\n"Farm ""Alpha"", Inc.",25kg');
});

test("role update payload builders restrict keys to Firestore rules allowed fields", () => {
  assert.deepEqual(WORKSPACE_ROLE_OPTIONS, ["Viewer", "Operator", "Admin"]);
  const memberUpdate = buildMemberRoleUpdatePayload("operator", "SERVER_TS");
  assert.deepEqual(memberUpdate, {
    role: "Operator",
    updatedAt: "SERVER_TS"
  });

  const inviteUpdate = buildInviteRoleUpdatePayload("admin", " Owner@10kfeeds.ph ", "SERVER_TS");
  assert.deepEqual(inviteUpdate, {
    role: "Admin",
    invitedByEmail: "owner@10kfeeds.ph",
    updatedAt: "SERVER_TS"
  });
});

test("computeRawMaterialForecasts uses BOM inclusion percentages and simulation multipliers", () => {
  const materials = [
    {
      id: "m_corn",
      name: "Whole Yellow Corn/Balanok Corn",
      category: "Grains & Energy",
      currentStockKg: 2000,
      reorderThresholdKg: 800,
      leadTimeDays: 3,
      safetyDays: 2,
      usageSharePct: 10
    }
  ];
  const boms = [
    {
      productName: "Hog Starter Crumble",
      lines: [{ materialId: "m_corn", materialName: "Whole Yellow Corn/Balanok Corn", inclusionPct: 50 }]
    }
  ];
  const batches = [
    { date: "2026-11-25", productName: "Hog Starter Crumble", expectedWeightKg: 1400, actualRecoveredKg: 1400 }
  ];
  const schedules = [
    { status: "Scheduled", productName: "Hog Starter Crumble", expectedWeightKg: 7000 }
  ];

  const base = computeRawMaterialForecasts({ materials, batches, schedules, boms, lookbackDays: 7 });
  assert.equal(base.length, 1);
  assert.equal(base[0].sector.id, "MACRO");
  assert.equal(base[0].historicalAvgDailyKg, 100);
  assert.equal(base[0].simulatedAvgDailyKg, 100);

  const sim = computeRawMaterialForecasts({
    materials,
    batches,
    schedules,
    boms,
    lookbackDays: 7,
    demandMultiplier: 2,
    includeScheduledDemand: true
  });
  assert.equal(sim[0].simulatedAvgDailyKg, 700);
  assert.equal(sim[0].status, "Order Now");
});

test("computeDailyLogs and buildPlantReport summarize daily and multi-section activity", () => {
  const skus = [{ productName: "Hog Starter Crumble", section: "SAN ROQUE", openingStockKg: 500, standardBagWeightKg: 25 }];
  const batches = [{ date: "2026-11-25", section: "SAN ROQUE", productName: "Hog Starter Crumble", bagsProduced: 40, expectedWeightKg: 1000, actualRecoveredKg: 990 }];
  const dispatches = [{ date: "2026-11-25", sourcePlant: "SAN ROQUE", productName: "Hog Starter Crumble", bagsDispatched: 10, totalWeightKg: 250 }];
  const orders = [{ orderDate: "2026-11-25", dueDate: "2026-11-26", productName: "Hog Starter Crumble", totalWeightKg: 500, dispatchedWeightKg: 250, status: "Partially Dispatched" }];
  const summaries = computeSkuSummaries({ skus, batches, dispatches, orders });

  const logs = computeDailyLogs({ skus, batches, dispatches, orders, todayIso: "2026-11-26" });
  const log25 = logs.find((l) => l.date === "2026-11-25");
  assert.ok(log25);
  assert.equal(log25.totalProducedDayKg, 990);
  assert.equal(log25.totalDispatchedDayKg, 250);
  assert.equal(log25.skuRows[0].closingStockKg, 1240);

  const report = buildPlantReport({
    startDate: "2026-11-25",
    endDate: "2026-11-25",
    sectionFilter: "SAN ROQUE",
    skus,
    batches,
    dispatches,
    orders,
    summaries
  });
  assert.equal(report.isDailyReport, true);
  assert.equal(report.totalProducedBags, 40);
  assert.equal(report.totalDispatchedKg, 250);
  assert.match(buildMessengerSummaryText(report), /DAILY PLANT SUMMARY REPORT/);
});

test("parseBulkBatchRows, missingCatalogEntities, and additional payload builders", () => {
  const parsed = parseBulkBatchRows(
    "2026-11-25, PANDACAQUI, Chick Booster, 50, 25, 1240, MIXING/CONVEYOR\nInvalidLine",
    "SAN ROQUE"
  );
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].section, "PANDACAQUI");
  assert.equal(parsed[0].actualRecoveredKg, 1240);

  const missingMacro = missingCatalogEntities([{ name: "Whole Yellow Corn/Balanok Corn" }], false);
  assert.equal(missingMacro.length, 8);

  const ts = "TS";
  assert.equal(buildSkuUpdatePayload({ productName: "Test SKU", openingStockKg: 100 }, ts).updatedAt, ts);
  assert.equal(buildOrderUpdatePayload({ orderedBags: 10, bagWeightKg: 25 }, 100, ts).status, "Partially Dispatched");

  const bom = buildBomCreatePayload("uid1", {
    productName: "Hog Starter Crumble",
    lines: [{ materialId: "m1", materialName: "US Soya", inclusionPct: 24 }]
  }, ts);
  assert.deepEqual(Object.keys(bom).sort(), [
    "batchBaseKg", "createdAt", "lines", "notes", "productName", "section", "updatedAt", "userId", "yieldLossPct"
  ]);

  const rep = buildReprocessCreatePayload("uid1", {
    productName: "Hog Starter Crumble",
    returnedBags: 2,
    bagWeightKg: 25,
    status: "Damaged",
    fastActionNeeded: true
  }, ts);
  assert.equal(rep.fastActionNeeded, false);
  assert.equal(rep.flaggedToInventory, false);

  const cust = buildCustomerCreatePayload("uid1", { name: "Bulacan Agro", priority: true }, ts);
  assert.equal(cust.priority, true);

  const settings = buildSettingsCreatePayload("uid1", { lookbackDays: 21, defaultSafetyBufferPct: 20 }, ts);
  assert.deepEqual(Object.keys(settings).sort(), [
    "createdAt", "defaultSafetyBufferPct", "lookbackDays", "seededOctober2026", "updatedAt", "userId"
  ]);

  const bc = buildBreadcrumbPayload("uid1", { category: "Orders", action: "Test" }, ts);
  assert.equal(bc.category, "Orders");
  assert.equal(bc.actorType, "User");
});

test("buildDetailedEmailReportText, buildDailyLogMessengerText, and buildMailtoUrl format report sharing outputs", () => {
  const skus = [{ productName: "Hog Starter Crumble", section: "SAN ROQUE", openingStockKg: 500, standardBagWeightKg: 25 }];
  const batches = [{ date: "2026-11-26", section: "SAN ROQUE", productName: "Hog Starter Crumble", bagsProduced: 20, expectedWeightKg: 500, actualRecoveredKg: 495 }];
  const dispatches = [{ date: "2026-11-26", drReference: "DR-900", customer: "Farm One", sourcePlant: "SAN ROQUE", productName: "Hog Starter Crumble", bagsDispatched: 10, totalWeightKg: 250 }];
  const orders = [{ orderDate: "2026-11-26", dueDate: "2026-11-27", orderCode: "PO-900", customer: "Farm One", productName: "Hog Starter Crumble", totalWeightKg: 500, dispatchedWeightKg: 250, status: "Partially Dispatched" }];
  const summaries = computeSkuSummaries({ skus, batches, dispatches, orders });

  const report = buildPlantReport({
    startDate: "2026-11-26",
    endDate: "2026-11-26",
    sectionFilter: "ALL",
    skus,
    batches,
    dispatches,
    orders,
    summaries
  });

  const emailText = buildDetailedEmailReportText(report);
  assert.match(emailText, /10K AGRI FEEDS - BULACAN PLANT OPERATIONS REPORT/);
  assert.match(emailText, /DR-900/);
  assert.match(emailText, /PO-900/);

  const logs = computeDailyLogs({ skus, batches, dispatches, orders, todayIso: "2026-11-26" });
  const dailyMsg = buildDailyLogMessengerText(logs[0], "SAN ROQUE");
  assert.match(dailyMsg, /\*10K AGRI FEEDS - DAILY PLANT LOG\*/);
  assert.match(dailyMsg, /Hog Starter Crumble/);

  const mailto = buildMailtoUrl({
    to: "manager@10kfeeds.ph",
    subject: "Plant Report",
    body: "Hello Team"
  });
  assert.equal(mailto, "mailto:manager%4010kfeeds.ph?subject=Plant%20Report&body=Hello%20Team");

  const ordersOnlyReport = buildPlantReport({
    startDate: "2026-11-26",
    endDate: "2026-11-26",
    sectionFilter: "ALL",
    includedSections: ["Orders"],
    skus,
    batches,
    dispatches,
    orders,
    summaries
  });
  const ordersCsv = buildPlantReportCsv(ordersOnlyReport);
  assert.match(ordersCsv, /CUSTOMER ORDERS IN PERIOD/);
  assert.match(ordersCsv, /PO-900/);
  assert.doesNotMatch(ordersCsv, /PRODUCTION RECOVERY BATCHES/);
});

test("buildPlantSnapshotPayload and buildDailyLogSnapshotPayload match Android SnapshotBitmapRenderer layouts", () => {
  assert.equal(formatKg(1250), "1,250.00");
  assert.equal(formatBags(12), "12");
  assert.equal(formatBags(12.5), "12.5");
  assert.equal(displayProductNameForSection("Chick Booster [SAN ROQUE]", "SAN ROQUE"), "Chick Booster");
  assert.deepEqual(orderedSectionsForNames(["TRUCKSCALE", "SAN ROQUE"]), ["SAN ROQUE", "TRUCKSCALE"]);

  const skus = [
    { productName: "Chick Booster [SAN ROQUE]", section: "SAN ROQUE", openingStockKg: 500, standardBagWeightKg: 25 },
    { productName: "Hog Grower", section: "PANDACAQUI", openingStockKg: 1000, standardBagWeightKg: 50 }
  ];
  const batches = [
    {
      date: "2026-11-26",
      section: "SAN ROQUE",
      productName: "Chick Booster [SAN ROQUE]",
      bagsProduced: 10,
      expectedWeightKg: 250,
      actualRecoveredKg: 248,
      varianceKg: -2,
      recoveryPct: 99.2,
      remarks: "MIXING/CONVEYOR",
      scheduledForCustomers: ["Farm One"]
    }
  ];
  const dispatches = [
    {
      id: "d1",
      date: "2026-11-26",
      drReference: "DR-777",
      customer: "Farm One",
      sourcePlant: "SAN ROQUE",
      productName: "Chick Booster [SAN ROQUE]",
      bagsDispatched: 4,
      totalWeightKg: 100,
      linkedOrderId: "o1",
      driverName: "Juan",
      truckNumber: "ABC-123"
    }
  ];
  const orders = [
    {
      id: "o1",
      orderDate: "2026-11-26",
      dueDate: "2026-11-27",
      orderCode: "PO-777",
      customer: "Farm One",
      productName: "Chick Booster [SAN ROQUE]",
      orderedBags: 10,
      bagWeightKg: 25,
      totalWeightKg: 250,
      dispatchedWeightKg: 100,
      priority: true,
      rushOrder: false,
      status: "Partially Dispatched"
    }
  ];
  const schedules = [
    {
      scheduledDate: "2026-11-26",
      section: "SAN ROQUE",
      productName: "Chick Booster [SAN ROQUE]",
      targetBags: 20,
      priority: "Order-Driven",
      status: "Scheduled",
      linkedOrderCodes: ["PO-777"]
    }
  ];

  const summaries = computeSkuSummaries({ skus, batches, dispatches, orders });
  const now = new Date("2026-11-26T10:30:00");

  const fullReport = buildPlantReport({
    startDate: "2026-11-26",
    endDate: "2026-11-26",
    sectionFilter: "ALL",
    skus,
    batches,
    dispatches,
    orders,
    schedules,
    summaries
  });

  assert.deepEqual(availablePlantSections(fullReport), ["SAN ROQUE", "PANDACAQUI"]);

  const invAllSnap = buildPlantSnapshotPayload(fullReport, null, now);
  assert.equal(invAllSnap.title, "10K AGRI FEEDS - BULACAN PLANT");
  assert.equal(invAllSnap.tables.length, 2);
  assert.equal(invAllSnap.tables[0].leftHeader, "SAN ROQUE");
  assert.equal(invAllSnap.tables[0].rows[0].label, "Chick Booster");
  assert.equal(invAllSnap.tables[0].totalLabel, "TOTAL SAN ROQUE");
  assert.match(invAllSnap.fileName, /^Bulacan_Snapshot_ALL_2026-11-26_/);

  const invSingleSnap = buildPlantSnapshotPayload(fullReport, "PANDACAQUI", now);
  assert.equal(invSingleSnap.tables.length, 1);
  assert.equal(invSingleSnap.tables[0].leftHeader, "PANDACAQUI");
  assert.match(invSingleSnap.subtitle, /Plant: PANDACAQUI/);

  const detailOnlyReport = buildPlantReport({
    startDate: "2026-11-26",
    endDate: "2026-11-26",
    sectionFilter: "SAN ROQUE",
    includedSections: ["Recovery", "Dispatches", "Orders", "Schedule"],
    skus,
    batches,
    dispatches,
    orders,
    schedules,
    summaries
  });
  const detailSnap = buildPlantSnapshotPayload(detailOnlyReport, null, now);
  assert.equal(detailSnap.tables.length, 4);
  assert.equal(detailSnap.tables[0].leftHeader, "SAN ROQUE PRODUCTION");
  assert.match(detailSnap.tables[1].rows[0].label, /DR DR-777/);
  assert.match(detailSnap.tables[2].rows[0].label, /PO-777 \[PRIORITY\]/);
  assert.match(detailSnap.tables[3].rows[0].label, /POs: PO-777/);

  const logs = computeDailyLogs({ skus, batches, dispatches, orders, todayIso: "2026-11-26" });
  const log26 = logs.find((l) => l.date === "2026-11-26");
  assert.ok(log26);
  assert.deepEqual(availableDailyLogSections(log26, "ALL"), ["SAN ROQUE", "PANDACAQUI"]);
  const dailySnap = buildDailyLogSnapshotPayload(log26, "ALL", "SAN ROQUE", now);
  assert.equal(dailySnap.title, "10K AGRI FEEDS - DAILY LOG SNAPSHOT");
  assert.equal(dailySnap.tables.length, 1);
  assert.equal(dailySnap.tables[0].rightHeaderTop, "CLOSING");
  assert.match(dailySnap.fileName, /^Bulacan_Daily_Snapshot_SAN_ROQUE_2026-11-26_/);

  const dailyCsv = buildDailyLogCsv(log26, "SAN ROQUE");
  assert.match(dailyCsv, /Chick Booster \[SAN ROQUE\]/);
  assert.doesNotMatch(dailyCsv, /Hog Grower/);
});

test("wrapTextLines wraps paragraphs, words, and unbroken tokens cleanly", () => {
  const monoMeasure = (s) => s.length * 10;
  assert.deepEqual(wrapTextLines("", 100, monoMeasure), [""]);
  assert.deepEqual(
    wrapTextLines("Line one here\nSupercalifragilistic", 80, monoMeasure),
    ["Line one", "here", "Supercal", "ifragili", "stic"]
  );
});

test("daily log auto-save payloads, fingerprint, AI context builder, and workspace resolver", () => {
  const skus = [
    { productName: "Hog Starter Crumble", section: "SAN ROQUE", openingStockKg: 500, standardBagWeightKg: 25 }
  ];
  const batches = [
    { date: "2026-11-27", section: "SAN ROQUE", productName: "Hog Starter Crumble", bagsProduced: 20, expectedWeightKg: 500, actualRecoveredKg: 490, recoveryPct: 98.0, varianceKg: -10 }
  ];
  const dispatches = [
    { id: "d1", date: "2026-11-27", productName: "Hog Starter Crumble", bagsDispatched: 4, totalWeightKg: 100, linkedOrderId: "o1" }
  ];
  const orders = [
    { id: "o1", orderCode: "PO-1", orderDate: "2026-11-27", dueDate: "2026-11-28", productName: "Hog Starter Crumble", customer: "Farm A", totalWeightKg: 300, dispatchedWeightKg: 100, status: "Partially Dispatched" }
  ];
  const logs = computeDailyLogs({
    skus,
    batches,
    dispatches,
    orders,
    savedDailyLogs: [{ date: "2026-11-20" }],
    todayIso: "2026-11-27"
  });
  assert.ok(logs.some((l) => l.date === "2026-11-20"));
  const log27 = logs.find((l) => l.date === "2026-11-27");
  assert.ok(log27);
  assert.equal(log27.orderRows.length, 1);
  assert.equal(log27.orderRows[0].dispatchedOnDayKg, 100);
  assert.equal(log27.totalProducedDayBags, 20);
  assert.equal(log27.totalDispatchedDayBags, 4);

  const fp1 = computeDailyLogFingerprint(log27);
  assert.ok(fp1.startsWith("2026-11-27_"));

  const createPayload = buildDailyLogCreatePayload("owner_1", log27, { saveMode: "Auto", savedByEmail: "Op@10K.ph" }, "TS");
  assert.deepEqual(Object.keys(createPayload).sort(), [
    "createdAt", "date", "orderRows", "ordersCount", "ordersDueCount", "ordersPlacedCount",
    "saveMode", "savedByEmail", "savedTimeLabel", "skuRows", "skusCount", "skusEditedCount",
    "snapshotHash", "totalClosingBags", "totalClosingStockKg", "totalDispatchedDayBags",
    "totalDispatchedDayKg", "totalOpenOrdersSnapshotKg", "totalProducedDayBags", "totalProducedDayKg",
    "updatedAt", "userId"
  ]);
  assert.equal(createPayload.savedByEmail, "op@10k.ph");
  const updatePayload = buildDailyLogUpdatePayload(log27, { saveMode: "Manual" }, "TS2");
  assert.equal(updatePayload.saveMode, "Manual");
  assert.equal("userId" in updatePayload, false);

  const summaries = computeSkuSummaries({ skus, batches, dispatches, orders });
  const kpis = computeKpis({ summaries, orders, dispatches, batches, rawMaterials: [], schedules: [] });
  const aiCtx = buildAiPlantContextSnapshot({ kpis, summaries, batches, schedules: [] });
  assert.match(aiCtx, /KPIs: TotalAvail=/);
  assert.match(aiCtx, /Low Recovery Batches \(<98.5%\): 2026-11-27 Hog Starter Crumble: 98.00%/);

  const invList = [
    { id: "inv_active", status: "Active", workspaceOwnerId: "owner_shared" },
    { id: "inv_pending", status: "Pending", workspaceOwnerId: "owner_pending" }
  ];
  assert.equal(
    resolveWorkspaceSelection({
      savedWorkspaceId: "uid_me",
      personalUid: "uid_me",
      myInvites: invList,
      deepLinkParams: { workspaceOwnerId: "owner_shared" }
    }).targetWorkspaceId,
    "owner_shared"
  );
  assert.equal(
    resolveWorkspaceSelection({
      savedWorkspaceId: "",
      personalUid: "uid_me",
      myInvites: invList,
      deepLinkParams: {}
    }).targetWorkspaceId,
    "owner_shared"
  );
  const pendingRes = resolveWorkspaceSelection({
    savedWorkspaceId: "uid_me",
    personalUid: "uid_me",
    myInvites: invList,
    deepLinkParams: { inviteId: "inv_pending", workspaceOwnerId: "owner_pending" }
  });
  assert.equal(pendingRes.targetWorkspaceId, "uid_me");
  assert.equal(pendingRes.pinnedPendingInvite?.id, "inv_pending");
  assert.equal(pendingRes.linkedOwnerPendingJoin, true);
});

test("FIREBASE_CONFIG defines non-empty appId matching active Android Firebase project and workspace persistence ignores stale personal-UID fallback", () => {
  assert.equal(FIREBASE_CONFIG.projectId, "gen-lang-client-0885674879");
  assert.equal(FIREBASE_CONFIG.messagingSenderId, "247927140090");
  assert.equal(HOSTED_WEB_URL, "https://gen-lang-client-0885674879.web.app");
  assert.ok(FIREBASE_CONFIG.appId && FIREBASE_CONFIG.appId.startsWith("1:247927140090:"));

  // Stale legacy key equal to personalUid should NOT block auto-switching to a shared workspace
  const legacyPersonal = readExplicitWorkspaceChoice({
    explicitValue: "",
    legacyValue: "uid_me",
    personalUid: "uid_me"
  });
  assert.equal(legacyPersonal.savedWorkspaceId, "");
  assert.equal(legacyPersonal.hasExplicitChoice, false);

  // Legacy shared workspace ID should still be preserved
  const legacyShared = readExplicitWorkspaceChoice({
    explicitValue: "",
    legacyValue: "owner_shared",
    personalUid: "uid_me"
  });
  assert.equal(legacyShared.savedWorkspaceId, "owner_shared");
  assert.equal(legacyShared.hasExplicitChoice, true);

  // Explicit personal choice overrides legacy
  const explicitPersonal = readExplicitWorkspaceChoice({
    explicitValue: "uid_me",
    legacyValue: "owner_shared",
    personalUid: "uid_me"
  });
  assert.equal(explicitPersonal.savedWorkspaceId, "uid_me");
  assert.equal(explicitPersonal.hasExplicitChoice, true);

  // Sync error summary combines multiple errors without masking
  const summary = getWorkspaceSyncErrorSummary({
    inviteError: "Invites blocked",
    membershipError: "Member missing",
    collectionErrors: { team_members: "Denied", daily_logs: "" }
  });
  assert.match(summary, /Invites: Invites blocked/);
  assert.match(summary, /Membership: Member missing/);
  assert.match(summary, /team_members: Denied/);
  assert.doesNotMatch(summary, /daily_logs/);
  assert.equal(getWorkspaceSyncErrorSummary({ collectionErrors: {} }), "");
});

test("computeHeaderSyncStatus reports offline, warn, connecting, and live states cleanly", () => {
  const offline = computeHeaderSyncStatus({
    workspaceSync: { lastSyncTime: "10:15:00" },
    hydratedCollectionsCount: TOTAL_WORKSPACE_COLLECTIONS,
    isOnline: false,
    isSharedWorkspace: true
  });
  assert.equal(offline.level, "offline");
  assert.equal(offline.label, "Offline");
  assert.match(offline.detail, /10:15:00/);

  const warn = computeHeaderSyncStatus({
    workspaceSync: { collectionErrors: { orders: "Missing or insufficient permissions" } },
    hydratedCollectionsCount: TOTAL_WORKSPACE_COLLECTIONS,
    isOnline: true,
    isSharedWorkspace: true
  });
  assert.equal(warn.level, "warn");
  assert.equal(warn.label, "Sync Warning");
  assert.match(warn.detail, /orders: Missing or insufficient permissions/);

  const connecting = computeHeaderSyncStatus({
    workspaceSync: { collectionErrors: {} },
    hydratedCollectionsCount: 5,
    totalCollectionsCount: TOTAL_WORKSPACE_COLLECTIONS,
    isOnline: true,
    isSharedWorkspace: true
  });
  assert.equal(connecting.level, "connecting");
  assert.equal(connecting.label, `Syncing (5/${TOTAL_WORKSPACE_COLLECTIONS})`);
  assert.match(connecting.detail, /shared workspace/i);

  const live = computeHeaderSyncStatus({
    workspaceSync: { collectionErrors: {}, lastSyncTime: "10:20:05" },
    hydratedCollectionsCount: TOTAL_WORKSPACE_COLLECTIONS,
    totalCollectionsCount: TOTAL_WORKSPACE_COLLECTIONS,
    isOnline: true,
    isSharedWorkspace: false
  });
  assert.equal(live.level, "live");
  assert.equal(live.label, "Synced Live");
  assert.equal(live.detail, "Updated 10:20:05");
});

test("plant-scoped pending invite generator creates deterministic codes, links, and matches codes/links cleanly", async () => {
  assert.equal(normalizePlantSectionTarget("san roque"), "SAN ROQUE");
  assert.equal(normalizePlantSectionTarget("unknown"), "ALL");
  assert.equal(formatPlantWorkspaceName("ALL"), "Bulacan Plant");
  assert.equal(formatPlantWorkspaceName("SAN ROQUE"), "Bulacan Plant • SAN ROQUE");
  assert.equal(extractPlantFromWorkspaceName("Bulacan Plant • LA UNION QUAIL FEEDS"), "LA UNION QUAIL FEEDS");
  assert.equal(extractPlantFromWorkspaceName("Bulacan Plant"), "ALL");

  const pass = await generatePendingInvitePass({
    ownerId: "owner_42",
    ownerEmail: "boss@10kfeeds.ph",
    inviterEmail: "boss@10kfeeds.ph",
    memberEmail: " Tech.Lead@Gmail.com ",
    memberDisplayName: "Tech Lead",
    plantSection: "SAN ROQUE",
    role: "Operator",
    baseUrl: HOSTED_WEB_URL,
    timestampValue: "SERVER_TS"
  });

  assert.equal(pass.workspaceName, "Bulacan Plant • SAN ROQUE");
  assert.equal(pass.plantSection, "SAN ROQUE");
  assert.equal(pass.memberEmail, "tech.lead@gmail.com");
  assert.match(pass.inviteCode, /^10K-SRQ-[0-9A-F]{6}$/);
  assert.equal(pass.firestorePayload.workspaceName, "Bulacan Plant • SAN ROQUE");
  assert.equal(pass.firestorePayload.status, "Pending");

  const parsed = parseInviteQueryParams(new URL(pass.inviteLink).search);
  assert.equal(parsed.inviteId, pass.inviteId);
  assert.equal(parsed.plant, "SAN ROQUE");
  assert.equal(parsed.inviteCode, pass.inviteCode);
  assert.equal(parsed.role, "Operator");

  const storedInvite = {
    id: pass.inviteId,
    workspaceOwnerId: "owner_42",
    workspaceName: pass.workspaceName,
    role: "Operator",
    status: "Pending"
  };

  const byCode = findMatchingInviteByCodeOrLink([storedInvite], pass.inviteCode);
  assert.equal(byCode?.invite.id, pass.inviteId);
  assert.equal(byCode?.plantSection, "SAN ROQUE");

  const byLink = findMatchingInviteByCodeOrLink([storedInvite], pass.inviteLink);
  assert.equal(byLink?.invite.id, pass.inviteId);
  assert.equal(byLink?.plantSection, "SAN ROQUE");

  const byId = findMatchingInviteByCodeOrLink([storedInvite], pass.inviteId);
  assert.equal(byId?.invite.id, pass.inviteId);

  assert.equal(findMatchingInviteByCodeOrLink([storedInvite], "10K-SRQ-000000"), null);
});

test("10K Agri bot telemetry context, App Check detector, structured insight, and chat Q&A cover all plant modules", () => {
  assert.equal(isAppCheckOrAuthError(new Error("[401] Firebase App Check token is invalid. (AI/fetch-error)")), true);
  assert.equal(isAppCheckOrAuthError(new Error("Network timeout")), false);
  assert.equal(isCloudAiFallbackableError(new Error("AI/fetch-error: Failed to fetch"), false), true);
  assert.equal(isCloudAiFallbackableError(new Error("API key expired"), true), false);
  assert.equal(isCloudAiFallbackableError(new Error("[401] App Check token is invalid"), true), true);

  const skus = [
    {
      productName: "Hog Starter Crumble",
      section: "SAN ROQUE",
      openingStockKg: 0,
      standardBagWeightKg: 25,
      safetyBufferPct: 20,
      defaultRemarks: "MIXING/CONVEYOR"
    },
    {
      productName: "Quail Layer Mash",
      section: "LA UNION QUAIL FEEDS",
      openingStockKg: 1500,
      standardBagWeightKg: 25,
      safetyBufferPct: 20,
      defaultRemarks: "GRINDING"
    }
  ];
  const batches = [
    {
      date: "2026-11-26",
      section: "SAN ROQUE",
      productName: "Hog Starter Crumble",
      bagsProduced: 4,
      expectedWeightKg: 100,
      actualRecoveredKg: 96,
      varianceKg: -4,
      recoveryPct: 96.0,
      remarks: "MIXING/CONVEYOR"
    }
  ];
  const dispatches = [
    {
      id: "d1",
      date: "2026-11-26",
      drReference: "DR-501",
      customer: "Farm Alpha",
      sourcePlant: "SAN ROQUE",
      productName: "Hog Starter Crumble",
      bagsDispatched: 2,
      totalWeightKg: 50,
      driverName: "Mario",
      truckNumber: "XYZ-101",
      dispatchStatus: "Held",
      isHeld: true,
      heldRemarks: "Waiting weighbridge clearance"
    }
  ];
  const orders = [
    {
      id: "o1",
      orderCode: "PO-888",
      customer: "Bulacan Swine Co.",
      productName: "Hog Starter Crumble",
      orderedBags: 20,
      bagWeightKg: 25,
      totalWeightKg: 500,
      dispatchedWeightKg: 0,
      dueDate: "2026-11-27",
      priority: true,
      rushOrder: true,
      status: "Open"
    }
  ];
  const schedules = [
    {
      scheduledDate: "2026-11-27",
      section: "SAN ROQUE",
      productName: "Hog Starter Crumble",
      targetBags: 10,
      expectedWeightKg: 250,
      lineRemarks: "MIXING/CONVEYOR",
      priority: "Order-Driven",
      status: "Scheduled",
      linkedOrderCodes: ["PO-888"]
    }
  ];
  const rawMaterials = [
    {
      id: "m_corn",
      name: "Whole Yellow Corn/Balanok Corn",
      category: "Grains & Energy",
      currentStockKg: 100,
      reorderThresholdKg: 500,
      leadTimeDays: 3,
      safetyDays: 2,
      usageSharePct: 50
    }
  ];
  const boms = [
    {
      productName: "Hog Starter Crumble",
      lines: [{ materialId: "m_corn", materialName: "Whole Yellow Corn/Balanok Corn", inclusionPct: 50 }]
    }
  ];
  const reprocessItems = [
    {
      productName: "Hog Starter Crumble",
      section: "SAN ROQUE",
      returnedBags: 3,
      returnedWeightKg: 75,
      status: "Pending Reprocess",
      returnReason: "Torn sacks",
      fastActionNeeded: true,
      flaggedToInventory: false
    }
  ];

  const summaries = computeSkuSummaries({ skus, batches, dispatches, orders, reprocessItems });
  const kpis = computeKpis({ summaries, orders, dispatches, batches, rawMaterials, schedules });
  assert.equal(kpis.criticalSkus, 1);
  const fullPayload = { kpis, summaries, batches, schedules, orders, dispatches, rawMaterials, boms, reprocessItems };

  const snapshot = buildAiPlantContextSnapshot(fullPayload);
  assert.match(snapshot, /CriticalSKUs=1/);
  assert.match(snapshot, /Plant Sections Overview:/);
  assert.match(snapshot, /SAN ROQUE:/);
  assert.match(snapshot, /PO-888 \| Bulacan Swine Co\./);
  assert.match(snapshot, /HELD DR DR-501/);
  assert.match(snapshot, /REPROCESS Pending Reprocess: Hog Starter Crumble/);
  assert.match(snapshot, /Whole Yellow Corn\/Balanok Corn/);

  const insight = buildLocalAgriBotInsight(fullPayload);
  assert.equal(insight.engineMode, "telemetry");
  assert.match(insight.executiveSummary, /with 1 critical SKUs/);
  assert.ok(insight.stockoutAlerts.some((x) => x.includes("Hog Starter Crumble")));
  assert.ok(insight.orderPriorityAlerts.some((x) => x.includes("[RUSH] PO-888")));
  assert.ok(insight.recoveryWarnings.some((x) => x.includes("96.00%")));
  assert.ok(insight.rawMaterialAlerts.some((x) => x.includes("Whole Yellow Corn") && x.includes("Hog Starter Crumble")));
  assert.ok(insight.shiftRecommendations.length >= 1);

  assert.match(answerLocalAgriBotQuestion("Which SKUs will stock out first?", fullPayload), /1 Critical SKUs/);
  assert.match(answerLocalAgriBotQuestion("Which SKUs will stock out first?", fullPayload), /Hog Starter Crumble/);
  assert.match(answerLocalAgriBotQuestion("Which customer orders are at risk?", fullPayload), /PO-888/);
  assert.match(answerLocalAgriBotQuestion("Check dispatches and trucks", fullPayload), /DR-501/);
  assert.match(answerLocalAgriBotQuestion("Give me today's overview", fullPayload), /Bulacan Plant Live Overview/);
  assert.match(answerLocalAgriBotQuestion("Status for Bulacan Swine", fullPayload), /PO-888/);
  assert.match(answerLocalAgriBotQuestion("Summarize recovery losses < 98.5%", fullPayload), /96\.00%/);
  assert.match(answerLocalAgriBotQuestion("Check raw material & BOM urgency", fullPayload), /UsedIn: Hog Starter Crumble/);
  assert.match(answerLocalAgriBotQuestion("How is LA UNION QUAIL FEEDS doing?", fullPayload), /LA UNION QUAIL FEEDS Section Summary/);
});

test("buildFinishedGoodsSnapshotPayload generates Picture 3 inventory-only layout by plant section", () => {
  const summaries = [
    { sku: { productName: "MB BROODSOW MASH", section: "SAN ROQUE" }, availableBags: 414, availableStockKg: 20700 },
    { sku: { productName: "BALANOK CORN", section: "SAN ROQUE" }, availableBags: 0, availableStockKg: 0 },
    { sku: { productName: "BARAKO DUCK PELLET", section: "PANDACAQUI" }, availableBags: 200, availableStockKg: 10000 }
  ];

  assert.deepEqual(availableSummarySections(summaries), ["SAN ROQUE", "PANDACAQUI"]);

  const fixedNow = new Date(2026, 10, 28, 10, 42, 0);
  const payload = buildFinishedGoodsSnapshotPayload(summaries, "ALL", "2026-11-28", fixedNow);
  assert.equal(payload.title, "10K AGRI FEEDS – BULACAN PLANT");
  assert.equal(payload.subtitle, "Date: 2026-11-28  •  Plant: ALL");
  assert.equal(payload.kpiSummary, "Available: 614 bags (30,700.00 kg)");
  assert.equal(payload.tables.length, 2);
  assert.equal(payload.tables[0].leftHeader, "SAN ROQUE");
  assert.equal(payload.tables[0].rightHeaderTop, "AVAILABLE");
  assert.equal(payload.tables[0].rows[0].label, "BALANOK CORN");
  assert.equal(payload.tables[0].rows[1].label, "MB BROODSOW MASH");
  assert.equal(payload.tables[0].totalLabel, "TOTAL SAN ROQUE");
  assert.equal(payload.tables[0].totalValue, "414 bags (20,700.00 kg)");

  const singlePlant = buildFinishedGoodsSnapshotPayload(summaries, "PANDACAQUI", "2026-11-28", fixedNow);
  assert.equal(singlePlant.tables.length, 1);
  assert.equal(singlePlant.tables[0].leftHeader, "PANDACAQUI");
  assert.equal(singlePlant.kpiSummary, "Available: 200 bags (10,000.00 kg)");
});

test("buildBomCreatePayload preserves 60+ materials (including edited and custom materials) up to 200 lines", () => {
  const ts = "SERVER_TS";
  const lines = Array.from({ length: 65 }, (_, idx) => ({
    materialId: `mat_${idx + 1}`,
    materialName: `Custom Feed Material ${idx + 1}`,
    inclusionPct: idx < 20 ? 4.5 : 0.222
  }));
  const payload = buildBomCreatePayload(
    "uid_1",
    {
      productName: "Full Blend Feed",
      batchSizeKg: 1000,
      lines
    },
    ts
  );
  assert.equal(payload.lines.length, 65);
  assert.equal(payload.lines[64].materialName, "Custom Feed Material 65");
});

test("parseBulkSkuCsv parses headered CSV with BOM, quoted names, bag-to-kg conversion, and existing match detection", () => {
  const existingSkus = [
    { id: "sku_1", productName: "10K HOG STARTER", section: "SAN ROQUE", standardBagWeightKg: 25 }
  ];
  const csv = [
    "\uFEFFProduct Name,Plant Section,Bag Weight (kg),Available Bags,Safety Buffer (%),Target Recovery (%),Default Remarks",
    '"10K HOG, STARTER SPECIAL",la union,50,12,20,98.5,PELLETING',
    "10K HOG STARTER,SR,25,10,15,99.5,MIXING"
  ].join("\r\n");

  const result = parseBulkSkuCsv(csv, { existingSkus });
  assert.equal(result.errors.length, 0);
  assert.equal(result.rows.length, 2);
  assert.equal(result.duplicateCount, 1);

  assert.equal(result.rows[0].productName, "10K HOG, STARTER SPECIAL");
  assert.equal(result.rows[0].section, "LA UNION QUAIL FEEDS");
  assert.equal(result.rows[0].standardBagWeightKg, 50);
  assert.equal(result.rows[0].openingStockKg, 600);
  assert.equal(result.rows[0].safetyBufferPct, 20);
  assert.equal(result.rows[0].targetRecoveryPct, 98.5);
  assert.equal(result.rows[0].defaultRemarks, "PELLETING");
  assert.equal(result.rows[0].existingMatch, null);

  assert.equal(result.rows[1].productName, "10K HOG STARTER");
  assert.equal(result.rows[1].section, "SAN ROQUE");
  assert.equal(result.rows[1].openingStockKg, 250);
  assert.equal(result.rows[1].existingMatch?.id, "sku_1");
});

test("parseBulkSkuCsv supports headerless TSV paste, enforces bounds, and skips intra-CSV duplicates", () => {
  const tsv = [
    "DUCK FINISHER PELLET\tPANDACAQUI\t25\t1250\t15\t99.5\tPELLETING",
    "DUCK FINISHER PELLET\tPANDACAQUI\t25\t900",
    "BAD BAG WEIGHT SKU\tSELECTA\t2500\t100",
    "DEFAULT SECTION SKU\t50\t500"
  ].join("\n");

  const result = parseBulkSkuCsv(tsv, { defaultSection: "SELECTA" });
  assert.equal(result.rows.length, 2);
  assert.equal(result.duplicateCount, 1);
  assert.equal(result.errors.length, 2);
  assert.match(result.errors[0], /Duplicate entry inside CSV/);
  assert.match(result.errors[1], /Bag Weight must be between/);

  assert.equal(result.rows[0].section, "PANDACAQUI");
  assert.equal(result.rows[0].openingStockKg, 1250);
  assert.equal(result.rows[1].productName, "DEFAULT SECTION SKU");
  assert.equal(result.rows[1].section, "SELECTA");
  assert.equal(result.rows[1].standardBagWeightKg, 50);
  assert.equal(result.rows[1].openingStockKg, 500);
});

test("buildSkuImportCsvTemplate and resolvePlantSectionInput round-trip cleanly", () => {
  assert.equal(resolvePlantSectionInput("quail", "SAN ROQUE"), "LA UNION QUAIL FEEDS");
  assert.equal(resolvePlantSectionInput("panda", "SAN ROQUE"), "PANDACAQUI");
  assert.equal(resolvePlantSectionInput("", "SELECTA"), "SELECTA");

  const templateCsv = buildSkuImportCsvTemplate();
  const parsed = parseBulkSkuCsv(templateCsv);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.rows.length, 3);
  assert.equal(parsed.rows[0].productName, "10K HOG STARTER PELLET");
  assert.equal(parsed.rows[2].section, "LA UNION QUAIL FEEDS");
});

test("buildSkuImportTemplateXls, buildSkuImportTemplateTsv, and buildSkuInventoryXlsHtml round-trip via parseBulkSkuCsv", () => {
  const xlsTpl = buildSkuImportTemplateXls();
  assert.match(xlsTpl, /<table/i);
  const parsedTplXls = parseBulkSkuCsv(xlsTpl);
  assert.equal(parsedTplXls.errors.length, 0);
  assert.equal(parsedTplXls.rows.length, 3);
  assert.equal(parsedTplXls.rows[1].productName, "10K BROILER GROWER CRUMBLE");
  assert.equal(parsedTplXls.rows[1].section, "PANDACAQUI");

  const tsvClip = buildSkuImportTemplateTsv();
  const parsedClip = parseBulkSkuCsv(tsvClip);
  assert.equal(parsedClip.errors.length, 0);
  assert.equal(parsedClip.rows.length, 3);
  assert.equal(buildSkuImportTemplateHeadersTsv().split("\t").length, 7);

  const sampleSummaries = [
    {
      sku: {
        productName: "10K DUCK & LAYER",
        section: "SAN ROQUE",
        standardBagWeightKg: 50,
        openingStockKg: 2500,
        safetyBufferPct: 20,
        targetRecoveryPct: 99,
        defaultRemarks: "PELLETING"
      },
      availableBags: 50,
      availableStockKg: 2500,
      openOrdersKg: 500,
      netProductionNeededKg: 0,
      daysOfCover: 12.5,
      status: "Healthy"
    }
  ];
  const exportedXls = buildSkuInventoryXlsHtml(sampleSummaries, "SAN ROQUE", "2026-12-03");
  const parsedExport = parseBulkSkuCsv(exportedXls);
  assert.equal(parsedExport.errors.length, 0);
  assert.equal(parsedExport.rows.length, 1);
  assert.equal(parsedExport.rows[0].productName, "10K DUCK & LAYER");
  assert.equal(parsedExport.rows[0].standardBagWeightKg, 50);
  assert.equal(parsedExport.rows[0].openingStockKg, 2500);
  assert.equal(parsedExport.rows[0].safetyBufferPct, 20);

  const exportedTsv = buildSkuInventoryTsv(sampleSummaries);
  const parsedTsv = parseBulkSkuCsv(exportedTsv);
  assert.equal(parsedTsv.rows.length, 1);
  assert.equal(parsedTsv.rows[0].productName, "10K DUCK & LAYER");
});

test("parseBulkSkuCsv parses Excel SpreadsheetML 2003 XML (.xls) with ss:Index sparse cells", () => {
  const spreadsheetXml = `<?xml version="1.0"?>
    <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
      <Worksheet ss:Name="SKUs">
        <Table>
          <Row>
            <Cell><Data ss:Type="String">Product Name</Data></Cell>
            <Cell><Data ss:Type="String">Section</Data></Cell>
            <Cell><Data ss:Type="String">Bag Weight (kg)</Data></Cell>
            <Cell><Data ss:Type="String">Opening Stock (kg)</Data></Cell>
            <Cell><Data ss:Type="String">Default Remarks</Data></Cell>
          </Row>
          <Row>
            <Cell><Data ss:Type="String">XML STARTER MASH</Data></Cell>
            <Cell><Data ss:Type="String">SELECTA</Data></Cell>
            <Cell><Data ss:Type="Number">25</Data></Cell>
            <Cell ss:Index="5"><Data ss:Type="String">CRUMBLER</Data></Cell>
          </Row>
        </Table>
      </Worksheet>
    </Workbook>`;

  const parsed = parseBulkSkuCsv(spreadsheetXml);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.rows.length, 1);
  assert.equal(parsed.rows[0].productName, "XML STARTER MASH");
  assert.equal(parsed.rows[0].section, "SELECTA");
  assert.equal(parsed.rows[0].standardBagWeightKg, 25);
  assert.equal(parsed.rows[0].openingStockKg, 0);
  assert.equal(parsed.rows[0].defaultRemarks, "CRUMBLER");
});

test("buildUnifiedBomMaterialList merges existing, newly added, catalog, BOM history, and draft materials without duplicates", () => {
  const unified = buildUnifiedBomMaterialList({
    rawMaterials: [
      {
        id: "raw_corn",
        name: "Whole Yellow Corn",
        category: "Grains & Energy",
        currentStockKg: 4200,
        usageSharePct: 48
      },
      {
        id: "raw_custom1",
        name: "Fermented Copra Cake",
        category: "Protein Meals",
        currentStockKg: 850,
        usageSharePct: 12
      }
    ],
    extraMaterials: [
      {
        id: "raw_new_inline",
        name: "Nano Trace Selenium",
        category: "Minerals & Premix",
        currentStockKg: 45,
        usageSharePct: 0.5
      }
    ],
    boms: [
      {
        productName: "Older Formula",
        lines: [
          { materialId: "", materialName: "Whole Yellow Corn", category: "Grains & Energy", inclusionPct: 50 },
          { materialId: "hist_1", materialName: "Imported Fishmeal 65%", category: "Protein Meals", inclusionPct: 6 }
        ]
      }
    ],
    draftLines: [
      { materialId: "", materialName: "Organic Toxin Binder Plus", category: "Additives & Binders", inclusionPct: 0.25 }
    ]
  });

  const byLower = new Map(unified.map((m) => [m.name.toLowerCase(), m]));
  // Includes live inventory (overrides catalog defaults & historical BOM line)
  assert.equal(byLower.get("whole yellow corn")?.inInventory, true);
  assert.equal(byLower.get("whole yellow corn")?.currentStockKg, 4200);
  // Deduplicates case-insensitively
  assert.equal(unified.filter((m) => m.name.toLowerCase() === "whole yellow corn").length, 1);
  // Includes previously user-added inventory item
  assert.equal(byLower.get("fermented copra cake")?.inInventory, true);
  assert.equal(byLower.get("fermented copra cake")?.currentStockKg, 850);
  // Includes inline-added material (for current & future BOMs)
  assert.equal(byLower.get("nano trace selenium")?.inInventory, true);
  assert.equal(byLower.get("nano trace selenium")?.currentStockKg, 45);
  // Includes historical BOM custom material & draft line material
  assert.equal(byLower.get("imported fishmeal 65%")?.sourceLabel, "Previous BOM Material");
  assert.equal(byLower.get("organic toxin binder plus")?.sourceLabel, "Previous BOM Material");
  // Also still includes remaining standard FEED_MATERIAL_CATALOG items
  assert.ok(unified.length >= 55);

  const cornMatches = filterUnifiedBomMaterials(unified, "corn");
  assert.ok(cornMatches.some((m) => m.name === "Whole Yellow Corn"));
  const multiTermMatches = filterUnifiedBomMaterials(unified, "protein fishmeal");
  assert.equal(multiTermMatches.length, 1);
  assert.equal(multiTermMatches[0].name, "Imported Fishmeal 65%");
  assert.equal(filterUnifiedBomMaterials(unified, "").length, unified.length);
});

