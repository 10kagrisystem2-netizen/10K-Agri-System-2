import {
  FIRESTORE_DATABASE_ID,
  FIRESTORE_PROJECT_ID,
  PLANT_SECTIONS,
  REPORT_SECTION_OPTIONS,
  WORKSPACE_ROLE_OPTIONS,
  availableSummarySections,
  buildPlantReport,
  buildWorkspaceInviteCode,
  computeDailyLogs,
  computeKpis,
  computeRawMaterialForecasts,
  effectiveDispatchWeightKg,
  extractPlantFromWorkspaceName,
  formatBags,
  formatKg,
  formatPlantWorkspaceName,
  getWorkspaceSyncErrorSummary,
  inferMaterialSector,
  inferMovementTag,
  missingCatalogEntities,
  normalizePlantSectionTarget,
  resolvedDispatchStatus,
  resolveRole,
  todayIsoDate
} from "./operations.js?v=20261204f";

function buildProductSectionMap(skus = []) {
  const map = new Map();
  for (const sku of skus) {
    const key = String(sku.productName || "").trim().toLowerCase();
    if (key && sku.section) map.set(key, sku.section);
  }
  return map;
}

function matchesPlantFilter(recordSection, productName, productSectionMap, sectionFilter) {
  if (!sectionFilter || sectionFilter === "ALL") return true;
  const resolved = String(
    recordSection || productSectionMap.get(String(productName || "").trim().toLowerCase()) || ""
  ).trim();
  return resolved === sectionFilter;
}

function renderActivePlantFilterBanner(sectionFilter) {
  if (!sectionFilter || sectionFilter === "ALL") return "";
  return `
    <div class="banner no-print" style="margin:0; padding:10px 14px;">
      <div>
        <strong>Plant View: ${escapeHtml(sectionFilter)}</strong>
        <span style="font-size:12px; color:var(--muted); margin-left:6px;">Showing records scoped to this plant.</span>
      </div>
      <button type="button" class="btn btn-sm" data-clear-plant-filter="ALL">Show All Plants</button>
    </div>
  `;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatNum(value, decimals = 1) {
  return Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

export function statusPill(status) {
  const s = String(status || "");
  if (
    s === "Healthy" ||
    s === "Fulfilled" ||
    s === "Delivered" ||
    s === "Completed" ||
    s === "Active" ||
    s === "Flagged to Inventory" ||
    s === "Success"
  ) {
    return `<span class="pill pill-healthy">${escapeHtml(s)}</span>`;
  }
  if (
    s === "Critical" ||
    s === "Urgent" ||
    s === "Order Now" ||
    s === "Damaged" ||
    s === "Cancelled" ||
    s === "Error"
  ) {
    return `<span class="pill pill-critical">${escapeHtml(s)}</span>`;
  }
  if (
    s === "Low Watch" ||
    s === "Running Low" ||
    s === "Partially Dispatched" ||
    s === "Pending" ||
    s === "Pending Reprocess" ||
    s === "Reprocessing" ||
    s === "Returned" ||
    s === "Held" ||
    s === "Open" ||
    s === "In Progress" ||
    s === "Warning" ||
    s === "Order-Driven"
  ) {
    return `<span class="pill pill-warn">${escapeHtml(s)}</span>`;
  }
  return `<span class="pill pill-neutral">${escapeHtml(s || "—")}</span>`;
}

function renderRoleSwitcher({
  currentRole,
  targetType,
  memberUid = "",
  inviteId = "",
  memberEmail = "",
  memberName = "",
  disabled = false
}) {
  const normalized = resolveRole(currentRole).label;
  return `
    <div class="role-switch" role="group" aria-label="Switch access for ${escapeHtml(memberName || memberEmail || "team member")}">
      ${WORKSPACE_ROLE_OPTIONS.map((option) => {
        const isActive = normalized === option;
        const variantClass = option.toLowerCase();
        const dataAttrs =
          targetType === "member"
            ? `data-switch-member-role="${option}" data-member-uid="${escapeHtml(memberUid)}" data-invite-id="${escapeHtml(inviteId)}" data-member-email="${escapeHtml(memberEmail)}" data-member-name="${escapeHtml(memberName)}"`
            : `data-switch-invite-role="${option}" data-invite-id="${escapeHtml(inviteId)}" data-member-email="${escapeHtml(memberEmail)}"`;
        return `<button type="button" class="role-chip ${isActive ? `active ${variantClass}` : ""}" ${dataAttrs} aria-pressed="${isActive ? "true" : "false"}" ${disabled ? "disabled" : ""}>${option}</button>`;
      }).join("")}
    </div>
  `;
}

export function renderSummaryTab(state, summaries, kpis) {
  const secFilter = state.sectionFilter || "ALL";
  const isPlantFiltered = secFilter !== "ALL";
  const productSectionMap = buildProductSectionMap(state.skus);

  const scopedSummaries = isPlantFiltered
    ? summaries.filter((s) => s.sku.section === secFilter)
    : summaries;
  const scopedOrders = isPlantFiltered
    ? state.orders.filter((o) => matchesPlantFilter(o.section, o.productName, productSectionMap, secFilter))
    : state.orders;
  const scopedDispatches = isPlantFiltered
    ? state.dispatches.filter((d) => matchesPlantFilter(d.sourcePlant, d.productName, productSectionMap, secFilter))
    : state.dispatches;
  const scopedBatches = isPlantFiltered
    ? state.batches.filter((b) => matchesPlantFilter(b.section, b.productName, productSectionMap, secFilter))
    : state.batches;
  const scopedSchedules = isPlantFiltered
    ? state.schedules.filter((s) => matchesPlantFilter(s.section, s.productName, productSectionMap, secFilter))
    : state.schedules;

  const displayKpis = isPlantFiltered
    ? computeKpis({
        summaries: scopedSummaries,
        orders: scopedOrders,
        dispatches: scopedDispatches,
        batches: scopedBatches,
        rawMaterials: state.rawMaterials,
        schedules: scopedSchedules
      })
    : kpis;

  const criticalList = scopedSummaries.filter((s) => s.status === "Critical" || s.status === "Low Watch").slice(0, 8);
  const openOrders = scopedOrders.filter((o) => o.status === "Open" || o.status === "Partially Dispatched").slice(0, 8);
  const forecasts = computeRawMaterialForecasts({
    materials: state.rawMaterials,
    batches: state.batches,
    schedules: state.schedules,
    boms: state.boms,
    lookbackDays: state.simLookbackDays
  });
  const urgentMats = forecasts.filter((f) => f.status !== "Healthy").slice(0, 6);
  const pendingReprocess = state.reprocessItems.filter(
    (r) =>
      !r.flaggedToInventory &&
      String(r.status || "").toLowerCase() !== "damaged" &&
      matchesPlantFilter(r.section, r.productName, productSectionMap, secFilter)
  );

  const sectionCards = PLANT_SECTIONS.map((sec) => {
    const secSkus = summaries.filter((s) => s.sku.section === sec);
    const availKg = secSkus.reduce((sum, s) => sum + Math.max(0, s.availableStockKg), 0);
    const crit = secSkus.filter((s) => s.status === "Critical").length;
    const isActive = secFilter === sec;
    return `
      <div class="card plant-card-interactive ${isActive ? "active" : ""}" data-select-plant-card="${escapeHtml(sec)}" role="button" tabindex="0" aria-pressed="${isActive ? "true" : "false"}" style="padding:14px; display:grid; gap:4px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="font-size:11px; font-weight:700; color:${isActive ? "var(--emerald)" : "var(--muted)"};">${escapeHtml(sec)}</span>
          ${isActive ? `<span class="pill pill-healthy" style="font-size:10px; padding:1px 7px;">Active</span>` : ""}
        </div>
        <div style="font-size:18px; font-weight:800;">${formatNum(availKg, 0)} kg</div>
        <div style="font-size:12px; color:var(--muted);">${secSkus.length} SKUs • ${crit > 0 ? `<span style="color:var(--critical);font-weight:700;">${crit} critical</span>` : "All healthy/watch"}</div>
      </div>
    `;
  }).join("");

  return `
    ${
      isPlantFiltered
        ? `<div class="banner no-print">
            <div>
              <strong>Plant View: ${escapeHtml(secFilter)}</strong>
              <div style="font-size:12px; color:var(--muted);">KPIs, watchlist, orders &amp; alerts below are filtered to ${escapeHtml(secFilter)}. Click another plant card or reset to view all 4 plants.</div>
            </div>
            <button id="summary-all-plants-btn" type="button" class="btn btn-sm">All Plants</button>
          </div>`
        : ""
    }
    ${
      urgentMats.length
        ? `<div class="banner banner-warn">
            <div>
              <strong>Raw Material Alerts (${urgentMats.length})</strong>
              <div style="font-size:13px; color:#5a3c07;">${urgentMats.map((m) => `${escapeHtml(m.material.name)} (${escapeHtml(m.projectedRunOutLabel)})`).slice(0, 3).join(" • ")}</div>
            </div>
            <button class="btn btn-sm" data-goto-tab="materials">Open Raw Materials</button>
          </div>`
        : ""
    }
    ${
      pendingReprocess.length
        ? `<div class="banner banner-critical">
            <div>
              <strong>Quarantine / Reprocess Queue (${pendingReprocess.length} items)</strong>
              <div style="font-size:13px; color:#6b1f18;">${formatNum(pendingReprocess.reduce((s, r) => s + Number(r.returnedWeightKg || 0), 0), 0)} kg awaiting reprocess or inventory flag</div>
            </div>
            <button class="btn btn-sm" data-goto-tab="reprocess">Review Reprocess</button>
          </div>`
        : ""
    }

    <div class="card no-print" style="padding:12px 16px; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
      <div style="font-size:13px; color:var(--muted);">
        <strong style="color:var(--ink);">Daily &amp; Period Reports</strong> — Export CSV, Excel, PDF or share directly to Messenger &amp; Email.
      </div>
      <div class="action-cell">
        <button id="summary-goto-reports-btn" class="btn btn-primary btn-sm">Open Full Reports</button>
        <button id="summary-send-messenger-btn" class="btn btn-messenger btn-sm">Send to Messenger</button>
        <button id="summary-send-email-btn" class="btn btn-email btn-sm">Send via Email</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="card kpi-card">
        <div class="kpi-label">Finished Stock Available</div>
        <div class="kpi-value">${formatNum(displayKpis.totalStockKg, 0)} kg</div>
        <div class="kpi-sub">${formatNum(displayKpis.totalBags, 0)} bags across ${scopedSummaries.length} SKUs</div>
      </div>
      <div class="card kpi-card">
        <div class="kpi-label">Open Customer Orders</div>
        <div class="kpi-value">${displayKpis.openOrdersCount}</div>
        <div class="kpi-sub">${formatNum(displayKpis.openOrderKg, 0)} kg remaining to dispatch</div>
      </div>
      <div class="card kpi-card">
        <div class="kpi-label">Dispatched Volume</div>
        <div class="kpi-value">${formatNum(displayKpis.totalDispatchedKg, 0)} kg</div>
        <div class="kpi-sub">${scopedDispatches.length} delivery receipts logged</div>
      </div>
      <div class="card kpi-card">
        <div class="kpi-label">Recovery &amp; Alerts</div>
        <div class="kpi-value">${formatNum(displayKpis.avgRecoveryPct, 1)}%</div>
        <div class="kpi-sub">${displayKpis.criticalSkus} critical SKUs • ${displayKpis.activeSchedules} queued runs</div>
      </div>
    </div>

    <div class="kpi-grid">${sectionCards}</div>

    <div class="two-col">
      <div class="card">
        <div class="section-head">
          <h3>Priority SKU Watchlist</h3>
          <button class="btn btn-sm" data-goto-tab="inventory">All SKUs</button>
        </div>
        ${
          criticalList.length
            ? `<div class="table-wrap"><table><thead><tr><th>SKU</th><th>Available</th><th>Need</th><th>Status</th></tr></thead><tbody>
                ${criticalList
                  .map(
                    (s) => `<tr>
                      <td><strong>${escapeHtml(s.sku.productName)}</strong><div style="font-size:11px;color:var(--muted)">${escapeHtml(s.sku.section)}</div></td>
                      <td>${formatNum(s.availableBags, 1)} b (${formatNum(s.availableStockKg, 0)} kg)</td>
                      <td>${s.suggestedBags > 0 ? `${s.suggestedBags} b` : "—"}</td>
                      <td>${statusPill(s.status)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody></table></div>`
            : `<div class="empty-state">All SKUs are healthy right now.</div>`
        }
      </div>

      <div class="card">
        <div class="section-head">
          <h3>Active Customer Orders</h3>
          <button class="btn btn-sm" data-goto-tab="orders">All Orders</button>
        </div>
        ${
          openOrders.length
            ? `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Status</th></tr></thead><tbody>
                ${openOrders
                  .map(
                    (o) => `<tr>
                      <td><strong>${escapeHtml(o.orderCode)}</strong><div style="font-size:11px;color:var(--muted)">Due ${escapeHtml(o.dueDate)}</div></td>
                      <td>${escapeHtml(o.customer)}</td>
                      <td>${escapeHtml(o.productName)} (${o.orderedBags} b)</td>
                      <td>${statusPill(o.status)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody></table></div>`
            : `<div class="empty-state">No open customer orders.</div>`
        }
      </div>
    </div>
  `;
}

export function renderFinishedGoodsSnapshotView(state, summaries) {
  const activePlant = state.sectionFilter || "ALL";
  const plantSections = availableSummarySections(summaries);
  const filteredSummaries = summaries.filter(
    (s) => activePlant === "ALL" || String(s.sku?.section || "").toLowerCase() === String(activePlant).toLowerCase()
  );
  const totalBags = filteredSummaries.reduce((sum, r) => sum + Math.max(0, Number(r.availableBags || 0)), 0);
  const totalKg = filteredSummaries.reduce((sum, r) => sum + Math.max(0, Number(r.availableStockKg || 0)), 0);

  return `
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head no-print" style="margin-bottom:0;">
        <div>
          <h3>Snapshot</h3>
          <div style="font-size:12px; color:var(--muted);">
            10K Agri Feeds – Bulacan Plant • Available: <strong>${formatBags(totalBags)} bags (${formatKg(totalKg)} kg)</strong>
          </div>
        </div>
        <div class="action-cell">
          <button type="button" id="fg-snap-copy-btn" class="btn btn-sm">Copy Image</button>
          <button type="button" id="fg-snap-save-btn" class="btn btn-sm">Save JPEG</button>
          <button type="button" id="fg-snap-messenger-btn" class="btn btn-messenger btn-sm">Send to Messenger</button>
          <button type="button" id="fg-snap-print-btn" class="btn btn-primary btn-sm">Print</button>
        </div>
      </div>

      <div class="sim-bar no-print" style="justify-content:space-between;">
        <div class="chip-row">
          <button type="button" class="chip ${activePlant === "ALL" ? "active" : ""}" data-fg-snap-plant="ALL">All Plants</button>
          ${plantSections
            .map(
              (sec) =>
                `<button type="button" class="chip ${activePlant === sec ? "active" : ""}" data-fg-snap-plant="${escapeHtml(sec)}">${escapeHtml(sec)}</button>`
            )
            .join("")}
        </div>
        <div class="sim-group" style="flex:1; min-width:220px; max-width:340px;">
          <label for="fg-snapshot-note">Note:</label>
          <input id="fg-snapshot-note" type="text" placeholder="Optional banner note..." value="${escapeHtml(state.fgSnapshotNote || "")}" style="flex:1; padding:5px 8px; border:1px solid var(--border); border-radius:8px; font-size:12px; font-family:inherit; background:#fff;" />
        </div>
      </div>

      <div id="fg-snapshot-canvas-frame" class="fg-snapshot-canvas-frame" aria-label="Finished Goods Snapshot"></div>
      <div id="fg-snapshot-meta" class="no-print" style="font-size:11px; color:var(--muted);"></div>
    </div>
  `;
}

export function renderInventoryTab(state, summaries, activeRole) {
  const q = state.searchText.toLowerCase();
  const rows = summaries.filter((s) => {
    const matchesSearch =
      !q ||
      s.sku.productName.toLowerCase().includes(q) ||
      s.sku.section.toLowerCase().includes(q);
    const matchesSec = state.sectionFilter === "ALL" || s.sku.section === state.sectionFilter;
    const matchesStatus = state.inventoryStatusFilter === "ALL" || s.status === state.inventoryStatusFilter;
    return matchesSearch && matchesSec && matchesStatus;
  });
  const invSubTab = state.inventorySubTab === "snapshot" ? "snapshot" : "stock";

  const topTabsHtml = `
    <div class="subtabs no-print">
      <button type="button" class="chip ${invSubTab === "stock" ? "active" : ""}" data-inv-subtab="stock">Stock List (${rows.length})</button>
      <button type="button" class="chip ${invSubTab === "snapshot" ? "active" : ""}" data-inv-subtab="snapshot">Snapshot</button>
    </div>
  `;

  if (invSubTab === "snapshot") {
    return `
      ${topTabsHtml}
      ${renderFinishedGoodsSnapshotView(state, summaries)}
    `;
  }

  return `
    ${topTabsHtml}
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Finished Goods &amp; SKU Stock (${rows.length})</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input id="tab-search" class="search-input" placeholder="Filter product or plant..." value="${escapeHtml(state.searchText)}" />
          <button type="button" id="inv-open-snapshot-btn" class="btn btn-sm">Snapshot</button>
          ${
            activeRole.canWriteOperations
              ? `<button id="add-sku-btn" class="btn btn-primary btn-sm">+ Add SKU</button>
                 <button id="add-multi-sku-btn" type="button" class="btn btn-sm">+ Add Multiple SKUs</button>
                 <button id="import-sku-csv-btn" type="button" class="btn btn-sm">Import CSV</button>
                 <button id="import-sku-xls-btn" type="button" class="btn btn-sm">Import XLS</button>
                 <button id="download-sku-template-btn" type="button" class="btn btn-sm" title="Download XLS/CSV template or copy template rows to clipboard">Download Template</button>`
              : ""
          }
          <button id="export-csv-btn" class="btn btn-sm">Export CSV</button>
          <button id="export-sku-xls-btn" type="button" class="btn btn-sm">Export XLS</button>
        </div>
      </div>

      <div class="sim-bar no-print">
        <div class="sim-group">
          <label>Plant:</label>
          <select id="inv-section-filter">
            <option value="ALL" ${state.sectionFilter === "ALL" ? "selected" : ""}>All Plants</option>
            ${PLANT_SECTIONS.map((s) => `<option value="${s}" ${state.sectionFilter === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </div>
        <div class="sim-group">
          <label>Health:</label>
          <select id="inv-status-filter">
            ${["ALL", "Critical", "Low Watch", "Healthy"].map((st) => `<option value="${st}" ${state.inventoryStatusFilter === st ? "selected" : ""}>${st === "ALL" ? "All Health" : st}</option>`).join("")}
          </select>
        </div>
        <div class="sim-group">
          <label>Lookback Days:</label>
          <select id="inv-lookback-select">
            ${[7, 14, 30].map((d) => `<option value="${d}" ${Number(state.simLookbackDays) === d ? "selected" : ""}>${d} days</option>`).join("")}
          </select>
        </div>
        <div class="sim-group">
          <label>Safety Buffer %:</label>
          <input id="inv-buffer-input" type="number" min="0" max="100" step="5" placeholder="Per SKU" value="${state.simBufferPct !== null ? state.simBufferPct : ""}" style="width:82px;" />
          <button id="inv-reset-sim-btn" class="btn btn-sm">Reset</button>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Product</th><th>Section</th><th>Available</th><th>Open Orders</th><th>Need to Mill</th><th>Cover</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map(
                      (s) => `<tr>
                        <td><strong>${escapeHtml(s.sku.productName)}</strong><div style="font-size:11px;color:var(--muted)">${s.sku.standardBagWeightKg}kg/bag • Rec ${formatNum(s.avgRecoveryPct, 1)}%</div></td>
                        <td>${escapeHtml(s.sku.section)}</td>
                        <td><strong>${formatNum(s.availableBags, 1)} bags</strong><div style="font-size:11px;color:var(--muted)">${formatNum(s.availableStockKg, 0)} kg</div></td>
                        <td>${formatNum(s.openOrdersKg, 0)} kg</td>
                        <td>${s.suggestedBags > 0 ? `${s.suggestedBags} bags (${formatNum(s.netProductionNeededKg, 0)} kg)` : "—"}</td>
                        <td>${Number.isFinite(s.daysOfCover) ? `${formatNum(s.daysOfCover, 1)} d` : "—"}</td>
                        <td>${statusPill(s.status)}</td>
                        <td class="action-cell">
                          ${
                            activeRole.canWriteOperations
                              ? `<button class="btn btn-sm" data-quick-schedule-sku="${escapeHtml(s.sku.id)}">Schedule</button>
                                 <button class="btn btn-sm" data-edit-sku="${escapeHtml(s.sku.id)}">Edit</button>`
                              : ""
                          }
                          ${activeRole.canDeleteSkus ? `<button class="btn btn-danger btn-sm" data-delete-sku="${escapeHtml(s.sku.id)}">Delete</button>` : ""}
                        </td>
                      </tr>`
                    )
                    .join("")
                : `<tr><td colspan="8" class="empty-state">No SKUs match the current filters.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderOrdersTab(state, activeRole) {
  const q = state.searchText.toLowerCase();
  const secFilter = state.sectionFilter || "ALL";
  const productSectionMap = buildProductSectionMap(state.skus);
  const rows = state.orders.filter((o) => {
    const matchesSearch =
      !q ||
      (o.orderCode || "").toLowerCase().includes(q) ||
      (o.customer || "").toLowerCase().includes(q) ||
      (o.productName || "").toLowerCase().includes(q);
    const f = state.orderStatusFilter;
    const matchesFilter =
      f === "ALL" ||
      (f === "PRIORITY" ? Boolean(o.priority || o.rushOrder) : o.status === f);
    const matchesPlant = matchesPlantFilter(o.section, o.productName, productSectionMap, secFilter);
    return matchesSearch && matchesFilter && matchesPlant;
  });

  return `
    ${renderActivePlantFilterBanner(secFilter)}
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Customer Orders (${rows.length})</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input id="tab-search" class="search-input" placeholder="Search order, customer, SKU..." value="${escapeHtml(state.searchText)}" />
          ${activeRole.canWriteOperations ? `<button id="orders-add-btn" class="btn btn-primary btn-sm">+ New Order</button>` : ""}
          <button id="export-csv-btn" class="btn btn-sm">Export CSV</button>
        </div>
      </div>

      <div class="chip-row no-print">
        ${[
          ["ALL", "All"],
          ["Open", "Open"],
          ["Partially Dispatched", "Partial"],
          ["Fulfilled", "Fulfilled"],
          ["Cancelled", "Cancelled"],
          ["PRIORITY", "Priority / Rush"]
        ]
          .map(
            ([val, label]) =>
              `<button type="button" class="chip ${state.orderStatusFilter === val ? "active" : ""}" data-order-filter="${val}">${label}</button>`
          )
          .join("")}
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Dispatched / Total</th><th>Due Date</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map((o) => {
                      const canEdit = activeRole.canWriteOperations && (o.status === "Open" || o.status === "Partially Dispatched");
                      return `<tr>
                        <td><strong>${escapeHtml(o.orderCode)}</strong>${o.rushOrder ? ' <span class="pill pill-critical">RUSH</span>' : o.priority ? ' <span class="pill pill-warn">PRIORITY</span>' : ""}</td>
                        <td>${escapeHtml(o.customer)}</td>
                        <td>${escapeHtml(o.productName)} (${o.orderedBags} b)</td>
                        <td>${formatNum(o.dispatchedWeightKg, 0)} / ${formatNum(o.totalWeightKg, 0)} kg</td>
                        <td>${escapeHtml(o.dueDate)}</td>
                        <td>${statusPill(o.status)}</td>
                        <td class="action-cell">
                          ${
                            canEdit
                              ? `<button class="btn btn-sm" data-dispatch-order="${escapeHtml(o.id)}">Dispatch</button>
                                 <button class="btn btn-sm" data-schedule-order="${escapeHtml(o.id)}">Schedule</button>
                                 <button class="btn btn-sm" data-edit-order="${escapeHtml(o.id)}">Edit</button>
                                 <button class="btn btn-sm" data-cancel-order="${escapeHtml(o.id)}">Cancel</button>`
                              : ""
                          }
                          ${
                            activeRole.canWriteOperations && o.status === "Cancelled"
                              ? `<button class="btn btn-primary btn-sm" data-restore-order="${escapeHtml(o.id)}">Restore</button>`
                              : ""
                          }
                          ${activeRole.canWriteOperations ? `<button class="btn btn-danger btn-sm" data-delete-order="${escapeHtml(o.id)}">Delete</button>` : ""}
                        </td>
                      </tr>`;
                    })
                    .join("")
                : `<tr><td colspan="7" class="empty-state">No orders found.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderDispatchedTab(state, activeRole) {
  const q = state.searchText.toLowerCase();
  const secFilter = state.sectionFilter || "ALL";
  const productSectionMap = buildProductSectionMap(state.skus);
  const rows = state.dispatches.filter((d) => {
    const matchesSearch =
      !q ||
      (d.drReference || "").toLowerCase().includes(q) ||
      (d.customer || "").toLowerCase().includes(q) ||
      (d.productName || "").toLowerCase().includes(q) ||
      (d.driverName || "").toLowerCase().includes(q);
    const st = resolvedDispatchStatus(d);
    const matchesStatus = state.dispatchStatusFilter === "ALL" || st === state.dispatchStatusFilter;
    const matchesPlant = matchesPlantFilter(d.sourcePlant, d.productName, productSectionMap, secFilter);
    return matchesSearch && matchesStatus && matchesPlant;
  });

  return `
    ${renderActivePlantFilterBanner(secFilter)}
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Dispatched Deliveries (${rows.length})</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input id="tab-search" class="search-input" placeholder="Search DR, customer, SKU, driver..." value="${escapeHtml(state.searchText)}" />
          ${activeRole.canWriteOperations ? `<button id="dispatches-add-btn" class="btn btn-primary btn-sm">+ Log Dispatch</button>` : ""}
          <button id="export-csv-btn" class="btn btn-sm">Export CSV</button>
        </div>
      </div>

      <div class="chip-row no-print">
        ${["ALL", "Delivered", "Returned", "Held"]
          .map(
            (st) =>
              `<button type="button" class="chip ${state.dispatchStatusFilter === st ? "active" : ""}" data-dispatch-filter="${st}">${st === "ALL" ? "All Trips" : st}</button>`
          )
          .join("")}
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>DR Ref</th><th>Customer</th><th>Product &amp; Fleet</th><th>Net Weight</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map((d) => {
                      const st = resolvedDispatchStatus(d);
                      const fleet = [d.driverName, d.truckNumber].filter(Boolean).join(" / ");
                      return `<tr>
                        <td>${escapeHtml(d.date)}</td>
                        <td><strong>${escapeHtml(d.drReference)}</strong></td>
                        <td>${escapeHtml(d.customer)}</td>
                        <td><strong>${escapeHtml(d.productName)}</strong> (${d.bagsDispatched} b)${fleet ? `<div style="font-size:11px;color:var(--muted)">${escapeHtml(fleet)}</div>` : ""}</td>
                        <td>${formatNum(effectiveDispatchWeightKg(d), 0)} kg${d.returnConfirmed ? `<div style="font-size:11px;color:var(--critical)">Ret: ${d.returnedBags} b (${formatNum(d.returnedWeightKg, 0)} kg)</div>` : ""}</td>
                        <td>${statusPill(st)}</td>
                        <td class="action-cell">
                          ${
                            activeRole.canWriteOperations
                              ? `<button class="btn btn-sm" data-edit-dispatch="${escapeHtml(d.id)}">Edit</button>
                                 <button class="btn btn-danger btn-sm" data-delete-dispatch="${escapeHtml(d.id)}">Delete</button>`
                              : ""
                          }
                        </td>
                      </tr>`;
                    })
                    .join("")
                : `<tr><td colspan="7" class="empty-state">No dispatch receipts found.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderScheduleTab(state, activeRole) {
  const secFilter = state.sectionFilter || "ALL";
  const productSectionMap = buildProductSectionMap(state.skus);
  const rows = state.schedules.filter(
    (s) =>
      (state.scheduleStatusFilter === "ALL" || s.status === state.scheduleStatusFilter) &&
      matchesPlantFilter(s.section, s.productName, productSectionMap, secFilter)
  );
  return `
    ${renderActivePlantFilterBanner(secFilter)}
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Scheduled Production Queue (${rows.length})</h3>
        ${activeRole.canWriteOperations ? `<button id="schedule-add-btn" class="btn btn-primary btn-sm">+ Schedule Milling Run</button>` : ""}
      </div>

      <div class="chip-row no-print">
        ${["ALL", "Scheduled", "In Progress", "Completed", "Cancelled"]
          .map(
            (st) =>
              `<button type="button" class="chip ${state.scheduleStatusFilter === st ? "active" : ""}" data-schedule-filter="${st}">${st === "ALL" ? "All Runs" : st}</button>`
          )
          .join("")}
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Section</th><th>Product</th><th>Target</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map((s) => {
                      const canMutate = activeRole.canWriteOperations && (s.status === "Scheduled" || s.status === "In Progress");
                      return `<tr>
                        <td>${escapeHtml(s.scheduledDate)}</td>
                        <td>${escapeHtml(s.section)}</td>
                        <td><strong>${escapeHtml(s.productName)}</strong><div style="font-size:11px;color:var(--muted)">${escapeHtml(s.lineRemarks)}${s.linkedOrderCode ? ` • Order ${escapeHtml(s.linkedOrderCode)}` : ""}</div></td>
                        <td>${s.targetBags} bags (${formatNum(s.expectedWeightKg, 0)} kg)</td>
                        <td>${statusPill(s.priority)}</td>
                        <td>${statusPill(s.status)}</td>
                        <td class="action-cell">
                          ${
                            canMutate
                              ? `${s.status === "Scheduled" ? `<button class="btn btn-sm" data-start-schedule="${escapeHtml(s.id)}">Start</button>` : ""}
                                 <button class="btn btn-primary btn-sm" data-complete-schedule="${escapeHtml(s.id)}">Complete &amp; Log Batch</button>
                                 <button class="btn btn-sm" data-edit-schedule="${escapeHtml(s.id)}">Edit</button>
                                 <button class="btn btn-sm" data-cancel-schedule="${escapeHtml(s.id)}">Cancel</button>`
                              : ""
                          }
                          ${activeRole.canWriteOperations ? `<button class="btn btn-danger btn-sm" data-delete-schedule="${escapeHtml(s.id)}">Delete</button>` : ""}
                        </td>
                      </tr>`;
                    })
                    .join("")
                : `<tr><td colspan="7" class="empty-state">No production runs in this filter.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderRecoveryTab(state, activeRole) {
  const sub = state.recoverySubTab || "batches";
  const secFilter = state.sectionFilter || "ALL";
  const productSectionMap = buildProductSectionMap(state.skus);
  const scopedBatches =
    secFilter === "ALL"
      ? state.batches
      : state.batches.filter((b) => matchesPlantFilter(b.section, b.productName, productSectionMap, secFilter));

  const subNav = `
    <div class="subtabs no-print">
      <button type="button" class="chip ${sub === "batches" ? "active" : ""}" data-recovery-sub="batches">Production Batches (${scopedBatches.length})</button>
      <button type="button" class="chip ${sub === "daily" ? "active" : ""}" data-recovery-sub="daily">Daily Plant Log</button>
      <button type="button" class="chip ${sub === "monitor" ? "active" : ""}" data-recovery-sub="monitor">Section Output &amp; Recovery Monitor</button>
    </div>
  `;

  if (sub === "daily") {
    const logs = computeDailyLogs({
      skus: state.skus,
      batches: state.batches,
      dispatches: state.dispatches,
      orders: state.orders,
      savedDailyLogs: state.savedDailyLogs
    });
    const activeDay = state.selectedDailyLogDate && logs.some((l) => l.date === state.selectedDailyLogDate)
      ? state.selectedDailyLogDate
      : logs[0]?.date || todayIsoDate();
    const dayLog = logs.find((l) => l.date === activeDay) || logs[0];
    const visibleSkuRows = dayLog
      ? dayLog.skuRows.filter((r) => secFilter === "ALL" || r.sku.section === secFilter)
      : [];
    return `
      ${subNav}
      ${renderActivePlantFilterBanner(secFilter)}
      <div class="card" style="display:grid; gap:12px;">
        <div class="section-head" style="margin-bottom:0;">
          <h3>Daily Plant Stock &amp; Movement Log</h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <button class="btn btn-sm" data-goto-tab="daily_log">Open Full Auto Daily Log</button>
            <div class="sim-group">
              <label>Date:</label>
              <select id="daily-log-date-select">
                ${logs.map((l) => `<option value="${l.date}" ${l.date === activeDay ? "selected" : ""}>${l.date}${l.isToday ? " (Today)" : ""}</option>`).join("")}
              </select>
            </div>
            <button id="daily-send-messenger-btn" class="btn btn-messenger btn-sm">Send Log to Messenger</button>
            <button id="daily-send-email-btn" class="btn btn-email btn-sm">Email Daily Log</button>
          </div>
        </div>
        ${
          dayLog
            ? `
              <div class="kpi-grid">
                <div class="card kpi-card"><div class="kpi-label">Closing Stock (${dayLog.date})</div><div class="kpi-value">${formatNum(dayLog.totalClosingStockKg, 0)} kg</div></div>
                <div class="card kpi-card"><div class="kpi-label">Produced That Day</div><div class="kpi-value">${formatNum(dayLog.totalProducedDayKg, 0)} kg</div></div>
                <div class="card kpi-card"><div class="kpi-label">Dispatched That Day</div><div class="kpi-value">${formatNum(dayLog.totalDispatchedDayKg, 0)} kg</div></div>
                <div class="card kpi-card"><div class="kpi-label">Orders Active / Placed</div><div class="kpi-value">${dayLog.dayOrders.length}</div></div>
              </div>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Product</th><th>Section</th><th>Produced</th><th>Dispatched</th><th>Closing Stock</th><th>Open Orders</th></tr></thead>
                  <tbody>
                    ${visibleSkuRows
                      .map(
                        (r) => `<tr>
                          <td><strong>${escapeHtml(r.sku.productName)}</strong></td>
                          <td>${escapeHtml(r.sku.section)}</td>
                          <td>${r.producedDayBags > 0 ? `${r.producedDayBags} b (${formatNum(r.producedDayKg, 0)} kg)` : "—"}</td>
                          <td>${r.dispatchedDayBags > 0 ? `${r.dispatchedDayBags} b (${formatNum(r.dispatchedDayKg, 0)} kg)` : "—"}</td>
                          <td><strong>${formatNum(r.closingBags, 1)} b</strong> (${formatNum(r.closingStockKg, 0)} kg)</td>
                          <td>${formatNum(r.openOrdersSnapshotKg, 0)} kg</td>
                        </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            `
            : `<div class="empty-state">No activity logs recorded yet.</div>`
        }
      </div>
    `;
  }

  if (sub === "monitor") {
    const sectionsToShow = secFilter === "ALL" ? PLANT_SECTIONS : PLANT_SECTIONS.filter((sec) => sec === secFilter);
    const sectionRows = sectionsToShow.map((sec) => {
      const sb = state.batches.filter((b) => b.section === sec);
      const exp = sb.reduce((s, b) => s + Number(b.expectedWeightKg || 0), 0);
      const rec = sb.reduce((s, b) => s + Number(b.actualRecoveredKg || 0), 0);
      const pct = exp > 0 ? (rec / exp) * 100 : 100;
      const queuedBags = state.schedules
        .filter((r) => r.section === sec && (r.status === "Scheduled" || r.status === "In Progress"))
        .reduce((s, r) => s + Number(r.targetBags || 0), 0);
      return `
        <div class="card ${secFilter === sec ? "plant-card-interactive active" : ""}" style="display:grid; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${escapeHtml(sec)}</strong>
            ${statusPill(pct >= 98.5 ? "Healthy" : pct >= 95 ? "Low Watch" : "Critical")}
          </div>
          <div style="font-size:20px; font-weight:800;">${formatNum(rec, 0)} kg <span style="font-size:13px;font-weight:600;color:var(--muted)">(${formatNum(pct, 2)}% recovery)</span></div>
          <div class="meter ${pct < 95 ? "critical" : pct < 98.5 ? "warn" : ""}"><span style="width:${Math.min(100, Math.max(5, pct))}%"></span></div>
          <div style="font-size:12px; color:var(--muted);">${sb.length} logged batches • ${queuedBags} bags queued in schedule</div>
        </div>
      `;
    }).join("");
    return `${subNav}${renderActivePlantFilterBanner(secFilter)}<div class="two-col">${sectionRows}</div>`;
  }

  return `
    ${subNav}
    ${renderActivePlantFilterBanner(secFilter)}
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Production Recovery Batches (${scopedBatches.length})</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${
            activeRole.canWriteOperations
              ? `<button id="batch-add-btn" class="btn btn-primary btn-sm">+ Log Batch</button>
                 <button id="batch-bulk-btn" class="btn btn-sm">Bulk Paste Import</button>`
              : ""
          }
          <button id="export-csv-btn" class="btn btn-sm">Export CSV</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Section</th><th>Product</th><th>Bags</th><th>Expected vs Recovered</th><th>Recovery %</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              scopedBatches.length
                ? scopedBatches
                    .map(
                      (b) => `<tr>
                        <td>${escapeHtml(b.date)}</td>
                        <td>${escapeHtml(b.section)}</td>
                        <td><strong>${escapeHtml(b.productName)}</strong><div style="font-size:11px;color:var(--muted)">${escapeHtml(b.remarks)}</div></td>
                        <td>${b.bagsProduced}</td>
                        <td>${formatNum(b.expectedWeightKg, 0)} / ${formatNum(b.actualRecoveredKg, 0)} kg</td>
                        <td>${statusPill(Number(b.recoveryPct || 100) < 97 ? "Critical" : Number(b.recoveryPct || 100) < 98.5 ? "Low Watch" : "Healthy")} ${formatNum(b.recoveryPct, 1)}%</td>
                        <td class="action-cell">
                          ${
                            activeRole.canWriteOperations
                              ? `<button class="btn btn-sm" data-edit-batch="${escapeHtml(b.id)}">Edit</button>
                                 <button class="btn btn-danger btn-sm" data-delete-batch="${escapeHtml(b.id)}">Delete</button>`
                              : ""
                          }
                        </td>
                      </tr>`
                    )
                    .join("")
                : `<tr><td colspan="7" class="empty-state">No production batches logged yet.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderMaterialsTab(state, activeRole) {
  const rawSub = state.materialsSubTab || "all";
  const sub = rawSub === "bom" ? "all" : rawSub;
  const subNav = `
    <div class="subtabs no-print" style="justify-content:space-between; align-items:center;">
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="chip ${sub === "all" ? "active" : ""}" data-materials-sub="all">All Materials (${state.rawMaterials.length})</button>
        <button type="button" class="chip ${sub === "macro" ? "active" : ""}" data-materials-sub="macro">Macro Materials</button>
        <button type="button" class="chip ${sub === "micro" ? "active" : ""}" data-materials-sub="micro">Micro Materials (Fast / Slow / Non-Moving)</button>
      </div>
      <button type="button" class="btn btn-sm" data-goto-tab="bom">Open Feed BOM Tab (${state.boms.length}) →</button>
    </div>
  `;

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

  const q = state.searchText.toLowerCase();
  const isMicroTab = sub === "micro" ? true : sub === "macro" ? false : null;
  const missingCatalog = missingCatalogEntities(state.rawMaterials, isMicroTab);

  const filtered = forecasts.filter((f) => {
    if (sub === "macro" && f.sector.isMicro) return false;
    if (sub === "micro" && !f.sector.isMicro) return false;
    if (state.rawSectorFilter !== "ALL" && f.sector.id !== state.rawSectorFilter) return false;
    if (state.rawRiskFilter !== "ALL" && f.status !== state.rawRiskFilter) return false;
    if (!q) return true;
    return (
      String(f.material.name || "").toLowerCase().includes(q) ||
      String(f.material.category || "").toLowerCase().includes(q) ||
      String(f.material.supplierName || "").toLowerCase().includes(q) ||
      f.movementTag.toLowerCase().includes(q)
    );
  });

  return `
    ${subNav}
    ${
      activeRole.canWriteOperations && missingCatalog.length > 0
        ? `<div class="banner">
            <div>
              <strong>Plant Raw Material Catalog (${missingCatalog.length} missing items)</strong>
              <div style="font-size:12px; color:#36453e;">Add the remaining standard ${sub === "micro" ? "Micro" : sub === "macro" ? "Macro" : "Macro & Micro"} plant materials in 1 click.</div>
            </div>
            <button id="restore-raw-catalog-btn" class="btn btn-primary btn-sm">Add Missing ${missingCatalog.length} Materials</button>
          </div>`
        : ""
    }

    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Raw Material Forecast &amp; Stock (${filtered.length})</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input id="tab-search" class="search-input" placeholder="Search material, supplier, movement..." value="${escapeHtml(state.searchText)}" />
          ${activeRole.canWriteOperations ? `<button id="raw-add-btn" class="btn btn-primary btn-sm">+ Add Material</button>` : ""}
          <button id="export-csv-btn" class="btn btn-sm">Export CSV</button>
        </div>
      </div>

      <div class="sim-bar no-print">
        <div class="sim-group">
          <label>Demand Pace:</label>
          <select id="raw-mult-select">
            ${[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((v) => `<option value="${v}" ${Number(state.rawDemandMultiplier) === v ? "selected" : ""}>${v}x</option>`).join("")}
          </select>
        </div>
        <div class="sim-group">
          <label><input id="raw-sched-toggle" type="checkbox" ${state.rawIncludeScheduled ? "checked" : ""} /> Include Scheduled Queue</label>
        </div>
        <div class="sim-group">
          <label>Lead Time Override (d):</label>
          <input id="raw-lead-input" type="number" min="1" max="60" placeholder="Auto" value="${state.rawLeadOverrideDays !== null ? state.rawLeadOverrideDays : ""}" style="width:70px;" />
        </div>
        <div class="sim-group">
          <label>Risk:</label>
          <select id="raw-risk-select">
            ${["ALL", "Order Now", "Running Low", "Healthy"].map((r) => `<option value="${r}" ${state.rawRiskFilter === r ? "selected" : ""}>${r === "ALL" ? "All" : r}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Material &amp; Sector</th><th>On Hand</th><th>Usage / Day</th><th>Runway</th><th>Recommended Restock</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              filtered.length
                ? filtered
                    .map(
                      (f) => `<tr>
                        <td>
                          <strong>${escapeHtml(f.material.name)}</strong>
                          <div style="font-size:11px;color:var(--muted)">${escapeHtml(f.sector.shortLabel)} • ${escapeHtml(f.movementTag)} • Min ${formatNum(f.material.reorderThresholdKg, 0)} kg</div>
                        </td>
                        <td><strong>${formatNum(f.material.currentStockKg, 1)} kg</strong></td>
                        <td>${formatNum(f.simulatedAvgDailyKg, 1)} kg/d</td>
                        <td>${escapeHtml(f.projectedRunOutLabel)}</td>
                        <td>${f.recommendedRestockKg > 0 ? `+${formatNum(f.recommendedRestockKg, 0)} kg` : "OK"}</td>
                        <td>${statusPill(f.status)}</td>
                        <td class="action-cell">
                          ${
                            activeRole.canWriteOperations
                              ? `<button class="btn btn-primary btn-sm" data-adjust-raw="${escapeHtml(f.material.id)}">+/- Stock</button>
                                 <button class="btn btn-sm" data-edit-raw="${escapeHtml(f.material.id)}">Edit</button>
                                 <button class="btn btn-danger btn-sm" data-delete-raw="${escapeHtml(f.material.id)}">Delete</button>`
                              : ""
                          }
                        </td>
                      </tr>`
                    )
                    .join("")
                : `<tr><td colspan="7" class="empty-state">No raw materials match the current filters.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderBomTab(state, activeRole) {
  const secFilter = state.sectionFilter || "ALL";
  const q = String(state.searchText || "").trim().toLowerCase();
  const scaleOverrideKg = state.bomBatchScaleKg ? Math.max(1, Number(state.bomBatchScaleKg)) : null;

  const matById = new Map((state.rawMaterials || []).map((m) => [m.id, m]));
  const matByName = new Map((state.rawMaterials || []).map((m) => [String(m.name || "").trim().toLowerCase(), m]));

  const filteredBoms = (state.boms || []).filter((bom) => {
    if (secFilter !== "ALL" && bom.section !== secFilter) return false;
    if (!q) return true;
    const baseHit =
      String(bom.productName || "").toLowerCase().includes(q) ||
      String(bom.section || "").toLowerCase().includes(q) ||
      String(bom.notes || "").toLowerCase().includes(q);
    if (baseHit) return true;
    return (bom.lines || []).some(
      (l) =>
        String(l.materialName || "").toLowerCase().includes(q) ||
        String(l.category || "").toLowerCase().includes(q) ||
        String(l.notes || "").toLowerCase().includes(q)
    );
  });

  const distinctUsed = new Set();
  let readyCount = 0;
  for (const bom of filteredBoms) {
    let minB = Infinity;
    const effectiveBase = scaleOverrideKg || Number(bom.batchBaseKg || 1000);
    for (const l of bom.lines || []) {
      const nameLower = String(l.materialName || "").trim().toLowerCase();
      if (nameLower) distinctUsed.add(nameLower);
      const reqKg = (effectiveBase * Number(l.inclusionPct || 0)) / 100;
      const mat = matById.get(l.materialId) || matByName.get(nameLower);
      const onHand = mat ? Number(mat.currentStockKg || 0) : 0;
      const maxB = reqKg > 0 ? Math.floor(onHand / reqKg) : 999;
      if (maxB < minB) minB = maxB;
    }
    if (Number.isFinite(minB) && minB >= 1) readyCount += 1;
  }

  return `
    ${renderActivePlantFilterBanner(secFilter)}
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Feed BOM Formulas</div>
        <div class="kpi-value">${filteredBoms.length}</div>
        <div class="kpi-sub">${(state.boms || []).length} total recipes saved</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Ready to Mill</div>
        <div class="kpi-value">${readyCount} / ${filteredBoms.length}</div>
        <div class="kpi-sub">Formulas with ≥ 1 batch stocked</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Raw Materials Available</div>
        <div class="kpi-value">${(state.rawMaterials || []).length}</div>
        <div class="kpi-sub">All existing &amp; added materials synced</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Ingredients Used</div>
        <div class="kpi-value">${distinctUsed.size}</div>
        <div class="kpi-sub">Distinct ingredients in view</div>
      </div>
    </div>

    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Feed Bill of Materials (${filteredBoms.length})</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input id="tab-search" class="search-input" placeholder="Search feed product, section or ingredient..." value="${escapeHtml(state.searchText)}" />
          ${
            activeRole.canWriteOperations
              ? `<button id="bom-add-raw-btn" type="button" class="btn btn-sm">+ Add Raw Material</button>
                 <button id="bom-add-btn" type="button" class="btn btn-primary btn-sm">+ Create BOM Formula</button>`
              : ""
          }
          <button type="button" class="btn btn-sm" data-goto-tab="materials">Raw Materials (${(state.rawMaterials || []).length})</button>
          <button id="export-csv-btn" type="button" class="btn btn-sm">Export CSV</button>
        </div>
      </div>

      <div class="sim-bar no-print">
        <div class="sim-group">
          <label for="bom-section-filter">Plant:</label>
          <select id="bom-section-filter">
            <option value="ALL" ${secFilter === "ALL" ? "selected" : ""}>All Plants</option>
            ${PLANT_SECTIONS.map((s) => `<option value="${s}" ${secFilter === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </div>
        <div class="sim-group">
          <label for="bom-scale-select">Batch Scale:</label>
          <select id="bom-scale-select">
            <option value="" ${scaleOverrideKg === null ? "selected" : ""}>Formula Base</option>
            ${[500, 1000, 2000, 5000]
              .map((kg) => `<option value="${kg}" ${scaleOverrideKg === kg ? "selected" : ""}>${formatNum(kg, 0)} kg</option>`)
              .join("")}
          </select>
        </div>
      </div>

      ${
        filteredBoms.length
          ? `<div class="two-col">
              ${filteredBoms
                .map((bom) => {
                  const effectiveBatchKg = scaleOverrideKg || Number(bom.batchBaseKg || 1000);
                  const totalPct = (bom.lines || []).reduce((s, l) => s + Number(l.inclusionPct || 0), 0);
                  let macroPct = 0;
                  let microPct = 0;
                  let minBatches = Infinity;

                  const linesHtml = (bom.lines || [])
                    .map((l) => {
                      const pct = Number(l.inclusionPct || 0);
                      const reqKg = (effectiveBatchKg * pct) / 100;
                      const nameLower = String(l.materialName || "").trim().toLowerCase();
                      const mat = matById.get(l.materialId) || matByName.get(nameLower);
                      const sector = inferMaterialSector(
                        mat || { name: l.materialName, category: l.category, supplierName: l.notes }
                      );
                      if (sector.isMicro) microPct += pct;
                      else macroPct += pct;
                      const movTag = inferMovementTag(
                        mat || { name: l.materialName, category: l.category, supplierName: l.notes }
                      );
                      const onHand = mat ? Number(mat.currentStockKg || 0) : 0;
                      const maxB = reqKg > 0 ? Math.floor(onHand / reqKg) : 999;
                      if (maxB < minBatches) minBatches = maxB;
                      return `<tr>
                        <td>
                          <strong>${escapeHtml(l.materialName)}</strong>
                          <div style="font-size:10px;color:var(--muted)">${escapeHtml(movTag)}${l.category ? ` • ${escapeHtml(l.category)}` : ""}</div>
                        </td>
                        <td>${formatNum(pct, 2)}%</td>
                        <td>${formatNum(reqKg, 1)} kg</td>
                        <td>${mat ? `${formatNum(onHand, 0)} kg (${maxB}x)` : '<span class="pill pill-warn">Not in stock</span>'}</td>
                      </tr>`;
                    })
                    .join("");

                  const readyBatches = Number.isFinite(minBatches) ? minBatches : 0;
                  return `
                    <div class="card" style="display:grid; gap:10px;">
                      <div class="section-head" style="margin-bottom:0;">
                        <div>
                          <strong>${escapeHtml(bom.productName)}</strong>
                          <div style="font-size:12px;color:var(--muted)">
                            ${escapeHtml(bom.section)} • Batch ${formatNum(effectiveBatchKg, 0)} kg${scaleOverrideKg ? ` (base ${formatNum(bom.batchBaseKg, 0)} kg)` : ""} • Total ${formatNum(totalPct, 1)}%
                          </div>
                          <div style="font-size:11px;color:var(--muted)">
                            Macro ${formatNum(macroPct, 1)}% • Micro ${formatNum(microPct, 1)}% • ${(bom.lines || []).length} ingredients
                          </div>
                        </div>
                        ${statusPill(readyBatches >= 3 ? "Healthy" : readyBatches >= 1 ? "Low Watch" : "Critical")}
                      </div>
                      <div style="font-size:12px; color:var(--muted);">Max millable batches from current raw stock: <strong>${readyBatches}</strong></div>
                      <div class="table-wrap" style="max-height:310px; overflow-y:auto;">
                        <table>
                          <thead><tr><th>Ingredient</th><th>%</th><th>Per Batch</th><th>Stock</th></tr></thead>
                          <tbody>${linesHtml}</tbody>
                        </table>
                      </div>
                      ${bom.notes ? `<div style="font-size:11px; color:var(--muted);">Note: ${escapeHtml(bom.notes)}</div>` : ""}
                      ${
                        activeRole.canWriteOperations
                          ? `<div class="action-cell">
                              <button class="btn btn-sm" data-edit-bom="${escapeHtml(bom.id)}">Edit Formula</button>
                              <button class="btn btn-sm" data-clone-bom="${escapeHtml(bom.id)}">Clone</button>
                              <button class="btn btn-danger btn-sm" data-delete-bom="${escapeHtml(bom.id)}">Delete</button>
                            </div>`
                          : ""
                      }
                    </div>
                  `;
                })
                .join("")}
            </div>`
          : `<div class="empty-state">${
              (state.boms || []).length
                ? "No Feed BOM formulas match the current search or plant filter."
                : 'No Feed BOM formulas saved yet. Click "+ Create BOM Formula" to add one.'
            }</div>`
      }
    </div>
  `;
}

export function renderReprocessTab(state, activeRole) {
  const secFilter = state.sectionFilter || "ALL";
  const productSectionMap = buildProductSectionMap(state.skus);
  const linkedDispatchIds = new Set(state.reprocessItems.map((r) => r.sourceDispatchId).filter(Boolean));
  const unqueuedReturned = state.dispatches.filter(
    (d) =>
      d.returnConfirmed &&
      Number(d.returnedBags || 0) > 0 &&
      d.id &&
      !linkedDispatchIds.has(d.id) &&
      matchesPlantFilter(d.sourcePlant, d.productName, productSectionMap, secFilter)
  );

  const isDam = (r) => !r.flaggedToInventory && String(r.status || "").toLowerCase() === "damaged";
  const isPend = (r) => !r.flaggedToInventory && !isDam(r);
  const f = state.reprocessFilter;
  const rows = state.reprocessItems.filter((item) => {
    if (!matchesPlantFilter(item.section, item.productName, productSectionMap, secFilter)) return false;
    if (f === "FAST") return isPend(item) && Boolean(item.fastActionNeeded);
    if (f === "PENDING") return isPend(item) && item.status === "Pending Reprocess";
    if (f === "REPROCESSING") return isPend(item) && item.status === "Reprocessing";
    if (f === "FLAGGED") return Boolean(item.flaggedToInventory);
    if (f === "DAMAGED") return isDam(item);
    return true;
  });

  return `
    ${renderActivePlantFilterBanner(secFilter)}
    ${
      activeRole.canWriteOperations && unqueuedReturned.length
        ? `<div class="banner banner-warn">
            <div>
              <strong>Unqueued Returned Dispatches (${unqueuedReturned.length})</strong>
              <div style="font-size:12px; color:#5a3c07;">Queue confirmed delivery returns into Reprocess tracking: ${unqueuedReturned.map((d) => escapeHtml(d.drReference)).slice(0, 3).join(", ")}</div>
            </div>
            <div class="action-cell">
              ${unqueuedReturned
                .slice(0, 3)
                .map((d) => `<button class="btn btn-primary btn-sm" data-queue-return-dispatch="${escapeHtml(d.id)}">Queue ${escapeHtml(d.drReference)}</button>`)
                .join("")}
            </div>
          </div>`
        : ""
    }

    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Reprocess Quarantine (${rows.length})</h3>
        ${activeRole.canWriteOperations ? `<button id="reprocess-add-btn" class="btn btn-primary btn-sm">+ Log Reprocess Item</button>` : ""}
      </div>

      <div class="chip-row no-print">
        ${[
          ["ALL", "All"],
          ["FAST", "Fast Action"],
          ["PENDING", "Pending Reprocess"],
          ["REPROCESSING", "Reprocessing"],
          ["FLAGGED", "Moved to Stock"],
          ["DAMAGED", "Damaged"]
        ]
          .map(
            ([val, label]) =>
              `<button type="button" class="chip ${state.reprocessFilter === val ? "active" : ""}" data-reprocess-filter="${val}">${label}</button>`
          )
          .join("")}
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Returned Date</th><th>Product &amp; DR</th><th>Returned</th><th>Reason / Notes</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map((r) => {
                      const pend = isPend(r);
                      return `<tr>
                        <td>${escapeHtml(r.returnedDate)}</td>
                        <td><strong>${escapeHtml(r.productName)}</strong><div style="font-size:11px;color:var(--muted)">${escapeHtml(r.section)} • ${escapeHtml(r.drReference || "Manual")} ${r.customer ? `• ${escapeHtml(r.customer)}` : ""}</div></td>
                        <td>${r.returnedBags} b (${formatNum(r.returnedWeightKg, 0)} kg)${r.flaggedToInventory ? `<div style="font-size:11px;color:var(--emerald)">Restored: ${r.reprocessedBags} b (${formatNum(r.reprocessedWeightKg, 0)} kg)</div>` : ""}</td>
                        <td>${escapeHtml(r.returnReason)}${r.fastActionNeeded ? ' <span class="pill pill-critical">FAST ACTION</span>' : ""}${r.actionNotes ? `<div style="font-size:11px;color:var(--muted)">${escapeHtml(r.actionNotes)}</div>` : ""}</td>
                        <td>${statusPill(r.status)}</td>
                        <td class="action-cell">
                          ${
                            activeRole.canWriteOperations && pend
                              ? `${r.status === "Pending Reprocess" ? `<button class="btn btn-sm" data-start-reprocess="${escapeHtml(r.id)}">Start Reprocess</button>` : ""}
                                 <button class="btn btn-primary btn-sm" data-flag-reprocess="${escapeHtml(r.id)}">Move to Stock</button>
                                 <button class="btn btn-sm" data-damage-reprocess="${escapeHtml(r.id)}">Mark Damaged</button>
                                 <button class="btn btn-sm" data-edit-reprocess="${escapeHtml(r.id)}">Edit</button>`
                              : ""
                          }
                          ${activeRole.canWriteOperations ? `<button class="btn btn-danger btn-sm" data-delete-reprocess="${escapeHtml(r.id)}">Delete</button>` : ""}
                        </td>
                      </tr>`;
                    })
                    .join("")
                : `<tr><td colspan="6" class="empty-state">No reprocess items in this filter.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderCustomersTab(state, activeRole) {
  const q = state.searchText.toLowerCase();
  const rows = state.customers.filter(
    (c) => !q || (c.name || "").toLowerCase().includes(q) || (c.notes || "").toLowerCase().includes(q)
  );
  return `
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Customer Directory (${rows.length})</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input id="tab-search" class="search-input" placeholder="Search customer..." value="${escapeHtml(state.searchText)}" />
          ${activeRole.canWriteOperations ? `<button id="customer-add-btn" class="btn btn-primary btn-sm">+ Add Customer</button>` : ""}
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Customer</th><th>Notes</th><th>Open Orders</th><th>Dispatched</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map((c) => {
                      const custKey = String(c.name || "").trim().toLowerCase();
                      const openOrd = state.orders.filter(
                        (o) => String(o.customer || "").trim().toLowerCase() === custKey && (o.status === "Open" || o.status === "Partially Dispatched")
                      ).length;
                      const dispKg = state.dispatches
                        .filter((d) => String(d.customer || "").trim().toLowerCase() === custKey)
                        .reduce((s, d) => s + effectiveDispatchWeightKg(d), 0);
                      return `<tr>
                        <td><strong>${escapeHtml(c.name)}</strong>${c.priority ? ' <span class="pill pill-warn">PRIORITY</span>' : ""}</td>
                        <td>${escapeHtml(c.notes || "—")}</td>
                        <td>${openOrd}</td>
                        <td>${formatNum(dispKg, 0)} kg</td>
                        <td class="action-cell">
                          ${
                            activeRole.canWriteOperations
                              ? `<button class="btn btn-sm" data-edit-customer="${escapeHtml(c.id)}">Edit</button>
                                 <button class="btn btn-danger btn-sm" data-delete-customer="${escapeHtml(c.id)}">Delete</button>`
                              : ""
                          }
                        </td>
                      </tr>`;
                    })
                    .join("")
                : `<tr><td colspan="5" class="empty-state">No customers recorded yet.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderReportsTab(state, summaries, activeRole) {
  const report = buildPlantReport({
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

  const inc = new Set(report.includedSections);
  const allSelected = REPORT_SECTION_OPTIONS.every((o) => inc.has(o));
  const scopeLabel = allSelected ? "All Sections" : report.includedSections.join(", ");

  const kpiCards = [];
  if (inc.has("Inventory")) {
    kpiCards.push(`
      <div class="card kpi-card">
        <div class="kpi-label">Available Stock</div>
        <div class="kpi-value">${formatNum(report.totalAvailableStockKg, 0)} kg</div>
        <div class="kpi-sub">${formatNum(report.totalAvailableBags, 1)} bags across ${report.filteredSummaries.length} SKUs</div>
      </div>
    `);
  }
  if (inc.has("Orders")) {
    kpiCards.push(`
      <div class="card kpi-card">
        <div class="kpi-label">Customer Orders</div>
        <div class="kpi-value">${report.activeOpenOrders.length} open</div>
        <div class="kpi-sub">${report.filteredOrders.length} in period • ${formatNum(report.totalOpenOrdersKg, 0)} kg remaining</div>
      </div>
    `);
  }
  if (inc.has("Schedule")) {
    kpiCards.push(`
      <div class="card kpi-card">
        <div class="kpi-label">Scheduled Runs</div>
        <div class="kpi-value">${report.filteredSchedules.length}</div>
        <div class="kpi-sub">${report.scheduledActiveCount || 0} active (${report.scheduledQueueBags || 0} bags) • ${report.scheduledCompletedCount || 0} done</div>
      </div>
    `);
  }
  if (inc.has("Dispatches")) {
    kpiCards.push(`
      <div class="card kpi-card">
        <div class="kpi-label">Dispatched in Period</div>
        <div class="kpi-value">${formatNum(report.totalDispatchedKg, 0)} kg</div>
        <div class="kpi-sub">${report.filteredDispatches.length} trips (${report.deliveredCount} Del, ${report.returnedCount} Ret, ${report.heldCount} Held)</div>
      </div>
    `);
  }
  if (inc.has("Recovery")) {
    kpiCards.push(`
      <div class="card kpi-card">
        <div class="kpi-label">Produced in Period</div>
        <div class="kpi-value">${report.totalProducedBags} b</div>
        <div class="kpi-sub">${formatNum(report.totalRecoveredKg, 0)} kg (${formatNum(report.avgRecoveryPct, 2)}% rec)</div>
      </div>
    `);
  }

  const sectionSummaryBlock =
    inc.has("Inventory") || inc.has("Recovery")
      ? `
        <div style="display:grid; gap:6px;">
          <h4 style="margin:0; font-size:14px;">Plant Section Overview</h4>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Plant Section</th>
                  <th>SKUs</th>
                  ${inc.has("Inventory") ? `<th>Available Stock</th>` : ""}
                  ${inc.has("Recovery") ? `<th>Produced Bags</th><th>Recovered Kg</th><th>Recovery %</th>` : ""}
                </tr>
              </thead>
              <tbody>
                ${report.sectionSummaries
                  .map(
                    (s) => `<tr>
                      <td><strong>${escapeHtml(s.section)}</strong></td>
                      <td>${s.skuCount}</td>
                      ${inc.has("Inventory") ? `<td>${formatNum(s.totalAvailableBags, 1)} b (${formatNum(s.totalAvailableStockKg, 0)} kg)</td>` : ""}
                      ${inc.has("Recovery") ? `<td>${s.totalBags}</td><td>${formatNum(s.totalRecoveredKg, 0)} kg</td><td>${formatNum(s.recoveryPct, 2)}%</td>` : ""}
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `
      : "";

  const inventoryDetailsBlock = inc.has("Inventory")
    ? `
      <div class="card" style="display:grid; gap:10px;">
        <div class="section-head" style="margin-bottom:0;">
          <h3>Inventory Stock Breakdown (${report.filteredSummaries.length} SKUs)</h3>
          <span class="pill pill-neutral">${escapeHtml(report.sectionFilter)}</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Product</th><th>Plant</th><th>Available</th><th>Produced</th><th>Dispatched</th><th>Open Orders</th><th>Status</th></tr></thead>
            <tbody>
              ${
                report.filteredSummaries.length
                  ? report.filteredSummaries
                      .map(
                        (r) => `<tr>
                          <td><strong>${escapeHtml(r.sku.productName)}</strong></td>
                          <td>${escapeHtml(r.sku.section)}</td>
                          <td><strong>${formatNum(r.availableBags, 1)} b</strong> (${formatNum(r.availableStockKg, 0)} kg)</td>
                          <td>${formatNum(r.recoveredKg, 0)} kg</td>
                          <td>${formatNum(r.dispatchedKg, 0)} kg</td>
                          <td>${formatNum(r.openOrdersKg, 0)} kg</td>
                          <td>${statusPill(r.status)}</td>
                        </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="7" class="empty-state">No SKUs found for this filter.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `
    : "";

  const ordersDetailsBlock = inc.has("Orders")
    ? `
      <div class="card" style="display:grid; gap:10px;">
        <div class="section-head" style="margin-bottom:0;">
          <h3>Customer Orders • Period (${report.filteredOrders.length}) &amp; Active Open (${report.activeOpenOrders.length})</h3>
          <span class="pill pill-neutral">${formatNum(report.totalOpenOrdersKg, 0)} kg open remaining</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Dispatched / Total</th><th>Order Date</th><th>Due Date</th><th>Status</th></tr></thead>
            <tbody>
              ${
                report.filteredOrders.length || report.activeOpenOrders.length
                  ? [
                      ...report.filteredOrders,
                      ...report.activeOpenOrders.filter((ao) => !report.filteredOrders.some((fo) => fo.id === ao.id))
                    ]
                      .map(
                        (o) => `<tr>
                          <td><strong>${escapeHtml(o.orderCode)}</strong>${o.rushOrder ? ' <span class="pill pill-critical">RUSH</span>' : o.priority ? ' <span class="pill pill-warn">PRIORITY</span>' : ""}</td>
                          <td>${escapeHtml(o.customer)}</td>
                          <td>${escapeHtml(o.productName)} (${o.orderedBags} b)</td>
                          <td>${formatNum(o.dispatchedWeightKg, 0)} / ${formatNum(o.totalWeightKg, 0)} kg</td>
                          <td>${escapeHtml(o.orderDate || "—")}</td>
                          <td>${escapeHtml(o.dueDate || "—")}</td>
                          <td>${statusPill(o.status)}</td>
                        </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="7" class="empty-state">No customer orders in selected period or active queue.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `
    : "";

  const scheduleDetailsBlock = inc.has("Schedule")
    ? `
      <div class="card" style="display:grid; gap:10px;">
        <div class="section-head" style="margin-bottom:0;">
          <h3>Production Schedule Runs (${report.filteredSchedules.length})</h3>
          <span class="pill pill-neutral">${report.scheduledQueueBags || 0} bags queued</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Scheduled Date</th><th>Section</th><th>Product</th><th>Target</th><th>Priority</th><th>Linked Order</th><th>Status</th></tr></thead>
            <tbody>
              ${
                report.filteredSchedules.length
                  ? report.filteredSchedules
                      .map(
                        (s) => `<tr>
                          <td>${escapeHtml(s.scheduledDate)}</td>
                          <td>${escapeHtml(s.section)}</td>
                          <td><strong>${escapeHtml(s.productName)}</strong><div style="font-size:11px;color:var(--muted)">${escapeHtml(s.lineRemarks || "")}</div></td>
                          <td>${s.targetBags} b (${formatNum(s.expectedWeightKg, 0)} kg)</td>
                          <td>${statusPill(s.priority)}</td>
                          <td>${escapeHtml(s.linkedOrderCode || "Stock Build")}</td>
                          <td>${statusPill(s.status)}</td>
                        </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="7" class="empty-state">No scheduled production runs in selected period.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `
    : "";

  const dispatchesDetailsBlock = inc.has("Dispatches")
    ? `
      <div class="card" style="display:grid; gap:10px;">
        <div class="section-head" style="margin-bottom:0;">
          <h3>Dispatches &amp; Fleet Trips (${report.filteredDispatches.length})</h3>
          <span class="pill pill-neutral">${formatNum(report.totalDispatchedKg, 0)} kg net</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>DR Ref</th><th>Customer</th><th>Product &amp; Fleet</th><th>Bags</th><th>Net Weight</th><th>Status</th></tr></thead>
            <tbody>
              ${
                report.filteredDispatches.length
                  ? report.filteredDispatches
                      .map((d) => {
                        const fleet = [d.driverName, d.truckNumber].filter(Boolean).join(" / ");
                        return `<tr>
                          <td>${escapeHtml(d.date)}</td>
                          <td><strong>${escapeHtml(d.drReference)}</strong></td>
                          <td>${escapeHtml(d.customer)}</td>
                          <td><strong>${escapeHtml(d.productName)}</strong>${fleet ? `<div style="font-size:11px;color:var(--muted)">${escapeHtml(fleet)}</div>` : ""}</td>
                          <td>${d.bagsDispatched} b</td>
                          <td>${formatNum(effectiveDispatchWeightKg(d), 0)} kg${d.returnConfirmed ? `<div style="font-size:11px;color:var(--critical)">Ret: ${d.returnedBags} b</div>` : ""}</td>
                          <td>${statusPill(resolvedDispatchStatus(d))}</td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="7" class="empty-state">No dispatches logged in selected period.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `
    : "";

  const recoveryDetailsBlock = inc.has("Recovery")
    ? `
      <div class="card" style="display:grid; gap:10px;">
        <div class="section-head" style="margin-bottom:0;">
          <h3>Production Recovery Batches (${report.filteredBatches.length})</h3>
          <span class="pill pill-neutral">${report.totalProducedBags} bags • ${formatNum(report.avgRecoveryPct, 2)}% avg</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Section</th><th>Product</th><th>Bags</th><th>Expected / Recovered</th><th>Recovery %</th><th>Remarks</th></tr></thead>
            <tbody>
              ${
                report.filteredBatches.length
                  ? report.filteredBatches
                      .map(
                        (b) => `<tr>
                          <td>${escapeHtml(b.date)}</td>
                          <td>${escapeHtml(b.section)}</td>
                          <td><strong>${escapeHtml(b.productName)}</strong></td>
                          <td>${b.bagsProduced}</td>
                          <td>${formatNum(b.expectedWeightKg, 0)} / ${formatNum(b.actualRecoveredKg, 0)} kg</td>
                          <td>${statusPill(Number(b.recoveryPct || 100) < 97 ? "Critical" : Number(b.recoveryPct || 100) < 98.5 ? "Low Watch" : "Healthy")} ${formatNum(b.recoveryPct, 2)}%</td>
                          <td>${escapeHtml(b.remarks || "—")}</td>
                        </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="7" class="empty-state">No production batches logged in selected period.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `
    : "";

  return `
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <div>
          <h3>Bulacan Plant Reports &amp; Exports</h3>
          <div style="font-size:12px; color:var(--muted);">Period: ${report.isDailyReport ? report.startDate : `${report.startDate} to ${report.endDate}`} • Plant: ${escapeHtml(report.sectionFilter)} • Showing: <strong>${escapeHtml(scopeLabel)}</strong></div>
        </div>
        <div class="action-cell no-print">
          <button id="report-send-messenger-btn" class="btn btn-messenger btn-sm">Send to Messenger</button>
          <button id="report-send-email-btn" class="btn btn-email btn-sm">Send via Email</button>
          <button id="report-download-csv-btn" class="btn btn-sm">Download CSV</button>
          <button id="report-download-xls-btn" class="btn btn-sm">Download Excel (.xls)</button>
          <button id="report-print-pdf-btn" class="btn btn-primary btn-sm">Print / Save PDF</button>
          <button id="report-copy-messenger-btn" class="btn btn-sm">Copy Summary</button>
        </div>
      </div>

      <div class="sim-bar no-print">
        <div class="sim-group">
          <label>Start:</label>
          <input id="report-start-date" type="date" value="${escapeHtml(state.reportStartDate)}" />
        </div>
        <div class="sim-group">
          <label>End:</label>
          <input id="report-end-date" type="date" value="${escapeHtml(state.reportEndDate)}" />
        </div>
        <div class="sim-group">
          <label>Plant:</label>
          <select id="report-section-select">
            <option value="ALL" ${state.reportSectionFilter === "ALL" ? "selected" : ""}>All Plants</option>
            ${PLANT_SECTIONS.map((s) => `<option value="${s}" ${state.reportSectionFilter === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </div>
        <button id="report-today-btn" class="btn btn-sm">Today Only</button>
      </div>

      <div class="chip-row no-print">
        <span style="font-size:12px; font-weight:700; color:var(--muted);">Include Sections:</span>
        <button type="button" class="chip ${allSelected ? "active" : ""}" id="report-all-sections-btn">All Sections</button>
        ${REPORT_SECTION_OPTIONS.map((opt) => {
          const checked = state.reportIncludedSections.includes(opt);
          return `<button type="button" class="chip ${checked ? "active" : ""}" data-toggle-report-section="${opt}">${opt}</button>`;
        }).join("")}
      </div>

      <div class="kpi-grid">${kpiCards.join("")}</div>

      ${sectionSummaryBlock}
    </div>

    ${inventoryDetailsBlock}
    ${ordersDetailsBlock}
    ${scheduleDetailsBlock}
    ${dispatchesDetailsBlock}
    ${recoveryDetailsBlock}

    <div class="card no-print" style="display:grid; gap:10px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>JSON Backup &amp; Workspace Administration</h3>
        <div class="action-cell">
          <button id="export-json-backup-btn" class="btn btn-sm">Download JSON Backup</button>
          ${
            activeRole.canResetWorkspace
              ? `<button id="restore-json-backup-btn" class="btn btn-sm">Restore JSON Backup</button>
                 <button id="selective-reset-btn" class="btn btn-danger btn-sm">Selective Reset Data</button>`
              : ""
          }
        </div>
      </div>
      <div style="font-size:12px; color:var(--muted);">
        Download a complete snapshot of SKUs, customers, orders, dispatches, schedules, batches, raw materials, BOMs, and reprocess items. Admin role is required to restore backups or run selective collection resets.
      </div>
    </div>
  `;
}

export function renderDailyLogTab(state, activeRole) {
  const todayStr = todayIsoDate();
  const mergedArchive = [...(state.savedDailyLogs || [])];
  for (const localRow of state.localDailyLogs || []) {
    if (localRow?.date && !mergedArchive.some((c) => c.date === localRow.date)) {
      mergedArchive.push(localRow);
    }
  }
  mergedArchive.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

  const logs = computeDailyLogs({
    skus: state.skus,
    batches: state.batches,
    dispatches: state.dispatches,
    orders: state.orders,
    savedDailyLogs: mergedArchive,
    todayIso: todayStr
  });

  const activeDay = state.selectedDailyLogDate && /^\d{4}-\d{2}-\d{2}$/.test(state.selectedDailyLogDate)
    ? state.selectedDailyLogDate
    : logs[0]?.date || todayStr;
  let dayLog = logs.find((l) => l.date === activeDay);
  if (!dayLog) {
    dayLog = computeDailyLogs({
      skus: state.skus,
      batches: state.batches,
      dispatches: state.dispatches,
      orders: state.orders,
      savedDailyLogs: [{ date: activeDay }],
      todayIso: todayStr
    }).find((l) => l.date === activeDay) || logs[0];
  }

  const sectionFilter = state.dailySectionFilter || "ALL";
  const activityOnly = Boolean(state.dailyActivityOnly);
  const viewMode = state.dailyLogViewMode || "all";
  const q = String(state.searchText || "").trim().toLowerCase();
  const secByProdLower = new Map(
    state.skus.map((s) => [String(s.productName || "").trim().toLowerCase(), s.section])
  );

  const filteredSkuRows = (dayLog?.skuRows || []).filter((r) => {
    const matchesSec = sectionFilter === "ALL" || r.sku.section === sectionFilter;
    const matchesQ =
      !q ||
      String(r.sku.productName || "").toLowerCase().includes(q) ||
      String(r.sku.section || "").toLowerCase().includes(q);
    const hasActivity = r.editedOnDay || r.producedDayKg > 0 || r.dispatchedDayKg > 0 || r.returnedDayKg > 0;
    return matchesSec && matchesQ && (!activityOnly || hasActivity);
  });

  const filteredOrderRows = (dayLog?.orderRows || []).filter((r) => {
    const sec = secByProdLower.get(String(r.order.productName || "").trim().toLowerCase());
    const matchesSec = sectionFilter === "ALL" || !sec || sec === sectionFilter;
    const matchesQ =
      !q ||
      String(r.order.customer || "").toLowerCase().includes(q) ||
      String(r.order.orderCode || "").toLowerCase().includes(q) ||
      String(r.order.productName || "").toLowerCase().includes(q);
    const hasMovement = r.editedOnDay || r.placedOnDay || r.dispatchedOnDayKg > 0;
    return matchesSec && matchesQ && (!activityOnly || hasMovement);
  });

  const cloudRecord = (state.savedDailyLogs || []).find((d) => d.date === activeDay);
  const localRecord = (state.localDailyLogs || []).find((d) => d.date === activeDay);
  const activeSavedRecord = cloudRecord || localRecord;
  const syncSt = state.dailyAutoSaveStatus || {};
  const isSaving = Boolean(syncSt.saving);
  const autoSaveBannerClass = syncSt.error ? "banner banner-critical" : "banner";

  const autoSaveSummaryText = isSaving
    ? "Auto-saving daily record snapshot to Firestore & local cache..."
    : syncSt.error
    ? `Auto-save warning: ${syncSt.error} (cached locally on this browser)`
    : activeSavedRecord
    ? `Saved ${activeSavedRecord.saveMode || "Auto"} on ${activeSavedRecord.date} at ${activeSavedRecord.savedTimeLabel || "just now"}${cloudRecord ? " • Cloud Firestore + Local Synced" : " • Local Cache Saved"}`
    : activeRole.canWriteOperations
    ? "Monitoring live operations — daily snapshot saves automatically whenever inventory, batches, dispatches, or orders change."
    : "Viewing archived & live daily records (Read-Only role; Operator/Admin updates auto-sync to Firestore).";

  const showOrdersBlock = viewMode === "all" || viewMode === "orders";
  const showInventoryBlock = viewMode === "all" || viewMode === "inventory";

  return `
    <div class="${autoSaveBannerClass}" style="margin-bottom:14px;">
      <div>
        <strong>Auto-Saving Daily Records (${mergedArchive.length} dates archived)</strong>
        <div style="font-size:12px; color:#36453e;">${escapeHtml(autoSaveSummaryText)}</div>
      </div>
      <div class="action-cell no-print">
        ${
          activeRole.canWriteOperations
            ? `<button id="daily-save-snapshot-btn" class="btn btn-primary btn-sm" ${isSaving ? "disabled" : ""}>${isSaving ? "Saving..." : "Save Snapshot Now"}</button>`
            : ""
        }
        <button id="daily-send-messenger-btn" class="btn btn-messenger btn-sm">Send Log to Messenger</button>
        <button id="daily-send-email-btn" class="btn btn-email btn-sm">Email Log</button>
        <button id="daily-export-csv-btn" class="btn btn-sm">CSV</button>
        <button id="daily-export-xls-btn" class="btn btn-sm">Excel</button>
        <button id="daily-print-pdf-btn" class="btn btn-sm">Print / PDF</button>
      </div>
    </div>

    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <div>
          <h3>Auto Daily Log • ${escapeHtml(activeDay)}${dayLog?.isToday ? ' <span class="pill pill-healthy">TODAY</span>' : ""}</h3>
          <div style="font-size:12px; color:var(--muted);">Automatically captures daily inventory balances, production, dispatches, edits &amp; customer orders</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <input id="tab-search" class="search-input" placeholder="Search SKU, customer, PO..." value="${escapeHtml(state.searchText)}" />
        </div>
      </div>

      <div class="sim-bar no-print">
        <div class="sim-group">
          <label>Recorded Date:</label>
          <select id="daily-log-date-select">
            ${logs.map((l) => `<option value="${l.date}" ${l.date === activeDay ? "selected" : ""}>${l.date}${l.isToday ? " (Today)" : ""}</option>`).join("")}
          </select>
        </div>
        <div class="sim-group">
          <label>Jump to Date:</label>
          <input id="daily-log-date-picker" type="date" value="${escapeHtml(activeDay)}" />
        </div>
        <button id="daily-today-btn" class="btn btn-sm">Today (${escapeHtml(todayStr)})</button>
        <button type="button" id="daily-activity-only-toggle" class="chip ${activityOnly ? "active" : ""}">
          Edits &amp; Activity Only (${dayLog ? dayLog.skusEditedCount + dayLog.ordersEditedCount : 0})
        </button>
      </div>

      <div class="chip-row no-print">
        <span style="font-size:12px; font-weight:700; color:var(--muted);">Plant Section:</span>
        <button type="button" class="chip ${sectionFilter === "ALL" ? "active" : ""}" data-daily-section="ALL">All Sections</button>
        ${PLANT_SECTIONS.map((s) => `<button type="button" class="chip ${sectionFilter === s ? "active" : ""}" data-daily-section="${s}">${s}</button>`).join("")}
        <span style="margin-left:auto; display:inline-flex; gap:6px;">
          ${["all", "inventory", "orders"]
            .map(
              (m) =>
                `<button type="button" class="chip ${viewMode === m ? "active" : ""}" data-daily-view="${m}">${m === "all" ? "All Sections" : m === "inventory" ? "Inventory Only" : "Orders Only"}</button>`
            )
            .join("")}
        </span>
      </div>

      ${
        dayLog
          ? `<div class="kpi-grid">
              <div class="card kpi-card"><div class="kpi-label">Closing Stock (${escapeHtml(dayLog.date)})</div><div class="kpi-value">${formatNum(dayLog.totalClosingStockKg, 0)} kg</div><div class="kpi-sub">${formatNum(dayLog.totalClosingBags, 1)} bags across ${dayLog.skuRows.length} SKUs</div></div>
              <div class="card kpi-card"><div class="kpi-label">Produced That Day</div><div class="kpi-value">${formatNum(dayLog.totalProducedDayKg, 0)} kg</div><div class="kpi-sub">${dayLog.totalProducedDayBags} bags milled</div></div>
              <div class="card kpi-card"><div class="kpi-label">Dispatched That Day</div><div class="kpi-value">${formatNum(dayLog.totalDispatchedDayKg, 0)} kg</div><div class="kpi-sub">${dayLog.totalDispatchedDayBags} bags delivered</div></div>
              <div class="card kpi-card"><div class="kpi-label">Orders Logged / Active</div><div class="kpi-value">${dayLog.orderRows.length}</div><div class="kpi-sub">${dayLog.ordersPlacedCount} placed • ${dayLog.ordersDueCount} due • ${formatNum(dayLog.totalOpenOrdersSnapshotKg, 0)} kg open</div></div>
            </div>`
          : ""
      }
    </div>

    ${
      showOrdersBlock
        ? `<div class="card" style="display:grid; gap:10px;">
            <div class="section-head" style="margin-bottom:0;">
              <h3>Orders Log • ${escapeHtml(activeDay)} (${filteredOrderRows.length})</h3>
              <button class="btn btn-sm" data-goto-tab="orders">Manage Orders</button>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Order / Due</th><th>Dispatched Day</th><th>Day Flags</th><th>Status</th></tr></thead>
                <tbody>
                  ${
                    filteredOrderRows.length
                      ? filteredOrderRows
                          .map((r) => {
                            const o = r.order;
                            const flags = [];
                            if (r.placedOnDay) flags.push("Placed");
                            if (r.dueOnDay) flags.push("Due");
                            if (r.editedOnDay) flags.push(`Edited ${r.editedTimeLabel || ""}`.trim());
                            return `<tr>
                              <td><strong>${escapeHtml(o.orderCode)}</strong>${o.rushOrder ? ' <span class="pill pill-critical">RUSH</span>' : o.priority ? ' <span class="pill pill-warn">PRIORITY</span>' : ""}</td>
                              <td>${escapeHtml(o.customer)}</td>
                              <td>${escapeHtml(o.productName)} (${o.orderedBags} b)</td>
                              <td>${escapeHtml(o.orderDate || "—")} → ${escapeHtml(o.dueDate || "—")}</td>
                              <td>${r.dispatchedOnDayKg > 0 ? `${r.dispatchedOnDayBags} b (${formatNum(r.dispatchedOnDayKg, 0)} kg)` : "—"}</td>
                              <td>${flags.length ? flags.map((f) => `<span class="pill pill-neutral">${escapeHtml(f)}</span>`).join(" ") : "—"}</td>
                              <td>${statusPill(o.status)}</td>
                            </tr>`;
                          })
                          .join("")
                      : `<tr><td colspan="7" class="empty-state">No customer orders placed, due, edited, or dispatched on ${escapeHtml(activeDay)}.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </div>`
        : ""
    }

    ${
      showInventoryBlock
        ? `<div class="card" style="display:grid; gap:10px;">
            <div class="section-head" style="margin-bottom:0;">
              <h3>Daily Inventory &amp; Movement Balance (${filteredSkuRows.length})</h3>
              <span class="pill pill-neutral">${dayLog?.skusEditedCount || 0} SKUs updated on ${escapeHtml(activeDay)}</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Product &amp; Section</th><th>Produced</th><th>Dispatched</th><th>Returned</th><th>Closing Balance</th><th>Open Orders</th><th>Quick Action</th></tr></thead>
                <tbody>
                  ${
                    filteredSkuRows.length
                      ? filteredSkuRows
                          .map(
                            (r) => `<tr>
                              <td>
                                <strong>${escapeHtml(r.sku.productName)}</strong>
                                ${r.editedOnDay ? `<span class="pill pill-healthy">Edited ${escapeHtml(r.editedTimeLabel || "")}</span>` : ""}
                                <div style="font-size:11px;color:var(--muted)">${escapeHtml(r.sku.section)}</div>
                              </td>
                              <td>${r.producedDayBags > 0 ? `${r.producedDayBags} b (${formatNum(r.producedDayKg, 0)} kg)` : "—"}</td>
                              <td>${r.dispatchedDayBags > 0 ? `${r.dispatchedDayBags} b (${formatNum(r.dispatchedDayKg, 0)} kg)` : "—"}</td>
                              <td>${r.returnedDayKg > 0 ? `${formatNum(r.returnedDayKg, 0)} kg` : "—"}</td>
                              <td><strong>${formatNum(r.closingBags, 1)} b</strong> (${formatNum(r.closingStockKg, 0)} kg)</td>
                              <td>${formatNum(r.openOrdersSnapshotKg, 0)} kg</td>
                              <td>
                                ${
                                  activeRole.canWriteOperations
                                    ? `<button class="btn btn-sm" data-daily-dispatch-sku="${escapeHtml(r.sku.id || r.sku.productName)}">+ Dispatch</button>`
                                    : "—"
                                }
                              </td>
                            </tr>`
                          )
                          .join("")
                      : `<tr><td colspan="7" class="empty-state">No SKU rows match the current filter on ${escapeHtml(activeDay)}.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </div>`
        : ""
    }

    <div class="card" style="display:grid; gap:10px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Saved Daily Record Archive (${mergedArchive.length})</h3>
        <span style="font-size:12px; color:var(--muted);">Stored automatically in Firestore <code>daily_logs</code> &amp; browser storage</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Closing Stock</th><th>Produced</th><th>Dispatched</th><th>Open Orders</th><th>Mode &amp; Time</th><th>Saved By</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              mergedArchive.length
                ? mergedArchive
                    .slice(0, 30)
                    .map(
                      (rec) => `<tr>
                        <td><strong>${escapeHtml(rec.date)}</strong>${rec.date === activeDay ? ' <span class="pill pill-healthy">Viewing</span>' : ""}</td>
                        <td>${formatNum(rec.totalClosingStockKg, 0)} kg (${formatNum(rec.totalClosingBags, 1)} b)</td>
                        <td>${formatNum(rec.totalProducedDayKg, 0)} kg (${rec.totalProducedDayBags || 0} b)</td>
                        <td>${formatNum(rec.totalDispatchedDayKg, 0)} kg (${rec.totalDispatchedDayBags || 0} b)</td>
                        <td>${formatNum(rec.totalOpenOrdersSnapshotKg, 0)} kg (${rec.ordersCount || 0} ord)</td>
                        <td><span class="pill ${rec.saveMode === "Manual" ? "pill-warn" : "pill-healthy"}">${escapeHtml(rec.saveMode || "Auto")}</span> ${escapeHtml(rec.savedTimeLabel || "")}</td>
                        <td>${escapeHtml(rec.savedByEmail || "System")}</td>
                        <td><button class="btn btn-sm" data-open-archived-date="${escapeHtml(rec.date)}">Open</button></td>
                      </tr>`
                    )
                    .join("")
                : `<tr><td colspan="8" class="empty-state">No archived daily snapshots yet — an automatic snapshot saves as soon as workspace data loads.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderAiOpsTab(state, summaries, kpis, connConfig = {}) {
  const aiState = state.aiOps || {};
  const insight = aiState.insight || null;
  const isAnalyzing = Boolean(aiState.analyzing);
  const aiError = aiState.error || "";
  const cloudNotice = aiState.cloudNotice || "";
  const showConnectPanel = Boolean(aiState.showConnectPanel);
  const engineMode = insight?.engineMode || aiState.engineMode || "auto";
  const hasUserKey = Boolean(String(connConfig?.geminiApiKey || "").trim());
  const hasWebAppCheck = Boolean(String(connConfig?.siteKey || "").trim() || String(connConfig?.debugToken || "").trim());
  const messages = Array.isArray(aiState.messages) ? aiState.messages : [];
  const isSending = Boolean(aiState.chatSending);

  const forecasts = computeRawMaterialForecasts({
    materials: state.rawMaterials,
    batches: state.batches,
    schedules: state.schedules,
    boms: state.boms,
    lookbackDays: state.simLookbackDays
  });
  const urgentRawCount = forecasts.filter((f) => f.status !== "Healthy").length;
  const activeReprocessCount = (state.reprocessItems || []).filter(
    (r) => !r.flaggedToInventory && r.status !== "Flagged to Inventory"
  ).length;

  let modeLabel = "Model: gemini-3.8-flash";
  let modeClass = "pill-neutral";
  if (engineMode === "telemetry") {
    modeLabel = "Live Telemetry Engine";
    modeClass = "pill-warn";
  } else if (engineMode === "gemini_key" || hasUserKey) {
    modeLabel = "Gemini AI (Browser Key)";
    modeClass = "pill-healthy";
  } else if (engineMode === "gemini") {
    modeLabel = "Gemini 3.8 Flash Live";
    modeClass = "pill-healthy";
  } else if (hasWebAppCheck) {
    modeLabel = "Gemini 3.8 + App Check";
    modeClass = "pill-neutral";
  }

  const quickPrompts = [
    "Which SKUs will stock out first?",
    "Plan next 24h production shift",
    "Which customer orders are at risk?",
    "Summarize recovery losses < 98.5%",
    "Check raw material & BOM urgency"
  ];

  const connectPanelHtml = showConnectPanel
    ? `
      <div class="ai-connect-panel">
        <div class="section-head" style="margin-bottom:0;">
          <div>
            <strong style="font-size:13px;">Connect Cloud Gemini on Web</strong>
            <div style="font-size:11.5px; color:var(--muted);">Saved only in this browser. Fixes Firebase App Check <code>[401]</code> when calling Cloud Gemini directly from Web.</div>
          </div>
          <span class="pill pill-neutral">Project: ${escapeHtml(FIRESTORE_PROJECT_ID)}</span>
        </div>
        <div class="ai-connect-grid">
          <label class="field-label" style="grid-column: 1 / -1;">
            <span>Google AI Studio Gemini API Key (optional — fastest Web option)</span>
            <input id="ai-conn-api-key" type="password" autocomplete="off" placeholder="AIza..." value="${escapeHtml(connConfig?.geminiApiKey || "")}" />
          </label>
          <label class="field-label">
            <span>Firebase Web reCAPTCHA Site Key (optional)</span>
            <input id="ai-conn-site-key" type="text" placeholder="6L..." value="${escapeHtml(connConfig?.siteKey || "")}" />
          </label>
          <label class="field-label">
            <span>reCAPTCHA Provider</span>
            <select id="ai-conn-provider-type">
              <option value="enterprise" ${connConfig?.providerType !== "v3" ? "selected" : ""}>reCAPTCHA Enterprise</option>
              <option value="v3" ${connConfig?.providerType === "v3" ? "selected" : ""}>reCAPTCHA v3</option>
            </select>
          </label>
          <label class="field-label" style="grid-column: 1 / -1;">
            <span>Firebase App Check Debug Token (optional — for local/authorized browser testing)</span>
            <input id="ai-conn-debug-token" type="text" placeholder="UUID debug token from Firebase Console" value="${escapeHtml(connConfig?.debugToken || "")}" />
          </label>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button id="ai-save-connect-btn" type="button" class="btn btn-primary btn-sm">Save Browser AI Settings</button>
          <button id="ai-clear-connect-btn" type="button" class="btn btn-sm">Clear Keys</button>
        </div>
      </div>
    `
    : "";

  const noticeHtml = cloudNotice
    ? `
      <div class="ai-notice-box">
        <div style="font-weight:700; font-size:12px; color:#854d0e;">Live Telemetry Mode Active</div>
        <div style="font-size:12px; color:#5c3d09; line-height:1.45;">${escapeHtml(cloudNotice)}</div>
      </div>
    `
    : "";

  let intelligenceBody = `
    <div class="ai-section-box">
      <div style="font-size:13px; color:var(--muted); line-height:1.5;">
        Click <strong>Analyze</strong> for <strong>10K Agri bot</strong> to evaluate all 4 plant sections, stockout risks, rush customer POs, recovery variance, active schedules, reprocess holds, and BOM raw material bottlenecks.
      </div>
    </div>
  `;

  if (isAnalyzing) {
    intelligenceBody = `
      <div class="ai-section-box healthy">
        <div style="font-weight:700;">10K Agri bot is analyzing Bulacan Plant telemetry...</div>
        <div style="font-size:12px; color:var(--muted);">Evaluating ${summaries.length} SKUs across 4 plants, ${state.orders.length} orders, ${state.batches.length} batches, ${state.schedules.length} schedules &amp; ${state.rawMaterials.length} raw materials.</div>
      </div>
    `;
  } else if (aiError) {
    intelligenceBody = `
      <div class="ai-section-box critical">
        <div class="ai-section-title" style="color:var(--critical);">10K Agri bot Connection Error</div>
        <div style="font-size:13px; color:#6b1f18; line-height:1.45;">${escapeHtml(aiError)}</div>
        <div style="font-size:11px; color:var(--muted);">Use <strong>Connect Cloud AI</strong> to verify or clear your key, or retry below.</div>
        <div>
          <button id="ai-retry-analyze-btn" type="button" class="btn btn-sm">Retry Analysis</button>
        </div>
      </div>
    `;
  } else if (insight) {
    const stockouts = Array.isArray(insight.stockoutAlerts) ? insight.stockoutAlerts : [];
    const orderAlerts = Array.isArray(insight.orderPriorityAlerts) ? insight.orderPriorityAlerts : [];
    const warnings = Array.isArray(insight.recoveryWarnings) ? insight.recoveryWarnings : [];
    const rawAlerts = Array.isArray(insight.rawMaterialAlerts) ? insight.rawMaterialAlerts : [];
    const recs = Array.isArray(insight.shiftRecommendations) ? insight.shiftRecommendations : [];
    intelligenceBody = `
      <div class="ai-section-box healthy">
        <div class="ai-section-title" style="color:var(--emerald);">Executive Summary</div>
        <div style="font-size:13px; line-height:1.5;">${escapeHtml(insight.executiveSummary || "Analysis complete.")}</div>
      </div>
      <div class="ai-section-box critical">
        <div class="ai-section-title" style="color:var(--critical);">Stockout &amp; Order Shortfall Alerts (${stockouts.length})</div>
        ${
          stockouts.length
            ? `<ul class="ai-bullet-list">${stockouts.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>`
            : `<div style="font-size:12px; color:var(--muted);">No immediate stockout alerts flagged.</div>`
        }
      </div>
      ${
        orderAlerts.length
          ? `<div class="ai-section-box warn">
              <div class="ai-section-title" style="color:#854d0e;">Customer Order Priorities (${orderAlerts.length})</div>
              <ul class="ai-bullet-list">${orderAlerts.map((o) => `<li>${escapeHtml(o)}</li>`).join("")}</ul>
            </div>`
          : ""
      }
      <div class="ai-section-box warn">
        <div class="ai-section-title" style="color:#854d0e;">Recovery Variance Warnings (${warnings.length})</div>
        ${
          warnings.length
            ? `<ul class="ai-bullet-list">${warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>`
            : `<div style="font-size:12px; color:var(--muted);">All recent production batches are within recovery targets.</div>`
        }
      </div>
      ${
        rawAlerts.length
          ? `<div class="ai-section-box warn">
              <div class="ai-section-title" style="color:#854d0e;">Raw Material &amp; BOM Bottlenecks (${rawAlerts.length})</div>
              <ul class="ai-bullet-list">${rawAlerts.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
            </div>`
          : ""
      }
      <div class="ai-section-box">
        <div class="ai-section-title" style="color:var(--emerald-dark);">Next-Shift Production Recommendations (${recs.length})</div>
        ${
          recs.length
            ? `<ul class="ai-bullet-list">${recs.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>`
            : `<div style="font-size:12px; color:var(--muted);">No shift recommendations returned.</div>`
        }
      </div>
    `;
  }

  return `
    <div class="ai-split">
      <div class="card" style="display:grid; gap:12px;">
        <div class="section-head" style="margin-bottom:0;">
          <div>
            <h3>10K Agri bot Intelligence</h3>
            <div style="font-size:12px; color:var(--muted); display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-top:2px;">
              <span>All 4 Bulacan Plants &amp; BOM Planner</span>
              <span class="pill ${modeClass} ai-mode-badge">${escapeHtml(modeLabel)}</span>
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button id="ai-connect-toggle-btn" type="button" class="btn btn-sm">${showConnectPanel ? "Hide Setup" : "Connect Cloud AI"}</button>
            <button id="ai-analyze-btn" type="button" class="btn btn-primary btn-sm" ${isAnalyzing ? "disabled" : ""}>${isAnalyzing ? "Analyzing..." : "Analyze"}</button>
          </div>
        </div>

        <div class="chip-row">
          <span class="pill pill-neutral">Avail: ${formatNum(kpis.totalStockKg, 0)} kg</span>
          <span class="pill ${kpis.openOrderKg > 0 ? "pill-warn" : "pill-neutral"}">Open PO: ${formatNum(kpis.openOrderKg, 0)} kg</span>
          <span class="pill ${kpis.avgRecoveryPct < 98.5 ? "pill-warn" : "pill-healthy"}">Recovery: ${formatNum(kpis.avgRecoveryPct, 1)}%</span>
          <span class="pill ${kpis.criticalSkus > 0 ? "pill-critical" : "pill-healthy"}">${kpis.criticalSkus} Critical SKUs</span>
          <span class="pill ${urgentRawCount > 0 ? "pill-warn" : "pill-healthy"}">${urgentRawCount} Raw Alerts</span>
          ${activeReprocessCount > 0 ? `<span class="pill pill-warn">${activeReprocessCount} Reprocess</span>` : ""}
        </div>

        ${connectPanelHtml}
        ${noticeHtml}
        ${intelligenceBody}
      </div>

      <div class="card ai-chat-card">
        <div class="section-head" style="margin-bottom:0;">
          <div>
            <h3>10K Agri bot Chat</h3>
            <div style="font-size:12px; color:var(--muted);">Multi-turn Bulacan Plant advisor grounded in live Firestore state</div>
          </div>
          ${messages.length ? `<button id="ai-clear-chat-btn" type="button" class="btn btn-sm" ${isSending ? "disabled" : ""}>Reset Chat</button>` : ""}
        </div>

        <div class="chip-row no-print">
          ${quickPrompts
            .map(
              (qp) =>
                `<button type="button" class="chip" data-ai-quick-prompt="${escapeHtml(qp)}" ${isSending ? "disabled" : ""}>${escapeHtml(qp)}</button>`
            )
            .join("")}
        </div>

        <div id="ai-chat-feed" class="ai-chat-messages">
          ${
            messages.length
              ? messages
                  .map(
                    (m) => `
                    <div class="ai-msg-wrap ${m.isUser ? "user" : "assistant"}">
                      <div class="ai-msg-meta">${m.isUser ? "You" : "10K Agri bot"}</div>
                      <div class="ai-bubble ${m.isUser ? "user" : m.failedPrompt ? "assistant error" : "assistant"}">${
                        m.text
                          ? escapeHtml(m.text)
                          : m.isStreaming
                          ? "Thinking with live Bulacan Plant context..."
                          : ""
                      }${m.isStreaming && m.text ? " ▌" : ""}${
                        !m.isUser && m.failedPrompt
                          ? `<div style="margin-top:8px;"><button type="button" class="btn btn-sm" data-ai-retry-id="${escapeHtml(m.id)}" data-ai-retry-prompt="${escapeHtml(m.failedPrompt)}" ${isSending ? "disabled" : ""}>Retry</button></div>`
                          : ""
                      }</div>
                    </div>`
                  )
                  .join("")
              : `<div class="empty-state" style="margin:auto;">Ask 10K Agri bot below or click a quick prompt above for stockout warnings, customer PO risk, BOM raw materials, recovery variance, or next-shift plans.</div>`
          }
        </div>

        <form id="ai-chat-form" class="ai-chat-input-row">
          <input id="ai-chat-input" type="text" placeholder="Ask 10K Agri bot about stockouts, open POs, dispatches, BOM raw materials, or shift plan..." value="${escapeHtml(aiState.draftPrompt || "")}" ${isSending ? "disabled" : ""} />
          <button id="ai-chat-send-btn" type="submit" class="btn btn-primary btn-sm" ${isSending ? "disabled" : ""}>${isSending ? "Sending..." : "Send"}</button>
        </form>
      </div>
    </div>
  `;
}

export function renderTeamTab(state, activeRole, {
  isLocal,
  currentUrl,
  portalUrl,
  availableWorkspaces = [],
  workspaceSync = {},
  deepLinkParams = {},
  pinnedPendingInviteId = ""
}) {
  const pendingInvites = state.workspaceInvites.filter((i) => i.status === "Pending");
  const acceptedInvites = state.workspaceInvites.filter((i) => i.status === "Active");
  const myPending = state.myInvites.filter((i) => i.status === "Pending");
  const myActiveShared = state.myInvites.filter(
    (i) => i.status === "Active" && i.workspaceOwnerId && i.workspaceOwnerId !== state.user?.uid
  );
  const sharedWorkspaces = availableWorkspaces.filter((w) => w.workspaceOwnerId !== state.user?.uid);
  const ownerEmailDisplay =
    state.activeWorkspaceOwnerId === state.user?.uid
      ? state.user?.email
      : state.workspaceInvites.find((i) => i.ownerEmail)?.ownerEmail ||
        availableWorkspaces.find((w) => w.workspaceOwnerId === state.activeWorkspaceOwnerId)?.ownerEmail ||
        "Owner";

  const syncErrorSummary = getWorkspaceSyncErrorSummary(workspaceSync);
  const myInvitesCardHtml = `
    <div class="card" id="my-invitations-card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <div>
          <h3>Invitations for Your Account (${myPending.length} pending${myActiveShared.length ? ` • ${myActiveShared.length} joined` : ""})</h3>
          <div style="font-size:12px; color:var(--muted);">
            Pending and accepted workspace invitations addressed to <strong>${escapeHtml(state.user?.email || "your Google email")}</strong>.
          </div>
        </div>
        <button id="team-refresh-invites-btn" class="btn btn-sm">Refresh Invites</button>
      </div>
      ${
        workspaceSync.inviteError
          ? `<div class="banner banner-critical">
              <div>
                <strong>Unable to check invites for ${escapeHtml(state.user?.email || "your account")}</strong>
                <div style="font-size:12px; color:#6b1f18;">${escapeHtml(workspaceSync.inviteError)}</div>
              </div>
            </div>`
          : ""
      }
      ${
        myPending.length
          ? myPending
              .map(
                (inv) => `
                  <div class="banner" style="margin:0;">
                    <div>
                      <strong>Pending Invitation: ${escapeHtml(inv.workspaceName || "Bulacan Plant")}</strong>
                      <div style="font-size:12px; color:#36453e;">
                        Invited by ${escapeHtml(inv.invitedByEmail || inv.ownerEmail || "Admin")} • Role: <strong>${escapeHtml(inv.role)}</strong>
                      </div>
                    </div>
                    <div class="action-cell">
                      <button class="btn btn-primary btn-sm" data-accept-invite="${escapeHtml(inv.id)}">Accept &amp; Switch</button>
                      <button class="btn btn-sm" data-decline-invite="${escapeHtml(inv.id)}">Decline</button>
                    </div>
                  </div>
                `
              )
              .join("")
          : ""
      }
      ${
        myActiveShared.length
          ? myActiveShared
              .map((inv) => {
                const isActiveNow = inv.workspaceOwnerId === state.activeWorkspaceOwnerId;
                return `
                  <div class="workspace-item ${isActiveNow ? "active" : ""}">
                    <div>
                      <strong>${escapeHtml(inv.workspaceName || "Bulacan Plant")}</strong>
                      <div style="font-size:12px; color:var(--muted);">
                        Invited by ${escapeHtml(inv.invitedByEmail || inv.ownerEmail || "Admin")} • Already Active • Role: <strong>${escapeHtml(resolveRole(inv.role).label)}</strong>
                      </div>
                    </div>
                    <div class="action-cell">
                      ${
                        isActiveNow
                          ? `<span class="pill pill-healthy">Active Now</span>`
                          : `<button class="btn btn-primary btn-sm" data-switch-workspace="${escapeHtml(inv.workspaceOwnerId)}">Switch Workspace</button>`
                      }
                    </div>
                  </div>
                `;
              })
              .join("")
          : ""
      }
      ${
        !workspaceSync.inviteError && !myPending.length && !myActiveShared.length
          ? `<div class="empty-state">No workspace invitations found yet for ${escapeHtml(state.user?.email || "this account")}. Click <strong>Refresh Invites</strong> or paste an invite code/link below.</div>`
          : ""
      }
    </div>
  `;

  return `
    ${myInvitesCardHtml}
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <div>
          <h3>Plant Workspaces &amp; Live Shared Sync (${availableWorkspaces.length})</h3>
          <div style="font-size:12px; color:var(--muted);">Switch between your Personal Plant Workspace and any Shared Plant Workspace you have joined.</div>
        </div>
        <button id="refresh-workspaces-btn" class="btn btn-sm">Refresh Live Sync</button>
      </div>

      ${
        syncErrorSummary
          ? `<div class="banner banner-critical">
              <div>
                <strong>Live Sync Warning</strong>
                <div style="font-size:12px; color:#6b1f18;">${escapeHtml(syncErrorSummary)}</div>
              </div>
            </div>`
          : ""
      }

      <div class="workspace-list">
        ${availableWorkspaces
          .map((w) => {
            const isActive = w.workspaceOwnerId === state.activeWorkspaceOwnerId;
            const isPersonal = w.workspaceOwnerId === state.user?.uid;
            return `
              <div class="workspace-item ${isActive ? "active" : ""}">
                <div>
                  <strong>${escapeHtml(w.label)}</strong>
                  <div style="font-size:12px; color:var(--muted);">
                    ${isPersonal ? "Owner Personal Workspace" : "Live Shared Workspace"} • Role: <strong>${escapeHtml(w.role)}</strong> • ID: <code>${escapeHtml(w.workspaceOwnerId.slice(0, 12))}...</code>
                  </div>
                </div>
                <div class="action-cell">
                  ${
                    isActive
                      ? `<span class="pill pill-healthy">Active Now</span>`
                      : `<button class="btn btn-primary btn-sm" data-switch-workspace="${escapeHtml(w.workspaceOwnerId)}">Switch Workspace</button>`
                  }
                  ${
                    !isPersonal
                      ? `<button class="btn btn-danger btn-sm" data-leave-workspace="${escapeHtml(w.workspaceOwnerId)}">Leave</button>`
                      : ""
                  }
                </div>
              </div>
            `;
          })
          .join("")}
      </div>

      ${
        sharedWorkspaces.length === 0
          ? `<div class="banner ${myPending.length ? "banner-warn" : ""}">
              <div>
                <strong>${myPending.length ? `You have ${myPending.length} pending workspace invite above — click "Accept & Switch"` : "No live shared workspace joined yet on this account"}</strong>
                <div style="font-size:12px; color:#36453e; line-height:1.5; margin-top:4px;">
                  1. To share one live plant between devices or teammates, open <strong>Invite Team Member</strong> from the Admin's Android app or Web portal (both connected to Firebase project <code>${FIRESTORE_PROJECT_ID}</code>).<br/>
                  2. Sign in on the teammate's browser/phone with the exact invited Google email (${escapeHtml(state.user?.email || "your Google email")}) and click <strong>Accept &amp; Switch</strong>.<br/>
                  3. Note: If invites were sent before the project migration, send a fresh invite so it is saved in this database.${
                    deepLinkParams?.workspaceOwnerId && deepLinkParams.workspaceOwnerId !== state.user?.uid
                      ? `<br/><strong>Invite link detected</strong> for workspace <code>${escapeHtml(deepLinkParams.workspaceOwnerId)}</code> — sign in with the invited Google email or ask the Admin to re-send the invite for this email.`
                      : ""
                  }
                </div>
              </div>
            </div>`
          : ""
      }

      <form id="join-by-code-form" class="join-code-box no-print">
        <div>
          <strong style="font-size:13px;">Join a Shared Plant Workspace by Invite Code or Link</strong>
          <div style="font-size:12px; color:var(--muted);">
            Have an invitation code (e.g., <code>10K-SRQ-7A3F9C</code>) or invite link from an administrator? Paste it below to match your pending invite and switch right to that plant.
          </div>
        </div>
        <div class="join-code-row">
          <input id="join-code-input" type="text" placeholder="Paste invite code (10K-...) or full invite URL..." />
          <button id="join-by-code-btn" type="submit" class="btn btn-primary btn-sm">Join by Code / Link</button>
          <button id="refresh-invites-btn" type="button" class="btn btn-sm">Refresh Invites</button>
        </div>
      </form>

      <div class="sync-diag-grid">
        <div><strong>Firebase Project:</strong> <code>${FIRESTORE_PROJECT_ID}</code></div>
        <div><strong>Database ID:</strong> <code>${FIRESTORE_DATABASE_ID.slice(0, 22)}...</code></div>
        <div><strong>Signed-in Email:</strong> ${escapeHtml(state.user?.email || "—")} ${state.user?.emailVerified ? '<span class="pill pill-healthy">Verified</span>' : '<span class="pill pill-warn">Unverified</span>'}</div>
        <div><strong>Workspace Mode:</strong> ${state.activeWorkspaceOwnerId === state.user?.uid ? "Personal (Owner)" : "Shared Workspace"} • Invites: ${state.myInvites.length} (${sharedWorkspaces.length} joined, ${myPending.length} pending)</div>
        <div><strong>Last Live Sync:</strong> ${escapeHtml(workspaceSync.lastSyncTime || "Connecting...")} • ${state.skus.length} SKUs • ${state.orders.length} Orders • ${state.batches.length} Batches</div>
      </div>
    </div>

    <div class="card" style="display:grid; gap:10px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Computer &amp; Web Portal Connection</h3>
        <button id="copy-web-url-btn" class="btn btn-sm">${isLocal ? "Copy Active Local URL" : "Copy Website URL"}</button>
      </div>
      <div style="font-size:13px; color:var(--muted); line-height:1.5;">
        This web app connects directly to Firebase project <strong>${FIRESTORE_PROJECT_ID}</strong> and the live All Plants Firestore database, syncing in real time with your Android app.
      </div>
      <div style="font-size:12px; background:var(--surface-alt); border:1px solid var(--border); border-radius:10px; padding:10px 12px; word-break:break-all; display:grid; gap:6px;">
        <div><strong>${isLocal ? "Active Local Portal URL:" : "Portal URL:"}</strong> <span>${escapeHtml(currentUrl)}</span></div>
        ${
          isLocal
            ? `<div style="color:var(--muted); line-height:1.45;">
                <strong>Public Hosting URL (once deployed):</strong> <strong>${escapeHtml(portalUrl)}</strong><br/>
                If <strong>${escapeHtml(portalUrl)}</strong> shows <em>"Site Not Found"</em>, run <strong>deploy-web.bat</strong> once from your project folder to publish the <code>web</code> folder online.
              </div>`
            : ""
        }
      </div>
    </div>

    <div class="card">
      <div class="section-head">
        <h3>Team Members (${state.teamMembers.length + 1})</h3>
        ${activeRole.canManageTeam ? `<button id="team-invite-btn" class="btn btn-primary btn-sm">Invite Team Member</button>` : ""}
      </div>
      <div class="role-legend">
        <span><strong>Viewer:</strong> Read-only dashboards &amp; CSV reports</span>
        <span><strong>Operator:</strong> Log orders, dispatches, batches, BOMs &amp; stock</span>
        <span><strong>Admin:</strong> Full plant control &amp; switch team roles</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Member</th><th>Email</th><th>Access Level</th><th>Actions</th></tr></thead>
          <tbody>
            <tr>
              <td><strong>Workspace Owner</strong></td>
              <td>${escapeHtml(ownerEmailDisplay)}</td>
              <td>${statusPill("Admin")}</td>
              <td>Owner</td>
            </tr>
            ${state.teamMembers
              .map((m) => {
                const canEditThisMember =
                  activeRole.canManageTeam &&
                  m.userId !== state.user?.uid &&
                  m.userId !== state.activeWorkspaceOwnerId;
                const isUpdating = state.updatingAccessKeys.has(`member:${m.userId}`);
                const roleCell = canEditThisMember
                  ? renderRoleSwitcher({
                      currentRole: m.role,
                      targetType: "member",
                      memberUid: m.userId,
                      inviteId: m.inviteId || "",
                      memberEmail: m.email || "",
                      memberName: m.displayName || m.email || "",
                      disabled: isUpdating
                    })
                  : statusPill(resolveRole(m.role).label);
                return `<tr>
                  <td><strong>${escapeHtml(m.displayName || m.email)}</strong>${m.userId === state.user?.uid ? ' <span style="font-size:11px;color:var(--muted)">(You)</span>' : ""}</td>
                  <td>${escapeHtml(m.email)}</td>
                  <td>${roleCell}</td>
                  <td>
                    ${
                      canEditThisMember
                        ? `<button class="btn btn-danger btn-sm" data-remove-member="${escapeHtml(m.userId)}" data-invite-id="${escapeHtml(m.inviteId || "")}">Remove</button>`
                        : "—"
                    }
                  </td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>

    ${(() => {
      const adminWorkspaces = availableWorkspaces.filter((w) => resolveRole(w.role).canManageTeam);
      const canShareSys = typeof navigator !== "undefined" && typeof navigator.share === "function";
      const gen = state.generatedPendingInvite;
      const defaultPlant = normalizePlantSectionTarget(state.sectionFilter || "ALL");

      const generatorHtml = activeRole.canManageTeam
        ? `
          <form id="pending-invite-generator-form" class="invite-gen-box no-print">
            <div>
              <strong style="font-size:13.5px;">Generate &amp; Share Plant Workspace Invite Link / Code</strong>
              <div style="font-size:12px; color:var(--muted);">
                Create a tracked pending invite scoped to a specific plant with an instant <code>10K-...</code> code and direct link.
              </div>
            </div>
            <div class="invite-gen-grid">
              ${
                adminWorkspaces.length > 1
                  ? `<div class="form-field">
                      <label>Target Workspace</label>
                      <select id="pending-gen-workspace" name="workspaceOwnerId">
                        ${adminWorkspaces
                          .map(
                            (w) =>
                              `<option value="${escapeHtml(w.workspaceOwnerId)}" ${
                                w.workspaceOwnerId === state.activeWorkspaceOwnerId ? "selected" : ""
                              }>${escapeHtml(w.label)}</option>`
                          )
                          .join("")}
                      </select>
                    </div>`
                  : `<input type="hidden" id="pending-gen-workspace" name="workspaceOwnerId" value="${escapeHtml(state.activeWorkspaceOwnerId)}" />`
              }
              <div class="form-field">
                <label>Plant Scope</label>
                <select id="pending-gen-plant" name="plantSection">
                  <option value="ALL" ${defaultPlant === "ALL" ? "selected" : ""}>All Plants (Bulacan Plant)</option>
                  ${PLANT_SECTIONS.map(
                    (sec) => `<option value="${escapeHtml(sec)}" ${defaultPlant === sec ? "selected" : ""}>${escapeHtml(sec)}</option>`
                  ).join("")}
                </select>
              </div>
              <div class="form-field">
                <label>Role</label>
                <select id="pending-gen-role" name="role">
                  ${WORKSPACE_ROLE_OPTIONS.map(
                    (r) => `<option value="${escapeHtml(r)}" ${r === "Operator" ? "selected" : ""}>${escapeHtml(r)}</option>`
                  ).join("")}
                </select>
              </div>
              <div class="form-field">
                <label>Teammate Google Email</label>
                <input id="pending-gen-email" name="memberEmail" type="email" placeholder="teammate@gmail.com" required />
              </div>
              <div class="form-field">
                <label>Name / Position (optional)</label>
                <input id="pending-gen-name" name="memberDisplayName" placeholder="e.g., Shift Lead" />
              </div>
              <div class="form-field">
                <button id="pending-gen-submit-btn" type="submit" class="btn btn-primary">Generate Invite Link &amp; Code</button>
              </div>
            </div>
          </form>
        `
        : `<div class="banner no-print" style="margin-bottom:14px;">
            <div>
              <strong>Admin Role Required to Generate Plant Invites</strong>
              <div style="font-size:12px; color:#36453e;">
                You are currently viewing this workspace as <strong>${escapeHtml(activeRole.label)}</strong>. Switch to your own workspace to invite teammates.
              </div>
            </div>
            ${
              state.user?.uid && state.activeWorkspaceOwnerId !== state.user.uid
                ? `<button type="button" id="pending-switch-own-btn" class="btn btn-primary btn-sm">Switch to Own Workspace</button>`
                : ""
            }
          </div>`;

      const readyPassHtml = gen
        ? `
          <div class="ready-pass-card no-print" id="ready-invite-pass-card">
            <div class="ready-pass-header">
              <div>
                <strong style="color:var(--emerald-dark); font-size:14px;">Ready to Share • ${escapeHtml(gen.memberEmail)}</strong>
                <div style="font-size:12px; color:#36453e;">
                  Workspace: <strong>${escapeHtml(gen.workspaceName)}</strong> • Role: <strong>${escapeHtml(gen.role)}</strong>
                </div>
              </div>
              <span class="code-pill">${escapeHtml(gen.inviteCode)}</span>
            </div>
            <code class="invite-link-code">${escapeHtml(gen.inviteLink)}</code>
            <div class="action-cell">
              <button type="button" id="copy-generated-code-btn" class="btn btn-primary btn-sm">Copy Code</button>
              <button type="button" id="copy-generated-link-btn" class="btn btn-sm">Copy Link</button>
              ${canShareSys ? `<button type="button" id="share-generated-invite-btn" class="btn btn-sm">Share</button>` : ""}
              <button type="button" id="gmail-generated-invite-btn" class="btn btn-email btn-sm">Open Gmail</button>
              <button type="button" id="dismiss-generated-invite-btn" class="btn btn-sm">Dismiss</button>
            </div>
          </div>
        `
        : "";

      const tableHtml = pendingInvites.length
        ? `<div class="table-wrap"><table><thead><tr><th>Invited Email &amp; Plant</th><th>Invite Code</th><th>Access Level</th><th>Delivery</th><th>Actions</th></tr></thead><tbody>
            ${pendingInvites
              .map((inv) => {
                const isUpdating = state.updatingAccessKeys.has(`invite:${inv.id}`);
                const isPinned = pinnedPendingInviteId && inv.id === pinnedPendingInviteId;
                const plantScope = extractPlantFromWorkspaceName(inv.workspaceName);
                const code = buildWorkspaceInviteCode({
                  inviteId: inv.id,
                  workspaceOwnerId: inv.workspaceOwnerId || state.activeWorkspaceOwnerId,
                  plantSection: plantScope
                });
                const roleCell = activeRole.canManageTeam
                  ? renderRoleSwitcher({
                      currentRole: inv.role,
                      targetType: "invite",
                      inviteId: inv.id,
                      memberEmail: inv.memberEmail || "",
                      memberName: inv.memberDisplayName || inv.memberEmail || "",
                      disabled: isUpdating
                    })
                  : statusPill(resolveRole(inv.role).label);
                return `<tr ${isPinned ? 'style="background:var(--amber-soft);"' : ""}>
                  <td>
                    <strong>${escapeHtml(inv.memberEmail)}</strong>${isPinned ? ' <span class="pill pill-warn">Invite Link</span>' : ""}
                    <div style="margin-top:4px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                      <span class="plant-pill">${escapeHtml(plantScope === "ALL" ? "All Plants" : plantScope)}</span>
                      ${inv.memberDisplayName ? `<span style="font-size:11px; color:var(--muted);">${escapeHtml(inv.memberDisplayName)}</span>` : ""}
                    </div>
                  </td>
                  <td><code class="code-pill">${escapeHtml(code)}</code></td>
                  <td>${roleCell}</td>
                  <td>${escapeHtml(inv.emailDeliveryStatus || "Pending sign-in")}</td>
                  <td class="action-cell">
                    <button class="btn btn-sm" data-copy-invite-code="${escapeHtml(inv.id)}">Copy Code</button>
                    <button class="btn btn-sm" data-copy-invite-link="${escapeHtml(inv.id)}">Copy Link</button>
                    <button class="btn btn-sm" data-gmail-invite="${escapeHtml(inv.id)}">Open Gmail</button>
                    ${
                      activeRole.canManageTeam
                        ? `<button class="btn btn-danger btn-sm" data-cancel-invite="${escapeHtml(inv.id)}">Cancel</button>`
                        : ""
                    }
                  </td>
                </tr>`;
              })
              .join("")}
          </tbody></table></div>`
        : `<div class="empty-state">${
            acceptedInvites.length
              ? `No pending invites awaiting sign-in — ${acceptedInvites.length} invited teammate(s) have already joined (listed below and in Team Members).`
              : `No pending team invitations yet — use the generator above to create an invite link or code for a specific plant.`
          }</div>`;

      const acceptedTableHtml = acceptedInvites.length
        ? `<div style="margin-top:14px; border-top:1px solid var(--border); padding-top:12px;">
            <div style="font-size:12.5px; font-weight:700; color:var(--emerald-dark); margin-bottom:8px;">
              Joined / Active Invites (${acceptedInvites.length})
            </div>
            <div class="table-wrap"><table><thead><tr><th>Teammate &amp; Plant</th><th>Invite Code</th><th>Access Level</th><th>Status</th><th>Actions</th></tr></thead><tbody>
              ${acceptedInvites
                .map((inv) => {
                  const plantScope = extractPlantFromWorkspaceName(inv.workspaceName);
                  const code = buildWorkspaceInviteCode({
                    inviteId: inv.id,
                    workspaceOwnerId: inv.workspaceOwnerId || state.activeWorkspaceOwnerId,
                    plantSection: plantScope
                  });
                  return `<tr>
                    <td>
                      <strong>${escapeHtml(inv.memberEmail)}</strong>
                      <div style="margin-top:4px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                        <span class="plant-pill">${escapeHtml(plantScope === "ALL" ? "All Plants" : plantScope)}</span>
                        ${inv.memberDisplayName ? `<span style="font-size:11px; color:var(--muted);">${escapeHtml(inv.memberDisplayName)}</span>` : ""}
                      </div>
                    </td>
                    <td><code class="code-pill">${escapeHtml(code)}</code></td>
                    <td>${statusPill(resolveRole(inv.role).label)}</td>
                    <td><span class="pill pill-healthy">Joined • Active</span></td>
                    <td class="action-cell">
                      <button class="btn btn-sm" data-copy-invite-code="${escapeHtml(inv.id)}">Copy Code</button>
                      <button class="btn btn-sm" data-copy-invite-link="${escapeHtml(inv.id)}">Copy Link</button>
                    </td>
                  </tr>`;
                })
                .join("")}
            </tbody></table></div>
          </div>`
        : "";

      return `
        <div class="card" id="pending-invites-card">
          <div class="section-head">
            <div>
              <h3>Pending Invites (${pendingInvites.length}${acceptedInvites.length ? ` pending • ${acceptedInvites.length} joined` : ""})</h3>
              <div style="font-size:12px; color:var(--muted);">Generate plant-specific invitation links/codes and track both pending and joined teammates.</div>
            </div>
            <span class="pill pill-neutral">${escapeHtml(formatPlantWorkspaceName(defaultPlant))}</span>
          </div>
          ${generatorHtml}
          ${readyPassHtml}
          ${tableHtml}
          ${acceptedTableHtml}
        </div>
      `;
    })()}
  `;
}

export function renderHistoryTab(state, activeRole) {
  const q = state.searchText.toLowerCase();
  const rows = state.breadcrumbs.filter((b) => {
    const matchesSearch =
      !q ||
      (b.action || "").toLowerCase().includes(q) ||
      (b.details || "").toLowerCase().includes(q) ||
      (b.category || "").toLowerCase().includes(q);
    const matchesCat = state.historyCategoryFilter === "ALL" || b.category === state.historyCategoryFilter;
    return matchesSearch && matchesCat;
  });

  return `
    <div class="card" style="display:grid; gap:12px;">
      <div class="section-head" style="margin-bottom:0;">
        <h3>Activity &amp; Audit History (${rows.length})</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input id="tab-search" class="search-input" placeholder="Search action or details..." value="${escapeHtml(state.searchText)}" />
          ${activeRole.canResetWorkspace && state.breadcrumbs.length ? `<button id="clear-history-btn" class="btn btn-danger btn-sm">Clear All History</button>` : ""}
        </div>
      </div>

      <div class="chip-row no-print">
        ${["ALL", "Orders", "Dispatch", "Schedule", "Recovery", "Inventory", "Reprocess", "Customers", "Reports", "AI Ops", "System"]
          .map(
            (cat) =>
              `<button type="button" class="chip ${state.historyCategoryFilter === cat ? "active" : ""}" data-history-cat="${cat}">${cat === "ALL" ? "All Categories" : cat === "AI Ops" ? "10K Agri bot" : cat}</button>`
          )
          .join("")}
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Date / Time</th><th>Category</th><th>Action</th><th>Details</th><th>Severity</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .slice(0, 100)
                    .map(
                      (b) => `<tr>
                        <td>${escapeHtml(b.dateStr)} ${escapeHtml(b.timeLabel)}</td>
                        <td>${escapeHtml(b.category)}</td>
                        <td><strong>${escapeHtml(b.action)}</strong></td>
                        <td>${escapeHtml(b.details)}</td>
                        <td>${statusPill(b.severity)}</td>
                        <td>${activeRole.canResetWorkspace ? `<button class="btn btn-danger btn-sm" data-delete-breadcrumb="${escapeHtml(b.id)}">Delete</button>` : "—"}</td>
                      </tr>`
                    )
                    .join("")
                : `<tr><td colspan="6" class="empty-state">No activity history entries found.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}
