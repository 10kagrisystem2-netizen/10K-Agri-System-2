export const FIRESTORE_PROJECT_ID = "gen-lang-client-0966719090";
export const FIRESTORE_DATABASE_ID = "ai-studio-android-feedmill-ebaf442b-0447-4046-8dd2-306eb64b2b23";
export const HOSTED_WEB_URL = "https://ais-pre-6gcbgfqlp44sqjfuin6a7v-687226281361.asia-southeast1.run.app";

export const FIREBASE_CONFIG = {
  apiKey: ["AIzaSyBHyFBGghZ", "vRWlBByf1tLVxty7-SPYnO8c"].join(""),
  authDomain: `${FIRESTORE_PROJECT_ID}.firebaseapp.com`,
  projectId: FIRESTORE_PROJECT_ID,
  storageBucket: `${FIRESTORE_PROJECT_ID}.firebasestorage.app`,
  messagingSenderId: "730709933770",
  appId: "1:730709933770:android:46434be03f398508413e33"
};

export const PLANT_SECTIONS = [
  "SAN ROQUE",
  "PANDACAQUI",
  "LA UNION QUAIL FEEDS",
  "SELECTA"
];

export const RAW_CATEGORIES = [
  "Grains & Energy",
  "Protein Meals",
  "Minerals & Salt",
  "Premix & Additives",
  "Liquids & Oils"
];

export const LINE_REMARKS_OPTIONS = [
  "MIXING/CONVEYOR",
  "GRINDING /MIXING",
  "GRINDING/BLOWER FAN",
  "GRINDING/BLOWER FAN/HAMMERMILL"
];

export const RETURN_REASONS = [
  "Wrong Item",
  "Item with Bad Order",
  "Old Products",
  "Quantity Variance",
  "Other"
];

export const SCHEDULE_PRIORITIES = ["Urgent", "Order-Driven", "Buffer Top-Up"];
export const SCHEDULE_STATUSES = ["Scheduled", "In Progress", "Completed", "Cancelled"];
export const REPROCESS_STATUSES = [
  "Pending Reprocess",
  "Reprocessing",
  "Flagged to Inventory",
  "Damaged"
];
export const REPORT_SECTION_OPTIONS = [
  "Inventory",
  "Orders",
  "Schedule",
  "Dispatches",
  "Recovery"
];

export const MATERIAL_SECTORS = {
  MACRO: { id: "MACRO", label: "Macro Materials", shortLabel: "Macro", isMicro: false },
  MICRO_FAST: { id: "MICRO_FAST", label: "Micro • Fast Moving", shortLabel: "Micro: Fast", isMicro: true },
  MICRO_SLOW: { id: "MICRO_SLOW", label: "Micro • Slow Moving", shortLabel: "Micro: Slow", isMicro: true },
  MICRO_NON_MOVING: { id: "MICRO_NON_MOVING", label: "Micro • Non-Moving / Trial", shortLabel: "Micro: Non-Mov", isMicro: true }
};

export const FEED_MATERIAL_CATALOG = [
  // Macro (9)
  { idHint: "raw_whole_yellow_corn", name: "Whole Yellow Corn/Balanok Corn", sector: "MACRO", movementTag: "MACRO", category: "Grains & Energy", defaultInclusionPct: 48.0, defaultStockKg: 5000.0, defaultReorderKg: 2500.0, defaultLeadDays: 4, defaultSupplier: "Macro Grain Supply" },
  { idHint: "raw_us_soya", name: "US Soya (Soy Bean Meal)", sector: "MACRO", movementTag: "MACRO", category: "Protein Meals", defaultInclusionPct: 24.0, defaultStockKg: 3200.0, defaultReorderKg: 1500.0, defaultLeadDays: 5, defaultSupplier: "US Soya Import" },
  { idHint: "raw_hard_pollard", name: "Hard Pollard", sector: "MACRO", movementTag: "MACRO", category: "Grains & Energy", defaultInclusionPct: 10.0, defaultStockKg: 2200.0, defaultReorderKg: 800.0, defaultLeadDays: 3, defaultSupplier: "Flour Mill Supply" },
  { idHint: "raw_soft_pollard", name: "Soft Pollard", sector: "MACRO", movementTag: "MACRO", category: "Grains & Energy", defaultInclusionPct: 8.0, defaultStockKg: 1800.0, defaultReorderKg: 700.0, defaultLeadDays: 3, defaultSupplier: "Flour Mill Supply" },
  { idHint: "raw_rice_bran_d1", name: "Rice Bran D1", sector: "MACRO", movementTag: "MACRO", category: "Grains & Energy", defaultInclusionPct: 12.0, defaultStockKg: 3500.0, defaultReorderKg: 1200.0, defaultLeadDays: 3, defaultSupplier: "Nueva Ecija Ricemill" },
  { idHint: "raw_rice_bran_d3", name: "Rice Bran D3", sector: "MACRO", movementTag: "MACRO", category: "Grains & Energy", defaultInclusionPct: 6.0, defaultStockKg: 1600.0, defaultReorderKg: 600.0, defaultLeadDays: 3, defaultSupplier: "Nueva Ecija Ricemill" },
  { idHint: "raw_corn_bran", name: "Corn Bran", sector: "MACRO", movementTag: "MACRO", category: "Grains & Energy", defaultInclusionPct: 5.0, defaultStockKg: 1400.0, defaultReorderKg: 500.0, defaultLeadDays: 4, defaultSupplier: "Corn Mill Supply" },
  { idHint: "raw_cookie_meal", name: "Cookie Meal", sector: "MACRO", movementTag: "MACRO", category: "Grains & Energy", defaultInclusionPct: 5.0, defaultStockKg: 1200.0, defaultReorderKg: 400.0, defaultLeadDays: 4, defaultSupplier: "Bakery By-Product" },
  { idHint: "raw_mollases", name: "Mollases", sector: "MACRO", movementTag: "MACRO", category: "Liquids & Oils", defaultInclusionPct: 2.5, defaultStockKg: 1100.0, defaultReorderKg: 450.0, defaultLeadDays: 4, defaultSupplier: "Sugar Central" },

  // Micro Fast Moving (11)
  { idHint: "raw_mesh_100", name: "Mesh 100 (Powder Limestone)", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Minerals & Salt", defaultInclusionPct: 1.5, defaultStockKg: 850.0, defaultReorderKg: 300.0, defaultLeadDays: 3, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_mesh_45", name: "Mesh 45 (Fine Limestone - PCDLY)", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Minerals & Salt", defaultInclusionPct: 1.5, defaultStockKg: 800.0, defaultReorderKg: 300.0, defaultLeadDays: 3, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_yellow_dye", name: "Yellow Dye / Ferna Egg Yellow", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 75.0, defaultReorderKg: 25.0, defaultLeadDays: 4, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_luctarom_pure", name: "Luctarom Pure", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 60.0, defaultReorderKg: 20.0, defaultLeadDays: 5, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_luctarom_premix", name: "Luctarom (PREMIX)", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 120.0, defaultReorderKg: 40.0, defaultLeadDays: 4, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_pantutti_premix", name: "PanTutti Fruitti (PREMIX)", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 110.0, defaultReorderKg: 40.0, defaultLeadDays: 4, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_aspartame", name: "Aspartame", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 50.0, defaultReorderKg: 20.0, defaultLeadDays: 5, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_edul_codex_premix", name: "Edul Codex (PREMIX)", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 100.0, defaultReorderKg: 35.0, defaultLeadDays: 4, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_luprosil_salt", name: "Luprosil Salt", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 150.0, defaultReorderKg: 50.0, defaultLeadDays: 4, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_fixar_s", name: "Fixar S", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 160.0, defaultReorderKg: 50.0, defaultLeadDays: 4, defaultSupplier: "Micro • Fast Moving" },
  { idHint: "raw_choline_chloride", name: "Choline Chloride", sector: "MICRO_FAST", movementTag: "FAST MOVING", category: "Premix & Additives", defaultInclusionPct: 0.3, defaultStockKg: 220.0, defaultReorderKg: 75.0, defaultLeadDays: 5, defaultSupplier: "Micro • Fast Moving" },

  // Micro Slow Moving (17)
  { idHint: "raw_iodized_salt", name: "Iodized Salt", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Minerals & Salt", defaultInclusionPct: 0.4, defaultStockKg: 350.0, defaultReorderKg: 100.0, defaultLeadDays: 3, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_ctc_15", name: "CTC 15% (Chlortetracycline Hydrochloride)", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 100.0, defaultReorderKg: 35.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_phytase", name: "Phytase", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 75.0, defaultReorderKg: 25.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_swine_vitamin_1", name: "Swine Vitamin 1", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.3, defaultStockKg: 180.0, defaultReorderKg: 60.0, defaultLeadDays: 5, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_ronozyme_gt", name: "Ronozyme Multigrain GT", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 60.0, defaultReorderKg: 20.0, defaultLeadDays: 7, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_prymox", name: "Prymox", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 60.0, defaultReorderKg: 20.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_primeat_max", name: "Primeat Max", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 90.0, defaultReorderKg: 30.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_swine_mineral_1", name: "Swine Mineral 1 (Premix)", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Minerals & Salt", defaultInclusionPct: 0.3, defaultStockKg: 200.0, defaultReorderKg: 60.0, defaultLeadDays: 5, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_mdcp", name: "MDCP/MonodiCalcium Phosphate", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Minerals & Salt", defaultInclusionPct: 1.2, defaultStockKg: 550.0, defaultReorderKg: 200.0, defaultLeadDays: 5, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_dl_methionine", name: "DL-Methionine", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 140.0, defaultReorderKg: 50.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_l_threonine", name: "L-Threonine", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 120.0, defaultReorderKg: 40.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_copper_sulphate", name: "Copper Sulphate Pentahydrate", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Minerals & Salt", defaultInclusionPct: 0.1, defaultStockKg: 80.0, defaultReorderKg: 25.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_l_lysine_hci", name: "L-Lysine HCI", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.3, defaultStockKg: 180.0, defaultReorderKg: 60.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_tiamulin", name: "Tiamulin", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 45.0, defaultReorderKg: 15.0, defaultLeadDays: 7, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_strepsol_pure", name: "Strepsol / Meat Enhancer (Pure)", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 50.0, defaultReorderKg: 15.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_strepsol_premixed", name: "Strepsol / Meat Enhancer (Premixed)", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 95.0, defaultReorderKg: 30.0, defaultLeadDays: 5, defaultSupplier: "Micro • Slow Moving" },
  { idHint: "raw_bel_feed", name: "Bel Feed", sector: "MICRO_SLOW", movementTag: "SLOW MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 100.0, defaultReorderKg: 30.0, defaultLeadDays: 6, defaultSupplier: "Micro • Slow Moving" },

  // Micro Non-Moving / Trial (15)
  { idHint: "raw_pantutti_pure", name: "PanTutti Fruitti Pure", sector: "MICRO_NON_MOVING", movementTag: "TRIAL", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 25.0, defaultReorderKg: 10.0, defaultLeadDays: 7, defaultSupplier: "Micro • Trial" },
  { idHint: "raw_aspartame_premix", name: "Aspartame (PREMIX)", sector: "MICRO_NON_MOVING", movementTag: "NEW MICROMIX", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 40.0, defaultReorderKg: 15.0, defaultLeadDays: 5, defaultSupplier: "Micro • New Micromix" },
  { idHint: "raw_edul_codex_pure", name: "Edul Codex (PURE)", sector: "MICRO_NON_MOVING", movementTag: "NEW MICROMIX", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 25.0, defaultReorderKg: 10.0, defaultLeadDays: 6, defaultSupplier: "Micro • New Micromix" },
  { idHint: "raw_ferna_strawberry_red", name: "Ferna Strawberry Red", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 30.0, defaultReorderKg: 10.0, defaultLeadDays: 7, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_l_thryptophan", name: "L-Thryptophan", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 35.0, defaultReorderKg: 10.0, defaultLeadDays: 7, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_sodium_bicarbonate", name: "Sodium Bicarbonate", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Minerals & Salt", defaultInclusionPct: 0.2, defaultStockKg: 100.0, defaultReorderKg: 30.0, defaultLeadDays: 5, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_turbo_grow", name: "Turbo Grow", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 40.0, defaultReorderKg: 15.0, defaultLeadDays: 7, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_nutrigano", name: "Nutrigano", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 35.0, defaultReorderKg: 10.0, defaultLeadDays: 7, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_klinofeed", name: "Klinofeed", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 80.0, defaultReorderKg: 25.0, defaultLeadDays: 6, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_pellex", name: "Pellex", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.2, defaultStockKg: 75.0, defaultReorderKg: 25.0, defaultLeadDays: 6, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_ng_fruit", name: "NG Fruit", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 30.0, defaultReorderKg: 10.0, defaultLeadDays: 7, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_quantum_blue", name: "Quantum Blue", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 30.0, defaultReorderKg: 10.0, defaultLeadDays: 7, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_swine_phytase", name: "Swine Phytase", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 40.0, defaultReorderKg: 15.0, defaultLeadDays: 7, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_aqua_lyso", name: "Aqua Lyso", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 25.0, defaultReorderKg: 10.0, defaultLeadDays: 7, defaultSupplier: "Micro • Non-Moving" },
  { idHint: "raw_carophyl_yellow", name: "Carophyl Yellow", sector: "MICRO_NON_MOVING", movementTag: "NON MOVING", category: "Premix & Additives", defaultInclusionPct: 0.1, defaultStockKg: 25.0, defaultReorderKg: 10.0, defaultLeadDays: 7, defaultSupplier: "Micro • Non-Moving" }
];

const CATALOG_BY_LOWER = new Map();
for (const spec of FEED_MATERIAL_CATALOG) {
  CATALOG_BY_LOWER.set(spec.name.trim().toLowerCase(), spec);
  if (spec.idHint === "raw_l_lysine_hci") CATALOG_BY_LOWER.set("l-lysine hcl", spec);
  if (spec.idHint === "raw_l_thryptophan") CATALOG_BY_LOWER.set("l-tryptophan", spec);
  if (spec.idHint === "raw_mollases") {
    CATALOG_BY_LOWER.set("molasses", spec);
    CATALOG_BY_LOWER.set("cane molasses", spec);
  }
}

export function inferMaterialSector(material) {
  const nameKey = String(material?.name || "").trim().toLowerCase();
  const matched = CATALOG_BY_LOWER.get(nameKey);
  if (matched) return MATERIAL_SECTORS[matched.sector];
  const sup = String(material?.supplierName || "").toLowerCase();
  if (sup.includes("fast moving")) return MATERIAL_SECTORS.MICRO_FAST;
  if (sup.includes("slow moving")) return MATERIAL_SECTORS.MICRO_SLOW;
  if (sup.includes("non-moving") || sup.includes("non moving") || sup.includes("trial") || sup.includes("new micromix")) {
    return MATERIAL_SECTORS.MICRO_NON_MOVING;
  }
  if (sup.includes("macro")) return MATERIAL_SECTORS.MACRO;
  const cat = String(material?.category || "");
  if (cat === "Minerals & Salt" || cat === "Premix & Additives") return MATERIAL_SECTORS.MICRO_SLOW;
  return MATERIAL_SECTORS.MACRO;
}

export function inferMovementTag(material) {
  const nameKey = String(material?.name || "").trim().toLowerCase();
  const matched = CATALOG_BY_LOWER.get(nameKey);
  if (matched) return matched.movementTag;
  const sup = String(material?.supplierName || "").toLowerCase();
  if (sup.includes("fast moving")) return "FAST MOVING";
  if (sup.includes("slow moving")) return "SLOW MOVING";
  if (sup.includes("trial")) return "TRIAL";
  if (sup.includes("new micromix")) return "NEW MICROMIX";
  if (sup.includes("non-moving") || sup.includes("non moving")) return "NON MOVING";
  const sec = inferMaterialSector(material);
  if (sec.id === "MACRO") return "MACRO";
  if (sec.id === "MICRO_FAST") return "FAST MOVING";
  if (sec.id === "MICRO_NON_MOVING") return "NON MOVING";
  return "SLOW MOVING";
}

export function missingCatalogEntities(existingMaterials = [], isMicroFilter = null) {
  const existingSet = new Set(
    existingMaterials.map((m) => String(m.name || "").trim().toLowerCase()).filter(Boolean)
  );
  return FEED_MATERIAL_CATALOG.filter((spec) => {
    const isMicro = spec.sector !== "MACRO";
    if (isMicroFilter !== null && isMicro !== isMicroFilter) return false;
    return !existingSet.has(spec.name.trim().toLowerCase());
  });
}

export function buildUnifiedBomMaterialList({
  rawMaterials = [],
  boms = [],
  existingBom = null,
  draftLines = [],
  extraMaterials = []
} = {}) {
  const byLower = new Map();

  // 1. Live inventory materials + newly created inline materials
  const liveAndExtra = [...(rawMaterials || []), ...(extraMaterials || [])];
  for (const m of liveAndExtra) {
    const cleanName = String(m?.name || "").trim();
    if (!cleanName) continue;
    const key = cleanName.toLowerCase();
    const prev = byLower.get(key);
    const sector = inferMaterialSector(m);
    const cat = RAW_CATEGORIES.includes(m.category) ? m.category : RAW_CATEGORIES[0];
    const stockKg = Math.max(0, Number(m.currentStockKg ?? prev?.currentStockKg ?? 0));
    byLower.set(key, {
      id: m.id || prev?.id || "",
      name: cleanName,
      category: cat,
      sector,
      movementTag: inferMovementTag(m),
      defaultInclusionPct: Math.max(0.1, Number(m.usageSharePct || prev?.defaultInclusionPct || 5)),
      currentStockKg: stockKg,
      inInventory: Boolean(m.id || m.inInventory !== false),
      sourceLabel: `In Stock: ${formatKg(stockKg)} kg`,
      supplierName: String(m.supplierName || prev?.supplierName || "").trim(),
      reorderThresholdKg: Math.max(0, Number(m.reorderThresholdKg ?? prev?.reorderThresholdKg ?? 200)),
      leadTimeDays: Math.max(1, Number(m.leadTimeDays ?? prev?.leadTimeDays ?? 4)),
      safetyDays: Math.max(0, Number(m.safetyDays ?? prev?.safetyDays ?? 2)),
      alertsEnabled: m.alertsEnabled !== false
    });
  }

  // 2. Remaining standard catalog items not yet in inventory
  for (const spec of FEED_MATERIAL_CATALOG) {
    const cleanName = String(spec.name || "").trim();
    const key = cleanName.toLowerCase();
    if (!cleanName || byLower.has(key)) continue;
    const sector = inferMaterialSector({
      name: cleanName,
      category: spec.category,
      supplierName: spec.defaultSupplier
    });
    byLower.set(key, {
      id: "",
      name: cleanName,
      category: RAW_CATEGORIES.includes(spec.category) ? spec.category : RAW_CATEGORIES[0],
      sector,
      movementTag: spec.movementTag || inferMovementTag({ name: cleanName, category: spec.category }),
      defaultInclusionPct: Math.max(0.1, Number(spec.defaultInclusionPct || 1)),
      currentStockKg: Math.max(0, Number(spec.defaultStockKg || 0)),
      inInventory: false,
      sourceLabel: `Catalog Default: ${formatKg(Number(spec.defaultStockKg || 0))} kg`,
      supplierName: spec.defaultSupplier || "",
      reorderThresholdKg: Number(spec.defaultReorderKg || 100),
      leadTimeDays: Number(spec.defaultLeadDays || 4),
      safetyDays: 2,
      alertsEnabled: spec.sector !== "MICRO_NON_MOVING"
    });
  }

  // 3. Previously added/edited custom materials referenced across all saved BOMs or active draft lines
  const historicalLines = [
    ...((boms || []).flatMap((bom) => bom?.lines || [])),
    ...((existingBom?.lines || [])),
    ...(draftLines || [])
  ];
  for (const line of historicalLines) {
    const cleanName = String(line?.materialName || "").trim();
    const key = cleanName.toLowerCase();
    if (!cleanName || byLower.has(key)) continue;
    const matProxy = {
      name: cleanName,
      category: line.category || RAW_CATEGORIES[0],
      supplierName: line.notes || ""
    };
    const sector = inferMaterialSector(matProxy);
    byLower.set(key, {
      id: String(line?.materialId || ""),
      name: cleanName,
      category: RAW_CATEGORIES.includes(line?.category) ? line.category : RAW_CATEGORIES[0],
      sector,
      movementTag: inferMovementTag(matProxy),
      defaultInclusionPct: Math.max(0.1, Number(line?.inclusionPct || 1)),
      currentStockKg: 0,
      inInventory: false,
      sourceLabel: "Previous BOM Material",
      supplierName: String(line?.notes || "").trim(),
      reorderThresholdKg: 100,
      leadTimeDays: 4,
      safetyDays: 2,
      alertsEnabled: true
    });
  }

  return Array.from(byLower.values()).sort((a, b) => {
    if (a.inInventory !== b.inInventory) return a.inInventory ? -1 : 1;
    if (a.sector.isMicro !== b.sector.isMicro) return a.sector.isMicro ? 1 : -1;
    return a.name.localeCompare(b.name);
  });
}

export function filterUnifiedBomMaterials(unifiedMaterials = [], query = "") {
  const list = Array.isArray(unifiedMaterials) ? unifiedMaterials : [];
  const q = String(query || "").trim().toLowerCase();
  if (!q) return list;
  const terms = q.split(/\s+/).filter(Boolean);
  return list.filter((m) => {
    const haystack = [
      m?.name,
      m?.category,
      m?.movementTag,
      m?.sourceLabel,
      m?.supplierName
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export const WORKSPACE_ROLES = {
  Admin: {
    label: "Admin",
    canWriteOperations: true,
    canManageTeam: true,
    canResetWorkspace: true,
    canDeleteSkus: true,
    canEditSettings: true,
    summary: "Full operational control, SKU management, resets, backups, and team role management."
  },
  Operator: {
    label: "Operator",
    canWriteOperations: true,
    canManageTeam: false,
    canResetWorkspace: false,
    canDeleteSkus: false,
    canEditSettings: false,
    summary: "Create and update orders, dispatches, schedules, batches, reprocess items, and stock."
  },
  Viewer: {
    label: "Viewer",
    canWriteOperations: false,
    canManageTeam: false,
    canResetWorkspace: false,
    canDeleteSkus: false,
    canEditSettings: false,
    summary: "Read-only access to dashboards, inventory levels, reports, and activity history."
  }
};

export const WORKSPACE_ROLE_OPTIONS = ["Viewer", "Operator", "Admin"];

export function resolveRole(raw) {
  const clean = String(raw || "").trim().toLowerCase();
  if (clean === "admin") return WORKSPACE_ROLES.Admin;
  if (clean === "operator") return WORKSPACE_ROLES.Operator;
  return WORKSPACE_ROLES.Viewer;
}

export function todayIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidIsoDateStr(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || "").trim());
}

export function addDaysIsoDate(isoDate, deltaDays) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return todayIsoDate();
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

export function makeDocId(prefix) {
  const cleanPrefix = String(prefix || "doc").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 12) || "doc";
  const rand = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
    : Math.random().toString(36).slice(2, 14).padEnd(12, "0");
  return `${cleanPrefix}_${rand}`;
}

export async function buildInviteDocId(workspaceOwnerId, memberEmail) {
  const normalizedEmail = String(memberEmail || "").trim().toLowerCase();
  const bytes = new TextEncoder().encode(normalizedEmail);
  const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  const digest = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 24);
  const cleanOwner = String(workspaceOwnerId || "")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 48);
  return `inv_${cleanOwner}_${digest}`;
}

export const PLANT_CODE_TAGS = {
  ALL: "ALL",
  "SAN ROQUE": "SRQ",
  PANDACAQUI: "PDQ",
  "LA UNION QUAIL FEEDS": "LUQ",
  SELECTA: "SEL"
};

export function normalizePlantSectionTarget(plantSection = "ALL") {
  const raw = String(plantSection || "").trim().toUpperCase();
  const matched = PLANT_SECTIONS.find((sec) => sec.toUpperCase() === raw);
  return matched || "ALL";
}

export function formatPlantWorkspaceName(plantSection = "ALL") {
  const normalized = normalizePlantSectionTarget(plantSection);
  return normalized === "ALL" ? "Bulacan Plant" : `Bulacan Plant • ${normalized}`;
}

export function extractPlantFromWorkspaceName(workspaceName = "") {
  const upper = String(workspaceName || "").toUpperCase();
  const matched = PLANT_SECTIONS.find((sec) => upper.includes(sec.toUpperCase()));
  return matched || "ALL";
}

export function buildWorkspaceInviteCode({
  inviteId = "",
  workspaceOwnerId = "",
  plantSection = "ALL"
} = {}) {
  const normalizedPlant = normalizePlantSectionTarget(plantSection);
  const tag = PLANT_CODE_TAGS[normalizedPlant] || "ALL";
  const cleanInvite = String(inviteId || "").trim();
  const lastSegment = cleanInvite.includes("_")
    ? cleanInvite.slice(cleanInvite.lastIndexOf("_") + 1)
    : cleanInvite;
  let token = lastSegment.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 6);
  if (token.length < 6) {
    const ownerFallback = String(workspaceOwnerId || "10K")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase();
    token = (token + ownerFallback + "000000").slice(0, 6);
  }
  return `10K-${tag}-${token}`;
}

export function parseInviteQueryParams(searchStr = "") {
  const params = new URLSearchParams(searchStr || "");
  return {
    action: params.get("action") || "",
    inviteId: (params.get("invite") || "").trim(),
    workspaceOwnerId: (params.get("workspace") || "").trim(),
    email: (params.get("email") || "").trim().toLowerCase(),
    role: (params.get("role") || "").trim(),
    plant: normalizePlantSectionTarget(params.get("plant") || ""),
    inviteCode: (params.get("code") || "").trim().toUpperCase()
  };
}

export function buildWebInviteLink({
  baseUrl = HOSTED_WEB_URL,
  workspaceOwnerId = "",
  recipientEmail = "",
  role = "Operator",
  inviteId = "",
  plantSection = "ALL",
  inviteCode = ""
}) {
  const cleanBase = String(baseUrl || HOSTED_WEB_URL).replace(/\/+$/, "");
  const params = new URLSearchParams();
  params.set("action", "team_invite");
  if (inviteId) params.set("invite", String(inviteId).trim());
  if (workspaceOwnerId) params.set("workspace", String(workspaceOwnerId).trim());
  if (recipientEmail) params.set("email", String(recipientEmail).trim().toLowerCase());
  params.set("role", resolveRole(role).label);
  const normalizedPlant = normalizePlantSectionTarget(plantSection);
  if (normalizedPlant !== "ALL") params.set("plant", normalizedPlant);
  if (String(inviteCode || "").trim()) params.set("code", String(inviteCode).trim().toUpperCase());
  return `${cleanBase}/?${params.toString()}`;
}

export function buildInviteEmailPayload({
  recipientEmail,
  recipientName = "",
  role = "Operator",
  inviterEmail = "",
  workspaceName = "Bulacan Plant",
  workspaceOwnerId = "",
  inviteId = "",
  plantSection = "",
  inviteCode = "",
  customNote = "",
  baseUrl = HOSTED_WEB_URL
}) {
  const cleanRecipient = String(recipientEmail || "").trim().toLowerCase();
  const greetingName = String(recipientName || "").trim() || cleanRecipient.split("@")[0] || "Team Member";
  const inviter = String(inviterEmail || "").trim() || "a workspace administrator";
  const resolvedRole = resolveRole(role);
  const resolvedPlant = plantSection
    ? normalizePlantSectionTarget(plantSection)
    : extractPlantFromWorkspaceName(workspaceName);
  const resolvedCode =
    String(inviteCode || "").trim().toUpperCase() ||
    (inviteId ? buildWorkspaceInviteCode({ inviteId, workspaceOwnerId, plantSection: resolvedPlant }) : "");
  const inviteLink = buildWebInviteLink({
    baseUrl,
    workspaceOwnerId,
    recipientEmail: cleanRecipient,
    role: resolvedRole.label,
    inviteId,
    plantSection: resolvedPlant,
    inviteCode: resolvedCode
  });
  const subject = `Invitation to join ${workspaceName} (10K Agri Ops) as ${resolvedRole.label}`;
  const lines = [
    `Hi ${greetingName},`,
    "",
    `${inviter} invited you to collaborate on the ${workspaceName} workspace in 10K Agri Ops.`
  ];
  if (String(customNote || "").trim()) {
    lines.push("", `Note: ${String(customNote).trim()}`);
  }
  lines.push(
    "",
    `Plant Scope: ${resolvedPlant === "ALL" ? "All Plants (Bulacan Plant)" : resolvedPlant}`,
    `Assigned Role: ${resolvedRole.label}`,
    `Permissions: ${resolvedRole.summary}`
  );
  if (resolvedCode) {
    lines.push(`Invitation Code: ${resolvedCode}`);
  }
  lines.push(
    "",
    "Open your invitation link (computer or Android):",
    inviteLink,
    "",
    "How to accept your invite:",
    "1. Open the link above in your browser or 10K Agri Ops app (or paste the Invite Code in Team & Access).",
    `2. Sign in with Google using this exact email: ${cleanRecipient}`,
    '3. Click "Accept & Switch" on the pending invitation banner.'
  );
  return { subject, body: lines.join("\n"), inviteLink, inviteCode: resolvedCode };
}

export async function generatePendingInvitePass({
  ownerId,
  ownerEmail = "",
  inviterEmail = "",
  memberEmail,
  memberDisplayName = "",
  plantSection = "ALL",
  role = "Operator",
  baseUrl = HOSTED_WEB_URL,
  timestampValue = null
} = {}) {
  const cleanOwnerId = String(ownerId || "").trim();
  const cleanEmail = String(memberEmail || "").trim().toLowerCase();
  if (!cleanOwnerId) throw new Error("Workspace owner ID is required.");
  if (!cleanEmail || cleanEmail.length < 3 || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
    throw new Error("Enter a valid Google email address.");
  }
  const resolvedPlant = normalizePlantSectionTarget(plantSection);
  const workspaceName = formatPlantWorkspaceName(resolvedPlant);
  const resolvedRole = resolveRole(role).label;
  const inviteId = await buildInviteDocId(cleanOwnerId, cleanEmail);
  const inviteCode = buildWorkspaceInviteCode({
    inviteId,
    workspaceOwnerId: cleanOwnerId,
    plantSection: resolvedPlant
  });
  const inviteLink = buildWebInviteLink({
    baseUrl,
    workspaceOwnerId: cleanOwnerId,
    recipientEmail: cleanEmail,
    role: resolvedRole,
    inviteId,
    plantSection: resolvedPlant,
    inviteCode
  });
  const firestorePayload = buildWorkspaceInvitePayload(
    {
      workspaceOwnerId: cleanOwnerId,
      workspaceName,
      ownerEmail,
      memberEmail: cleanEmail,
      memberDisplayName,
      role: resolvedRole,
      invitedByEmail: inviterEmail || ownerEmail || cleanOwnerId
    },
    timestampValue
  );
  const shareText = [
    `10K Agri Ops • Plant Workspace Invite`,
    `Workspace: ${workspaceName}`,
    `Role: ${resolvedRole}`,
    `Google Email: ${cleanEmail}`,
    `Invite Code: ${inviteCode}`,
    `Invite Link: ${inviteLink}`
  ].join("\n");

  return {
    inviteId,
    workspaceOwnerId: cleanOwnerId,
    workspaceName,
    plantSection: resolvedPlant,
    memberEmail: cleanEmail,
    memberDisplayName: firestorePayload.memberDisplayName,
    role: resolvedRole,
    inviteCode,
    inviteLink,
    shareText,
    firestorePayload
  };
}

export function findMatchingInviteByCodeOrLink(invites = [], rawInput = "") {
  const trimmed = String(rawInput || "").trim();
  if (!trimmed) return null;

  let queryInviteId = "";
  let queryCode = "";
  let queryPlant = "";
  if (trimmed.includes("://") || trimmed.includes("?") || trimmed.includes("invite=") || trimmed.includes("code=")) {
    const searchPart = trimmed.includes("?") ? trimmed.slice(trimmed.indexOf("?")) : `?${trimmed}`;
    const parsed = parseInviteQueryParams(searchPart);
    queryInviteId = parsed.inviteId;
    queryCode = parsed.inviteCode;
    queryPlant = parsed.plant;
  } else if (trimmed.startsWith("inv_")) {
    queryInviteId = trimmed;
  } else {
    queryCode = trimmed.toUpperCase().replace(/\s+/g, "");
  }

  for (const inv of invites) {
    if (!inv || !inv.id) continue;
    const invPlant = extractPlantFromWorkspaceName(inv.workspaceName);
    const invCode = buildWorkspaceInviteCode({
      inviteId: inv.id,
      workspaceOwnerId: inv.workspaceOwnerId,
      plantSection: invPlant
    });
    const genericCode = buildWorkspaceInviteCode({
      inviteId: inv.id,
      workspaceOwnerId: inv.workspaceOwnerId,
      plantSection: "ALL"
    });
    const matchesId = Boolean(queryInviteId && inv.id === queryInviteId);
    const matchesCode = Boolean(
      queryCode &&
        (invCode === queryCode ||
          genericCode === queryCode ||
          invCode.endsWith(`-${queryCode}`))
    );
    if (matchesId || matchesCode) {
      return {
        invite: inv,
        plantSection: normalizePlantSectionTarget(queryPlant || invPlant)
      };
    }
  }
  return null;
}

export function buildGmailWebComposeUrl({ to, subject, body }) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: String(to || "").trim().toLowerCase(),
    su: String(subject || ""),
    body: String(body || "")
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function effectiveDispatchWeightKg(dispatch) {
  if (!dispatch) return 0;
  const total = Number(dispatch.totalWeightKg || 0);
  if (dispatch.returnConfirmed && Number(dispatch.returnedWeightKg || 0) > 0) {
    return Math.max(0, total - Number(dispatch.returnedWeightKg || 0));
  }
  return total;
}

export function resolvedDispatchStatus(dispatch) {
  if (!dispatch) return "Delivered";
  if (dispatch.isHeld || String(dispatch.dispatchStatus || "").toLowerCase() === "held") return "Held";
  if ((dispatch.hasReturn && dispatch.returnConfirmed) || String(dispatch.dispatchStatus || "").toLowerCase() === "returned") {
    return "Returned";
  }
  return "Delivered";
}

export function computeSkuSummaries({
  skus = [],
  batches = [],
  dispatches = [],
  orders = [],
  reprocessItems = [],
  lookbackDays = 14,
  globalSafetyBufferPct = null
}) {
  const safeLookback = Math.max(1, Number(lookbackDays || 14));
  const allDates = [
    ...dispatches.map((d) => d.date).filter(isValidIsoDateStr),
    ...batches.map((b) => b.date).filter(isValidIsoDateStr)
  ].sort();
  const refDateStr = allDates.length ? allDates[allDates.length - 1] : todayIsoDate();
  const lookbackStartStr = addDaysIsoDate(refDateStr, -(safeLookback - 1));

  return skus.map((sku) => {
    const skuKey = String(sku.productName || "").trim().toLowerCase();
    const skuBatches = batches.filter((b) => String(b.productName || "").trim().toLowerCase() === skuKey);
    const skuDispatches = dispatches.filter((d) => String(d.productName || "").trim().toLowerCase() === skuKey);
    const skuReprocess = reprocessItems.filter((r) => String(r.productName || "").trim().toLowerCase() === skuKey);
    const skuOpenOrders = orders.filter(
      (o) =>
        String(o.productName || "").trim().toLowerCase() === skuKey &&
        (o.status === "Open" || o.status === "Partially Dispatched")
    );

    const openingStockKg = Number(sku.openingStockKg || 0);
    const recoveredKg = skuBatches.reduce((sum, b) => sum + Number(b.actualRecoveredKg || 0), 0);
    const dispatchedKg = skuDispatches.reduce((sum, d) => sum + effectiveDispatchWeightKg(d), 0);

    const isDamaged = (r) => !r.flaggedToInventory && String(r.status || "").toLowerCase() === "damaged";
    const isPending = (r) => !r.flaggedToInventory && !isDamaged(r);
    const effReprocessedKg = (r) =>
      !r.flaggedToInventory ? 0 : Number(r.reprocessedWeightKg || 0) > 0 ? Number(r.reprocessedWeightKg) : Number(r.returnedWeightKg || 0);
    const effReprocessedBags = (r) =>
      !r.flaggedToInventory ? 0 : Number(r.reprocessedBags || 0) > 0 ? Number(r.reprocessedBags) : Number(r.returnedBags || 0);

    const pendingReprocessKg = skuReprocess.filter(isPending).reduce((s, r) => s + Number(r.returnedWeightKg || 0), 0);
    const pendingReprocessBags = skuReprocess.filter(isPending).reduce((s, r) => s + Number(r.returnedBags || 0), 0);
    const pendingFastActionCount = skuReprocess.filter((r) => isPending(r) && r.fastActionNeeded).length;
    const damagedReprocessKg = skuReprocess.filter(isDamaged).reduce((s, r) => s + Number(r.returnedWeightKg || 0), 0);
    const reprocessedKg = skuReprocess.filter((r) => r.flaggedToInventory).reduce((s, r) => s + effReprocessedKg(r), 0);
    const reprocessedBags = skuReprocess.filter((r) => r.flaggedToInventory).reduce((s, r) => s + effReprocessedBags(r), 0);

    const nonRestoredLinkedQuarantineKg = skuReprocess
      .filter((r) => !r.flaggedToInventory && String(r.sourceDispatchId || "").trim() !== "")
      .reduce((sum, r) => sum + Number(r.returnedWeightKg || 0), 0);
    const flaggedLinkedDeltaKg = skuReprocess
      .filter((r) => r.flaggedToInventory && String(r.sourceDispatchId || "").trim() !== "")
      .reduce((sum, r) => sum + (effReprocessedKg(r) - Number(r.returnedWeightKg || 0)), 0);
    const flaggedManualAddKg = skuReprocess
      .filter((r) => r.flaggedToInventory && String(r.sourceDispatchId || "").trim() === "")
      .reduce((sum, r) => sum + effReprocessedKg(r), 0);

    const availableStockKg =
      openingStockKg +
      recoveredKg -
      dispatchedKg -
      nonRestoredLinkedQuarantineKg +
      flaggedLinkedDeltaKg +
      flaggedManualAddKg;

    const bagWeightKg = Math.max(0.1, Number(sku.standardBagWeightKg || 25));
    const availableBags = availableStockKg / bagWeightKg;
    const recentDispatchedKg = skuDispatches
      .filter((d) => d.date && d.date >= lookbackStartStr && d.date <= refDateStr)
      .reduce((sum, d) => sum + effectiveDispatchWeightKg(d), 0);
    const avgDailyDispatchKg = recentDispatchedKg / safeLookback;
    const daysOfCover = avgDailyDispatchKg > 0 ? Math.max(0, availableStockKg) / avgDailyDispatchKg : Infinity;

    const openOrdersKg = skuOpenOrders.reduce(
      (sum, o) => sum + Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0)),
      0
    );
    const bufferPct = globalSafetyBufferPct !== null && globalSafetyBufferPct !== undefined
      ? Number(globalSafetyBufferPct)
      : Number(sku.safetyBufferPct || 0);
    const demandBasis = Math.max(openOrdersKg, avgDailyDispatchKg * 3);
    const safetyBufferKg = demandBasis * (bufferPct / 100);
    const netProductionNeededKg = Math.max(0, openOrdersKg + safetyBufferKg - availableStockKg);
    const suggestedBags = netProductionNeededKg > 0 ? Math.ceil(netProductionNeededKg / bagWeightKg) : 0;

    const totalExpected = skuBatches.reduce((sum, b) => sum + Number(b.expectedWeightKg || 0), 0);
    const avgRecoveryPct = totalExpected > 0 ? (recoveredKg / totalExpected) * 100 : 100;

    let status = "Healthy";
    if (availableStockKg <= 0 || availableStockKg < openOrdersKg || (avgDailyDispatchKg > 0 && daysOfCover < 3)) {
      status = "Critical";
    } else if (netProductionNeededKg > 0 || (avgDailyDispatchKg > 0 && daysOfCover < 7)) {
      status = "Low Watch";
    }

    let recommendedPriority = null;
    if (status === "Critical") recommendedPriority = "Urgent";
    else if (openOrdersKg > availableStockKg) recommendedPriority = "Order-Driven";
    else if (netProductionNeededKg > 0) recommendedPriority = "Buffer Top-Up";

    return {
      sku,
      openingStockKg,
      recoveredKg,
      dispatchedKg,
      availableStockKg,
      availableBags,
      avgDailyDispatchKg,
      daysOfCover,
      openOrdersKg,
      safetyBufferKg,
      netProductionNeededKg,
      suggestedBags,
      avgRecoveryPct,
      recommendedPriority,
      status,
      pendingReprocessKg,
      pendingReprocessBags,
      pendingFastActionCount,
      reprocessedKg,
      reprocessedBags,
      damagedReprocessKg
    };
  }).sort((a, b) => {
    const rank = (p) => (p === "Urgent" ? 0 : p === "Order-Driven" ? 1 : p === "Buffer Top-Up" ? 2 : 99);
    const rDiff = rank(a.recommendedPriority) - rank(b.recommendedPriority);
    if (rDiff !== 0) return rDiff;
    if (b.netProductionNeededKg !== a.netProductionNeededKg) return b.netProductionNeededKg - a.netProductionNeededKg;
    return String(a.sku.productName || "").localeCompare(String(b.sku.productName || ""));
  });
}

export function computeKpis({ summaries = [], orders = [], dispatches = [], batches = [], rawMaterials = [], schedules = [] }) {
  const totalStockKg = summaries.reduce((sum, s) => sum + Math.max(0, s.availableStockKg), 0);
  const totalBags = summaries.reduce((sum, s) => sum + Math.max(0, s.availableBags), 0);
  const criticalSkus = summaries.filter((s) => s.status === "Critical").length;
  const openOrders = orders.filter((o) => o.status === "Open" || o.status === "Partially Dispatched");
  const openOrderKg = openOrders.reduce(
    (sum, o) => sum + Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0)),
    0
  );
  const totalDispatchedKg = dispatches.reduce((sum, d) => sum + effectiveDispatchWeightKg(d), 0);
  const totalProducedKg = batches.reduce((sum, b) => sum + Number(b.actualRecoveredKg || 0), 0);
  const totalExpectedKg = batches.reduce((sum, b) => sum + Number(b.expectedWeightKg || 0), 0);
  const avgRecoveryPct = totalExpectedKg > 0 ? (totalProducedKg / totalExpectedKg) * 100 : 100;
  const lowRawMaterials = rawMaterials.filter(
    (m) => Number(m.currentStockKg || 0) <= Number(m.reorderThresholdKg || 0)
  ).length;
  const activeSchedules = schedules.filter(
    (s) => s.status === "Scheduled" || s.status === "In Progress"
  ).length;

  return {
    totalStockKg,
    totalBags,
    criticalSkus,
    openOrdersCount: openOrders.length,
    openOrderKg,
    totalDispatchedKg,
    totalProducedKg,
    avgRecoveryPct,
    lowRawMaterials,
    activeSchedules
  };
}

export function computeRawMaterialForecasts({
  materials = [],
  batches = [],
  schedules = [],
  boms = [],
  lookbackDays = 14,
  demandMultiplier = 1.0,
  includeScheduledDemand = false,
  leadTimeOverrideDays = null
}) {
  if (!materials.length) return [];
  const safeLookback = Math.min(90, Math.max(1, Number(lookbackDays || 14)));
  const safeMultiplier = Math.min(3.0, Math.max(0.25, Number(demandMultiplier || 1.0)));
  const todayStr = todayIsoDate();
  const batchDates = batches.map((b) => b.date).filter(isValidIsoDateStr).sort();
  const refEndStr = batchDates.length ? batchDates[batchDates.length - 1] : todayStr;
  const lookbackStartStr = addDaysIsoDate(refEndStr, -(safeLookback - 1));

  const recentBatches = batches.filter((b) => isValidIsoDateStr(b.date) && b.date >= lookbackStartStr && b.date <= refEndStr);
  const effectiveBatches = recentBatches.length ? recentBatches : batches;
  let effectiveSpanDays = safeLookback;
  if (!recentBatches.length && batchDates.length) {
    const startMs = new Date(`${batchDates[0]}T00:00:00Z`).getTime();
    const endMs = new Date(`${batchDates[batchDates.length - 1]}T00:00:00Z`).getTime();
    effectiveSpanDays = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
  }

  const bomByProdLower = new Map();
  for (const bom of boms) {
    bomByProdLower.set(String(bom.productName || "").trim().toLowerCase(), bom);
  }
  const activeSchedules = includeScheduledDemand
    ? schedules.filter((s) => s.status === "Scheduled" || s.status === "In Progress")
    : [];

  return materials
    .map((mat) => {
      const fallbackShare = Math.min(1, Math.max(0.0001, Number(mat.usageSharePct || 10) / 100));
      const shareForProduct = (productName) => {
        const bom = bomByProdLower.get(String(productName || "").trim().toLowerCase());
        if (!bom || !Array.isArray(bom.lines) || !bom.lines.length) return fallbackShare;
        const matchedLine = bom.lines.find(
          (line) =>
            (mat.id && line.materialId === mat.id) ||
            String(line.materialName || "").trim().toLowerCase() === String(mat.name || "").trim().toLowerCase()
        );
        return matchedLine ? Math.min(1, Math.max(0, Number(matchedLine.inclusionPct || 0) / 100)) : 0;
      };

      const recentConsumedKg = effectiveBatches.reduce((sum, b) => {
        const feedKg = Math.max(0, Math.max(Number(b.expectedWeightKg || 0), Number(b.actualRecoveredKg || 0)));
        return sum + feedKg * shareForProduct(b.productName);
      }, 0);

      const historicalAvgDailyKg = effectiveSpanDays > 0 ? recentConsumedKg / effectiveSpanDays : 0;
      const scheduledDemandKg = activeSchedules.reduce(
        (sum, s) => sum + Math.max(0, Number(s.expectedWeightKg || 0)) * shareForProduct(s.productName),
        0
      );
      const scheduledDailyAddKg = includeScheduledDemand && scheduledDemandKg > 0 ? scheduledDemandKg / 7 : 0;
      const simulatedAvgDailyKg = historicalAvgDailyKg * safeMultiplier + scheduledDailyAddKg;

      const effectiveLead = Math.min(60, Math.max(1, Number(leadTimeOverrideDays || mat.leadTimeDays || 3)));
      const totalWatchDays = effectiveLead + Math.max(0, Number(mat.safetyDays || 0));
      const currentStock = Number(mat.currentStockKg || 0);
      const reorderThreshold = Number(mat.reorderThresholdKg || 0);
      const netAfterSched = includeScheduledDemand ? Math.max(0, currentStock - scheduledDemandKg) : Math.max(0, currentStock);

      const daysUntilRunOut = simulatedAvgDailyKg > 0.01 ? Math.max(0, currentStock) / simulatedAvgDailyKg : Infinity;
      const reorderTriggerKg = Math.max(reorderThreshold, simulatedAvgDailyKg * totalWatchDays);
      const targetRestockKg = Math.max(reorderThreshold * 2, simulatedAvgDailyKg * (14 + effectiveLead));
      const recommendedRestockKg = Math.max(0, targetRestockKg - currentStock);

      const isOutOrMin = currentStock <= 0 || currentStock <= reorderThreshold;
      const isCritRunway = Number.isFinite(daysUntilRunOut) && daysUntilRunOut <= effectiveLead;
      const isCritSched = includeScheduledDemand && scheduledDemandKg > currentStock;
      const isWatchRunway = Number.isFinite(daysUntilRunOut) && daysUntilRunOut <= totalWatchDays;
      const isWatchBuffer = currentStock <= reorderTriggerKg * 1.15 && simulatedAvgDailyKg > 0.01;

      let status = "Healthy";
      if (isOutOrMin || isCritRunway || isCritSched) status = "Order Now";
      else if (isWatchRunway || isWatchBuffer || netAfterSched <= reorderThreshold) status = "Running Low";

      let projectedRunOutLabel = "No recent usage";
      if (currentStock <= 0) projectedRunOutLabel = "Out of stock";
      else if (Number.isFinite(daysUntilRunOut)) {
        projectedRunOutLabel = daysUntilRunOut > 180 ? "> 180 days" : `${daysUntilRunOut.toFixed(1)}d left`;
      }

      return {
        material: mat,
        sector: inferMaterialSector(mat),
        movementTag: inferMovementTag(mat),
        historicalAvgDailyKg,
        simulatedAvgDailyKg,
        recentConsumedKg,
        scheduledDemandKg,
        daysUntilRunOut,
        projectedRunOutLabel,
        reorderTriggerKg,
        recommendedRestockKg,
        status
      };
    })
    .sort((a, b) => {
      const rank = (s) => (s === "Order Now" ? 0 : s === "Running Low" ? 1 : 2);
      const r = rank(a.status) - rank(b.status);
      if (r !== 0) return r;
      const da = Number.isFinite(a.daysUntilRunOut) ? a.daysUntilRunOut : Number.MAX_VALUE;
      const db = Number.isFinite(b.daysUntilRunOut) ? b.daysUntilRunOut : Number.MAX_VALUE;
      if (da !== db) return da - db;
      return String(a.material.name || "").localeCompare(String(b.material.name || ""));
    });
}

function firestoreTsToDate(ts) {
  if (!ts) return null;
  if (typeof ts.toDate === "function") return ts.toDate();
  if (ts instanceof Date) return Number.isNaN(ts.getTime()) ? null : ts;
  if (typeof ts.seconds === "number") return new Date(ts.seconds * 1000);
  if (typeof ts === "string" || typeof ts === "number") {
    const parsed = new Date(ts);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function timestampToIsoDate(ts, fallbackDate = "") {
  const d = firestoreTsToDate(ts);
  if (!d) return fallbackDate;
  return todayIsoDate(d);
}

function timestampToTimeLabel(ts) {
  const d = firestoreTsToDate(ts);
  if (!d) return "";
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function computeDailyLogs({
  skus = [],
  batches = [],
  dispatches = [],
  orders = [],
  savedDailyLogs = [],
  todayIso = todayIsoDate()
}) {
  const dateSet = new Set();
  if (isValidIsoDateStr(todayIso)) dateSet.add(todayIso);
  for (const b of batches) {
    if (isValidIsoDateStr(b.date)) dateSet.add(b.date);
    const c = timestampToIsoDate(b.createdAt);
    const u = timestampToIsoDate(b.updatedAt);
    if (isValidIsoDateStr(c)) dateSet.add(c);
    if (isValidIsoDateStr(u)) dateSet.add(u);
  }
  for (const d of dispatches) {
    if (isValidIsoDateStr(d.date)) dateSet.add(d.date);
    const c = timestampToIsoDate(d.createdAt);
    const u = timestampToIsoDate(d.updatedAt);
    if (isValidIsoDateStr(c)) dateSet.add(c);
    if (isValidIsoDateStr(u)) dateSet.add(u);
  }
  for (const o of orders) {
    if (isValidIsoDateStr(o.orderDate)) dateSet.add(o.orderDate);
    if (isValidIsoDateStr(o.dueDate)) dateSet.add(o.dueDate);
    const c = timestampToIsoDate(o.createdAt);
    const u = timestampToIsoDate(o.updatedAt);
    if (isValidIsoDateStr(c)) dateSet.add(c);
    if (isValidIsoDateStr(u)) dateSet.add(u);
  }
  for (const s of skus) {
    const c = timestampToIsoDate(s.createdAt);
    const u = timestampToIsoDate(s.updatedAt);
    if (isValidIsoDateStr(c)) dateSet.add(c);
    if (isValidIsoDateStr(u)) dateSet.add(u);
  }
  for (const sl of savedDailyLogs) {
    if (isValidIsoDateStr(sl?.date)) dateSet.add(sl.date);
  }

  const sortedDates = Array.from(dateSet).sort().reverse();
  const activeOrders = orders.filter((o) => o.status === "Open" || o.status === "Partially Dispatched");

  return sortedDates.map((day) => {
    const isToday = day === todayIso;
    const dayDispatches = dispatches.filter((d) => d.date === day);
    const dispByOrderOnDay = new Map();
    for (const d of dayDispatches) {
      if (!d.linkedOrderId) continue;
      if (!dispByOrderOnDay.has(d.linkedOrderId)) dispByOrderOnDay.set(d.linkedOrderId, []);
      dispByOrderOnDay.get(d.linkedOrderId).push(d);
    }

    const skuRows = skus
      .map((sku) => {
        const key = String(sku.productName || "").trim().toLowerCase();
        const pBatches = batches.filter((b) => String(b.productName || "").trim().toLowerCase() === key);
        const pDisp = dispatches.filter((d) => String(d.productName || "").trim().toLowerCase() === key);
        const cumRec = pBatches
          .filter((b) => isValidIsoDateStr(b.date) && b.date <= day)
          .reduce((s, b) => s + Number(b.actualRecoveredKg || 0), 0);
        const cumDisp = pDisp
          .filter((d) => isValidIsoDateStr(d.date) && d.date <= day)
          .reduce((s, d) => s + effectiveDispatchWeightKg(d), 0);
        const closingStockKg = Number(sku.openingStockKg || 0) + cumRec - cumDisp;
        const bagWt = Math.max(0.1, Number(sku.standardBagWeightKg || 25));
        const dayBatches = pBatches.filter((b) => b.date === day);
        const dayDisp = pDisp.filter((d) => d.date === day);
        const returnedDayKg = dayDisp
          .filter((d) => d.returnConfirmed && Number(d.returnedWeightKg || 0) > 0)
          .reduce((s, d) => s + Number(d.returnedWeightKg || 0), 0);

        const skuUpd = timestampToIsoDate(sku.updatedAt);
        const batchTouched = pBatches.some(
          (b) => timestampToIsoDate(b.updatedAt) === day || timestampToIsoDate(b.createdAt) === day
        );
        const dispTouched = pDisp.some(
          (d) => timestampToIsoDate(d.updatedAt) === day || timestampToIsoDate(d.createdAt) === day
        );
        const editedOnDay = skuUpd === day || batchTouched || dispTouched;
        const touchDates = [
          skuUpd === day ? firestoreTsToDate(sku.updatedAt) : null,
          ...pBatches.map((b) => (timestampToIsoDate(b.updatedAt) === day ? firestoreTsToDate(b.updatedAt) : null)),
          ...pDisp.map((d) => (timestampToIsoDate(d.updatedAt) === day ? firestoreTsToDate(d.updatedAt) : null))
        ].filter(Boolean);
        touchDates.sort((a, b) => b.getTime() - a.getTime());
        const editedTimeLabel = editedOnDay && touchDates[0] ? timestampToTimeLabel(touchDates[0]) : "";

        return {
          sku,
          closingStockKg,
          closingBags: closingStockKg / bagWt,
          producedDayKg: dayBatches.reduce((s, b) => s + Number(b.actualRecoveredKg || 0), 0),
          producedDayBags: dayBatches.reduce((s, b) => s + Number(b.bagsProduced || 0), 0),
          dispatchedDayKg: dayDisp.reduce((s, d) => s + effectiveDispatchWeightKg(d), 0),
          dispatchedDayBags: dayDisp.reduce((s, d) => s + Number(d.bagsDispatched || 0), 0),
          returnedDayKg,
          openOrdersSnapshotKg: activeOrders
            .filter((o) => String(o.productName || "").trim().toLowerCase() === key && (isToday || o.orderDate <= day))
            .reduce((s, o) => s + Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0)), 0),
          editedOnDay,
          editedTimeLabel
        };
      })
      .sort((a, b) => {
        if (Boolean(b.editedOnDay) !== Boolean(a.editedOnDay)) return b.editedOnDay ? 1 : -1;
        const actB = b.dispatchedDayKg + b.producedDayKg;
        const actA = a.dispatchedDayKg + a.producedDayKg;
        if (actB !== actA) return actB - actA;
        const secCmp = String(a.sku.section || "").localeCompare(String(b.sku.section || ""));
        if (secCmp !== 0) return secCmp;
        return String(a.sku.productName || "").localeCompare(String(b.sku.productName || ""));
      });

    const orderRows = orders
      .map((order) => {
        const placedOnDay = order.orderDate === day;
        const dueOnDay = order.dueDate === day;
        const ordUpd = timestampToIsoDate(order.updatedAt);
        const editedOnDay = ordUpd === day;
        const dayOrdDisps = order.id ? dispByOrderOnDay.get(order.id) || [] : [];
        const dispatchedOnDayKg = dayOrdDisps.reduce((s, d) => s + effectiveDispatchWeightKg(d), 0);
        const dispatchedOnDayBags = dayOrdDisps.reduce((s, d) => s + Number(d.bagsDispatched || 0), 0);
        if (!(placedOnDay || dueOnDay || editedOnDay || dayOrdDisps.length > 0)) return null;
        return {
          order,
          placedOnDay,
          dueOnDay,
          editedOnDay,
          editedTimeLabel: editedOnDay ? timestampToTimeLabel(order.updatedAt) : "",
          dispatchedOnDayKg,
          dispatchedOnDayBags
        };
      })
      .filter(Boolean)
      .sort((a, b) => {
        if (Boolean(b.order.priority) !== Boolean(a.order.priority)) return b.order.priority ? 1 : -1;
        if (Boolean(b.editedOnDay) !== Boolean(a.editedOnDay)) return b.editedOnDay ? 1 : -1;
        if (Boolean(b.placedOnDay) !== Boolean(a.placedOnDay)) return b.placedOnDay ? 1 : -1;
        return String(a.order.orderCode || "").localeCompare(String(b.order.orderCode || ""));
      });

    const dayOrders = orderRows.map((r) => r.order);
    return {
      date: day,
      isToday,
      skuRows,
      orderRows,
      dayOrders,
      totalClosingStockKg: skuRows.reduce((s, r) => s + Math.max(0, r.closingStockKg), 0),
      totalClosingBags: skuRows.reduce((s, r) => s + Math.max(0, r.closingBags), 0),
      totalProducedDayKg: skuRows.reduce((s, r) => s + r.producedDayKg, 0),
      totalProducedDayBags: Math.round(skuRows.reduce((s, r) => s + Number(r.producedDayBags || 0), 0)),
      totalDispatchedDayKg: skuRows.reduce((s, r) => s + r.dispatchedDayKg, 0),
      totalDispatchedDayBags: Math.round(skuRows.reduce((s, r) => s + Number(r.dispatchedDayBags || 0), 0)),
      totalReturnedDayKg: skuRows.reduce((s, r) => s + Number(r.returnedDayKg || 0), 0),
      totalOpenOrdersSnapshotKg: skuRows.reduce((s, r) => s + Math.max(0, r.openOrdersSnapshotKg), 0),
      skusEditedCount: skuRows.filter((r) => r.editedOnDay).length,
      ordersEditedCount: orderRows.filter((r) => r.editedOnDay).length,
      ordersPlacedCount: orderRows.filter((r) => r.placedOnDay).length,
      ordersDueCount: orderRows.filter((r) => r.dueOnDay).length,
      linkedDispatchOrdersCount: orderRows.filter((r) => r.dispatchedOnDayKg > 0 || r.dispatchedOnDayBags > 0).length
    };
  });
}

export function computeDailyLogFingerprint(dayLog) {
  if (!dayLog || !dayLog.date) return "";
  const skuSig = (dayLog.skuRows || [])
    .map(
      (r) =>
        `${String(r.sku?.productName || "").slice(0, 18)}:${Math.round(Number(r.closingStockKg || 0))}:${Math.round(Number(r.producedDayKg || 0))}:${Math.round(Number(r.dispatchedDayKg || 0))}`
    )
    .sort()
    .join(",");
  let hash = 2166136261;
  const raw = `${dayLog.date}|${Math.round(Number(dayLog.totalClosingStockKg || 0))}|${Math.round(Number(dayLog.totalProducedDayKg || 0))}|${Math.round(Number(dayLog.totalDispatchedDayKg || 0))}|${Math.round(Number(dayLog.totalOpenOrdersSnapshotKg || 0))}|${(dayLog.orderRows || []).length}|${skuSig}`;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, "0");
  return `${dayLog.date}_${Math.round(Number(dayLog.totalClosingStockKg || 0))}_${(dayLog.orderRows || []).length}_${hex}`.slice(0, 120);
}

export function buildDailyLogCreatePayload(uid, dayLog, meta = {}, serverTimestampValue) {
  const now = new Date();
  const timeLabel =
    String(meta.savedTimeLabel || "").trim().slice(0, 32) ||
    `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
  const skuRows = (dayLog.skuRows || []).slice(0, 200).map((r) => ({
    productName: String(r.sku?.productName || "").trim().slice(0, 120),
    section: String(r.sku?.section || "").trim().slice(0, 40),
    closingStockKg: Number(Math.max(0, Number(r.closingStockKg || 0)).toFixed(2)),
    closingBags: Number(Math.max(0, Number(r.closingBags || 0)).toFixed(2)),
    producedDayKg: Number(Math.max(0, Number(r.producedDayKg || 0)).toFixed(2)),
    producedDayBags: Math.max(0, Math.round(Number(r.producedDayBags || 0))),
    dispatchedDayKg: Number(Math.max(0, Number(r.dispatchedDayKg || 0)).toFixed(2)),
    dispatchedDayBags: Math.max(0, Math.round(Number(r.dispatchedDayBags || 0))),
    openOrdersSnapshotKg: Number(Math.max(0, Number(r.openOrdersSnapshotKg || 0)).toFixed(2)),
    editedOnDay: Boolean(r.editedOnDay)
  }));
  const orderRows = (dayLog.orderRows || []).slice(0, 200).map((r) => ({
    orderCode: String(r.order?.orderCode || "").trim().slice(0, 40),
    customer: String(r.order?.customer || "").trim().slice(0, 120),
    productName: String(r.order?.productName || "").trim().slice(0, 120),
    totalWeightKg: Number(Math.max(0, Number(r.order?.totalWeightKg || 0)).toFixed(2)),
    dispatchedWeightKg: Number(Math.max(0, Number(r.order?.dispatchedWeightKg || 0)).toFixed(2)),
    dispatchedOnDayKg: Number(Math.max(0, Number(r.dispatchedOnDayKg || 0)).toFixed(2)),
    status: String(r.order?.status || "Open").trim().slice(0, 32)
  }));

  return {
    userId: String(uid || "").trim(),
    date: isValidIsoDateStr(dayLog?.date) ? dayLog.date : todayIsoDate(now),
    totalClosingStockKg: Number(Math.max(0, Number(dayLog?.totalClosingStockKg || 0)).toFixed(2)),
    totalClosingBags: Number(Math.max(0, Number(dayLog?.totalClosingBags || 0)).toFixed(2)),
    totalProducedDayKg: Number(Math.max(0, Number(dayLog?.totalProducedDayKg || 0)).toFixed(2)),
    totalProducedDayBags: Math.max(0, Math.round(Number(dayLog?.totalProducedDayBags || 0))),
    totalDispatchedDayKg: Number(Math.max(0, Number(dayLog?.totalDispatchedDayKg || 0)).toFixed(2)),
    totalDispatchedDayBags: Math.max(0, Math.round(Number(dayLog?.totalDispatchedDayBags || 0))),
    totalOpenOrdersSnapshotKg: Number(Math.max(0, Number(dayLog?.totalOpenOrdersSnapshotKg || 0)).toFixed(2)),
    ordersCount: Math.max(0, Math.round((dayLog?.orderRows || []).length)),
    ordersPlacedCount: Math.max(0, Math.round(Number(dayLog?.ordersPlacedCount || 0))),
    ordersDueCount: Math.max(0, Math.round(Number(dayLog?.ordersDueCount || 0))),
    skusCount: Math.max(0, Math.round((dayLog?.skuRows || []).length)),
    skusEditedCount: Math.max(0, Math.round(Number(dayLog?.skusEditedCount || 0))),
    snapshotHash: String(meta.snapshotHash || computeDailyLogFingerprint(dayLog) || "empty").slice(0, 128),
    saveMode: meta.saveMode === "Manual" ? "Manual" : "Auto",
    savedByEmail: String(meta.savedByEmail || "").trim().toLowerCase().slice(0, 160),
    savedTimeLabel: timeLabel,
    skuRows,
    orderRows,
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildDailyLogUpdatePayload(dayLog, meta = {}, serverTimestampValue) {
  const base = buildDailyLogCreatePayload("unused", dayLog, meta, serverTimestampValue);
  delete base.userId;
  delete base.date;
  delete base.createdAt;
  return base;
}

export function buildPlantReport({
  startDate,
  endDate,
  sectionFilter = "ALL",
  includedSections = REPORT_SECTION_OPTIONS,
  skus = [],
  batches = [],
  dispatches = [],
  orders = [],
  schedules = [],
  summaries = []
}) {
  const sDate = startDate <= endDate ? startDate : endDate;
  const eDate = startDate <= endDate ? endDate : startDate;
  const inRange = (d) => isValidIsoDateStr(d) && d >= sDate && d <= eDate;
  const secByProd = new Map(skus.map((s) => [String(s.productName || "").trim().toLowerCase(), s.section]));

  const filteredBatches = batches.filter((b) => inRange(b.date) && (sectionFilter === "ALL" || b.section === sectionFilter));
  const filteredDispatches = dispatches.filter((d) => {
    const sec = d.sourcePlant || secByProd.get(String(d.productName || "").trim().toLowerCase());
    return inRange(d.date) && (sectionFilter === "ALL" || sec === sectionFilter);
  });
  const filteredSchedules = schedules.filter((s) => inRange(s.scheduledDate) && (sectionFilter === "ALL" || s.section === sectionFilter));
  const filteredOrders = orders.filter((o) => {
    const sec = secByProd.get(String(o.productName || "").trim().toLowerCase());
    return (inRange(o.orderDate) || inRange(o.dueDate)) && (sectionFilter === "ALL" || sec === sectionFilter);
  });
  const filteredSummaries = summaries.filter((s) => sectionFilter === "ALL" || s.sku.section === sectionFilter);

  const sectionSummaries = PLANT_SECTIONS.filter((sec) => sectionFilter === "ALL" || sec === sectionFilter).map((sec) => {
    const sb = filteredBatches.filter((b) => b.section === sec);
    const ss = summaries.filter((s) => s.sku.section === sec);
    const exp = sb.reduce((sum, b) => sum + Number(b.expectedWeightKg || 0), 0);
    const rec = sb.reduce((sum, b) => sum + Number(b.actualRecoveredKg || 0), 0);
    return {
      section: sec,
      batches: sb,
      totalBags: sb.reduce((sum, b) => sum + Number(b.bagsProduced || 0), 0),
      totalExpectedKg: exp,
      totalRecoveredKg: rec,
      recoveryPct: exp > 0 ? (rec / exp) * 100 : 100,
      skuCount: ss.length,
      totalAvailableStockKg: ss.reduce((sum, s) => sum + Math.max(0, s.availableStockKg), 0),
      totalAvailableBags: ss.reduce((sum, s) => sum + Math.max(0, s.availableBags), 0)
    };
  });

  const activeOpenOrders = orders.filter((o) => {
    const sec = secByProd.get(String(o.productName || "").trim().toLowerCase());
    return (o.status === "Open" || o.status === "Partially Dispatched") && (sectionFilter === "ALL" || sec === sectionFilter);
  });

  const totalExpectedKg = filteredBatches.reduce((sum, b) => sum + Number(b.expectedWeightKg || 0), 0);
  const totalRecoveredKg = filteredBatches.reduce((sum, b) => sum + Number(b.actualRecoveredKg || 0), 0);
  const activeSchedules = filteredSchedules.filter((s) => s.status === "Scheduled" || s.status === "In Progress");
  const scheduledQueueBags = activeSchedules.reduce((sum, s) => sum + Number(s.targetBags || 0), 0);
  const scheduledCompletedCount = filteredSchedules.filter((s) => s.status === "Completed").length;

  const summaryByProd = new Map(summaries.map((s) => [String(s.sku?.productName || "").trim().toLowerCase(), s]));
  const productRows = skus
    .filter((sku) => sectionFilter === "ALL" || sku.section === sectionFilter)
    .map((sku) => {
      const prodKey = String(sku.productName || "").trim().toLowerCase();
      const pBatches = filteredBatches.filter((b) => String(b.productName || "").trim().toLowerCase() === prodKey);
      const pDispatches = filteredDispatches.filter((d) => String(d.productName || "").trim().toLowerCase() === prodKey);
      const pOrders = orders.filter(
        (o) =>
          String(o.productName || "").trim().toLowerCase() === prodKey &&
          (o.status === "Open" || o.status === "Partially Dispatched")
      );
      const matchedSum = summaryByProd.get(prodKey);
      const bagWt = Math.max(1, Number(sku.standardBagWeightKg || 25));
      return {
        productName: sku.productName,
        section: sku.section,
        producedBags: pBatches.reduce((sum, b) => sum + Number(b.bagsProduced || 0), 0),
        recoveredKg: pBatches.reduce((sum, b) => sum + Number(b.actualRecoveredKg || 0), 0),
        varianceKg: pBatches.reduce((sum, b) => sum + Number(b.varianceKg || 0), 0),
        dispatchedKg: pDispatches.reduce((sum, d) => sum + effectiveDispatchWeightKg(d), 0),
        openOrdersKg: pOrders.reduce((sum, o) => sum + Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0)), 0),
        availableStockKg: matchedSum ? matchedSum.availableStockKg : Number(sku.openingStockKg || 0),
        availableBags: matchedSum ? matchedSum.availableBags : Number(sku.openingStockKg || 0) / bagWt
      };
    });

  return {
    startDate: sDate,
    endDate: eDate,
    isDailyReport: sDate === eDate,
    sectionFilter,
    includedSections: includedSections.length ? includedSections : REPORT_SECTION_OPTIONS,
    sectionSummaries,
    productRows,
    filteredBatches,
    filteredDispatches,
    filteredSchedules,
    filteredOrders,
    filteredSummaries,
    activeOpenOrders,
    totalProducedBags: filteredBatches.reduce((sum, b) => sum + Number(b.bagsProduced || 0), 0),
    totalRecoveredKg,
    avgRecoveryPct: totalExpectedKg > 0 ? (totalRecoveredKg / totalExpectedKg) * 100 : 100,
    totalDispatchedKg: filteredDispatches.reduce((sum, d) => sum + effectiveDispatchWeightKg(d), 0),
    totalOpenOrdersKg: activeOpenOrders.reduce((sum, o) => sum + Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0)), 0),
    totalAvailableStockKg: sectionSummaries.reduce((sum, s) => sum + s.totalAvailableStockKg, 0),
    totalAvailableBags: sectionSummaries.reduce((sum, s) => sum + s.totalAvailableBags, 0),
    scheduledActiveCount: activeSchedules.length,
    scheduledQueueBags,
    scheduledCompletedCount,
    deliveredCount: filteredDispatches.filter((d) => resolvedDispatchStatus(d) === "Delivered").length,
    returnedCount: filteredDispatches.filter((d) => resolvedDispatchStatus(d) === "Returned").length,
    heldCount: filteredDispatches.filter((d) => resolvedDispatchStatus(d) === "Held").length
  };
}

export function buildMessengerSummaryText(report) {
  const period = report.isDailyReport ? `Daily (${report.startDate})` : `${report.startDate} to ${report.endDate}`;
  const inc = new Set(report.includedSections);
  const scopeLabel = report.includedSections.length === REPORT_SECTION_OPTIONS.length
    ? "All Sections"
    : report.includedSections.join(", ");
  const lines = [
    "*10K AGRI FEEDS - BULACAN PLANT*",
    `*${report.isDailyReport ? "DAILY" : "PERIOD"} PLANT SUMMARY REPORT*`,
    `Period: ${period} | Plant: ${report.sectionFilter} | Scope: ${scopeLabel}`,
    "=============================="
  ];
  if (inc.has("Inventory")) {
    lines.push(`Available Stock: ${report.totalAvailableStockKg.toFixed(0)} kg (${report.totalAvailableBags.toFixed(1)} bags) across ${report.filteredSummaries.length} SKUs`);
  }
  if (inc.has("Recovery")) {
    lines.push(`Produced: ${report.totalProducedBags} bags | ${report.totalRecoveredKg.toFixed(0)} kg (${report.avgRecoveryPct.toFixed(2)}% recovery)`);
  }
  if (inc.has("Dispatches")) {
    lines.push(`Dispatched: ${report.totalDispatchedKg.toFixed(0)} kg net (${report.filteredDispatches.length} trips: ${report.deliveredCount} Del, ${report.returnedCount} Ret, ${report.heldCount} Held)`);
  }
  if (inc.has("Orders")) {
    lines.push(`Orders in Period: ${report.filteredOrders.length} | Active Open Orders: ${report.activeOpenOrders.length} (${report.totalOpenOrdersKg.toFixed(0)} kg remaining)`);
  }
  if (inc.has("Schedule")) {
    lines.push(`Scheduled Runs in Period: ${report.filteredSchedules.length} (${report.scheduledActiveCount || 0} active / ${report.scheduledQueueBags || 0} bags, ${report.scheduledCompletedCount || 0} completed)`);
  }
  if ((inc.has("Inventory") || inc.has("Recovery")) && report.sectionSummaries?.length) {
    lines.push("", "*By Plant Section:*");
    for (const s of report.sectionSummaries) {
      const parts = [];
      if (inc.has("Inventory")) parts.push(`Avail ${s.totalAvailableBags.toFixed(1)} b (${s.totalAvailableStockKg.toFixed(0)} kg)`);
      if (inc.has("Recovery")) parts.push(`Prod ${s.totalBags} b (${s.recoveryPct.toFixed(1)}%)`);
      lines.push(`• ${s.section}: ${parts.join(" | ")}`);
    }
  }
  if (inc.has("Dispatches") && report.filteredDispatches.length) {
    lines.push("", "*Dispatches:*");
    for (const d of report.filteredDispatches.slice(0, 8)) {
      lines.push(`• ${d.date} | ${d.drReference} | ${d.customer} | ${effectiveDispatchWeightKg(d).toFixed(0)} kg [${resolvedDispatchStatus(d)}]`);
    }
  }
  if (inc.has("Orders") && (report.filteredOrders.length || report.activeOpenOrders.length)) {
    lines.push("", "*Orders:*");
    const list = report.filteredOrders.length ? report.filteredOrders : report.activeOpenOrders;
    for (const o of list.slice(0, 8)) {
      const rem = Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0));
      lines.push(`• ${o.orderCode} | ${o.customer} | ${o.productName} | Rem ${rem.toFixed(0)} kg [${o.status}]`);
    }
  }
  if (inc.has("Schedule") && report.filteredSchedules.length) {
    lines.push("", "*Schedule Runs:*");
    for (const sch of report.filteredSchedules.slice(0, 8)) {
      lines.push(`• ${sch.scheduledDate} | ${sch.section} | ${sch.productName} (${sch.targetBags}b) [${sch.status}]`);
    }
  }
  return lines.join("\n");
}

export function buildDetailedEmailReportText(report) {
  const period = report.isDailyReport ? `Daily (${report.startDate})` : `${report.startDate} to ${report.endDate}`;
  const inc = new Set(report.includedSections);
  const scopeLabel = report.includedSections.length === REPORT_SECTION_OPTIONS.length
    ? "All Sections"
    : report.includedSections.join(", ");
  const lines = [
    "10K AGRI FEEDS - BULACAN PLANT OPERATIONS REPORT",
    `Period: ${period}`,
    `Plant Filter: ${report.sectionFilter} | Included Sections: ${scopeLabel}`,
    "------------------------------------------------------------"
  ];
  if (inc.has("Inventory")) {
    lines.push(`Finished Stock Available: ${report.totalAvailableStockKg.toFixed(0)} kg (${report.totalAvailableBags.toFixed(1)} bags across ${report.filteredSummaries.length} SKUs)`);
  }
  if (inc.has("Recovery")) {
    lines.push(`Production Batches: ${report.filteredBatches.length} runs | ${report.totalProducedBags} bags | ${report.totalRecoveredKg.toFixed(0)} kg (${report.avgRecoveryPct.toFixed(2)}% recovery)`);
  }
  if (inc.has("Dispatches")) {
    lines.push(`Dispatched Deliveries: ${report.filteredDispatches.length} trips | ${report.totalDispatchedKg.toFixed(0)} kg net (${report.deliveredCount} Delivered, ${report.returnedCount} Returned, ${report.heldCount} Held)`);
  }
  if (inc.has("Orders")) {
    lines.push(`Orders in Period: ${report.filteredOrders.length} | Active Open Orders: ${report.activeOpenOrders.length} orders (${report.totalOpenOrdersKg.toFixed(0)} kg remaining)`);
  }
  if (inc.has("Schedule")) {
    lines.push(`Scheduled Runs: ${report.filteredSchedules.length} (${report.scheduledActiveCount || 0} active / ${report.scheduledQueueBags || 0} bags, ${report.scheduledCompletedCount || 0} completed)`);
  }

  if ((inc.has("Inventory") || inc.has("Recovery")) && report.sectionSummaries?.length) {
    lines.push("", "PLANT SECTION BREAKDOWN:");
    for (const s of report.sectionSummaries) {
      const parts = [];
      if (inc.has("Inventory")) parts.push(`Avail ${s.totalAvailableBags.toFixed(1)} b (${s.totalAvailableStockKg.toFixed(0)} kg)`);
      if (inc.has("Recovery")) parts.push(`Produced ${s.totalBags} b (${s.totalRecoveredKg.toFixed(0)} kg, ${s.recoveryPct.toFixed(1)}%)`);
      lines.push(`- ${s.section} (${s.skuCount} SKUs): ${parts.join(" | ")}`);
    }
  }

  if (inc.has("Inventory") && report.filteredSummaries.length) {
    lines.push("", "INVENTORY SKU BALANCE:");
    for (const row of report.filteredSummaries.slice(0, 30)) {
      lines.push(`- [${row.sku.section}] ${row.sku.productName}: Avail ${row.availableBags.toFixed(1)} b (${row.availableStockKg.toFixed(0)} kg) | OpenOrd ${row.openOrdersKg.toFixed(0)} kg | ${row.status}`);
    }
  }

  if (inc.has("Recovery") && report.filteredBatches.length) {
    lines.push("", "PRODUCTION RECOVERY BATCHES:");
    for (const b of report.filteredBatches.slice(0, 25)) {
      lines.push(`- ${b.date} | ${b.section} | ${b.productName} | ${b.bagsProduced} b | Rec ${Number(b.actualRecoveredKg || 0).toFixed(0)} kg (${Number(b.recoveryPct || 100).toFixed(1)}%)`);
    }
  }

  if (inc.has("Dispatches") && report.filteredDispatches.length) {
    lines.push("", "DISPATCHES IN PERIOD:");
    for (const d of report.filteredDispatches.slice(0, 25)) {
      lines.push(`- ${d.date} | ${d.drReference} | ${d.customer} | ${d.productName} | ${d.bagsDispatched} bags (${effectiveDispatchWeightKg(d).toFixed(0)} kg net) | ${resolvedDispatchStatus(d)}`);
    }
  }

  if (inc.has("Schedule") && report.filteredSchedules.length) {
    lines.push("", "SCHEDULED MILLING RUNS:");
    for (const sch of report.filteredSchedules.slice(0, 25)) {
      lines.push(`- ${sch.scheduledDate} | ${sch.section} | ${sch.productName} | ${sch.targetBags} bags (${Number(sch.expectedWeightKg || 0).toFixed(0)} kg) | ${sch.priority} | ${sch.status}`);
    }
  }

  if (inc.has("Orders") && (report.filteredOrders.length || report.activeOpenOrders.length)) {
    if (report.filteredOrders.length) {
      lines.push("", "ORDERS IN PERIOD:");
      for (const o of report.filteredOrders.slice(0, 25)) {
        lines.push(`- ${o.orderCode} | ${o.customer} | ${o.productName} | ${o.orderedBags} b (${Number(o.totalWeightKg || 0).toFixed(0)} kg) | Due ${o.dueDate} | ${o.status}`);
      }
    }
    if (report.activeOpenOrders.length) {
      lines.push("", "ACTIVE OPEN ORDERS:");
      for (const o of report.activeOpenOrders.slice(0, 25)) {
        const rem = Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0));
        lines.push(`- ${o.orderCode} | ${o.customer} | ${o.productName} | ${rem.toFixed(0)} kg left | Due ${o.dueDate} | ${o.status}`);
      }
    }
  }

  lines.push("", "Generated from FeedMill Ops Web Portal.");
  return lines.join("\n");
}

export function buildPlantReportCsv(report) {
  const inc = new Set(report.includedSections);
  const rows = [];
  const pushHeader = (cols) => rows.push(cols);

  pushHeader(["10K AGRI FEEDS - BULACAN PLANT REPORT", report.isDailyReport ? report.startDate : `${report.startDate} to ${report.endDate}`, `Plant: ${report.sectionFilter}`, `Scope: ${report.includedSections.join(", ")}`]);
  rows.push([]);

  if (inc.has("Inventory") || inc.has("Recovery")) {
    pushHeader(["PLANT SECTION SUMMARY"]);
    pushHeader(["Plant Section", "SKUs", "Available Bags", "Available Kg", "Produced Bags", "Recovered Kg", "Recovery %"]);
    for (const s of report.sectionSummaries) {
      rows.push([
        s.section,
        s.skuCount,
        s.totalAvailableBags.toFixed(1),
        s.totalAvailableStockKg.toFixed(1),
        s.totalBags,
        s.totalRecoveredKg.toFixed(1),
        s.recoveryPct.toFixed(2)
      ]);
    }
    rows.push([]);
  }

  if (inc.has("Inventory")) {
    pushHeader(["INVENTORY SKU DETAILS"]);
    pushHeader(["Product", "Section", "Available Bags", "Available Kg", "Produced Kg", "Dispatched Kg", "Open Orders Kg", "Need to Mill Kg", "Status"]);
    for (const r of report.filteredSummaries) {
      rows.push([
        r.sku.productName,
        r.sku.section,
        r.availableBags.toFixed(1),
        r.availableStockKg.toFixed(1),
        r.recoveredKg.toFixed(1),
        r.dispatchedKg.toFixed(1),
        r.openOrdersKg.toFixed(1),
        r.netProductionNeededKg.toFixed(1),
        r.status
      ]);
    }
    rows.push([]);
  }

  if (inc.has("Orders")) {
    pushHeader(["CUSTOMER ORDERS IN PERIOD"]);
    pushHeader(["Order Code", "Order Date", "Due Date", "Customer", "Product", "Ordered Bags", "Total Kg", "Dispatched Kg", "Remaining Kg", "Status"]);
    const orderRows = report.filteredOrders.length ? report.filteredOrders : report.activeOpenOrders;
    for (const o of orderRows) {
      const rem = Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0));
      rows.push([
        o.orderCode,
        o.orderDate || "",
        o.dueDate || "",
        o.customer,
        o.productName,
        o.orderedBags,
        Number(o.totalWeightKg || 0).toFixed(1),
        Number(o.dispatchedWeightKg || 0).toFixed(1),
        rem.toFixed(1),
        o.status
      ]);
    }
    rows.push([]);
  }

  if (inc.has("Schedule")) {
    pushHeader(["SCHEDULED PRODUCTION RUNS"]);
    pushHeader(["Scheduled Date", "Section", "Product", "Target Bags", "Expected Kg", "Priority", "Linked Order", "Status", "Remarks"]);
    for (const sch of report.filteredSchedules) {
      rows.push([
        sch.scheduledDate,
        sch.section,
        sch.productName,
        sch.targetBags,
        Number(sch.expectedWeightKg || 0).toFixed(1),
        sch.priority,
        sch.linkedOrderCode || "",
        sch.status,
        sch.lineRemarks || ""
      ]);
    }
    rows.push([]);
  }

  if (inc.has("Dispatches")) {
    pushHeader(["DISPATCHES IN PERIOD"]);
    pushHeader(["Date", "DR Reference", "Customer", "Product", "Source Plant", "Bags", "Net Weight Kg", "Driver", "Truck", "Status"]);
    for (const d of report.filteredDispatches) {
      rows.push([
        d.date,
        d.drReference,
        d.customer,
        d.productName,
        d.sourcePlant || "",
        d.bagsDispatched,
        effectiveDispatchWeightKg(d).toFixed(1),
        d.driverName || "",
        d.truckNumber || "",
        resolvedDispatchStatus(d)
      ]);
    }
    rows.push([]);
  }

  if (inc.has("Recovery")) {
    pushHeader(["PRODUCTION RECOVERY BATCHES"]);
    pushHeader(["Date", "Section", "Product", "Bags", "Expected Kg", "Recovered Kg", "Recovery %", "Remarks"]);
    for (const b of report.filteredBatches) {
      rows.push([
        b.date,
        b.section,
        b.productName,
        b.bagsProduced,
        Number(b.expectedWeightKg || 0).toFixed(1),
        Number(b.actualRecoveredKg || 0).toFixed(1),
        Number(b.recoveryPct || 100).toFixed(2),
        b.remarks || ""
      ]);
    }
    rows.push([]);
  }

  return rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(",")).join("\n");
}

export function buildDailyLogMessengerText(dayLog, sectionFilter = "ALL") {
  if (!dayLog) return "No daily plant log data available.";
  const rows = (dayLog.skuRows || []).filter(
    (r) => sectionFilter === "ALL" || r.sku.section === sectionFilter
  );
  const lines = [
    "*10K AGRI FEEDS - DAILY PLANT LOG*",
    `Date: ${dayLog.date}${dayLog.isToday ? " (Today)" : ""} | Plant: ${sectionFilter}`,
    "==============================",
    `Closing Stock: ${Number(dayLog.totalClosingStockKg || 0).toFixed(0)} kg`,
    `Produced Today: ${Number(dayLog.totalProducedDayKg || 0).toFixed(0)} kg`,
    `Dispatched Today: ${Number(dayLog.totalDispatchedDayKg || 0).toFixed(0)} kg`,
    `Orders on Date: ${(dayLog.dayOrders || []).length}`,
    "",
    "*Active SKU Movements:*"
  ];
  const moved = rows.filter((r) => r.producedDayKg > 0 || r.dispatchedDayKg > 0 || r.openOrdersSnapshotKg > 0);
  const list = moved.length ? moved : rows.slice(0, 10);
  for (const r of list.slice(0, 15)) {
    lines.push(`• ${r.sku.productName}: Stock ${r.closingBags.toFixed(1)} b | Prod ${r.producedDayBags} b | Disp ${r.dispatchedDayBags} b`);
  }
  return lines.join("\n");
}

export function buildDailyLogCsv(dayLog, sectionFilter = "ALL") {
  if (!dayLog) return buildCsvReport(["Notice"], [["No daily plant log data available."]]);
  const rows = (dayLog.skuRows || []).filter(
    (r) => sectionFilter === "ALL" || r.sku?.section === sectionFilter
  );
  const headers = ["Date", "Product", "Plant Section", "Produced Bags", "Produced Kg", "Dispatched Bags", "Dispatched Kg", "Closing Bags", "Closing Stock Kg", "Open Orders Kg"];
  const data = rows.map((r) => [
    dayLog.date,
    r.sku?.productName || "",
    r.sku?.section || "",
    r.producedDayBags || 0,
    Number(r.producedDayKg || 0).toFixed(1),
    r.dispatchedDayBags || 0,
    Number(r.dispatchedDayKg || 0).toFixed(1),
    Number(r.closingBags || 0).toFixed(1),
    Number(r.closingStockKg || 0).toFixed(1),
    Number(r.openOrdersSnapshotKg || 0).toFixed(1)
  ]);
  return buildCsvReport(headers, data);
}

export function buildMailtoUrl({ to = "", subject = "", body = "" }) {
  const cleanTo = String(to || "").trim();
  const params = new URLSearchParams({
    subject: String(subject || ""),
    body: String(body || "")
  });
  return `mailto:${encodeURIComponent(cleanTo)}?${params.toString().replace(/\+/g, "%20")}`;
}

// =========================================================================
// FIRESTORE PAYLOAD BUILDERS (MATCHING firestore.rules 100%)
// =========================================================================

export function buildSkuCreatePayload(uid, input, serverTimestampValue) {
  return {
    userId: String(uid).trim(),
    productName: String(input.productName || "").trim().slice(0, 120),
    section: PLANT_SECTIONS.includes(input.section) ? input.section : PLANT_SECTIONS[0],
    openingStockKg: Math.max(0, Number(input.openingStockKg || 0)),
    standardBagWeightKg: Math.max(0.1, Number(input.standardBagWeightKg || 25)),
    targetRecoveryPct: Math.min(120, Math.max(1, Number(input.targetRecoveryPct || 99.5))),
    safetyBufferPct: Math.min(200, Math.max(0, Number(input.safetyBufferPct || 15))),
    defaultRemarks: String(input.defaultRemarks || "MIXING/CONVEYOR").trim().slice(0, 120),
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildSkuUpdatePayload(input, serverTimestampValue) {
  return {
    productName: String(input.productName || "").trim().slice(0, 120),
    section: PLANT_SECTIONS.includes(input.section) ? input.section : PLANT_SECTIONS[0],
    openingStockKg: Math.max(0, Number(input.openingStockKg || 0)),
    standardBagWeightKg: Math.max(0.1, Number(input.standardBagWeightKg || 25)),
    targetRecoveryPct: Math.min(120, Math.max(1, Number(input.targetRecoveryPct || 99.5))),
    safetyBufferPct: Math.min(200, Math.max(0, Number(input.safetyBufferPct || 15))),
    defaultRemarks: String(input.defaultRemarks || "").trim().slice(0, 120),
    updatedAt: serverTimestampValue
  };
}

export function buildOrderCreatePayload(uid, input, serverTimestampValue) {
  const bags = Math.max(1, Math.round(Number(input.orderedBags || 1)));
  const bagWeightKg = Math.max(0.1, Number(input.bagWeightKg || 25));
  const totalWeightKg = Number((bags * bagWeightKg).toFixed(2));
  const dispatchedWeightKg = Math.max(0, Math.min(totalWeightKg, Number(input.dispatchedWeightKg || 0)));
  const validStatuses = ["Open", "Partially Dispatched", "Fulfilled", "Cancelled"];
  return {
    userId: String(uid).trim(),
    orderCode: String(input.orderCode || `ORD-${Date.now().toString().slice(-6)}`).trim().slice(0, 40),
    orderDate: String(input.orderDate || todayIsoDate()),
    dueDate: String(input.dueDate || input.orderDate || todayIsoDate()),
    productName: String(input.productName || "").trim().slice(0, 120),
    orderedBags: bags,
    bagWeightKg,
    totalWeightKg,
    dispatchedWeightKg,
    customer: String(input.customer || "").trim().slice(0, 120),
    status: validStatuses.includes(input.status) ? input.status : "Open",
    priority: Boolean(input.priority),
    rushOrder: Boolean(input.rushOrder),
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildOrderUpdatePayload(input, existingDispatchedKg, serverTimestampValue) {
  const bags = Math.max(1, Math.round(Number(input.orderedBags || 1)));
  const bagWeightKg = Math.max(0.1, Number(input.bagWeightKg || 25));
  const totalWeightKg = Number((bags * bagWeightKg).toFixed(2));
  const dispKg = Number(existingDispatchedKg || 0);
  let status = input.status;
  if (!["Open", "Partially Dispatched", "Fulfilled", "Cancelled"].includes(status)) {
    status = dispKg >= totalWeightKg - 0.01 ? "Fulfilled" : dispKg > 0 ? "Partially Dispatched" : "Open";
  }
  return {
    dueDate: String(input.dueDate || todayIsoDate()),
    orderedBags: bags,
    bagWeightKg,
    totalWeightKg,
    customer: String(input.customer || "").trim().slice(0, 120),
    priority: Boolean(input.priority),
    rushOrder: Boolean(input.rushOrder),
    status,
    updatedAt: serverTimestampValue
  };
}

export function buildRushOrderCode(drReference) {
  const cleanDr = (String(drReference || "DISP").trim() || "DISP").replace(/\s+/g, "-");
  return `RUSH-${cleanDr.slice(0, 35)}`.slice(0, 40);
}

export function buildDispatchCreatePayload(uid, input, serverTimestampValue) {
  const bags = Math.max(1, Math.round(Number(input.bagsDispatched || 1)));
  const bagWeightKg = Math.max(0.1, Number(input.bagWeightKg || 25));
  const totalWeightKg = Number((bags * bagWeightKg).toFixed(2));
  const sourcePlant = PLANT_SECTIONS.includes(input.sourcePlant) ? input.sourcePlant : "";
  const isHeld = Boolean(input.isHeld);
  const returnConfirmed = Boolean(input.returnConfirmed);
  const hasReturn = Boolean(input.hasReturn || returnConfirmed);
  const returnedBags = returnConfirmed ? Math.min(bags, Math.max(1, Math.round(Number(input.returnedBags || 1)))) : 0;
  const returnedWeightKg = returnConfirmed
    ? Math.min(totalWeightKg, Math.max(0, Number(input.returnedWeightKg || returnedBags * bagWeightKg)))
    : 0;
  const dispatchStatus = isHeld ? "Held" : returnConfirmed ? "Returned" : "Delivered";

  return {
    userId: String(uid).trim(),
    date: String(input.date || todayIsoDate()),
    productName: String(input.productName || "").trim().slice(0, 120),
    bagsDispatched: bags,
    bagWeightKg,
    totalWeightKg,
    drReference: String(input.drReference || "").trim().slice(0, 80),
    customer: String(input.customer || "").trim().slice(0, 120),
    linkedOrderId: String(input.linkedOrderId || "").trim().slice(0, 128),
    sourcePlant,
    driverName: String(input.driverName || "").trim().slice(0, 120),
    truckNumber: String(input.truckNumber || "").trim().slice(0, 40),
    helperName: String(input.helperName || "").trim().slice(0, 120),
    remarks: String(input.remarks || "").trim().slice(0, 300),
    dispatchStatus,
    hasReturn,
    returnConfirmed,
    returnedBags,
    returnedWeightKg: Number(returnedWeightKg.toFixed(2)),
    returnReason: returnConfirmed ? (String(input.returnReason || "Quantity Variance").trim().slice(0, 120) || "Other") : "",
    isHeld,
    heldRemarks: isHeld ? (String(input.heldRemarks || "Held at gate").trim().slice(0, 300) || "Held") : "",
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildDispatchUpdatePayload(input, serverTimestampValue) {
  const base = buildDispatchCreatePayload("unused", input, serverTimestampValue);
  delete base.userId;
  delete base.createdAt;
  return base;
}

export function buildBatchCreatePayload(uid, input, serverTimestampValue) {
  const bags = Math.max(1, Math.round(Number(input.bagsProduced || 1)));
  const bagWeightKg = Math.max(0.1, Number(input.bagWeightKg || 25));
  const expectedWeightKg = Number((bags * bagWeightKg).toFixed(2));
  const actualRecoveredKg = Math.max(0.1, Number(input.actualRecoveredKg || expectedWeightKg));
  const varianceKg = Number(Math.min(5000000, Math.max(-5000000, actualRecoveredKg - expectedWeightKg)).toFixed(2));
  const recoveryPct = expectedWeightKg > 0
    ? Number(Math.min(200, Math.max(0, (actualRecoveredKg / expectedWeightKg) * 100)).toFixed(2))
    : 100;
  return {
    userId: String(uid).trim(),
    date: String(input.date || todayIsoDate()),
    section: PLANT_SECTIONS.includes(input.section) ? input.section : PLANT_SECTIONS[0],
    productName: String(input.productName || "").trim().slice(0, 120),
    bagsProduced: bags,
    bagWeightKg,
    expectedWeightKg,
    actualRecoveredKg,
    varianceKg,
    recoveryPct,
    remarks: String(input.remarks || "").trim().slice(0, 120),
    scheduleRunId: String(input.scheduleRunId || "").trim().slice(0, 128),
    linkedOrderIds: Array.isArray(input.linkedOrderIds) ? input.linkedOrderIds.slice(0, 100) : [],
    linkedOrderCodes: Array.isArray(input.linkedOrderCodes) ? input.linkedOrderCodes.slice(0, 100) : [],
    scheduledForCustomers: Array.isArray(input.scheduledForCustomers) ? input.scheduledForCustomers.slice(0, 100) : [],
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildBatchUpdatePayload(input, serverTimestampValue) {
  const base = buildBatchCreatePayload("unused", input, serverTimestampValue);
  delete base.userId;
  delete base.createdAt;
  return base;
}

export function buildScheduleCreatePayload(uid, input, serverTimestampValue) {
  const bags = Math.max(1, Math.round(Number(input.targetBags || 1)));
  const bagWeightKg = Math.max(0.1, Number(input.bagWeightKg || 25));
  const expectedWeightKg = Number((bags * bagWeightKg).toFixed(2));
  return {
    userId: String(uid).trim(),
    scheduledDate: String(input.scheduledDate || todayIsoDate()),
    section: PLANT_SECTIONS.includes(input.section) ? input.section : PLANT_SECTIONS[0],
    productName: String(input.productName || "").trim().slice(0, 120),
    targetBags: bags,
    bagWeightKg,
    expectedWeightKg,
    lineRemarks: String(input.lineRemarks || "MIXING/CONVEYOR").trim().slice(0, 120) || "MIXING/CONVEYOR",
    priority: SCHEDULE_PRIORITIES.includes(input.priority) ? input.priority : "Order-Driven",
    status: SCHEDULE_STATUSES.includes(input.status) ? input.status : "Scheduled",
    linkedOrderId: String(input.linkedOrderId || "").trim().slice(0, 128),
    linkedOrderCode: String(input.linkedOrderCode || "").trim().slice(0, 40),
    linkedOrderIds: Array.isArray(input.linkedOrderIds) ? input.linkedOrderIds.slice(0, 100) : [],
    linkedOrderCodes: Array.isArray(input.linkedOrderCodes) ? input.linkedOrderCodes.slice(0, 100) : [],
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildScheduleUpdatePayload(input, serverTimestampValue) {
  const bags = Math.max(1, Math.round(Number(input.targetBags || 1)));
  const bagWeightKg = Math.max(0.1, Number(input.bagWeightKg || 25));
  const expectedWeightKg = Number((bags * bagWeightKg).toFixed(2));
  return {
    scheduledDate: String(input.scheduledDate || todayIsoDate()),
    targetBags: bags,
    bagWeightKg,
    expectedWeightKg,
    lineRemarks: String(input.lineRemarks || "MIXING/CONVEYOR").trim().slice(0, 120) || "MIXING/CONVEYOR",
    priority: SCHEDULE_PRIORITIES.includes(input.priority) ? input.priority : "Order-Driven",
    status: SCHEDULE_STATUSES.includes(input.status) ? input.status : "Scheduled",
    linkedOrderId: String(input.linkedOrderId || "").trim().slice(0, 128),
    linkedOrderCode: String(input.linkedOrderCode || "").trim().slice(0, 40),
    linkedOrderIds: Array.isArray(input.linkedOrderIds) ? input.linkedOrderIds.slice(0, 100) : [],
    linkedOrderCodes: Array.isArray(input.linkedOrderCodes) ? input.linkedOrderCodes.slice(0, 100) : [],
    updatedAt: serverTimestampValue
  };
}

export function buildRawMaterialCreatePayload(uid, input, serverTimestampValue) {
  return {
    userId: String(uid).trim(),
    name: String(input.name || "").trim().slice(0, 120),
    category: RAW_CATEGORIES.includes(input.category) ? input.category : RAW_CATEGORIES[0],
    currentStockKg: Math.max(0, Number(input.currentStockKg || 0)),
    reorderThresholdKg: Math.max(0, Number(input.reorderThresholdKg || 0)),
    usageSharePct: Math.min(100, Math.max(0.1, Number(input.usageSharePct || 10))),
    leadTimeDays: Math.min(60, Math.max(1, Math.round(Number(input.leadTimeDays || 3)))),
    safetyDays: Math.min(30, Math.max(0, Math.round(Number(input.safetyDays || 2)))),
    supplierName: String(input.supplierName || "").trim().slice(0, 120),
    alertsEnabled: input.alertsEnabled !== false,
    lastRestockedDate: isValidIsoDateStr(input.lastRestockedDate) ? input.lastRestockedDate : todayIsoDate(),
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildRawMaterialUpdatePayload(input, serverTimestampValue) {
  const base = buildRawMaterialCreatePayload("unused", input, serverTimestampValue);
  delete base.userId;
  delete base.createdAt;
  return base;
}

export function buildBomCreatePayload(uid, input, serverTimestampValue) {
  const lines = (Array.isArray(input.lines) ? input.lines : [])
    .filter((l) => String(l.materialName || "").trim())
    .slice(0, 200)
    .map((l) => ({
      materialId: String(l.materialId || "").trim().slice(0, 128),
      materialName: String(l.materialName || "").trim().slice(0, 120),
      category: RAW_CATEGORIES.includes(l.category) ? l.category : RAW_CATEGORIES[0],
      inclusionPct: Math.min(100, Math.max(0, Number(l.inclusionPct || 0))),
      notes: String(l.notes || "").trim().slice(0, 120)
    }));
  return {
    userId: String(uid).trim(),
    productName: String(input.productName || "").trim().slice(0, 120),
    section: PLANT_SECTIONS.includes(input.section) ? input.section : PLANT_SECTIONS[0],
    batchBaseKg: Math.min(100000, Math.max(1, Number(input.batchBaseKg || 1000))),
    yieldLossPct: Math.min(50, Math.max(0, Number(input.yieldLossPct || 1.5))),
    lines,
    notes: String(input.notes || "").trim().slice(0, 300),
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildBomUpdatePayload(input, serverTimestampValue) {
  const base = buildBomCreatePayload("unused", input, serverTimestampValue);
  delete base.userId;
  delete base.createdAt;
  return base;
}

export function buildReprocessCreatePayload(uid, input, serverTimestampValue) {
  const returnedBags = Math.max(1, Math.round(Number(input.returnedBags || 1)));
  const bagWeightKg = Math.max(0.1, Number(input.bagWeightKg || 25));
  const returnedWeightKg = Number(Math.max(0.1, Number(input.returnedWeightKg || returnedBags * bagWeightKg)).toFixed(2));
  const flaggedToInventory = Boolean(input.flaggedToInventory);
  const status = flaggedToInventory
    ? "Flagged to Inventory"
    : REPROCESS_STATUSES.includes(input.status)
    ? input.status
    : "Pending Reprocess";
  const isDamaged = status === "Damaged";
  return {
    userId: String(uid).trim(),
    sourceDispatchId: String(input.sourceDispatchId || "").trim().slice(0, 128),
    drReference: String(input.drReference || "").trim().slice(0, 80),
    customer: String(input.customer || "").trim().slice(0, 120),
    productName: String(input.productName || "").trim().slice(0, 120),
    section: PLANT_SECTIONS.includes(input.section) ? input.section : PLANT_SECTIONS[0],
    returnedDate: isValidIsoDateStr(input.returnedDate) ? input.returnedDate : todayIsoDate(),
    returnedBags,
    bagWeightKg,
    returnedWeightKg,
    reprocessedBags: Math.max(0, Math.round(Number(input.reprocessedBags || 0))),
    reprocessedWeightKg: Number(Math.max(0, Number(input.reprocessedWeightKg || 0)).toFixed(2)),
    returnReason: (String(input.returnReason || "Quantity Variance").trim() || "Other").slice(0, 120),
    status,
    fastActionNeeded: isDamaged || flaggedToInventory ? false : input.fastActionNeeded !== false,
    flaggedToInventory,
    reprocessedDate: isValidIsoDateStr(input.reprocessedDate) ? input.reprocessedDate : "",
    actionNotes: String(input.actionNotes || "").trim().slice(0, 300),
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildReprocessUpdatePayload(input, serverTimestampValue) {
  const base = buildReprocessCreatePayload("unused", input, serverTimestampValue);
  delete base.userId;
  delete base.createdAt;
  return base;
}

export function buildCustomerCreatePayload(uid, input, serverTimestampValue) {
  return {
    userId: String(uid).trim(),
    name: String(input.name || "").trim().slice(0, 120),
    notes: String(input.notes || "").trim().slice(0, 120),
    priority: Boolean(input.priority),
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildCustomerUpdatePayload(input, serverTimestampValue) {
  return {
    name: String(input.name || "").trim().slice(0, 120),
    notes: String(input.notes || "").trim().slice(0, 120),
    priority: Boolean(input.priority),
    updatedAt: serverTimestampValue
  };
}

export function buildSettingsCreatePayload(uid, input, serverTimestampValue) {
  return {
    userId: String(uid).trim(),
    seededOctober2026: input.seededOctober2026 !== false,
    lookbackDays: Math.min(90, Math.max(1, Math.round(Number(input.lookbackDays || 14)))),
    defaultSafetyBufferPct: Math.min(100, Math.max(0, Number(input.defaultSafetyBufferPct ?? 15))),
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildSettingsUpdatePayload(input, serverTimestampValue) {
  return {
    seededOctober2026: input.seededOctober2026 !== false,
    lookbackDays: Math.min(90, Math.max(1, Math.round(Number(input.lookbackDays || 14)))),
    defaultSafetyBufferPct: Math.min(100, Math.max(0, Number(input.defaultSafetyBufferPct ?? 15))),
    updatedAt: serverTimestampValue
  };
}

export function buildBreadcrumbPayload(uid, input, serverTimestampValue) {
  const validCategories = [
    "Navigation", "Inventory", "Orders", "Dispatch", "Schedule",
    "Recovery", "Reprocess", "Customers", "Reports", "AI Ops", "System"
  ];
  const validSeverities = ["Info", "Success", "Warning", "Error"];
  const now = new Date();
  const timeLabel = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
  return {
    userId: String(uid).trim(),
    actorType: input.actorType === "System" ? "System" : "User",
    category: validCategories.includes(input.category) ? input.category : "System",
    action: (String(input.action || "Web Action").trim() || "Web Action").slice(0, 160),
    details: String(input.details || "").trim().slice(0, 500),
    screenTab: String(input.screenTab || "Web Portal").trim().slice(0, 60),
    entityRef: String(input.entityRef || "").trim().slice(0, 120),
    trailPath: String(input.trailPath || "Web Portal").trim().slice(0, 240),
    severity: validSeverities.includes(input.severity) ? input.severity : "Info",
    dateStr: todayIsoDate(now),
    timeLabel,
    timestampMillis: Date.now(),
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildWorkspaceInvitePayload({
  workspaceOwnerId,
  workspaceName = "Bulacan Plant",
  ownerEmail = "",
  memberEmail,
  memberDisplayName = "",
  role = "Operator",
  invitedByEmail
}, serverTimestampValue) {
  const cleanEmail = String(memberEmail || "").trim().toLowerCase().slice(0, 160);
  const displayName = String(memberDisplayName || "").trim() || cleanEmail.split("@")[0] || "Team Member";
  return {
    workspaceOwnerId: String(workspaceOwnerId || "").trim(),
    workspaceName: String(workspaceName || "Bulacan Plant").trim().slice(0, 120),
    ownerEmail: String(ownerEmail || "").trim().toLowerCase().slice(0, 160),
    memberEmail: cleanEmail,
    memberDisplayName: displayName.slice(0, 120),
    role: resolveRole(role).label,
    status: "Pending",
    memberUid: "",
    invitedByEmail: String(invitedByEmail || ownerEmail || workspaceOwnerId || "").trim().slice(0, 160),
    createdAt: serverTimestampValue,
    updatedAt: serverTimestampValue
  };
}

export function buildMemberRoleUpdatePayload(role, serverTimestampValue) {
  return {
    role: resolveRole(role).label,
    updatedAt: serverTimestampValue
  };
}

export function buildInviteRoleUpdatePayload(role, invitedByEmail, serverTimestampValue) {
  const payload = {
    role: resolveRole(role).label,
    updatedAt: serverTimestampValue
  };
  const cleanEmail = String(invitedByEmail || "").trim().toLowerCase().slice(0, 160);
  if (cleanEmail) {
    payload.invitedByEmail = cleanEmail;
  }
  return payload;
}

export function parseBulkBatchRows(rawText, defaultSection = PLANT_SECTIONS[0]) {
  const lines = String(rawText || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const results = [];
  for (const line of lines) {
    const parts = line.includes("\t") ? line.split("\t") : line.split(",");
    if (parts.length < 3) continue;
    const trimmed = parts.map((p) => p.trim());
    let date = todayIsoDate();
    let idx = 0;
    if (isValidIsoDateStr(trimmed[0])) {
      date = trimmed[0];
      idx = 1;
    }
    const maybeSection = trimmed[idx]?.toUpperCase();
    let section = defaultSection;
    if (PLANT_SECTIONS.includes(maybeSection)) {
      section = maybeSection;
      idx += 1;
    }
    const productName = trimmed[idx] || "";
    const bagsProduced = Number(trimmed[idx + 1] || 0);
    const bagWeightKg = Number(trimmed[idx + 2] || 25) || 25;
    const actualRecoveredKg = Number(trimmed[idx + 3] || bagsProduced * bagWeightKg);
    const remarks = trimmed[idx + 4] || "MIXING/CONVEYOR";
    if (!productName || !Number.isFinite(bagsProduced) || bagsProduced <= 0) continue;
    results.push({ date, section, productName, bagsProduced, bagWeightKg, actualRecoveredKg, remarks });
  }
  return results;
}

export function resolvePlantSectionInput(value, fallback = PLANT_SECTIONS[0]) {
  const clean = String(value || "").trim().toUpperCase();
  if (!clean) return PLANT_SECTIONS.includes(fallback) ? fallback : PLANT_SECTIONS[0];
  const exact = PLANT_SECTIONS.find((s) => s === clean);
  if (exact) return exact;
  if (clean.includes("SAN ROQUE") || clean === "SR") return "SAN ROQUE";
  if (clean.includes("PANDACAQUI") || clean === "PANDA") return "PANDACAQUI";
  if (clean.includes("LA UNION") || clean.includes("QUAIL") || clean === "LU") return "LA UNION QUAIL FEEDS";
  if (clean.includes("SELECTA") || clean === "SEL") return "SELECTA";
  return PLANT_SECTIONS.includes(fallback) ? fallback : PLANT_SECTIONS[0];
}

function isRecognizedPlantSection(value) {
  const clean = String(value || "").trim().toUpperCase();
  if (!clean) return false;
  return (
    PLANT_SECTIONS.includes(clean) ||
    clean.includes("SAN ROQUE") ||
    clean.includes("PANDACAQUI") ||
    clean.includes("LA UNION") ||
    clean.includes("QUAIL") ||
    clean.includes("SELECTA")
  );
}

function splitCsvRow(line, delimiter = ",") {
  const cells = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function decodeMarkupEntities(text) {
  return String(text || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCharCode(n) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const n = parseInt(hex, 16);
      return Number.isFinite(n) ? String.fromCharCode(n) : _;
    });
}

function escapeMarkupCell(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function parseSpreadsheetXmlTable(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "");
  const rows = [];
  const rowMatches = text.match(/<(?:[a-z0-9_-]+:)?Row\b[^>]*>[\s\S]*?<\/(?:[a-z0-9_-]+:)?Row>/gi) || [];
  for (const rowXml of rowMatches) {
    const cells = [];
    const cellRegex = /<(?:[a-z0-9_-]+:)?Cell\b([^>]*)>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?Cell>/gi;
    let match;
    let colIdx = 0;
    while ((match = cellRegex.exec(rowXml)) !== null) {
      const attrs = match[1] || "";
      const body = match[2] || "";
      const indexAttr = attrs.match(/(?:ss:)?Index\s*=\s*["'](\d+)["']/i);
      if (indexAttr) {
        const targetIdx = Math.max(0, Number(indexAttr[1]) - 1);
        while (colIdx < targetIdx) {
          cells.push("");
          colIdx += 1;
        }
      }
      const dataMatch = body.match(/<(?:[a-z0-9_-]+:)?Data\b[^>]*>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?Data>/i);
      const rawCell = dataMatch ? dataMatch[1] : body.replace(/<[^>]+>/g, " ");
      cells.push(decodeMarkupEntities(rawCell.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim());
      colIdx += 1;
    }
    if (cells.some((c) => c.length > 0)) {
      rows.push(cells);
    }
  }
  return rows;
}

export function parseHtmlTableToRows(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "");
  const tableMatches = text.match(/<table\b[^>]*>[\s\S]*?<\/table>/gi) || [text];
  const parsedTables = tableMatches.map((tableHtml) => {
    const rows = [];
    const trMatches = tableHtml.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trMatches) {
      const cells = [];
      const cellRegex = /<(?:th|td)\b[^>]*>([\s\S]*?)<\/(?:th|td)>/gi;
      let match;
      while ((match = cellRegex.exec(tr)) !== null) {
        const cleaned = decodeMarkupEntities(
          String(match[1] || "")
            .replace(/<br\s*\/?>/gi, " ")
            .replace(/<[^>]+>/g, " ")
        )
          .replace(/\s+/g, " ")
          .trim();
        cells.push(cleaned);
      }
      if (cells.some((c) => c.length > 0)) {
        rows.push(cells);
      }
    }
    return rows;
  });

  const nonEmpty = parsedTables.filter((t) => t.length > 0);
  if (!nonEmpty.length) return [];
  const preferred = nonEmpty.find((t) =>
    t[0]?.some((cell) => /product|sku/i.test(cell))
  );
  if (preferred) return preferred;
  return nonEmpty.sort((a, b) => b.length - a.length)[0];
}

export function parseCsvTable(rawText) {
  const cleaned = String(rawText || "").replace(/^\uFEFF/, "");
  if (
    /<(?:[a-z0-9_-]+:)?Workbook\b/i.test(cleaned) ||
    (/<(?:[a-z0-9_-]+:)?Row\b/i.test(cleaned) && /<(?:[a-z0-9_-]+:)?Cell\b/i.test(cleaned))
  ) {
    const xmlRows = parseSpreadsheetXmlTable(cleaned);
    if (xmlRows.length) return xmlRows;
  }
  if (/<table\b/i.test(cleaned) && /<tr\b/i.test(cleaned)) {
    const htmlRows = parseHtmlTableToRows(cleaned);
    if (htmlRows.length) return htmlRows;
  }

  const lines = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (ch === '"') {
      if (inQuotes && cleaned[i + 1] === '"') {
        current += '""';
        i += 1;
      } else {
        inQuotes = !inQuotes;
        current += ch;
      }
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && cleaned[i + 1] === "\n") i += 1;
      if (current.trim().length > 0) lines.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) lines.push(current);
  if (!lines.length) return [];

  const first = lines[0];
  const delimiter =
    first.includes("\t")
      ? "\t"
      : !first.includes(",") && first.includes(";")
      ? ";"
      : ",";

  return lines.map((line) => splitCsvRow(line, delimiter));
}

function parseFiniteNumCell(val) {
  const str = String(val ?? "").replace(/,/g, "").replace(/%$/, "").trim();
  if (!str) return null;
  const num = Number(str);
  return Number.isFinite(num) ? num : null;
}

export function findMatchingExistingSku(existingSkus = [], productName = "", section = "") {
  const nameLower = String(productName || "").trim().toLowerCase();
  if (!nameLower) return null;
  const secUpper = String(section || "").trim().toUpperCase();
  if (secUpper) {
    const exactBoth = existingSkus.find(
      (s) =>
        String(s?.productName || "").trim().toLowerCase() === nameLower &&
        String(s?.section || "").trim().toUpperCase() === secUpper
    );
    if (exactBoth) return exactBoth;
  }
  return existingSkus.find(
    (s) => String(s?.productName || "").trim().toLowerCase() === nameLower
  ) || null;
}

function normalizeCsvHeader(cell) {
  return String(cell || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function parseBulkSkuCsv(rawText, options = {}) {
  const {
    defaultSection = PLANT_SECTIONS[0],
    defaultBagWeightKg = 25,
    defaultSafetyBufferPct = 15,
    defaultTargetRecoveryPct = 99.5,
    defaultRemarks = "MIXING/CONVEYOR",
    existingSkus = []
  } = options;

  const fallbackSection = PLANT_SECTIONS.includes(defaultSection) ? defaultSection : PLANT_SECTIONS[0];
  const fallbackBagWt = Math.max(0.1, Number(defaultBagWeightKg || 25) || 25);
  const fallbackBuffer = Math.min(200, Math.max(0, Number(defaultSafetyBufferPct ?? 15)));
  const fallbackRecovery = Math.min(120, Math.max(1, Number(defaultTargetRecoveryPct ?? 99.5)));
  const fallbackRemarks = String(defaultRemarks || "MIXING/CONVEYOR").trim().slice(0, 120) || "MIXING/CONVEYOR";

  const table = parseCsvTable(rawText);
  if (!table.length) {
    return { rows: [], errors: [], duplicateCount: 0 };
  }

  const firstNormalized = table[0].map(normalizeCsvHeader);
  const headerIndex = {
    productName: firstNormalized.findIndex((h) =>
      ["product", "product name", "productname", "sku", "sku name", "feed product", "feed name", "item", "name"].includes(h)
    ),
    section: firstNormalized.findIndex((h) =>
      ["section", "plant", "plant section", "warehouse", "branch"].includes(h)
    ),
    bagWeightKg: firstNormalized.findIndex((h) =>
      ["bag weight", "bag weight kg", "bag kg", "bagwt", "standardbagweightkg", "kg bag", "weight per bag", "bag size"].includes(h)
    ),
    openingStockKg: firstNormalized.findIndex((h) =>
      ["opening stock", "opening stock kg", "openingstockkg", "opening kg", "initial stock", "initial stock kg", "stock kg", "available kg"].includes(h)
    ),
    openingBags: firstNormalized.findIndex((h) =>
      ["opening bags", "available bags", "bags", "initial bags", "stock bags"].includes(h)
    ),
    safetyBufferPct: firstNormalized.findIndex((h) =>
      ["safety buffer", "safety buffer pct", "safetybufferpct", "buffer", "buffer pct", "safety"].includes(h)
    ),
    targetRecoveryPct: firstNormalized.findIndex((h) =>
      ["target recovery", "target recovery pct", "targetrecoverypct", "recovery", "recovery pct"].includes(h)
    ),
    defaultRemarks: firstNormalized.findIndex((h) =>
      ["remarks", "default remarks", "defaultremarks", "line remarks", "line", "notes"].includes(h)
    )
  };

  const hasHeader =
    headerIndex.productName >= 0 ||
    (headerIndex.section >= 0 && (headerIndex.bagWeightKg >= 0 || headerIndex.openingStockKg >= 0 || headerIndex.openingBags >= 0));

  const startIdx = hasHeader ? 1 : 0;
  const rows = [];
  const errors = [];
  const seenKeys = new Set();
  let duplicateCount = 0;

  for (let i = startIdx; i < table.length; i += 1) {
    const lineNumber = i + 1;
    const cells = table[i];
    if (!cells.some((c) => String(c || "").trim())) continue;

    let rawName = "";
    let rawSection = "";
    let rawBagWt = null;
    let rawOpeningKg = null;
    let rawOpeningBags = null;
    let rawBuffer = null;
    let rawRecovery = null;
    let rawRemarks = "";

    if (hasHeader) {
      rawName = headerIndex.productName >= 0 ? cells[headerIndex.productName] : cells[0];
      rawSection = headerIndex.section >= 0 ? cells[headerIndex.section] : "";
      rawBagWt = headerIndex.bagWeightKg >= 0 ? parseFiniteNumCell(cells[headerIndex.bagWeightKg]) : null;
      rawOpeningKg = headerIndex.openingStockKg >= 0 ? parseFiniteNumCell(cells[headerIndex.openingStockKg]) : null;
      rawOpeningBags = headerIndex.openingBags >= 0 ? parseFiniteNumCell(cells[headerIndex.openingBags]) : null;
      rawBuffer = headerIndex.safetyBufferPct >= 0 ? parseFiniteNumCell(cells[headerIndex.safetyBufferPct]) : null;
      rawRecovery = headerIndex.targetRecoveryPct >= 0 ? parseFiniteNumCell(cells[headerIndex.targetRecoveryPct]) : null;
      rawRemarks = headerIndex.defaultRemarks >= 0 ? String(cells[headerIndex.defaultRemarks] || "") : "";
    } else {
      rawName = cells[0] || "";
      let col = 1;
      if (cells[col] !== undefined && isRecognizedPlantSection(cells[col])) {
        rawSection = cells[col];
        col += 1;
      }
      if (cells[col] !== undefined) {
        const parsedWt = parseFiniteNumCell(cells[col]);
        if (parsedWt !== null) {
          rawBagWt = parsedWt;
          col += 1;
        }
      }
      if (cells[col] !== undefined) {
        const parsedStock = parseFiniteNumCell(cells[col]);
        if (parsedStock !== null) {
          rawOpeningKg = parsedStock;
          col += 1;
        }
      }
      if (cells[col] !== undefined) {
        const parsedBuffer = parseFiniteNumCell(cells[col]);
        if (parsedBuffer !== null) {
          rawBuffer = parsedBuffer;
          col += 1;
        }
      }
      if (cells[col] !== undefined) {
        const parsedRec = parseFiniteNumCell(cells[col]);
        if (parsedRec !== null) {
          rawRecovery = parsedRec;
          col += 1;
        }
      }
      if (cells[col] !== undefined) {
        rawRemarks = String(cells[col] || "");
      }
    }

    const productName = String(rawName || "").trim().slice(0, 120);
    if (!productName) {
      errors.push(`Line ${lineNumber}: Missing Product Name.`);
      continue;
    }

    const section = rawSection
      ? resolvePlantSectionInput(rawSection, fallbackSection)
      : fallbackSection;

    const standardBagWeightKg = rawBagWt !== null ? rawBagWt : fallbackBagWt;
    if (!Number.isFinite(standardBagWeightKg) || standardBagWeightKg <= 0 || standardBagWeightKg > 2000) {
      errors.push(`Line ${lineNumber} (${productName}): Bag Weight must be between 0.1 and 2000 kg.`);
      continue;
    }

    let openingStockKg = rawOpeningKg;
    if (openingStockKg === null && rawOpeningBags !== null) {
      openingStockKg = Number((rawOpeningBags * standardBagWeightKg).toFixed(2));
    }
    if (openingStockKg === null) openingStockKg = 0;
    if (!Number.isFinite(openingStockKg) || openingStockKg < 0 || openingStockKg > 10000000) {
      errors.push(`Line ${lineNumber} (${productName}): Opening Stock must be between 0 and 10,000,000 kg.`);
      continue;
    }

    const safetyBufferPct = rawBuffer !== null ? rawBuffer : fallbackBuffer;
    if (!Number.isFinite(safetyBufferPct) || safetyBufferPct < 0 || safetyBufferPct > 200) {
      errors.push(`Line ${lineNumber} (${productName}): Safety Buffer % must be between 0 and 200.`);
      continue;
    }

    const targetRecoveryPct = rawRecovery !== null ? rawRecovery : fallbackRecovery;
    if (!Number.isFinite(targetRecoveryPct) || targetRecoveryPct <= 0 || targetRecoveryPct > 120) {
      errors.push(`Line ${lineNumber} (${productName}): Target Recovery % must be between 1 and 120.`);
      continue;
    }

    const dedupeKey = `${productName.toLowerCase()}__${section}`;
    if (seenKeys.has(dedupeKey)) {
      duplicateCount += 1;
      errors.push(`Line ${lineNumber} (${productName} • ${section}): Duplicate entry inside CSV skipped.`);
      continue;
    }
    seenKeys.add(dedupeKey);

    const existingMatch = findMatchingExistingSku(existingSkus, productName, section);
    if (existingMatch) duplicateCount += 1;

    rows.push({
      lineNumber,
      productName,
      section,
      standardBagWeightKg: Number(standardBagWeightKg.toFixed(2)),
      openingStockKg: Number(openingStockKg.toFixed(2)),
      safetyBufferPct: Number(safetyBufferPct.toFixed(2)),
      targetRecoveryPct: Number(targetRecoveryPct.toFixed(2)),
      defaultRemarks: String(rawRemarks || "").trim().slice(0, 120) || fallbackRemarks,
      existingMatch
    });
  }

  return { rows, errors, duplicateCount };
}

export const SKU_IMPORT_TEMPLATE_HEADERS = [
  "Product Name",
  "Section",
  "Bag Weight (kg)",
  "Opening Stock (kg)",
  "Safety Buffer (%)",
  "Target Recovery (%)",
  "Default Remarks"
];

export const SKU_IMPORT_TEMPLATE_SAMPLE_ROWS = [
  ["10K HOG STARTER PELLET", "SAN ROQUE", "25", "1500", "15", "99.5", "PELLETING"],
  ["10K BROILER GROWER CRUMBLE", "PANDACAQUI", "25", "2000", "15", "99.5", "CRUMBLER"],
  ["10K QUAIL LAYER MASH", "LA UNION QUAIL FEEDS", "50", "1000", "15", "99.0", "MIXING/CONVEYOR"]
];

export function buildSkuImportCsvTemplate() {
  return buildCsvReport(SKU_IMPORT_TEMPLATE_HEADERS, SKU_IMPORT_TEMPLATE_SAMPLE_ROWS);
}

export function buildSkuImportTemplateHeadersTsv() {
  return SKU_IMPORT_TEMPLATE_HEADERS.join("\t");
}

export function buildSkuImportTemplateTsv() {
  return [SKU_IMPORT_TEMPLATE_HEADERS, ...SKU_IMPORT_TEMPLATE_SAMPLE_ROWS]
    .map((row) => row.map((cell) => String(cell ?? "").replace(/[\t\r\n]+/g, " ")).join("\t"))
    .join("\n");
}

export function buildSkuImportTemplateXls() {
  const thHtml = SKU_IMPORT_TEMPLATE_HEADERS.map(
    (h) => `<th style="background:#0f5132;color:#ffffff;font-weight:bold;">${escapeMarkupCell(h)}</th>`
  ).join("");
  const bodyHtml = SKU_IMPORT_TEMPLATE_SAMPLE_ROWS.map(
    (row) =>
      `<tr>${row
        .map((cell, idx) =>
          idx <= 1 || idx === 6
            ? `<td style="mso-number-format:'\\@';">${escapeMarkupCell(cell)}</td>`
            : `<td>${escapeMarkupCell(cell)}</td>`
        )
        .join("")}</tr>`
  ).join("");
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"/></head><body><h2>10K AGRI FEEDS • FINISHED GOODS SKU IMPORT TEMPLATE</h2><p>Valid Sections: SAN ROQUE, PANDACAQUI, LA UNION QUAIL FEEDS, SELECTA. Fill or copy rows below, then Import XLS/CSV or paste directly.</p><table border="1" cellspacing="0" cellpadding="6"><thead><tr>${thHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></body></html>`;
}

export function buildSkuInventoryTsv(summaries = []) {
  const headers = [
    "Product Name",
    "Section",
    "Bag Weight (kg)",
    "Opening Stock (kg)",
    "Available Bags",
    "Available Kg",
    "Open Orders Kg",
    "Need Kg",
    "Cover Days",
    "Safety Buffer (%)",
    "Target Recovery (%)",
    "Default Remarks",
    "Status"
  ];
  const rows = summaries.map((s) => [
    s.sku?.productName || "",
    s.sku?.section || "",
    Number(s.sku?.standardBagWeightKg || 25).toFixed(2).replace(/\.00$/, ""),
    Number(s.sku?.openingStockKg || 0).toFixed(2).replace(/\.00$/, ""),
    Number(s.availableBags || 0).toFixed(1),
    Number(s.availableStockKg || 0).toFixed(1),
    Number(s.openOrdersKg || 0).toFixed(1),
    Number(s.netProductionNeededKg || 0).toFixed(1),
    Number.isFinite(s.daysOfCover) ? Number(s.daysOfCover).toFixed(1) : "Inf",
    Number(s.sku?.safetyBufferPct ?? 15).toFixed(1).replace(/\.0$/, ""),
    Number(s.sku?.targetRecoveryPct ?? 99.5).toFixed(1).replace(/\.0$/, ""),
    s.sku?.defaultRemarks || "MIXING/CONVEYOR",
    s.status || "Healthy"
  ]);
  return [headers, ...rows]
    .map((row) => row.map((cell) => String(cell ?? "").replace(/[\t\r\n]+/g, " ")).join("\t"))
    .join("\n");
}

export function buildSkuInventoryXlsHtml(summaries = [], sectionFilter = "ALL", exportDate = "") {
  const headers = [
    "Product Name",
    "Section",
    "Bag Weight (kg)",
    "Opening Stock (kg)",
    "Available Bags",
    "Available Kg",
    "Open Orders Kg",
    "Need Kg",
    "Cover Days",
    "Safety Buffer (%)",
    "Target Recovery (%)",
    "Default Remarks",
    "Status"
  ];
  const thHtml = headers
    .map((h) => `<th style="background:#0f5132;color:#ffffff;font-weight:bold;">${escapeMarkupCell(h)}</th>`)
    .join("");
  const rowsHtml = summaries
    .map((s) => {
      const cells = [
        { v: s.sku?.productName || "", text: true },
        { v: s.sku?.section || "", text: true },
        { v: Number(s.sku?.standardBagWeightKg || 25).toFixed(2) },
        { v: Number(s.sku?.openingStockKg || 0).toFixed(2) },
        { v: Number(s.availableBags || 0).toFixed(1) },
        { v: Number(s.availableStockKg || 0).toFixed(1) },
        { v: Number(s.openOrdersKg || 0).toFixed(1) },
        { v: Number(s.netProductionNeededKg || 0).toFixed(1) },
        { v: Number.isFinite(s.daysOfCover) ? Number(s.daysOfCover).toFixed(1) : "Inf", text: !Number.isFinite(s.daysOfCover) },
        { v: Number(s.sku?.safetyBufferPct ?? 15).toFixed(1) },
        { v: Number(s.sku?.targetRecoveryPct ?? 99.5).toFixed(1) },
        { v: s.sku?.defaultRemarks || "MIXING/CONVEYOR", text: true },
        { v: s.status || "Healthy", text: true }
      ];
      return `<tr>${cells
        .map((c) =>
          c.text
            ? `<td style="mso-number-format:'\\@';">${escapeMarkupCell(c.v)}</td>`
            : `<td>${escapeMarkupCell(c.v)}</td>`
        )
        .join("")}</tr>`;
    })
    .join("");

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"/></head><body><h2>10K AGRI FEEDS • FINISHED GOODS &amp; SKU STOCK${exportDate ? ` (${escapeMarkupCell(exportDate)})` : ""}</h2><p>Plant Filter: ${escapeMarkupCell(sectionFilter || "ALL")} | SKUs: ${summaries.length}</p><table border="1" cellspacing="0" cellpadding="6"><thead><tr>${thHtml}</tr></thead><tbody>${rowsHtml}</tbody></table></body></html>`;
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvReport(headers = [], rows = []) {
  const allRows = [headers, ...rows];
  return allRows
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(","))
    .join("\n");
}

// =========================================================================
// MESSENGER SNAPSHOT PAYLOADS (MATCHING ANDROID SnapshotBitmapRenderer.kt)
// =========================================================================

export function formatKg(value) {
  return Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export function formatBags(value) {
  const rounded = Math.round(Number(value || 0) * 10) / 10;
  if (Math.abs(rounded % 1) < 1e-9) {
    return Math.trunc(rounded).toLocaleString("en-US");
  }
  return rounded.toLocaleString("en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
}

export function displayProductNameForSection(productName, sectionName) {
  const name = String(productName || "");
  const suffix = ` [${String(sectionName || "")}]`;
  if (suffix.length > 3 && name.toLowerCase().endsWith(suffix.toLowerCase())) {
    return name.slice(0, name.length - suffix.length).trimEnd();
  }
  return name;
}

export function orderedSectionsForNames(sectionNames = []) {
  const names = Array.from(sectionNames || []).filter(Boolean);
  const inCanonical = PLANT_SECTIONS.filter((label) =>
    names.some((n) => String(n).toLowerCase() === label.toLowerCase())
  );
  const extras = [];
  for (const n of names) {
    const isCanonical = PLANT_SECTIONS.some((label) => label.toLowerCase() === String(n).toLowerCase());
    if (!isCanonical && !extras.includes(n)) extras.push(n);
  }
  return [...inCanonical, ...extras];
}

export function availablePlantSections(report) {
  if (!report) return [];
  const productRows = Array.isArray(report.productRows) && report.productRows.length
    ? report.productRows
    : (report.filteredSummaries || []).map((s) => ({ section: s.sku?.section }));
  const sections = productRows.length
    ? productRows.map((r) => r.section)
    : (report.sectionSummaries || []).map((s) => s.section);
  return orderedSectionsForNames(sections);
}

export function availableDailyLogSections(dayLog, sectionFilter = "ALL") {
  if (!dayLog) return [];
  const filtered = (dayLog.skuRows || []).filter(
    (r) => sectionFilter === "ALL" || r.sku?.section === sectionFilter
  );
  return orderedSectionsForNames(filtered.map((r) => r.sku?.section));
}

export function availableSummarySections(summaries = []) {
  return orderedSectionsForNames((summaries || []).map((s) => s.sku?.section));
}

export function buildFinishedGoodsSnapshotPayload(
  summaries = [],
  sectionFilter = "ALL",
  asOfDate = todayIsoDate(),
  now = new Date()
) {
  const cleanFilter = sectionFilter || "ALL";
  const targetLower = cleanFilter === "ALL" ? null : String(cleanFilter).toLowerCase();
  const filtered = (summaries || []).filter((s) => {
    const sec = s.sku?.section || s.section || "";
    return !targetLower || String(sec).toLowerCase() === targetLower;
  });

  const rowsBySection = new Map();
  for (const s of filtered) {
    const sec = s.sku?.section || s.section || "UNASSIGNED";
    if (!rowsBySection.has(sec)) rowsBySection.set(sec, []);
    rowsBySection.get(sec).push(s);
  }

  const invDayTag = asOfDate === todayIsoDate(now) ? "TODAY" : asOfDate;
  const sectionOrder = orderedSectionsForNames(rowsBySection.keys());
  const tables = sectionOrder.map((sectionName) => {
    const sectionRows = [...(rowsBySection.get(sectionName) || [])].sort((a, b) =>
      displayProductNameForSection(a.sku?.productName || a.productName || "", sectionName)
        .toLowerCase()
        .localeCompare(
          displayProductNameForSection(b.sku?.productName || b.productName || "", sectionName).toLowerCase()
        )
    );
    const secBags = sectionRows.reduce((sum, r) => sum + Math.max(0, Number(r.availableBags || 0)), 0);
    const secKg = sectionRows.reduce((sum, r) => sum + Math.max(0, Number(r.availableStockKg || 0)), 0);
    return {
      leftHeader: sectionName.toUpperCase(),
      rightHeaderTop: "AVAILABLE",
      rightHeaderBottom: `INVENTORY (${invDayTag})`,
      rows: sectionRows.map((r) => ({
        label: displayProductNameForSection(r.sku?.productName || r.productName || "", sectionName),
        value: formatBags(r.availableBags)
      })),
      totalLabel: `TOTAL ${sectionName.toUpperCase()}`,
      totalValue: `${formatBags(secBags)} bags (${formatKg(secKg)} kg)`
    };
  });

  const totalBags = filtered.reduce((sum, r) => sum + Math.max(0, Number(r.availableBags || 0)), 0);
  const totalKg = filtered.reduce((sum, r) => sum + Math.max(0, Number(r.availableStockKg || 0)), 0);
  const plantSlug = cleanFilter.replace(/\s+/g, "_");
  const stamp = formatSnapshotStamp(now);

  return {
    title: "10K AGRI FEEDS – BULACAN PLANT",
    subtitle: `Date: ${asOfDate}  •  Plant: ${cleanFilter}`,
    kpiSummary: `Available: ${formatBags(totalBags)} bags (${formatKg(totalKg)} kg)`,
    tables,
    fileName: `Bulacan_Finished_Goods_Snapshot_${plantSlug}_${asOfDate}_${stamp}.jpg`
  };
}

function formatSnapshotStamp(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${y}${m}${d}_${hh}${mm}${ss}`;
}

export function buildPlantSnapshotPayload(report, targetPlantSection = null, now = new Date()) {
  const inc = new Set(report.includedSections || REPORT_SECTION_OPTIONS);
  const includes = (name) => inc.has(name);
  const targetLower = targetPlantSection ? String(targetPlantSection).toLowerCase() : null;
  const matchesTarget = (sec) => !targetLower || String(sec || "").toLowerCase() === targetLower;

  const invDayTag =
    report.isDailyReport && report.startDate === todayIsoDate(now)
      ? "TODAY"
      : report.isDailyReport
      ? report.startDate
      : `${report.startDate} to ${report.endDate}`;
  const periodLabel = report.isDailyReport
    ? `Date: ${report.startDate}`
    : `Period: ${report.startDate} to ${report.endDate}`;
  const scopePlant = targetPlantSection || report.sectionFilter || "ALL";

  const productRows = Array.isArray(report.productRows) && report.productRows.length
    ? report.productRows
    : (report.filteredSummaries || []).map((s) => ({
        productName: s.sku?.productName || "",
        section: s.sku?.section || "",
        availableBags: s.availableBags || 0,
        availableStockKg: s.availableStockKg || 0
      }));

  const tables = [];

  if (includes("Inventory")) {
    const rowsBySection = new Map();
    for (const r of productRows) {
      if (!matchesTarget(r.section)) continue;
      if (!rowsBySection.has(r.section)) rowsBySection.set(r.section, []);
      rowsBySection.get(r.section).push(r);
    }
    const sectionOrder = orderedSectionsForNames(rowsBySection.keys());
    for (const sectionName of sectionOrder) {
      const rows = rowsBySection.get(sectionName) || [];
      const secSummary = (report.sectionSummaries || []).find(
        (s) => String(s.section || "").toLowerCase() === sectionName.toLowerCase()
      );
      const secBags = secSummary
        ? secSummary.totalAvailableBags
        : rows.reduce((sum, r) => sum + Math.max(0, Number(r.availableBags || 0)), 0);
      const secKg = secSummary
        ? secSummary.totalAvailableStockKg
        : rows.reduce((sum, r) => sum + Math.max(0, Number(r.availableStockKg || 0)), 0);
      tables.push({
        leftHeader: sectionName.toUpperCase(),
        rightHeaderTop: "AVAILABLE",
        rightHeaderBottom: `INVENTORY (${invDayTag})`,
        rows: rows.map((r) => ({
          label: displayProductNameForSection(r.productName, sectionName),
          value: formatBags(r.availableBags)
        })),
        totalLabel: `TOTAL ${sectionName}`,
        totalValue: `${formatBags(secBags)} bags (${formatKg(secKg)} kg)`
      });
    }
  }

  if (!includes("Inventory") || tables.length === 0) {
    if (includes("Recovery")) {
      const sections = (report.sectionSummaries || []).filter((s) => matchesTarget(s.section));
      for (const sec of sections) {
        const batches = sec.batches || [];
        tables.push({
          leftHeader: `${sec.section} PRODUCTION`,
          rightHeaderTop: "RECOVERED",
          rightHeaderBottom: "BAGS / KG",
          rows: !batches.length
            ? [{ label: "No production batches logged", value: "-" }]
            : batches.map((b) => {
                const custList = Array.isArray(b.scheduledForCustomers)
                  ? b.scheduledForCustomers.map((c) => String(c || "").trim()).filter(Boolean)
                  : [];
                const custNote = custList.length ? ` • For: ${[...new Set(custList)].join(", ")}` : "";
                const remarksNote = b.remarks && String(b.remarks).trim() ? ` • ${b.remarks}` : "";
                return {
                  label: `${b.date} • ${displayProductNameForSection(b.productName, sec.section)}\nRecovery: ${Number(b.recoveryPct || 100).toFixed(1)}% • Expected: ${formatKg(b.expectedWeightKg)} kg • Var: ${formatKg(b.varianceKg)} kg${remarksNote}${custNote}`,
                  value: `${b.bagsProduced} bags\n(${formatKg(b.actualRecoveredKg)} kg)`
                };
              }),
          totalLabel: "TOTAL PRODUCED",
          totalValue: `${sec.totalBags} bags\n(${formatKg(sec.totalRecoveredKg)} kg)`
        });
      }
    }

    if (includes("Dispatches")) {
      const dispatches = report.filteredDispatches || report.dispatches || [];
      tables.push({
        leftHeader: `DISPATCHES (${dispatches.length})`,
        rightHeaderTop: "DISPATCHED",
        rightHeaderBottom: "KG / BAGS",
        rows: !dispatches.length
          ? [{ label: "No dispatches in period", value: "-" }]
          : dispatches.map((d) => {
              const fleet = [d.driverName, d.truckNumber].map((x) => String(x || "").trim()).filter(Boolean).join(" / ");
              const fleetPart = fleet ? ` • Fleet: ${fleet}` : "";
              const linkedOrder =
                (report.filteredOrders || report.orders || []).find((o) => o.id && o.id === d.linkedOrderId) ||
                (report.activeOpenOrders || []).find((o) => o.id && o.id === d.linkedOrderId);
              const orderPart = linkedOrder?.orderCode ? ` • PO: ${linkedOrder.orderCode}` : "";
              const plantPart = d.sourcePlant && String(d.sourcePlant).trim() ? ` • ${d.sourcePlant}` : "";
              const remarksPart = d.remarks && String(d.remarks).trim() ? ` • ${d.remarks}` : "";
              return {
                label: `DR ${d.drReference} • ${d.customer}${orderPart}\n${d.productName}${plantPart}\nDate: ${d.date} • Status: ${resolvedDispatchStatus(d)}${fleetPart}${remarksPart}`,
                value: `${formatKg(effectiveDispatchWeightKg(d))} kg\n(${d.bagsDispatched} bags)`
              };
            }),
        totalLabel: "TOTAL DISPATCHED",
        totalValue: `${formatKg(report.totalDispatchedKg)} kg`
      });
    }

    if (includes("Orders")) {
      const openOrders = report.activeOpenOrders || [];
      tables.push({
        leftHeader: `ACTIVE OPEN ORDERS (${openOrders.length})`,
        rightHeaderTop: "REMAINING",
        rightHeaderBottom: "WEIGHT (KG)",
        rows: !openOrders.length
          ? [{ label: "No active open orders", value: "-" }]
          : openOrders.map((o) => {
              const remKg = Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0));
              const bagWt = Number(o.bagWeightKg || 0);
              const remBags = bagWt > 0 ? remKg / bagWt : 0;
              const tags = [];
              if (o.priority) tags.push("PRIORITY");
              if (o.rushOrder) tags.push("RUSH");
              const tagSuffix = tags.length ? ` [${tags.join(" • ")}]` : "";
              const sentPart = Number(o.dispatchedWeightKg || 0) > 0 ? ` • Sent: ${formatKg(o.dispatchedWeightKg)} kg` : "";
              return {
                label: `${o.orderCode}${tagSuffix} • ${o.customer}\n${o.productName}\nOrdered: ${o.orderedBags} bags (${formatKg(o.totalWeightKg)} kg)${sentPart} • Due: ${o.dueDate} • ${o.status}`,
                value: `${formatKg(remKg)} kg\n(${formatBags(remBags)} bags)`
              };
            }),
        totalLabel: "TOTAL OPEN ORDERS",
        totalValue: `${formatKg(report.totalOpenOrdersKg)} kg`
      });
    }

    if (includes("Schedule")) {
      const allSchedules = report.filteredSchedules || report.schedules || [];
      const filteredSchedules = allSchedules.filter((s) => matchesTarget(s.section));
      const totalSchedBags = filteredSchedules.reduce((sum, s) => sum + Number(s.targetBags || 0), 0);
      tables.push({
        leftHeader: `SCHEDULED RUNS (${filteredSchedules.length})`,
        rightHeaderTop: "TARGET",
        rightHeaderBottom: "BAGS / STATUS",
        rows: !filteredSchedules.length
          ? [{ label: "No scheduled runs in period", value: "-" }]
          : filteredSchedules.map((s) => {
              const codes = [
                ...(Array.isArray(s.linkedOrderCodes) ? s.linkedOrderCodes : []),
                s.linkedOrderCode
              ]
                .map((c) => String(c || "").trim())
                .filter(Boolean);
              const uniqueCodes = [...new Set(codes)];
              const ordTag = uniqueCodes.length ? ` • POs: ${uniqueCodes.join(", ")}` : "";
              const remarksPart = s.lineRemarks && String(s.lineRemarks).trim() ? ` • ${s.lineRemarks}` : "";
              return {
                label: `${s.scheduledDate} • ${s.section}\n${displayProductNameForSection(s.productName, s.section)}\n${s.priority}${remarksPart}${ordTag}`,
                value: `${s.targetBags} bags\n(${s.status})`
              };
            }),
        totalLabel: "TOTAL SCHEDULED",
        totalValue: `${totalSchedBags} bags (${filteredSchedules.length} runs)`
      });
    }
  }

  const kpiParts = [];
  if (includes("Inventory")) {
    const filteredRows = productRows.filter((r) => matchesTarget(r.section));
    const bags = filteredRows.reduce((sum, r) => sum + Math.max(0, Number(r.availableBags || 0)), 0);
    const kg = filteredRows.reduce((sum, r) => sum + Math.max(0, Number(r.availableStockKg || 0)), 0);
    kpiParts.push(`Available: ${formatBags(bags)} bags (${formatKg(kg)} kg)`);
  }
  if (includes("Recovery")) {
    const filteredSecs = (report.sectionSummaries || []).filter((s) => matchesTarget(s.section));
    const bags = targetPlantSection ? filteredSecs.reduce((sum, s) => sum + Number(s.totalBags || 0), 0) : report.totalProducedBags;
    const kg = targetPlantSection ? filteredSecs.reduce((sum, s) => sum + Number(s.totalRecoveredKg || 0), 0) : report.totalRecoveredKg;
    kpiParts.push(`Produced: ${bags}b (${formatKg(kg)} kg)`);
  }
  if (includes("Dispatches") && !targetPlantSection) {
    const dispatches = report.filteredDispatches || report.dispatches || [];
    kpiParts.push(`Dispatched: ${formatKg(report.totalDispatchedKg)} kg (${dispatches.length} trips)`);
  }
  if (includes("Orders") && !targetPlantSection) {
    kpiParts.push(`Open Orders: ${formatKg(report.totalOpenOrdersKg)} kg`);
  }
  if (includes("Schedule")) {
    const allSchedules = report.filteredSchedules || report.schedules || [];
    const filteredSchedules = allSchedules.filter((s) => matchesTarget(s.section));
    const activeScheds = filteredSchedules.filter((s) => String(s.status || "").toLowerCase() !== "completed");
    const activeBags = activeScheds.reduce((sum, s) => sum + Number(s.targetBags || 0), 0);
    kpiParts.push(`Schedule: ${filteredSchedules.length} runs (${activeScheds.length} active / ${activeBags}b)`);
  }

  const stamp = formatSnapshotStamp(now);
  const plantSlug = String(scopePlant).replace(/ /g, "_");
  const fileName = `Bulacan_Snapshot_${plantSlug}_${report.startDate}_${stamp}.jpg`;

  return {
    title: "10K AGRI FEEDS - BULACAN PLANT",
    subtitle: `${periodLabel}  •  Plant: ${scopePlant}`,
    kpiSummary: kpiParts.join("   |   "),
    tables,
    fileName
  };
}

export function buildDailyLogSnapshotPayload(dayLog, sectionFilter = "ALL", targetPlantSection = null, now = new Date()) {
  const invTag = dayLog.isToday ? "TODAY" : dayLog.date;
  const effectiveFilter = targetPlantSection || sectionFilter || "ALL";
  const targetLower = targetPlantSection ? String(targetPlantSection).toLowerCase() : null;
  const filteredSkus = (dayLog.skuRows || []).filter(
    (r) =>
      (sectionFilter === "ALL" || r.sku?.section === sectionFilter) &&
      (!targetLower || String(r.sku?.section || "").toLowerCase() === targetLower)
  );

  const rowsBySection = new Map();
  for (const r of filteredSkus) {
    const sec = r.sku?.section || "";
    if (!rowsBySection.has(sec)) rowsBySection.set(sec, []);
    rowsBySection.get(sec).push(r);
  }
  const sectionOrder = orderedSectionsForNames(rowsBySection.keys());

  const tables = sectionOrder.map((sectionName) => {
    const rows = rowsBySection.get(sectionName) || [];
    const secBags = rows.reduce((sum, r) => sum + Math.max(0, Number(r.closingBags || 0)), 0);
    const secKg = rows.reduce((sum, r) => sum + Math.max(0, Number(r.closingStockKg || 0)), 0);
    return {
      leftHeader: sectionName.toUpperCase(),
      rightHeaderTop: "CLOSING",
      rightHeaderBottom: `INVENTORY (${invTag})`,
      rows: rows.map((row) => ({
        label: displayProductNameForSection(row.sku?.productName, sectionName),
        value: formatBags(row.closingBags)
      })),
      totalLabel: `TOTAL ${sectionName}`,
      totalValue: `${formatBags(secBags)} bags (${formatKg(secKg)} kg)`
    };
  });

  const totalBags = filteredSkus.reduce((sum, r) => sum + Math.max(0, Number(r.closingBags || 0)), 0);
  const totalKg = filteredSkus.reduce((sum, r) => sum + Math.max(0, Number(r.closingStockKg || 0)), 0);
  const stamp = formatSnapshotStamp(now);
  const plantSlug = String(effectiveFilter).replace(/ /g, "_");
  const fileName = `Bulacan_Daily_Snapshot_${plantSlug}_${dayLog.date}_${stamp}.jpg`;

  return {
    title: "10K AGRI FEEDS - DAILY LOG SNAPSHOT",
    subtitle: `Date: ${dayLog.date}  •  Plant: ${effectiveFilter}`,
    kpiSummary: `Closing Stock: ${formatBags(totalBags)} bags (${formatKg(totalKg)} kg)   |   Day Prod: ${formatKg(dayLog.totalProducedDayKg)} kg   |   Day Disp: ${formatKg(dayLog.totalDispatchedDayKg)} kg`,
    tables,
    fileName
  };
}

export function wrapTextLines(text, maxWidth, measureText) {
  if (!text) return [""];
  const safeMaxW = Math.max(24, Number(maxWidth || 24));
  const out = [];
  for (const rawParagraph of String(text).split("\n")) {
    const trimmed = rawParagraph.trim();
    if (!trimmed) {
      out.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    const flushWordByChar = (longWord) => {
      let chunk = "";
      for (const ch of longWord) {
        const candidate = chunk + ch;
        if (chunk && measureText(candidate) > safeMaxW) {
          out.push(chunk);
          chunk = ch;
        } else {
          chunk = candidate;
        }
      }
      if (chunk) current = chunk;
    };
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (measureText(candidate) <= safeMaxW) {
        current = candidate;
      } else {
        if (current) {
          out.push(current);
          current = "";
        }
        if (measureText(word) <= safeMaxW) {
          current = word;
        } else {
          flushWordByChar(word);
        }
      }
    }
    if (current) out.push(current);
  }
  return out.length ? out : [""];
}

export function isAppCheckOrAuthError(err) {
  const msg = String(err?.message || err || "").toLowerCase();
  return (
    msg.includes("app check") ||
    msg.includes("app-check") ||
    msg.includes("[401]") ||
    msg.includes("unauthenticated") ||
    msg.includes("[403]") ||
    msg.includes("permission_denied") ||
    msg.includes("token is invalid")
  );
}

export function isCloudAiFallbackableError(err, hasPersonalKey = false) {
  if (isAppCheckOrAuthError(err)) return true;
  if (hasPersonalKey) return false;
  const msg = String(err?.message || err || "").toLowerCase();
  return (
    msg.includes("ai/fetch-error") ||
    msg.includes("firebasevertexai") ||
    msg.includes("generativelanguage") ||
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("timeout") ||
    msg.includes("timed out") ||
    msg.includes("not found") ||
    msg.includes("[404]") ||
    msg.includes("[400]") ||
    msg.includes("quota") ||
    msg.includes("resource_exhausted") ||
    msg.includes("empty response")
  );
}

function summarizeAgriBotState({
  kpis = {},
  summaries = [],
  batches = [],
  schedules = [],
  orders = [],
  dispatches = [],
  rawMaterials = [],
  boms = [],
  reprocessItems = []
}) {
  const safeSummaries = Array.isArray(summaries) ? summaries : [];
  const safeBatches = Array.isArray(batches) ? batches : [];
  const safeSchedules = Array.isArray(schedules) ? schedules : [];
  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeDispatches = Array.isArray(dispatches) ? dispatches : [];
  const safeRaw = Array.isArray(rawMaterials) ? rawMaterials : [];
  const safeBoms = Array.isArray(boms) ? boms : [];
  const safeReprocess = Array.isArray(reprocessItems) ? reprocessItems : [];

  const summaryByProduct = new Map();
  for (const s of safeSummaries) {
    const key = String(s.sku?.productName || "").trim().toLowerCase();
    if (key) summaryByProduct.set(key, s);
  }

  const activeSchedules = safeSchedules.filter(
    (sc) => sc.status !== "Completed" && sc.status !== "Cancelled"
  );
  const activeSchedBagsByProduct = new Map();
  for (const sc of activeSchedules) {
    const key = String(sc.productName || "").trim().toLowerCase();
    if (key) {
      activeSchedBagsByProduct.set(key, (activeSchedBagsByProduct.get(key) || 0) + Number(sc.targetBags || 0));
    }
  }

  const sectionStats = PLANT_SECTIONS.map((sec) => {
    const secSums = safeSummaries.filter((s) => String(s.sku?.section || "").toUpperCase() === sec);
    const availKg = secSums.reduce((sum, s) => sum + Math.max(0, Number(s.availableStockKg || 0)), 0);
    const availBags = secSums.reduce((sum, s) => sum + Math.max(0, Number(s.availableBags || 0)), 0);
    const openOrdKg = secSums.reduce((sum, s) => sum + Math.max(0, Number(s.openOrdersKg || 0)), 0);
    const criticalCount = secSums.filter((s) => s.status === "Critical").length;
    const secBatches = safeBatches.filter((b) => String(b.section || "").toUpperCase() === sec);
    const expKg = secBatches.reduce((sum, b) => sum + Number(b.expectedWeightKg || 0), 0);
    const actKg = secBatches.reduce((sum, b) => sum + Number(b.actualRecoveredKg || 0), 0);
    const avgRec = expKg > 0 ? (actKg / expKg) * 100 : 100;
    const schedBags = activeSchedules
      .filter((sc) => String(sc.section || "").toUpperCase() === sec)
      .reduce((sum, sc) => sum + Number(sc.targetBags || 0), 0);
    return { section: sec, skuCount: secSums.length, criticalCount, availKg, availBags, openOrdKg, avgRec, schedBags };
  });

  const rankedUrgentSkus = safeSummaries
    .map((s) => {
      const availKg = Number(s.availableStockKg || 0);
      const openOrdKg = Number(s.openOrdersKg || 0);
      const shortfallKg = Math.max(0, openOrdKg - Math.max(0, availKg));
      const schedBags = activeSchedBagsByProduct.get(String(s.sku?.productName || "").trim().toLowerCase()) || 0;
      const suggestedBags = Number(s.suggestedBags || 0);
      const unscheduledBags = Math.max(0, suggestedBags - schedBags);
      return { ...s, shortfallKg, schedBags, unscheduledBags };
    })
    .filter((s) => s.status !== "Healthy" || s.openOrdersKg > 0 || s.netProductionNeededKg > 0)
    .sort((a, b) => {
      if ((a.status === "Critical") !== (b.status === "Critical")) return a.status === "Critical" ? -1 : 1;
      if (b.shortfallKg !== a.shortfallKg) return b.shortfallKg - a.shortfallKg;
      const covA = Number.isFinite(a.daysOfCover) ? a.daysOfCover : 9999;
      const covB = Number.isFinite(b.daysOfCover) ? b.daysOfCover : 9999;
      if (covA !== covB) return covA - covB;
      return Number(b.netProductionNeededKg || 0) - Number(a.netProductionNeededKg || 0);
    });

  const openOrders = safeOrders
    .filter((o) => o.status !== "Fulfilled" && o.status !== "Cancelled")
    .map((o) => {
      const remKg = Math.max(0, Number(o.totalWeightKg || 0) - Number(o.dispatchedWeightKg || 0));
      const bagW = Number(o.bagWeightKg || 25) > 0 ? Number(o.bagWeightKg) : 25;
      const remBags = remKg / bagW;
      const prodSum = summaryByProduct.get(String(o.productName || "").trim().toLowerCase());
      const availKg = Math.max(0, Number(prodSum?.availableStockKg || 0));
      const shortfallKg = Math.max(0, remKg - availKg);
      const shortfallBags = Math.ceil(shortfallKg / bagW);
      const schedBags = activeSchedBagsByProduct.get(String(o.productName || "").trim().toLowerCase()) || 0;
      return {
        ...o,
        remKg,
        remBags,
        availKg,
        shortfallKg,
        shortfallBags,
        schedBags,
        section: prodSum?.sku?.section || "SAN ROQUE",
        lineRemarks: prodSum?.sku?.defaultRemarks || "MIXING/CONVEYOR"
      };
    })
    .sort((a, b) => {
      if (Boolean(b.rushOrder) !== Boolean(a.rushOrder)) return b.rushOrder ? 1 : -1;
      if (Boolean(b.priority) !== Boolean(a.priority)) return b.priority ? 1 : -1;
      const dCmp = String(a.dueDate || "9999").localeCompare(String(b.dueDate || "9999"));
      if (dCmp !== 0) return dCmp;
      return b.shortfallKg - a.shortfallKg;
    });

  const lowRecBatches = safeBatches
    .filter((b) => Number(b.recoveryPct ?? 100) < 98.5)
    .sort((a, b) => Number(a.recoveryPct ?? 100) - Number(b.recoveryPct ?? 100));

  const heldDispatches = safeDispatches.filter(
    (d) => Boolean(d.isHeld) || String(d.dispatchStatus || "").toLowerCase() === "held"
  );
  const returnedDispatches = safeDispatches.filter(
    (d) => Boolean(d.hasReturn) || Boolean(d.returnConfirmed) || String(d.dispatchStatus || "").toLowerCase() === "returned"
  );
  const activeReprocess = safeReprocess.filter(
    (r) => !r.flaggedToInventory && r.status !== "Flagged to Inventory"
  );

  const rawForecasts = safeRaw.length > 0
    ? computeRawMaterialForecasts({ materials: safeRaw, batches: safeBatches, schedules: safeSchedules, boms: safeBoms })
    : [];
  const urgentRaw = rawForecasts.filter((f) => f.status !== "Healthy");

  return {
    kpis,
    safeSummaries,
    safeBatches,
    activeSchedules,
    sectionStats,
    rankedUrgentSkus,
    openOrders,
    lowRecBatches,
    heldDispatches,
    returnedDispatches,
    activeReprocess,
    rawForecasts,
    urgentRaw,
    boms: safeBoms
  };
}

export function buildAiPlantContextSnapshot({
  kpis = {},
  summaries = [],
  batches = [],
  schedules = [],
  orders = [],
  dispatches = [],
  rawMaterials = [],
  boms = [],
  reprocessItems = []
}) {
  const snap = summarizeAgriBotState({
    kpis,
    summaries,
    batches,
    schedules,
    orders,
    dispatches,
    rawMaterials,
    boms,
    reprocessItems
  });

  const criticalSkusCount = Number(
    kpis.criticalSkus ??
      kpis.criticalSkuCount ??
      snap.safeSummaries.filter((s) => s.status === "Critical").length
  );
  const skusNeedingProdCount = Number(
    kpis.skusNeedingProd ??
      snap.safeSummaries.filter((s) => Number(s.netProductionNeededKg || 0) > 0).length
  );

  const lines = [
    `KPIs: TotalAvail=${formatKg(kpis.totalStockKg)}kg (${formatBags(kpis.totalBags)} bags), TotalDispatched=${formatKg(kpis.totalDispatchedKg)}kg, OpenOrders=${formatKg(kpis.openOrderKg)}kg, AvgRecovery=${Number(kpis.avgRecoveryPct ?? 100).toFixed(2)}%, SKUsNeedingProd=${skusNeedingProdCount}, CriticalSKUs=${criticalSkusCount}, ActiveOrders=${snap.openOrders.length}, ActiveSched=${snap.activeSchedules.length}`
  ];

  lines.push("Plant Sections Overview:");
  for (const sec of snap.sectionStats) {
    lines.push(
      `- ${sec.section}: ${sec.skuCount} SKUs (${sec.criticalCount} critical), Avail=${formatKg(sec.availKg)}kg (${formatBags(sec.availBags)} bags), OpenOrd=${formatKg(sec.openOrdKg)}kg, ActiveSched=${sec.schedBags}b, AvgRec=${sec.avgRec.toFixed(2)}%`
    );
  }

  lines.push(`Urgent / Critical / Watch & Order-Active SKUs (${snap.rankedUrgentSkus.length} of ${snap.safeSummaries.length} total):`);
  for (const s of snap.rankedUrgentSkus.slice(0, 40)) {
    const cover = !Number.isFinite(s.daysOfCover) ? "No recent dispatch" : `${Number(s.daysOfCover).toFixed(1)}d`;
    lines.push(
      `- ${s.sku.productName} [${s.sku.section}]: Avail=${formatKg(s.availableStockKg)}kg (${formatBags(s.availableBags)}b), OpenOrd=${formatKg(s.openOrdersKg)}kg, Shortfall=${formatKg(s.shortfallKg)}kg, AvgDisp=${formatKg(s.avgDailyDispatchKg)}kg/d, Cover=${cover}, NetNeeded=${formatKg(s.netProductionNeededKg)}kg (${s.suggestedBags}b), Sched=${s.schedBags}b, UnschedGap=${s.unscheduledBags}b, Status=${s.status}, Line=${s.sku.defaultRemarks || ""}`
    );
  }
  const healthySkus = snap.safeSummaries.filter((s) => s.status === "Healthy" && Number(s.openOrdersKg || 0) <= 0);
  if (healthySkus.length > 0) {
    const topHealthy = [...healthySkus]
      .sort((a, b) => Number(b.availableStockKg || 0) - Number(a.availableStockKg || 0))
      .slice(0, 8)
      .map((s) => `${s.sku.productName}: ${formatBags(s.availableBags)}b (${formatKg(s.availableStockKg)}kg)`)
      .join("; ");
    lines.push(`Healthy Stocked SKUs (${healthySkus.length}): ${topHealthy}`);
  }

  lines.push(`Active Customer Orders (${snap.openOrders.length}):`);
  if (snap.openOrders.length === 0) {
    lines.push("- None");
  } else {
    for (const o of snap.openOrders.slice(0, 25)) {
      const flags = [o.rushOrder ? "RUSH" : "", o.priority ? "PRIORITY" : ""].filter(Boolean).join(",") || "Standard";
      lines.push(
        `- ${o.orderCode} | ${o.customer} | ${o.productName} | Rem=${formatKg(o.remKg)}kg (${formatBags(o.remBags)}b) of ${formatKg(o.totalWeightKg)}kg | Due=${o.dueDate} | ${o.status} | Flags=${flags} | StockShortfall=${formatKg(o.shortfallKg)}kg`
      );
    }
  }

  const totalVarKg = snap.safeBatches.reduce((sum, b) => sum + Number(b.varianceKg || 0), 0);
  lines.push(`Total Production Batches=${snap.safeBatches.length}, CumulativeVariance=${formatKg(totalVarKg)}kg`);
  lines.push(
    `Low Recovery Batches (<98.5%): ${
      snap.lowRecBatches.length === 0
        ? "None"
        : snap.lowRecBatches
            .slice(0, 15)
            .map((b) => `${b.date} ${b.productName}: ${Number(b.recoveryPct || 0).toFixed(2)}% (${formatKg(b.varianceKg)}kg)`)
            .join("; ")
    }`
  );

  lines.push(`Active Scheduled Queue (${snap.activeSchedules.length}):`);
  if (snap.activeSchedules.length === 0) {
    lines.push("- None");
  } else {
    for (const sc of snap.activeSchedules.slice(0, 15)) {
      const poStr = Array.isArray(sc.linkedOrderCodes) && sc.linkedOrderCodes.length
        ? ` | POs=${sc.linkedOrderCodes.join(",")}`
        : sc.linkedOrderCode
          ? ` | POs=${sc.linkedOrderCode}`
          : "";
      lines.push(
        `- ${sc.scheduledDate} | ${sc.section} | ${sc.productName} | ${sc.targetBags} bags (${formatKg(sc.expectedWeightKg)}kg) | ${sc.lineRemarks} | ${sc.priority} | ${sc.status}${poStr}`
      );
    }
  }

  lines.push(
    `Dispatches & Gate Status: TotalDispatches=${dispatches.length}, HeldLoads=${snap.heldDispatches.length}, ReturnedDispatches=${snap.returnedDispatches.length}, ActiveReprocessQueue=${snap.activeReprocess.length}`
  );
  for (const d of snap.heldDispatches.slice(0, 8)) {
    lines.push(`- HELD DR ${d.drReference} | ${d.customer} | ${d.productName} | ${formatKg(d.totalWeightKg)}kg | Remarks=${d.heldRemarks || ""}`);
  }
  for (const r of snap.activeReprocess.slice(0, 10)) {
    lines.push(`- REPROCESS ${r.status}: ${r.productName} [${r.section}] | ${r.returnedBags}b (${formatKg(r.returnedWeightKg)}kg) | Reason=${r.returnReason} | FastAction=${Boolean(r.fastActionNeeded)}`);
  }

  if (rawMaterials.length > 0) {
    lines.push(
      `Raw Materials Alert Watch (${snap.urgentRaw.length}/${rawMaterials.length}): ${
        snap.urgentRaw.length === 0
          ? "All raw materials healthy"
          : snap.urgentRaw
              .slice(0, 15)
              .map((f) => {
                const usedIn = snap.boms
                  .filter((bom) => (bom.lines || []).some((l) => l.materialId === f.material.id || String(l.materialName || "").toLowerCase() === String(f.material.name || "").toLowerCase()))
                  .slice(0, 3)
                  .map((b) => b.productName)
                  .join(",");
                const bomPart = usedIn ? `, UsedIn=[${usedIn}]` : "";
                return `${f.material.name} (${formatKg(f.material.currentStockKg)}kg on hand, ${f.projectedRunOutLabel}, Lead=${f.material.leadTimeDays}d, RecRestock=${formatKg(f.recommendedRestockKg)}kg, ${f.status}${bomPart})`;
              })
              .join("; ")
      }`
    );
  }

  return lines.join("\n");
}

export function buildLocalAgriBotInsight(payload = {}) {
  const snap = summarizeAgriBotState(payload);
  const kpis = snap.kpis || {};
  const criticalSkusCount = Number(
    kpis.criticalSkus ??
      kpis.criticalSkuCount ??
      snap.safeSummaries.filter((s) => s.status === "Critical").length
  );
  const zeroStockCount = snap.safeSummaries.filter((s) => Number(s.availableStockKg || 0) <= 0).length;
  const unscheduledCritical = snap.rankedUrgentSkus.filter((s) => s.unscheduledBags > 0);
  const totalUnschedBags = unscheduledCritical.reduce((sum, s) => sum + s.unscheduledBags, 0);

  const executiveSummary =
    `Bulacan Plant holds ${formatKg(kpis.totalStockKg)} kg (${formatBags(kpis.totalBags)} bags) across ${snap.safeSummaries.length} SKUs, ` +
    `with ${criticalSkusCount} critical SKUs (${zeroStockCount} at zero stock) and ${snap.openOrders.length} active customer POs totaling ${formatKg(kpis.openOrderKg)} kg. ` +
    `Average production recovery stands at ${Number(kpis.avgRecoveryPct ?? 100).toFixed(2)}% across ${snap.safeBatches.length} batches, ` +
    `with ${snap.activeSchedules.length} active scheduled runs and ${formatBags(totalUnschedBags)} bags of unscheduled production deficit.`;

  const stockoutAlerts = snap.rankedUrgentSkus.slice(0, 8).map((s) => {
    const covLabel = !Number.isFinite(s.daysOfCover)
      ? (Number(s.availableStockKg || 0) <= 0 ? "0.0d (Out of Stock)" : "No recent dispatch")
      : `${Number(s.daysOfCover).toFixed(1)}d cover`;
    const gapNote = s.shortfallKg > 0 ? ` • PO shortfall ${formatKg(s.shortfallKg)} kg` : "";
    const schedNote = s.schedBags > 0 ? ` • ${s.schedBags}b scheduled` : " • Unscheduled";
    return `${s.sku.productName} [${s.sku.section}]: ${formatKg(s.availableStockKg)} kg (${formatBags(s.availableBags)} bags), ${covLabel}${gapNote}${schedNote}. Need ${s.suggestedBags} bags.`;
  });

  const orderPriorityAlerts = snap.openOrders.slice(0, 6).map((o) => {
    const tag = o.rushOrder ? "[RUSH] " : o.priority ? "[PRIORITY] " : "";
    const statusDesc = o.shortfallKg > 0
      ? `SHORT ${o.shortfallBags} bags (${formatKg(o.shortfallKg)} kg) vs ${formatKg(o.availKg)} kg avail`
      : `Stock ready (${formatKg(o.availKg)} kg avail for dispatch)`;
    return `${tag}${o.orderCode} • ${o.customer}: ${o.productName} — ${formatBags(o.remBags)} bags (${formatKg(o.remKg)} kg) remaining, due ${o.dueDate} • ${statusDesc}.`;
  });

  const recoveryWarnings = [];
  for (const b of snap.lowRecBatches.slice(0, 6)) {
    recoveryWarnings.push(
      `${b.date} • ${b.productName} [${b.section}]: ${Number(b.recoveryPct || 0).toFixed(2)}% recovery (${formatKg(b.varianceKg)} kg variance on ${b.remarks || "line"}).`
    );
  }
  for (const h of snap.heldDispatches.slice(0, 3)) {
    recoveryWarnings.push(
      `GATE HOLD DR ${h.drReference} (${h.customer}): ${h.productName} (${formatKg(h.totalWeightKg)} kg) — ${h.heldRemarks || "Pending release"}.`
    );
  }
  for (const r of snap.activeReprocess.slice(0, 3)) {
    recoveryWarnings.push(
      `REPROCESS (${r.status}): ${r.productName} [${r.section}] • ${r.returnedBags} bags (${formatKg(r.returnedWeightKg)} kg) — ${r.returnReason}.`
    );
  }

  const rawMaterialAlerts = snap.urgentRaw.slice(0, 6).map((f) => {
    const usedIn = snap.boms
      .filter((bom) => (bom.lines || []).some((l) => l.materialId === f.material.id || String(l.materialName || "").toLowerCase() === String(f.material.name || "").toLowerCase()))
      .slice(0, 3)
      .map((b) => b.productName)
      .join(", ");
    const bomNote = usedIn ? ` (Used in: ${usedIn})` : "";
    return `${f.material.name} [${f.status}]: ${formatKg(f.material.currentStockKg)} kg on hand (${f.projectedRunOutLabel}, lead ${f.material.leadTimeDays}d) — recommended restock ${formatKg(f.recommendedRestockKg)} kg${bomNote}.`;
  });

  const shiftRecommendations = [];
  const lineGroups = new Map();
  for (const s of unscheduledCritical.slice(0, 10)) {
    const key = `${s.sku.section} | ${s.sku.defaultRemarks || "MIXING/CONVEYOR"}`;
    if (!lineGroups.has(key)) lineGroups.set(key, []);
    lineGroups.get(key).push(`${s.sku.productName} (${s.unscheduledBags} bags)`);
  }
  for (const [lineKey, items] of lineGroups.entries()) {
    shiftRecommendations.push(`Schedule on ${lineKey}: ${items.join(", ")}.`);
  }
  if (shiftRecommendations.length === 0 && snap.activeSchedules.length > 0) {
    for (const sc of snap.activeSchedules.slice(0, 5)) {
      shiftRecommendations.push(
        `Execute ${sc.scheduledDate} ${sc.section} (${sc.lineRemarks}): ${sc.productName} — ${sc.targetBags} bags (${sc.priority}, ${sc.status}).`
      );
    }
  }

  return {
    executiveSummary,
    stockoutAlerts,
    orderPriorityAlerts,
    recoveryWarnings,
    rawMaterialAlerts,
    shiftRecommendations,
    engineMode: "telemetry"
  };
}

export function answerLocalAgriBotQuestion(question, payload = {}) {
  const q = String(question || "").trim();
  const ql = q.toLowerCase();
  const snap = summarizeAgriBotState(payload);
  const kpis = snap.kpis || {};
  const criticalSkusCount = Number(
    kpis.criticalSkus ??
      kpis.criticalSkuCount ??
      snap.safeSummaries.filter((s) => s.status === "Critical").length
  );

  // Check if user asked about a specific Plant Section
  const matchedSection = PLANT_SECTIONS.find((sec) => {
    const sl = sec.toLowerCase();
    return ql.includes(sl) || (sl.includes("la union") && ql.includes("quail"));
  });
  if (matchedSection) {
    const secStat = snap.sectionStats.find((x) => x.section === matchedSection);
    const secCritical = snap.rankedUrgentSkus.filter((s) => s.sku.section === matchedSection);
    const secOrders = snap.openOrders.filter((o) => o.section === matchedSection);
    const secSched = snap.activeSchedules.filter((sc) => sc.section === matchedSection);
    const lines = [
      `${matchedSection} Section Summary:`,
      `• Stock: ${formatKg(secStat?.availKg)} kg (${formatBags(secStat?.availBags)} bags) across ${secStat?.skuCount || 0} SKUs (${secStat?.criticalCount || 0} critical)`,
      `• Open Demand: ${formatKg(secStat?.openOrdKg)} kg across ${secOrders.length} active POs | Active Schedules: ${secSched.length} runs (${secStat?.schedBags || 0} bags) | Avg Recovery: ${(secStat?.avgRec ?? 100).toFixed(2)}%`
    ];
    if (secCritical.length) {
      lines.push("\nTop Priority SKUs:");
      for (const s of secCritical.slice(0, 8)) {
        lines.push(`• ${s.sku.productName}: ${formatBags(s.availableBags)}b avail (${formatKg(s.availableStockKg)} kg), Need ${s.suggestedBags}b (${s.lineRemarks || s.sku.defaultRemarks})`);
      }
    }
    if (secOrders.length) {
      lines.push("\nActive Orders:");
      for (const o of secOrders.slice(0, 5)) {
        lines.push(`• ${o.orderCode} (${o.customer}): ${o.productName} — ${formatBags(o.remBags)}b left, due ${o.dueDate}`);
      }
    }
    return lines.join("\n");
  }

  // Overall plant summary / overview / greetings / help
  if (
    ql === "hi" ||
    ql === "hello" ||
    ql === "help" ||
    ql.includes("summary") && !ql.includes("recovery") ||
    ql.includes("overview") ||
    ql.includes("today") ||
    ql.includes("status") ||
    ql.includes("what can you")
  ) {
    const zeroCount = snap.safeSummaries.filter((s) => Number(s.availableStockKg || 0) <= 0).length;
    const lines = [
      `10K Agri bot • Bulacan Plant Live Overview:`,
      `• Inventory: ${formatKg(kpis.totalStockKg)} kg (${formatBags(kpis.totalBags)} bags) across ${snap.safeSummaries.length} SKUs — ${criticalSkusCount} critical (${zeroCount} out of stock)`,
      `• Orders & Dispatches: ${snap.openOrders.length} active POs (${formatKg(kpis.openOrderKg)} kg remaining) • ${formatKg(kpis.totalDispatchedKg)} kg total dispatched • ${snap.heldDispatches.length} gate holds`,
      `• Milling & Recovery: ${Number(kpis.avgRecoveryPct ?? 100).toFixed(2)}% avg recovery (${snap.lowRecBatches.length} batches < 98.5%) • ${snap.activeSchedules.length} scheduled runs • ${snap.urgentRaw.length} raw material alerts`
    ];
    lines.push("\nPlant Section Breakdown:");
    for (const sec of snap.sectionStats) {
      lines.push(`• ${sec.section}: ${formatBags(sec.availBags)}b (${formatKg(sec.availKg)} kg) • ${sec.criticalCount} critical • ${sec.schedBags}b scheduled`);
    }
    if (snap.openOrders.length) {
      lines.push("\nMost Urgent Customer Order:");
      const topO = snap.openOrders[0];
      lines.push(`• ${topO.rushOrder ? "[RUSH] " : ""}${topO.orderCode} (${topO.customer}): ${topO.productName} — ${formatBags(topO.remBags)}b left, due ${topO.dueDate}`);
    }
    return lines.join("\n");
  }

  // Raw Material / BOM query
  if (ql.includes("raw") || ql.includes("material") || ql.includes("bom") || ql.includes("corn") || ql.includes("soya") || ql.includes("restock") || ql.includes("ingredient")) {
    if (snap.rawForecasts.length === 0) {
      return "No raw materials are loaded yet in this workspace. Open Raw Materials to sync or add Macro & Micro stock.";
    }
    const urgent = snap.urgentRaw;
    const lines = [
      `Raw Material & BOM Forecast (${urgent.length} alerts out of ${snap.rawForecasts.length} materials):`
    ];
    const bomUsageText = (f) => {
      const usedIn = snap.boms
        .filter((bom) => (bom.lines || []).some((l) => l.materialId === f.material.id || String(l.materialName || "").toLowerCase() === String(f.material.name || "").toLowerCase()))
        .slice(0, 3)
        .map((b) => b.productName)
        .join(", ");
      return usedIn ? ` • UsedIn: ${usedIn}` : "";
    };
    if (urgent.length === 0) {
      lines.push("All Macro & Micro raw materials currently have healthy stock cover above lead-time reorder thresholds.");
      const lowest = [...snap.rawForecasts]
        .filter((f) => Number.isFinite(f.daysUntilRunOut))
        .sort((a, b) => a.daysUntilRunOut - b.daysUntilRunOut)
        .slice(0, 5);
      if (lowest.length) {
        lines.push("\nEarliest Projected Drawdown:");
        for (const f of lowest) {
          lines.push(`• ${f.material.name}: ${formatKg(f.material.currentStockKg)} kg (${f.projectedRunOutLabel})${bomUsageText(f)}`);
        }
      }
    } else {
      for (const f of urgent.slice(0, 12)) {
        lines.push(
          `• [${f.status}] ${f.material.name}: ${formatKg(f.material.currentStockKg)} kg on hand • ${f.projectedRunOutLabel} • Lead ${f.material.leadTimeDays}d • Restock ${formatKg(f.recommendedRestockKg)} kg${bomUsageText(f)}`
        );
      }
    }
    return lines.join("\n");
  }

  // Dispatches / Fleet / DR / Gate Holds query
  if (ql.includes("dispatch") || ql.includes("deliver") || ql.includes("dr-") || ql.includes("truck") || ql.includes("driver") || ql.includes("weighbridge") || ql.includes("fleet")) {
    const safeDispatches = Array.isArray(payload.dispatches) ? payload.dispatches : [];
    const lines = [
      `Dispatches & Gate Status (${safeDispatches.length} total logs • ${formatKg(kpis.totalDispatchedKg)} kg net delivered • ${snap.heldDispatches.length} held loads • ${snap.returnedDispatches.length} returned):`
    ];
    if (snap.heldDispatches.length) {
      lines.push("\nActive Gate Holds:");
      for (const h of snap.heldDispatches.slice(0, 6)) {
        lines.push(`• HELD DR ${h.drReference} (${h.customer}): ${h.productName} ${formatKg(h.totalWeightKg)} kg — ${h.heldRemarks || "Pending release"}`);
      }
    }
    if (safeDispatches.length) {
      lines.push("\nRecent Dispatches:");
      for (const d of safeDispatches.slice(0, 8)) {
        const fleet = [d.driverName, d.truckNumber].filter(Boolean).join(" / ");
        const fleetTag = fleet ? ` • ${fleet}` : "";
        lines.push(`• ${d.date} | DR ${d.drReference || "N/A"} | ${d.customer}: ${d.productName} (${formatBags(d.bagsDispatched)}b, ${formatKg(d.totalWeightKg)} kg) [${d.dispatchStatus || "Delivered"}]${fleetTag}`);
      }
    } else {
      lines.push("• No dispatch records found in this workspace yet.");
    }
    return lines.join("\n");
  }

  // Customer Orders / POs query
  if (ql.includes("order") || ql.includes("customer") || ql.includes("po-") || ql.includes("rush") || (ql.includes("risk") && ql.includes("order"))) {
    if (snap.openOrders.length === 0) {
      return `There are 0 open customer orders right now (${formatKg(kpis.totalStockKg)} kg total finished stock available).`;
    }
    const atRisk = snap.openOrders.filter((o) => o.shortfallKg > 0);
    const ready = snap.openOrders.filter((o) => o.shortfallKg <= 0);
    const lines = [
      `Customer Order Intelligence (${snap.openOrders.length} active POs • ${formatKg(kpis.openOrderKg)} kg remaining • ${atRisk.length} short on stock, ${ready.length} ready to load):`
    ];
    if (atRisk.length) {
      lines.push("\nOrders Facing Stock Shortfall (Produce First):");
      for (const o of atRisk.slice(0, 10)) {
        const tag = o.rushOrder ? "[RUSH] " : o.priority ? "[PRIORITY] " : "";
        lines.push(
          `• ${tag}${o.orderCode} • ${o.customer}: ${o.productName} (${o.section}) — ${formatBags(o.remBags)}b needed, ${formatKg(o.availKg)} kg avail -> SHORT ${o.shortfallBags} bags (${formatKg(o.shortfallKg)} kg), due ${o.dueDate}`
        );
      }
    }
    if (ready.length) {
      lines.push("\nOrders Ready for Dispatch:");
      for (const o of ready.slice(0, 6)) {
        lines.push(`• ${o.orderCode} • ${o.customer}: ${o.productName} (${formatBags(o.remBags)}b left, due ${o.dueDate})`);
      }
    }
    return lines.join("\n");
  }

  // Recovery / Batch Variance / Reprocess query
  if (ql.includes("recovery") || ql.includes("variance") || ql.includes("loss") || ql.includes("batch") || ql.includes("98.5") || ql.includes("reprocess") || ql.includes("return") || ql.includes("hold")) {
    const totalVar = snap.safeBatches.reduce((sum, b) => sum + Number(b.varianceKg || 0), 0);
    const lines = [
      `Production Recovery & Quality Summary (${snap.safeBatches.length} batches • Avg Recovery: ${Number(kpis.avgRecoveryPct ?? 100).toFixed(2)}% • Net Variance: ${formatKg(totalVar)} kg):`
    ];
    if (snap.lowRecBatches.length === 0) {
      lines.push("• Zero production batches recorded below 98.5% recovery.");
    } else {
      lines.push(`\nBatches Below 98.5% Target (${snap.lowRecBatches.length}):`);
      for (const b of snap.lowRecBatches.slice(0, 10)) {
        lines.push(
          `• ${b.date} | ${b.productName} [${b.section}]: ${Number(b.recoveryPct || 0).toFixed(2)}% (${formatKg(b.varianceKg)} kg variance, ${b.bagsProduced}b, ${b.remarks || ""})`
        );
      }
    }
    if (snap.heldDispatches.length || snap.activeReprocess.length) {
      lines.push(`\nGate Holds (${snap.heldDispatches.length}) & Active Reprocess Queue (${snap.activeReprocess.length}):`);
      for (const h of snap.heldDispatches.slice(0, 5)) {
        lines.push(`• HELD DR ${h.drReference} (${h.customer}): ${h.productName} ${formatKg(h.totalWeightKg)} kg — ${h.heldRemarks || ""}`);
      }
      for (const r of snap.activeReprocess.slice(0, 6)) {
        lines.push(`• ${r.status}: ${r.productName} [${r.section}] ${r.returnedBags}b (${formatKg(r.returnedWeightKg)} kg) — ${r.returnReason}`);
      }
    }
    return lines.join("\n");
  }

  // Shift Planning / Schedule query
  if (ql.includes("shift") || ql.includes("plan") || ql.includes("schedule") || ql.includes("line") || ql.includes("mixing") || ql.includes("grinding") || ql.includes("tomorrow") || ql.includes("24h")) {
    const unsched = snap.rankedUrgentSkus.filter((s) => s.unscheduledBags > 0);
    const lines = [
      `Next 24h Milling Shift Plan (${unsched.length} unscheduled SKUs needing production • ${snap.activeSchedules.length} already queued):`
    ];
    if (snap.activeSchedules.length) {
      lines.push("\nCurrently Queued Schedules:");
      for (const sc of snap.activeSchedules.slice(0, 8)) {
        lines.push(`• ${sc.scheduledDate} | ${sc.section} | ${sc.lineRemarks}: ${sc.productName} — ${sc.targetBags} bags (${sc.priority}, ${sc.status})`);
      }
    }
    if (unsched.length) {
      lines.push("\nRecommended Additions by Section & Milling Line:");
      const grouped = new Map();
      for (const s of unsched.slice(0, 14)) {
        const key = `${s.sku.section} • ${s.sku.defaultRemarks || "MIXING/CONVEYOR"}`;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(s);
      }
      for (const [groupKey, list] of grouped.entries()) {
        const summaryStr = list.map((s) => `${s.sku.productName}: ${s.unscheduledBags}b`).join("; ");
        lines.push(`• ${groupKey}: ${summaryStr}`);
      }
    } else if (snap.activeSchedules.length === 0) {
      lines.push("All active SKUs currently have sufficient stock and zero unscheduled demand.");
    }
    if (snap.urgentRaw.length) {
      lines.push(`\nIngredient Watch Before Milling: ${snap.urgentRaw.slice(0, 4).map((f) => `${f.material.name} (${f.projectedRunOutLabel})`).join(", ")}.`);
    }
    return lines.join("\n");
  }

  // Specific SKU or Customer search match inside question
  const tokens = ql.replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((t) => t.length >= 4 && !["which", "what", "will", "stock", "first", "about", "plant", "check", "plan", "should", "need", "show"].includes(t));
  if (tokens.length > 0) {
    const matchedSkus = snap.safeSummaries.filter((s) => {
      const name = String(s.sku?.productName || "").toLowerCase();
      return tokens.some((t) => name.includes(t));
    });
    const matchedOrders = snap.openOrders.filter((o) => {
      const hay = `${o.orderCode} ${o.customer} ${o.productName}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });
    if ((matchedSkus.length > 0 && matchedSkus.length <= 10) || matchedOrders.length > 0) {
      const lines = [];
      if (matchedSkus.length > 0 && matchedSkus.length <= 10) {
        lines.push(`Matched SKU Telemetry (${matchedSkus.length}):`);
        for (const s of matchedSkus) {
          const cov = !Number.isFinite(s.daysOfCover) ? "No recent dispatch" : `${Number(s.daysOfCover).toFixed(1)}d`;
          lines.push(`• ${s.sku.productName} [${s.sku.section}]: ${formatBags(s.availableBags)}b (${formatKg(s.availableStockKg)} kg), OpenOrd=${formatKg(s.openOrdersKg)} kg, Cover=${cov}, NetNeeded=${s.suggestedBags}b (${s.status})`);
        }
      }
      if (matchedOrders.length) {
        lines.push(lines.length ? "\nRelated Open Orders:" : `Matched Open Orders (${matchedOrders.length}):`);
        for (const o of matchedOrders.slice(0, 8)) {
          lines.push(`• ${o.orderCode} (${o.customer}): ${o.productName} — ${formatBags(o.remBags)}b left, due ${o.dueDate}`);
        }
      }
      if (lines.length) return lines.join("\n");
    }
  }

  // Default: Stockout Risk & Overall Plant Verdict (also handles "Which SKUs will stock out first?")
  const zeroSkus = snap.rankedUrgentSkus.filter((s) => Number(s.availableStockKg || 0) <= 0);
  const lowCoverSkus = snap.rankedUrgentSkus.filter((s) => Number(s.availableStockKg || 0) > 0);
  const lines = [
    `10K Agri bot Stockout & Plant Priorities (${criticalSkusCount} Critical SKUs • ${zeroSkus.length} Zero-Stock • ${formatKg(kpis.totalStockKg)} kg total avail):`
  ];
  if (zeroSkus.length) {
    lines.push(`\nImmediate Zero-Stock SKUs (Showing top ${Math.min(10, zeroSkus.length)} of ${zeroSkus.length}):`);
    for (const s of zeroSkus.slice(0, 10)) {
      const ordTag = s.openOrdersKg > 0 ? ` | Open POs: ${formatKg(s.openOrdersKg)} kg` : "";
      lines.push(`• ${s.sku.productName} [${s.sku.section}]: 0 bags avail${ordTag} | Target: ${s.suggestedBags}b (${s.sku.defaultRemarks})`);
    }
  }
  if (lowCoverSkus.length) {
    lines.push("\nLowest Days-of-Cover Stocked SKUs:");
    for (const s of lowCoverSkus.slice(0, 8)) {
      const cov = !Number.isFinite(s.daysOfCover) ? "Watch" : `${Number(s.daysOfCover).toFixed(1)}d`;
      lines.push(`• ${s.sku.productName} [${s.sku.section}]: ${formatBags(s.availableBags)}b (${formatKg(s.availableStockKg)} kg) • ${cov} • Need ${s.suggestedBags}b`);
    }
  }
  lines.push("\nSection Breakdown:");
  for (const sec of snap.sectionStats) {
    lines.push(`• ${sec.section}: ${formatBags(sec.availBags)} bags (${formatKg(sec.availKg)} kg) • ${sec.criticalCount} critical`);
  }
  return lines.join("\n");
}


export function resolveWorkspaceSelection({
  savedWorkspaceId = "",
  personalUid = "",
  myInvites = [],
  deepLinkParams = {}
}) {
  const cleanPersonal = String(personalUid || "").trim();
  const cleanSaved = String(savedWorkspaceId || "").trim();
  const activeShared = (Array.isArray(myInvites) ? myInvites : []).filter(
    (inv) => inv && inv.status === "Active" && inv.workspaceOwnerId && inv.workspaceOwnerId !== cleanPersonal
  );
  const validOwnerIds = new Set([cleanPersonal, ...activeShared.map((i) => i.workspaceOwnerId)].filter(Boolean));

  const linkedOwnerId = String(deepLinkParams?.workspaceOwnerId || "").trim();
  const linkedInviteId = String(deepLinkParams?.inviteId || "").trim();

  const matchingPendingInvite = (Array.isArray(myInvites) ? myInvites : []).find(
    (inv) =>
      inv &&
      inv.status === "Pending" &&
      ((linkedInviteId && inv.id === linkedInviteId) || (linkedOwnerId && inv.workspaceOwnerId === linkedOwnerId))
  ) || null;

  let targetWorkspaceId = cleanPersonal;
  if (linkedOwnerId && validOwnerIds.has(linkedOwnerId)) {
    targetWorkspaceId = linkedOwnerId;
  } else if (cleanSaved && validOwnerIds.has(cleanSaved)) {
    targetWorkspaceId = cleanSaved;
  } else if (!cleanSaved && activeShared.length > 0) {
    targetWorkspaceId = activeShared[0].workspaceOwnerId;
  }

  return {
    targetWorkspaceId,
    pinnedPendingInvite: matchingPendingInvite,
    linkedOwnerPendingJoin: Boolean(linkedOwnerId && !validOwnerIds.has(linkedOwnerId))
  };
}

export const WORKSPACE_EXPLICIT_STORAGE_PREFIX = "feedmill_web_ws_explicit_";
export const LEGACY_WORKSPACE_STORAGE_PREFIX = "feedmill_web_ws_";

export function readExplicitWorkspaceChoice({
  explicitValue = "",
  legacyValue = "",
  personalUid = ""
} = {}) {
  const cleanExplicit = String(explicitValue || "").trim();
  const cleanLegacy = String(legacyValue || "").trim();
  const cleanPersonal = String(personalUid || "").trim();

  if (cleanExplicit) {
    return { savedWorkspaceId: cleanExplicit, hasExplicitChoice: true };
  }
  // Ignore legacy personal-UID entries because previous versions auto-wrote user.uid on startup
  // and inadvertently prevented auto-switching to joined shared workspaces.
  if (cleanLegacy && cleanLegacy !== cleanPersonal) {
    return { savedWorkspaceId: cleanLegacy, hasExplicitChoice: true };
  }
  return { savedWorkspaceId: "", hasExplicitChoice: false };
}

export function getWorkspaceSyncErrorSummary(workspaceSync = {}) {
  if (!workspaceSync || typeof workspaceSync !== "object") return "";
  const parts = [];
  if (workspaceSync.inviteError) parts.push(`Invites: ${workspaceSync.inviteError}`);
  if (workspaceSync.membershipError) parts.push(`Membership: ${workspaceSync.membershipError}`);
  const colErrors = workspaceSync.collectionErrors;
  if (colErrors && typeof colErrors === "object") {
    for (const [colName, msg] of Object.entries(colErrors)) {
      if (msg) parts.push(`${colName}: ${msg}`);
    }
  } else if (workspaceSync.collectionError) {
    parts.push(String(workspaceSync.collectionError));
  }
  return parts.join(" | ");
}

export const TOTAL_WORKSPACE_COLLECTIONS = 13;

export function computeHeaderSyncStatus({
  workspaceSync = {},
  hydratedCollectionsCount = 0,
  totalCollectionsCount = TOTAL_WORKSPACE_COLLECTIONS,
  isOnline = true,
  isSharedWorkspace = false
} = {}) {
  const errorSummary = getWorkspaceSyncErrorSummary(workspaceSync);
  const lastSyncTime = String(workspaceSync?.lastSyncTime || "").trim();
  const safeHydrated = Math.max(0, Number(hydratedCollectionsCount || 0));
  const safeTotal = Math.max(1, Number(totalCollectionsCount || TOTAL_WORKSPACE_COLLECTIONS));

  if (!isOnline) {
    return {
      level: "offline",
      label: "Offline",
      detail: lastSyncTime ? `Last synced ${lastSyncTime}` : "Browser offline • cached view",
      errorSummary
    };
  }
  if (errorSummary) {
    return {
      level: "warn",
      label: "Sync Warning",
      detail: errorSummary,
      errorSummary
    };
  }
  if (safeHydrated < safeTotal) {
    return {
      level: "connecting",
      label: `Syncing (${safeHydrated}/${safeTotal})`,
      detail: isSharedWorkspace ? "Connecting shared workspace..." : "Connecting personal workspace...",
      errorSummary: ""
    };
  }
  return {
    level: "live",
    label: "Synced Live",
    detail: lastSyncTime ? `Updated ${lastSyncTime}` : isSharedWorkspace ? "Shared real-time" : "Personal real-time",
    errorSummary: ""
  };
}

