import {
  FEED_MATERIAL_CATALOG,
  LINE_REMARKS_OPTIONS,
  PLANT_SECTIONS,
  RAW_CATEGORIES,
  REPROCESS_STATUSES,
  RETURN_REASONS,
  SCHEDULE_PRIORITIES,
  buildGmailWebComposeUrl,
  buildMailtoUrl,
  buildSkuImportCsvTemplate,
  buildSkuImportTemplateHeadersTsv,
  buildSkuImportTemplateTsv,
  buildSkuImportTemplateXls,
  buildSkuInventoryTsv,
  buildUnifiedBomMaterialList,
  computeSkuSummaries,
  filterUnifiedBomMaterials,
  findMatchingExistingSku,
  formatKg,
  inferMaterialSector,
  inferMovementTag,
  parseBulkSkuCsv,
  todayIsoDate
} from "./operations.js?v=20261204c";
import {
  canvasToBlob,
  copySnapshotImageToClipboard,
  downloadSnapshotJpeg,
  renderSnapshotToCanvas
} from "./snapshot.js?v=20261204c";

export function escapeAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function closeModal() {
  const root = document.getElementById("modal-root");
  if (!root) return;
  root.classList.add("hidden");
  root.innerHTML = "";
}

const HIDE_SEARCH_BTNS_KEY = "10k:hideDropdownSearchBtns";

function getHideSearchBtnsPref() {
  try {
    return window.localStorage?.getItem(HIDE_SEARCH_BTNS_KEY) === "1";
  } catch {
    return false;
  }
}

function setHideSearchBtnsPref(hidden) {
  try {
    window.localStorage?.setItem(HIDE_SEARCH_BTNS_KEY, hidden ? "1" : "0");
  } catch {
    // ignore storage errors
  }
}

export function openModal(title, bodyHtml, onMount) {
  const root = document.getElementById("modal-root");
  if (!root) return;
  root.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head">
        <h3>${escapeAttr(title)}</h3>
        <div class="modal-head-actions">
          <button id="modal-toggle-search-btns" type="button" class="btn btn-sm hidden">Hide Search</button>
          <button id="modal-close-btn" type="button" class="btn btn-sm">Close</button>
        </div>
      </div>
      ${bodyHtml}
    </div>
  `;
  root.classList.remove("hidden");
  document.getElementById("modal-close-btn").onclick = closeModal;
  root.onclick = null;
  if (onMount) onMount(root);

  const modalEl = root.querySelector(".modal");
  const searchToggleBtn = root.querySelector("#modal-toggle-search-btns");
  if (modalEl && searchToggleBtn && root.querySelector(".sku-search-toggle-btn")) {
    const syncSearchPref = (isHidden) => {
      modalEl.classList.toggle("hide-dropdown-search-btns", isHidden);
      searchToggleBtn.textContent = isHidden ? "Show Search" : "Hide Search";
      searchToggleBtn.title = isHidden
        ? "Show hover Search buttons on dropdowns"
        : "Hide hover Search buttons on dropdowns";
      if (isHidden) {
        root.querySelectorAll(".sku-search-panel").forEach((p) => p.classList.add("hidden"));
        root.querySelectorAll(".sku-search-toggle-btn").forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-expanded", "false");
        });
        root.dispatchEvent(new CustomEvent("10k:hideDropdownSearchPanels"));
      }
    };
    searchToggleBtn.classList.remove("hidden");
    syncSearchPref(getHideSearchBtnsPref());
    searchToggleBtn.onclick = () => {
      const nextHidden = !modalEl.classList.contains("hide-dropdown-search-btns");
      setHideSearchBtnsPref(nextHidden);
      syncSearchPref(nextHidden);
    };
  }
}

export function openConfirmModal({ title, message, confirmLabel = "Confirm", danger = false, onConfirm }) {
  openModal(
    title,
    `
      <div style="font-size:13px; color:var(--ink); line-height:1.5;">${escapeAttr(message)}</div>
      <div style="display:flex; justify-content:flex-end; gap:8px;">
        <button id="confirm-cancel-btn" type="button" class="btn btn-sm">Cancel</button>
        <button id="confirm-ok-btn" type="button" class="btn ${danger ? "btn-danger" : "btn-primary"} btn-sm">${escapeAttr(confirmLabel)}</button>
      </div>
    `,
    (root) => {
      root.querySelector("#confirm-cancel-btn").onclick = closeModal;
      root.querySelector("#confirm-ok-btn").onclick = async () => {
        closeModal();
        await onConfirm();
      };
    }
  );
}

function skuSelectOptions(skus, selectedProduct) {
  const names = [...new Set([...skus.map((s) => s.productName), selectedProduct].filter(Boolean))];
  if (!names.length) return `<option value="">No SKUs available</option>`;
  return names
    .map((name) => {
      const sku = skus.find((s) => s.productName === name);
      const wt = sku ? ` (${sku.standardBagWeightKg}kg)` : "";
      return `<option value="${escapeAttr(name)}" ${name === selectedProduct ? "selected" : ""}>${escapeAttr(name)}${wt}</option>`;
    })
    .join("");
}

function renderSkuSearchField({ idPrefix, skus, selectedProduct, disabled = false, required = true }) {
  if (disabled) {
    return `<select name="productName" disabled>${skuSelectOptions(skus, selectedProduct)}</select>`;
  }
  return `
    <div class="sku-picker-wrap" data-sku-picker="${escapeAttr(idPrefix)}">
      <div class="sku-dropdown-row">
        <select name="productName" ${required ? "required" : ""}>${skuSelectOptions(skus, selectedProduct)}</select>
        <button type="button" id="${escapeAttr(idPrefix)}-sku-search-btn" class="btn btn-sm sku-search-toggle-btn" title="Search Feed Product (SKU)" aria-label="Search Feed Product (SKU)" aria-expanded="false">
          <span aria-hidden="true">🔍</span> Search
        </button>
      </div>
      <div id="${escapeAttr(idPrefix)}-sku-search-box" class="sku-search-panel hidden">
        <div class="sku-search-input-row">
          <input type="search" id="${escapeAttr(idPrefix)}-sku-search" class="sku-search-input" placeholder="Search feed product or plant..." autocomplete="off" />
          <span id="${escapeAttr(idPrefix)}-sku-match-count" class="sku-match-count">${skus.length} SKUs</span>
          <button type="button" id="${escapeAttr(idPrefix)}-sku-search-clear" class="btn btn-sm sku-search-clear-btn hidden">Clear</button>
          <button type="button" id="${escapeAttr(idPrefix)}-sku-search-hide" class="btn btn-sm sku-search-hide-btn">Hide</button>
        </div>
        <div id="${escapeAttr(idPrefix)}-sku-search-results" class="sku-search-results hidden"></div>
      </div>
    </div>
  `;
}

function wireSkuSearchField(root, idPrefix, skus, form, onSelectSku = null) {
  const toggleBtn = root.querySelector(`#${idPrefix}-sku-search-btn`);
  const searchBox = root.querySelector(`#${idPrefix}-sku-search-box`);
  const searchInput = root.querySelector(`#${idPrefix}-sku-search`);
  const clearBtn = root.querySelector(`#${idPrefix}-sku-search-clear`);
  const hideBtn = root.querySelector(`#${idPrefix}-sku-search-hide`);
  const countBadge = root.querySelector(`#${idPrefix}-sku-match-count`);
  const resultsEl = root.querySelector(`#${idPrefix}-sku-search-results`);
  const selectEl = form?.productName;
  if (!toggleBtn || !searchBox || !searchInput || !selectEl) return;

  const selectSkuValue = (productName) => {
    const matched = skus.find((s) => s.productName === productName);
    if (!matched) return;
    if (![...selectEl.options].some((o) => o.value === matched.productName)) {
      selectEl.innerHTML = skuSelectOptions(skus, matched.productName);
    }
    selectEl.value = matched.productName;
    if (typeof selectEl.onchange === "function") {
      selectEl.onchange();
    }
    if (typeof onSelectSku === "function") {
      onSelectSku(matched);
    }
  };

  const applyFilter = (autoSelectFirst = false) => {
    const q = searchInput.value.trim().toLowerCase();
    const filteredSkus = q
      ? skus.filter(
          (s) =>
            String(s.productName || "").toLowerCase().includes(q) ||
            String(s.section || "").toLowerCase().includes(q)
        )
      : skus;

    if (clearBtn) clearBtn.classList.toggle("hidden", !q);
    if (countBadge) {
      countBadge.textContent = q
        ? `${filteredSkus.length} / ${skus.length}`
        : `${skus.length} SKUs`;
    }

    const currentVal = selectEl.value;
    const keepCurrent = !autoSelectFirst && filteredSkus.some((s) => s.productName === currentVal);
    const nextVal = keepCurrent ? currentVal : filteredSkus[0]?.productName || "";
    selectEl.innerHTML = filteredSkus.length
      ? skuSelectOptions(filteredSkus, nextVal)
      : `<option value="">No SKUs match "${escapeAttr(searchInput.value.trim())}"</option>`;

    if (nextVal && nextVal !== currentVal) {
      selectEl.value = nextVal;
      if (typeof selectEl.onchange === "function") selectEl.onchange();
      if (typeof onSelectSku === "function") {
        const skuObj = skus.find((s) => s.productName === nextVal);
        if (skuObj) onSelectSku(skuObj);
      }
    }

    if (resultsEl) {
      if (!filteredSkus.length) {
        resultsEl.classList.remove("hidden");
        resultsEl.innerHTML = `<div class="sku-search-empty">No feed products match "${escapeAttr(searchInput.value.trim())}".</div>`;
      } else {
        resultsEl.classList.remove("hidden");
        resultsEl.innerHTML = filteredSkus
          .slice(0, 60)
          .map(
            (s) => `
              <button type="button" class="sku-search-result-item ${s.productName === selectEl.value ? "active" : ""}" data-pick-sku="${escapeAttr(s.productName)}">
                <span class="sku-res-name">${escapeAttr(s.productName)}</span>
                <span class="sku-res-meta">${escapeAttr(s.section)} • ${escapeAttr(s.standardBagWeightKg)}kg</span>
              </button>
            `
          )
          .join("");
        resultsEl.querySelectorAll("[data-pick-sku]").forEach((itemBtn) => {
          itemBtn.onclick = () => {
            selectSkuValue(itemBtn.dataset.pickSku);
            searchBox.classList.add("hidden");
            toggleBtn.setAttribute("aria-expanded", "false");
            toggleBtn.classList.remove("active");
          };
        });
      }
    }
  };

  const closeSearchPanel = () => {
    searchBox.classList.add("hidden");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.classList.remove("active");
    toggleBtn.blur();
  };

  toggleBtn.onclick = () => {
    const willOpen = searchBox.classList.contains("hidden");
    searchBox.classList.toggle("hidden", !willOpen);
    toggleBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    toggleBtn.classList.toggle("active", willOpen);
    if (willOpen) {
      applyFilter(false);
      searchInput.focus();
      searchInput.select();
    } else {
      toggleBtn.blur();
    }
  };

  searchInput.oninput = () => applyFilter(true);
  searchInput.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      applyFilter(true);
      if (selectEl.value) {
        closeSearchPanel();
      }
    } else if (e.key === "Escape") {
      closeSearchPanel();
    }
  };

  if (clearBtn) {
    clearBtn.onclick = () => {
      searchInput.value = "";
      applyFilter(false);
      searchInput.focus();
    };
  }
  if (hideBtn) {
    hideBtn.onclick = () => {
      closeSearchPanel();
      hideBtn.blur();
    };
  }

  return selectSkuValue;
}

function customerDatalist(state, listId = "customer-datalist") {
  const names = new Set([
    ...state.customers.map((c) => c.name).filter(Boolean),
    ...state.orders.map((o) => o.customer).filter(Boolean)
  ]);
  return `<datalist id="${listId}">${[...names].sort().map((n) => `<option value="${escapeAttr(n)}"></option>`).join("")}</datalist>`;
}

export function openSkuModal(state, existingSku, actions) {
  const isEdit = Boolean(existingSku);
  const s = existingSku || {
    productName: "",
    section: PLANT_SECTIONS[0],
    openingStockKg: 0,
    standardBagWeightKg: 25,
    targetRecoveryPct: 99.5,
    safetyBufferPct: 15,
    defaultRemarks: "MIXING/CONVEYOR"
  };

  openModal(
    isEdit ? `Edit SKU • ${s.productName}` : "Add Finished Goods SKU",
    `
      <form id="sku-form" class="form-grid">
        <div class="form-field">
          <label>Product Name</label>
          <input name="productName" value="${escapeAttr(s.productName)}" placeholder="e.g., Hog Starter Crumble" required />
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Plant Section</label>
            <select name="section">
              ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}" ${sec === s.section ? "selected" : ""}>${escapeAttr(sec)}</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label>Bag Weight (kg)</label>
            <input name="standardBagWeightKg" type="number" step="0.1" min="0.1" value="${escapeAttr(s.standardBagWeightKg)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Opening Stock (kg)</label>
            <input name="openingStockKg" type="number" step="0.1" min="0" value="${escapeAttr(s.openingStockKg)}" required />
          </div>
          <div class="form-field">
            <label>Safety Buffer (%)</label>
            <input name="safetyBufferPct" type="number" step="1" min="0" max="200" value="${escapeAttr(s.safetyBufferPct)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Target Recovery (%)</label>
            <input name="targetRecoveryPct" type="number" step="0.1" min="1" max="120" value="${escapeAttr(s.targetRecoveryPct)}" required />
          </div>
          <div class="form-field">
            <label>Default Line Remarks</label>
            <input name="defaultRemarks" value="${escapeAttr(s.defaultRemarks)}" list="line-remarks-dl" />
            <datalist id="line-remarks-dl">${LINE_REMARKS_OPTIONS.map((r) => `<option value="${escapeAttr(r)}"></option>`).join("")}</datalist>
          </div>
        </div>
        <button type="submit" class="btn btn-primary">${isEdit ? "Save SKU Changes" : "Create SKU"}</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#sku-form");
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.saveSku(existingSku, {
          productName: form.productName.value,
          section: form.section.value,
          standardBagWeightKg: form.standardBagWeightKg.value,
          openingStockKg: form.openingStockKg.value,
          safetyBufferPct: form.safetyBufferPct.value,
          targetRecoveryPct: form.targetRecoveryPct.value,
          defaultRemarks: form.defaultRemarks.value
        });
      };
    }
  );
}

export function openMultiSkuModal(state, actions) {
  const defaultSection =
    state.sectionFilter && PLANT_SECTIONS.includes(state.sectionFilter)
      ? state.sectionFilter
      : PLANT_SECTIONS[0];

  const makeBlankRow = (overrides = {}) => ({
    productName: "",
    section: overrides.section || defaultSection,
    standardBagWeightKg: overrides.standardBagWeightKg ?? 25,
    openingStockKg: overrides.openingStockKg ?? 0,
    safetyBufferPct: overrides.safetyBufferPct ?? 15,
    targetRecoveryPct: overrides.targetRecoveryPct ?? 99.5,
    defaultRemarks: overrides.defaultRemarks || "MIXING/CONVEYOR"
  });

  const draftRows = [makeBlankRow(), makeBlankRow(), makeBlankRow()];
  let duplicateMode = "skip";

  openModal(
    "Add Multiple Finished Goods SKUs",
    `
      <form id="multi-sku-form" class="form-grid">
        <div class="sku-bulk-toolbar">
          <div class="sim-group">
            <label for="multi-sku-default-section">Default Plant:</label>
            <select id="multi-sku-default-section">
              ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}" ${sec === defaultSection ? "selected" : ""}>${escapeAttr(sec)}</option>`).join("")}
            </select>
          </div>
          <div class="sim-group">
            <label for="multi-sku-default-bagwt">Default Bag (kg):</label>
            <input id="multi-sku-default-bagwt" type="number" step="0.1" min="0.1" max="2000" value="25" style="width:74px;" />
          </div>
          <div class="sim-group">
            <label for="multi-sku-dup-mode">Existing SKU:</label>
            <select id="multi-sku-dup-mode">
              <option value="skip" selected>Skip Existing</option>
              <option value="update">Update Existing</option>
            </select>
          </div>
          <div class="bom-toolbar-actions">
            <button type="button" id="multi-sku-apply-defaults-btn" class="btn btn-sm">Apply Defaults to All</button>
            <button type="button" id="multi-sku-add-row-btn" class="btn btn-sm">+ Add Row</button>
            <button type="button" id="multi-sku-add-5-btn" class="btn btn-sm">+ 5 Rows</button>
            <button type="button" id="multi-sku-paste-clip-btn" class="btn btn-sm">Paste Clip</button>
            <button type="button" id="multi-sku-template-btn" class="btn btn-sm">Template</button>
            <button type="button" id="multi-sku-switch-csv-btn" class="btn btn-sm">Import XLS / CSV</button>
          </div>
        </div>

        <div id="multi-sku-paste-box" class="sku-csv-dropzone hidden" style="padding:10px 12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:12px;">Paste Excel / Google Sheets / CSV Rows</strong>
            <div class="bom-toolbar-actions">
              <button type="button" id="multi-sku-paste-apply-btn" class="btn btn-primary btn-sm">Load into Grid</button>
              <button type="button" id="multi-sku-paste-close-btn" class="btn btn-sm">Hide</button>
            </div>
          </div>
          <textarea id="multi-sku-paste-textarea" rows="3" placeholder="Paste rows copied from Excel, Google Sheets, or the SKU Template here..." style="font-family:monospace; font-size:12px; width:100%;"></textarea>
        </div>

        <div id="multi-sku-summary" class="bom-summary-indicator" style="margin-top:0;"></div>

        <div class="table-wrap sku-bulk-table-wrap">
          <table class="sku-bulk-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product Name *</th>
                <th>Plant Section</th>
                <th>Bag kg</th>
                <th>Opening kg</th>
                <th>Buffer %</th>
                <th>Rec %</th>
                <th>Remarks</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="multi-sku-tbody"></tbody>
          </table>
        </div>
        <datalist id="multi-sku-remarks-dl">${LINE_REMARKS_OPTIONS.map((r) => `<option value="${escapeAttr(r)}"></option>`).join("")}</datalist>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <span style="font-size:12px; color:var(--muted);">Blank product name rows are ignored automatically.</span>
          <div class="action-cell">
            <button type="button" id="multi-sku-cancel-btn" class="btn btn-sm">Cancel</button>
            <button type="submit" id="multi-sku-submit-btn" class="btn btn-primary">Save All SKUs (0)</button>
          </div>
        </div>
      </form>
    `,
    (root) => {
      root.querySelector(".modal")?.classList.add("modal-wide");
      const form = root.querySelector("#multi-sku-form");
      const tbody = root.querySelector("#multi-sku-tbody");
      const summaryEl = root.querySelector("#multi-sku-summary");
      const submitBtn = root.querySelector("#multi-sku-submit-btn");
      const defSecEl = root.querySelector("#multi-sku-default-section");
      const defBagEl = root.querySelector("#multi-sku-default-bagwt");
      const dupModeEl = root.querySelector("#multi-sku-dup-mode");

      const computeSummary = () => {
        const seenBatch = new Set();
        let readyNew = 0;
        let readyUpdate = 0;
        let skippedExisting = 0;
        let batchDuplicates = 0;
        let invalidRows = 0;
        let totalOpeningKg = 0;
        const actionableRows = [];

        draftRows.forEach((row, idx) => {
          const cleanName = String(row.productName || "").trim();
          const statusEl = tbody.querySelector(`[data-multi-status="${idx}"]`);
          if (!cleanName) {
            if (statusEl) statusEl.innerHTML = "";
            return;
          }
          const bagWt = Number(row.standardBagWeightKg);
          const openingKg = Number(row.openingStockKg);
          const bufferPct = Number(row.safetyBufferPct);
          const recPct = Number(row.targetRecoveryPct);

          const isValidNums =
            Number.isFinite(bagWt) && bagWt > 0 && bagWt <= 2000 &&
            Number.isFinite(openingKg) && openingKg >= 0 && openingKg <= 10000000 &&
            Number.isFinite(bufferPct) && bufferPct >= 0 && bufferPct <= 200 &&
            Number.isFinite(recPct) && recPct > 0 && recPct <= 120;

          if (!isValidNums) {
            invalidRows += 1;
            if (statusEl) statusEl.innerHTML = `<span class="pill pill-critical" style="margin-top:4px;">Check numbers</span>`;
            return;
          }

          const batchKey = `${cleanName.toLowerCase()}__${row.section}`;
          if (seenBatch.has(batchKey)) {
            batchDuplicates += 1;
            if (statusEl) statusEl.innerHTML = `<span class="pill pill-warn" style="margin-top:4px;">Duplicate row</span>`;
            return;
          }
          seenBatch.add(batchKey);

          const existingMatch = findMatchingExistingSku(state.skus, cleanName, row.section);
          if (existingMatch && duplicateMode === "skip") {
            skippedExisting += 1;
            if (statusEl) statusEl.innerHTML = `<span class="pill pill-neutral" style="margin-top:4px;">Exists (will skip)</span>`;
            return;
          }

          if (existingMatch) {
            readyUpdate += 1;
            if (statusEl) statusEl.innerHTML = `<span class="pill pill-warn" style="margin-top:4px;">Will update existing</span>`;
          } else {
            readyNew += 1;
            if (statusEl) statusEl.innerHTML = `<span class="pill pill-healthy" style="margin-top:4px;">Ready (New)</span>`;
          }

          totalOpeningKg += openingKg;
          actionableRows.push({
            productName: cleanName.slice(0, 120),
            section: row.section,
            standardBagWeightKg: bagWt,
            openingStockKg: openingKg,
            safetyBufferPct: bufferPct,
            targetRecoveryPct: recPct,
            defaultRemarks: String(row.defaultRemarks || "MIXING/CONVEYOR").trim().slice(0, 120) || "MIXING/CONVEYOR",
            existingMatch
          });
        });

        const totalActionable = actionableRows.length;
        summaryEl.innerHTML = `
          <div class="bom-ind-grid">
            <div class="bom-ind-cell">
              <span class="bom-ind-label">Ready to Save</span>
              <strong>${totalActionable} SKU${totalActionable === 1 ? "" : "s"}</strong>
              <span class="bom-ind-sub">New ${readyNew}${readyUpdate > 0 ? ` • Update ${readyUpdate}` : ""}</span>
            </div>
            <div class="bom-ind-cell">
              <span class="bom-ind-label">Total Opening Stock</span>
              <strong>${escapeAttr(formatKg(totalOpeningKg))} kg</strong>
              <span class="bom-ind-sub">${draftRows.length} draft row${draftRows.length === 1 ? "" : "s"} in table</span>
            </div>
            <div class="bom-ind-cell">
              <span class="bom-ind-label">Validation</span>
              <strong>${invalidRows === 0 && batchDuplicates === 0 ? "Clean" : `${invalidRows + batchDuplicates} issue(s)`}</strong>
              <span class="bom-ind-sub">${skippedExisting > 0 ? `${skippedExisting} existing skipped` : "No skipped rows"}</span>
            </div>
          </div>
        `;
        submitBtn.textContent = `Save All SKUs (${totalActionable})`;
        submitBtn.disabled = totalActionable === 0 || invalidRows > 0;
        return actionableRows;
      };

      const renderRows = () => {
        tbody.innerHTML = draftRows
          .map(
            (r, idx) => `
              <tr>
                <td style="font-weight:700; color:var(--muted); width:28px;">${idx + 1}</td>
                <td style="min-width:190px;">
                  <input type="text" data-multi-field="productName" data-idx="${idx}" value="${escapeAttr(r.productName)}" placeholder="e.g., 10K Hog Starter Pellet" />
                  <div data-multi-status="${idx}"></div>
                </td>
                <td style="min-width:140px;">
                  <select data-multi-field="section" data-idx="${idx}">
                    ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}" ${sec === r.section ? "selected" : ""}>${escapeAttr(sec)}</option>`).join("")}
                  </select>
                </td>
                <td style="width:76px;"><input type="number" step="0.1" min="0.1" max="2000" data-multi-field="standardBagWeightKg" data-idx="${idx}" value="${escapeAttr(r.standardBagWeightKg)}" /></td>
                <td style="width:94px;"><input type="number" step="0.1" min="0" max="10000000" data-multi-field="openingStockKg" data-idx="${idx}" value="${escapeAttr(r.openingStockKg)}" /></td>
                <td style="width:72px;"><input type="number" step="1" min="0" max="200" data-multi-field="safetyBufferPct" data-idx="${idx}" value="${escapeAttr(r.safetyBufferPct)}" /></td>
                <td style="width:72px;"><input type="number" step="0.1" min="1" max="120" data-multi-field="targetRecoveryPct" data-idx="${idx}" value="${escapeAttr(r.targetRecoveryPct)}" /></td>
                <td style="min-width:128px;"><input type="text" list="multi-sku-remarks-dl" data-multi-field="defaultRemarks" data-idx="${idx}" value="${escapeAttr(r.defaultRemarks)}" /></td>
                <td style="width:42px;">
                  <button type="button" class="btn btn-danger btn-sm" data-multi-del="${idx}" ${draftRows.length <= 1 ? "disabled" : ""} title="Remove row">×</button>
                </td>
              </tr>
            `
          )
          .join("");

        tbody.querySelectorAll("[data-multi-field]").forEach((el) => {
          const handler = () => {
            const idx = Number(el.dataset.idx);
            const field = el.dataset.multiField;
            if (!draftRows[idx]) return;
            draftRows[idx][field] = el.value;
            computeSummary();
          };
          el.oninput = handler;
          el.onchange = handler;
        });

        tbody.querySelectorAll("[data-multi-del]").forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.dataset.multiDel);
            if (draftRows.length > 1) {
              draftRows.splice(idx, 1);
              renderRows();
            }
          };
        });

        computeSummary();
      };

      renderRows();

      dupModeEl.onchange = () => {
        duplicateMode = dupModeEl.value;
        computeSummary();
      };

      root.querySelector("#multi-sku-apply-defaults-btn").onclick = () => {
        const sec = defSecEl.value;
        const bagWt = Math.max(0.1, Number(defBagEl.value || 25) || 25);
        draftRows.forEach((r) => {
          r.section = sec;
          r.standardBagWeightKg = bagWt;
        });
        renderRows();
      };

      root.querySelector("#multi-sku-add-row-btn").onclick = () => {
        const bagWt = Math.max(0.1, Number(defBagEl.value || 25) || 25);
        draftRows.push(makeBlankRow({ section: defSecEl.value, standardBagWeightKg: bagWt }));
        renderRows();
      };

      root.querySelector("#multi-sku-add-5-btn").onclick = () => {
        const bagWt = Math.max(0.1, Number(defBagEl.value || 25) || 25);
        for (let k = 0; k < 5; k += 1) {
          draftRows.push(makeBlankRow({ section: defSecEl.value, standardBagWeightKg: bagWt }));
        }
        renderRows();
      };

      const pasteBox = root.querySelector("#multi-sku-paste-box");
      const pasteArea = root.querySelector("#multi-sku-paste-textarea");
      const applyClipTextToGrid = (rawClip) => {
        const parsed = parseBulkSkuCsv(rawClip, {
          defaultSection: defSecEl.value,
          defaultBagWeightKg: Math.max(0.1, Number(defBagEl.value || 25) || 25),
          existingSkus: state.skus || []
        });
        if (!parsed.rows.length) {
          actions.showToast?.("No valid SKU rows found in pasted clip.");
          return false;
        }
        // Drop trailing untouched blank rows before appending pasted rows
        while (
          draftRows.length > 0 &&
          !String(draftRows[draftRows.length - 1].productName || "").trim()
        ) {
          draftRows.pop();
        }
        parsed.rows.forEach((r) => {
          draftRows.push({
            productName: r.productName,
            section: r.section,
            standardBagWeightKg: r.standardBagWeightKg,
            openingStockKg: r.openingStockKg,
            safetyBufferPct: r.safetyBufferPct,
            targetRecoveryPct: r.targetRecoveryPct,
            defaultRemarks: r.defaultRemarks
          });
        });
        renderRows();
        pasteBox.classList.add("hidden");
        pasteArea.value = "";
        actions.showToast?.(`Loaded ${parsed.rows.length} SKU row(s) into grid.`);
        return true;
      };

      root.querySelector("#multi-sku-paste-clip-btn").onclick = async () => {
        if (navigator.clipboard?.readText) {
          try {
            const clip = await navigator.clipboard.readText();
            if (clip && clip.trim()) {
              pasteArea.value = clip;
              if (applyClipTextToGrid(clip)) return;
            }
          } catch (_) {
            // Fall back to inline paste textarea
          }
        }
        pasteBox.classList.toggle("hidden");
        if (!pasteBox.classList.contains("hidden")) pasteArea.focus();
      };

      root.querySelector("#multi-sku-paste-apply-btn").onclick = () => {
        applyClipTextToGrid(pasteArea.value);
      };

      root.querySelector("#multi-sku-paste-close-btn").onclick = () => {
        pasteBox.classList.add("hidden");
      };

      root.querySelector("#multi-sku-template-btn").onclick = () => {
        openSkuTemplateModal(state, actions);
      };

      root.querySelector("#multi-sku-switch-csv-btn").onclick = () => {
        openImportSkuCsvModal(state, actions, "xls");
      };

      root.querySelector("#multi-sku-cancel-btn").onclick = closeModal;

      form.onsubmit = async (e) => {
        e.preventDefault();
        const ready = computeSummary();
        if (!ready.length) return;
        await actions.saveBulkSkus(ready, { duplicateMode, sourceLabel: "Bulk Added SKUs" });
      };
    }
  );
}

let cachedSheetJsModule = null;
async function loadSheetJsModule() {
  if (cachedSheetJsModule) return cachedSheetJsModule;
  const cdnUrls = [
    "https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs",
    "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm"
  ];
  for (const url of cdnUrls) {
    try {
      const mod = await import(url);
      if (mod?.read && mod?.utils?.sheet_to_csv) {
        cachedSheetJsModule = mod;
        return mod;
      }
    } catch (_) {
      // Try next CDN fallback
    }
  }
  return null;
}

async function readSpreadsheetFileAsText(file) {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const isOle2BinaryXls =
    bytes.length >= 4 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0;
  const isZipXlsx =
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07);

  if (isOle2BinaryXls || isZipXlsx) {
    const XLSX = await loadSheetJsModule();
    if (!XLSX) {
      throw new Error(
        "Binary .xls/.xlsx parser could not load offline. Please copy cells in Excel and paste them into the text box below, or save as CSV / XML Spreadsheet."
      );
    }
    const workbook = XLSX.read(buf, { type: "array" });
    const firstSheetName = workbook.SheetNames?.[0];
    if (!firstSheetName) {
      throw new Error("The selected Excel workbook has no worksheets.");
    }
    return XLSX.utils.sheet_to_csv(workbook.Sheets[firstSheetName]);
  }

  // Handle UTF-16 LE / BE text exports from older Excel versions
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(bytes);
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder("utf-16be").decode(bytes);
  }
  return new TextDecoder("utf-8").decode(bytes);
}

export function openSkuTemplateModal(state, actions) {
  const fullClip = buildSkuImportTemplateTsv();
  const headersOnlyClip = buildSkuImportTemplateHeadersTsv();
  const liveSummaries = computeSkuSummaries(state);
  const liveClip = buildSkuInventoryTsv(liveSummaries);

  openModal(
    "SKU Template & Copy-Paste Clips",
    `
      <div class="form-grid">
        <div class="sku-csv-dropzone">
          <div style="display:grid; gap:4px;">
            <strong style="font-size:13px;">Download Template File</strong>
            <div style="font-size:12px; color:var(--muted); line-height:1.45;">
              Download an Excel-ready <code>.xls</code> or <code>.csv</code> template, edit your feed SKUs, then upload via <strong>Import XLS</strong> or <strong>Import CSV</strong>.
            </div>
          </div>
          <div class="bom-toolbar-actions">
            <button type="button" id="tpl-dl-xls-btn" class="btn btn-primary btn-sm">Download XLS Template</button>
            <button type="button" id="tpl-dl-csv-btn" class="btn btn-sm">Download CSV Template</button>
          </div>
        </div>

        <div class="sku-csv-dropzone" style="background:#f8fafc; border-color:var(--border);">
          <div style="display:grid; gap:4px;">
            <strong style="font-size:13px;">Easy Copy &amp; Paste Clips (Excel / Google Sheets / Grid)</strong>
            <div style="font-size:12px; color:var(--muted); line-height:1.45;">
              One click copies tab-separated columns ready to paste into Excel, Google Sheets, <strong>Import XLS / CSV</strong>, or <strong>+ Add Multiple SKUs</strong>.
            </div>
          </div>
          <div class="bom-toolbar-actions">
            <button type="button" id="tpl-copy-full-btn" class="btn btn-sm">Copy Template Clip (Headers + 3 Rows)</button>
            <button type="button" id="tpl-copy-headers-btn" class="btn btn-sm">Copy Headers Only</button>
            <button type="button" id="tpl-copy-live-btn" class="btn btn-sm" ${liveSummaries.length ? "" : "disabled"}>Copy Live Stock (${liveSummaries.length} SKUs)</button>
          </div>
          <div class="form-field" style="margin-top:4px;">
            <label for="tpl-clip-preview">Tab-Separated Clip Preview</label>
            <textarea id="tpl-clip-preview" rows="5" readonly style="font-family:monospace; font-size:12px; background:#ffffff;">${escapeAttr(fullClip)}</textarea>
          </div>
          <div style="font-size:11px; color:var(--muted);">
            Valid Sections: <code>SAN ROQUE</code>, <code>PANDACAQUI</code>, <code>LA UNION QUAIL FEEDS</code>, <code>SELECTA</code>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div class="bom-toolbar-actions">
            <button type="button" id="tpl-goto-import-xls-btn" class="btn btn-sm">Open Import XLS</button>
            <button type="button" id="tpl-goto-import-csv-btn" class="btn btn-sm">Open Import CSV</button>
            <button type="button" id="tpl-goto-multi-btn" class="btn btn-sm">Open Multiple SKUs Grid</button>
          </div>
          <button type="button" id="tpl-close-btn" class="btn btn-sm">Close</button>
        </div>
      </div>
    `,
    (root) => {
      root.querySelector(".modal")?.classList.add("modal-wide");
      const previewEl = root.querySelector("#tpl-clip-preview");

      root.querySelector("#tpl-dl-xls-btn").onclick = () => {
        actions.downloadTextFile?.(
          `feed_sku_import_template_${todayIsoDate()}.xls`,
          buildSkuImportTemplateXls(),
          "application/vnd.ms-excel"
        );
      };
      root.querySelector("#tpl-dl-csv-btn").onclick = () => {
        actions.downloadTextFile?.(
          `feed_sku_import_template_${todayIsoDate()}.csv`,
          buildSkuImportCsvTemplate(),
          "text/csv;charset=utf-8;"
        );
      };
      root.querySelector("#tpl-copy-full-btn").onclick = () => {
        previewEl.value = fullClip;
        actions.copyTextToClipboard?.(fullClip, "Copied SKU template rows to clipboard.");
      };
      root.querySelector("#tpl-copy-headers-btn").onclick = () => {
        previewEl.value = headersOnlyClip;
        actions.copyTextToClipboard?.(headersOnlyClip, "Copied SKU template headers to clipboard.");
      };
      root.querySelector("#tpl-copy-live-btn").onclick = () => {
        previewEl.value = liveClip;
        actions.copyTextToClipboard?.(liveClip, `Copied ${liveSummaries.length} live SKUs to clipboard.`);
      };

      root.querySelector("#tpl-goto-import-xls-btn").onclick = () => openImportSkuCsvModal(state, actions, "xls");
      root.querySelector("#tpl-goto-import-csv-btn").onclick = () => openImportSkuCsvModal(state, actions, "csv");
      root.querySelector("#tpl-goto-multi-btn").onclick = () => openMultiSkuModal(state, actions);
      root.querySelector("#tpl-close-btn").onclick = closeModal;
    }
  );
}

export function openImportSkuCsvModal(state, actions, initialMode = "csv") {
  const defaultSection =
    state.sectionFilter && PLANT_SECTIONS.includes(state.sectionFilter)
      ? state.sectionFilter
      : PLANT_SECTIONS[0];
  const isXlsMode = initialMode === "xls";
  const modalTitle = isXlsMode
    ? "Import Finished Goods SKUs from XLS / Excel"
    : "Import Finished Goods SKUs from CSV";

  openModal(
    modalTitle,
    `
      <form id="import-sku-csv-form" class="form-grid">
        <div class="sku-csv-dropzone">
          <div style="display:grid; gap:4px;">
            <strong style="font-size:13px;">Upload XLS / XLSX / CSV File or Paste Excel / Sheets Clip</strong>
            <div style="font-size:12px; color:var(--muted); line-height:1.45;">
              Supported columns: <code>Product Name, Section, Bag Weight (kg), Opening Stock (kg), Safety Buffer (%), Target Recovery (%), Default Remarks</code><br/>
              Works with <code>.xls</code>, <code>.xlsx</code>, <code>.csv</code>, <code>.tsv</code>, exported inventory files, or copy-pasted Excel/Google Sheets clips.
            </div>
          </div>
          <div class="bom-toolbar-actions">
            <label class="btn btn-primary btn-sm" style="cursor:pointer;">
              ${isXlsMode ? "Choose XLS / Excel File" : "Choose CSV / XLS File"}
              <input id="sku-csv-file-input" type="file" accept=".xls,.xlsx,.csv,.tsv,.txt,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,text/tab-separated-values" style="display:none;" />
            </label>
            <button type="button" id="sku-xls-download-tpl-btn" class="btn btn-sm">Download XLS Template</button>
            <button type="button" id="sku-csv-download-tpl-btn" class="btn btn-sm">Download CSV Template</button>
            <button type="button" id="sku-csv-copy-clip-btn" class="btn btn-sm">Copy Template Clip</button>
            <button type="button" id="sku-csv-paste-clip-btn" class="btn btn-sm">Paste Clipboard</button>
          </div>
          <div id="sku-csv-file-badge" style="font-size:12px; color:var(--emerald-dark); font-weight:600;"></div>
        </div>

        <div class="form-row-2">
          <div class="form-field">
            <label for="sku-csv-default-section">Default Plant Section (when omitted)</label>
            <select id="sku-csv-default-section">
              ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}" ${sec === defaultSection ? "selected" : ""}>${escapeAttr(sec)}</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label for="sku-csv-dup-mode">If SKU Already Exists</label>
            <select id="sku-csv-dup-mode">
              <option value="skip" selected>Skip Existing SKUs (Recommended)</option>
              <option value="update">Update Existing SKUs</option>
            </select>
          </div>
        </div>

        <div class="form-field">
          <label for="sku-csv-textarea">Spreadsheet / CSV / Paste Clip Content</label>
          <textarea id="sku-csv-textarea" rows="6" placeholder="Paste rows from Excel, Google Sheets, or CSV here...&#10;Product Name&#9;Section&#9;Bag Weight (kg)&#9;Opening Stock (kg)&#9;Safety Buffer (%)&#9;Target Recovery (%)&#9;Default Remarks&#10;10K HOG STARTER PELLET&#9;SAN ROQUE&#9;25&#9;1500&#9;15&#9;99.5&#9;PELLETING" style="font-family:monospace; font-size:12px;"></textarea>
        </div>

        <div id="sku-csv-summary" class="bom-summary-indicator" style="margin-top:0;"></div>
        <div id="sku-csv-errors" class="banner banner-warn hidden" style="display:grid; gap:4px; margin:0; padding:10px 12px; font-size:12px;"></div>
        <div id="sku-csv-preview" class="sku-csv-preview-box hidden"></div>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <button type="button" id="sku-csv-switch-multi-btn" class="btn btn-sm">Switch to Manual Multi-SKU Grid</button>
          <div class="action-cell">
            <button type="button" id="sku-csv-cancel-btn" class="btn btn-sm">Cancel</button>
            <button type="submit" id="sku-csv-submit-btn" class="btn btn-primary" disabled>Import SKUs (0)</button>
          </div>
        </div>
      </form>
    `,
    (root) => {
      root.querySelector(".modal")?.classList.add("modal-wide");
      const form = root.querySelector("#import-sku-csv-form");
      const fileInput = root.querySelector("#sku-csv-file-input");
      const fileBadge = root.querySelector("#sku-csv-file-badge");
      const defSecEl = root.querySelector("#sku-csv-default-section");
      const dupModeEl = root.querySelector("#sku-csv-dup-mode");
      const textarea = root.querySelector("#sku-csv-textarea");
      const summaryEl = root.querySelector("#sku-csv-summary");
      const errorsEl = root.querySelector("#sku-csv-errors");
      const previewEl = root.querySelector("#sku-csv-preview");
      const submitBtn = root.querySelector("#sku-csv-submit-btn");

      let currentActionable = [];

      const refreshPreview = () => {
        const dupMode = dupModeEl.value;
        const parsed = parseBulkSkuCsv(textarea.value, {
          defaultSection: defSecEl.value,
          existingSkus: state.skus || []
        });

        const newRows = parsed.rows.filter((r) => !r.existingMatch);
        const existingRows = parsed.rows.filter((r) => Boolean(r.existingMatch));
        currentActionable = dupMode === "update" ? parsed.rows : newRows;

        const totalOpeningKg = currentActionable.reduce((s, r) => s + Number(r.openingStockKg || 0), 0);
        summaryEl.innerHTML = `
          <div class="bom-ind-grid">
            <div class="bom-ind-cell">
              <span class="bom-ind-label">Ready to Import</span>
              <strong>${currentActionable.length} SKU${currentActionable.length === 1 ? "" : "s"}</strong>
              <span class="bom-ind-sub">New ${newRows.length}${dupMode === "update" ? ` • Update ${existingRows.length}` : ` • Skipped ${existingRows.length}`}</span>
            </div>
            <div class="bom-ind-cell">
              <span class="bom-ind-label">Opening Stock Total</span>
              <strong>${escapeAttr(formatKg(totalOpeningKg))} kg</strong>
              <span class="bom-ind-sub">${parsed.rows.length} valid row(s) parsed</span>
            </div>
            <div class="bom-ind-cell">
              <span class="bom-ind-label">Parse Issues</span>
              <strong>${parsed.errors.length}</strong>
              <span class="bom-ind-sub">${parsed.errors.length ? "Check warnings below" : "All rows valid"}</span>
            </div>
          </div>
        `;

        if (parsed.errors.length) {
          errorsEl.classList.remove("hidden");
          errorsEl.style.display = "grid";
          errorsEl.innerHTML = `
            <strong>Skipped / Warnings (${parsed.errors.length})</strong>
            <div style="max-height:90px; overflow-y:auto;">
              ${parsed.errors.slice(0, 15).map((e) => `<div>• ${escapeAttr(e)}</div>`).join("")}
              ${parsed.errors.length > 15 ? `<div>…and ${parsed.errors.length - 15} more.</div>` : ""}
            </div>
          `;
        } else {
          errorsEl.classList.add("hidden");
          errorsEl.style.display = "none";
          errorsEl.innerHTML = "";
        }

        if (parsed.rows.length) {
          previewEl.classList.remove("hidden");
          previewEl.innerHTML = `
            <div class="table-wrap" style="max-height:220px; overflow-y:auto;">
              <table>
                <thead>
                  <tr><th>#</th><th>Product</th><th>Section</th><th>Bag Wt</th><th>Opening kg</th><th>Buf %</th><th>Rec %</th><th>Action</th></tr>
                </thead>
                <tbody>
                  ${parsed.rows
                    .slice(0, 100)
                    .map((r) => {
                      const actionBadge = !r.existingMatch
                        ? `<span class="pill pill-healthy">New</span>`
                        : dupMode === "update"
                        ? `<span class="pill pill-warn">Update</span>`
                        : `<span class="pill pill-neutral">Skip</span>`;
                      return `
                        <tr>
                          <td>${r.lineNumber}</td>
                          <td><strong>${escapeAttr(r.productName)}</strong><div style="font-size:11px; color:var(--muted);">${escapeAttr(r.defaultRemarks)}</div></td>
                          <td>${escapeAttr(r.section)}</td>
                          <td>${r.standardBagWeightKg} kg</td>
                          <td>${escapeAttr(formatKg(r.openingStockKg))}</td>
                          <td>${r.safetyBufferPct}%</td>
                          <td>${r.targetRecoveryPct}%</td>
                          <td>${actionBadge}</td>
                        </tr>
                      `;
                    })
                    .join("")}
                </tbody>
              </table>
            </div>
            ${parsed.rows.length > 100 ? `<div style="font-size:11px; color:var(--muted); padding-top:4px;">Showing first 100 of ${parsed.rows.length} rows.</div>` : ""}
          `;
        } else {
          previewEl.classList.add("hidden");
          previewEl.innerHTML = "";
        }

        submitBtn.textContent = `Import SKUs (${currentActionable.length})`;
        submitBtn.disabled = currentActionable.length === 0;
      };

      fileInput.onchange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        fileBadge.textContent = `Reading ${file.name}...`;
        try {
          const text = await readSpreadsheetFileAsText(file);
          textarea.value = text;
          fileBadge.textContent = `Loaded file: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
          refreshPreview();
        } catch (err) {
          fileBadge.textContent = "";
          actions.showToast?.(err?.message || "Failed to read spreadsheet file.");
        }
      };

      root.querySelector("#sku-xls-download-tpl-btn").onclick = () => {
        actions.downloadTextFile?.(
          `feed_sku_import_template_${todayIsoDate()}.xls`,
          buildSkuImportTemplateXls(),
          "application/vnd.ms-excel"
        );
      };

      root.querySelector("#sku-csv-download-tpl-btn").onclick = () => {
        actions.downloadTextFile?.(
          `feed_sku_import_template_${todayIsoDate()}.csv`,
          buildSkuImportCsvTemplate(),
          "text/csv;charset=utf-8;"
        );
      };

      root.querySelector("#sku-csv-copy-clip-btn").onclick = () => {
        actions.copyTextToClipboard?.(
          buildSkuImportTemplateTsv(),
          "Copied SKU template clip to clipboard."
        );
      };

      root.querySelector("#sku-csv-paste-clip-btn").onclick = async () => {
        if (!navigator.clipboard?.readText) {
          textarea.focus();
          actions.showToast?.("Press Ctrl+V (or Cmd+V) inside the box to paste your clip.");
          return;
        }
        try {
          const clip = await navigator.clipboard.readText();
          if (!clip || !clip.trim()) {
            actions.showToast?.("Clipboard is empty.");
            return;
          }
          textarea.value = clip;
          fileBadge.textContent = "Loaded from clipboard";
          refreshPreview();
        } catch (_) {
          textarea.focus();
          actions.showToast?.("Click inside the box and press Ctrl+V / Cmd+V to paste.");
        }
      };

      textarea.oninput = refreshPreview;
      defSecEl.onchange = refreshPreview;
      dupModeEl.onchange = refreshPreview;
      root.querySelector("#sku-csv-switch-multi-btn").onclick = () => openMultiSkuModal(state, actions);
      root.querySelector("#sku-csv-cancel-btn").onclick = closeModal;

      refreshPreview();

      form.onsubmit = async (e) => {
        e.preventDefault();
        if (!currentActionable.length) return;
        await actions.saveBulkSkus(currentActionable, {
          duplicateMode: dupModeEl.value,
          sourceLabel: isXlsMode ? "Imported SKUs from XLS" : "Imported SKUs from CSV"
        });
      };
    }
  );
}

export function openOrderModal(state, existingOrder, actions) {
  const isEdit = Boolean(existingOrder);
  const o = existingOrder || {
    orderCode: `ORD-${Date.now().toString().slice(-5)}`,
    customer: "",
    productName: state.skus[0]?.productName || "",
    orderedBags: 40,
    bagWeightKg: state.skus[0]?.standardBagWeightKg || 25,
    orderDate: todayIsoDate(),
    dueDate: todayIsoDate(),
    priority: false,
    rushOrder: false
  };

  openModal(
    isEdit ? `Edit Order • ${o.orderCode}` : "New Customer Order",
    `
      <form id="order-form" class="form-grid">
        <div class="form-row-2">
          <div class="form-field">
            <label>Order Code</label>
            <input name="orderCode" value="${escapeAttr(o.orderCode)}" ${isEdit ? "disabled" : "required"} />
          </div>
          <div class="form-field">
            <label>Customer</label>
            <input name="customer" value="${escapeAttr(o.customer)}" list="order-customer-dl" placeholder="e.g., Bulacan Farm Supply" required />
            ${customerDatalist(state, "order-customer-dl")}
          </div>
        </div>
        <div class="form-field">
          <label>Feed Product (SKU)</label>
          ${renderSkuSearchField({ idPrefix: "order", skus: state.skus, selectedProduct: o.productName, disabled: isEdit })}
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Ordered Bags</label>
            <input name="orderedBags" type="number" min="1" value="${escapeAttr(o.orderedBags)}" required />
          </div>
          <div class="form-field">
            <label>Bag Weight (kg)</label>
            <input name="bagWeightKg" type="number" step="0.1" min="0.1" value="${escapeAttr(o.bagWeightKg)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Order Date</label>
            <input name="orderDate" type="date" value="${escapeAttr(o.orderDate)}" ${isEdit ? "disabled" : "required"} />
          </div>
          <div class="form-field">
            <label>Due Date</label>
            <input name="dueDate" type="date" value="${escapeAttr(o.dueDate)}" required />
          </div>
        </div>
        <div style="display:flex; gap:14px; font-size:13px;">
          <label><input type="checkbox" name="priority" ${o.priority ? "checked" : ""} /> Priority</label>
          <label><input type="checkbox" name="rushOrder" ${o.rushOrder ? "checked" : ""} /> Rush Order</label>
        </div>
        <button type="submit" class="btn btn-primary">${isEdit ? "Save Order Changes" : "Save Order"}</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#order-form");
      if (!isEdit) {
        form.productName.onchange = () => {
          const sku = state.skus.find((s) => s.productName === form.productName.value);
          if (sku) form.bagWeightKg.value = sku.standardBagWeightKg;
        };
        wireSkuSearchField(root, "order", state.skus, form);
      }
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.saveOrder(existingOrder, {
          orderCode: form.orderCode.value,
          customer: form.customer.value,
          productName: form.productName.value,
          orderedBags: form.orderedBags.value,
          bagWeightKg: form.bagWeightKg.value,
          orderDate: form.orderDate.value,
          dueDate: form.dueDate.value,
          priority: form.priority.checked,
          rushOrder: form.rushOrder.checked
        });
      };
    }
  );
}

export function openDispatchModal(state, { dispatch = null, prefillOrder = null } = {}, actions) {
  const isEdit = Boolean(dispatch);
  const openOrders = state.orders.filter(
    (o) =>
      o.status === "Open" ||
      o.status === "Partially Dispatched" ||
      (dispatch && dispatch.linkedOrderId === o.id)
  );
  const linkedOrder = prefillOrder || (dispatch?.linkedOrderId ? state.orders.find((o) => o.id === dispatch.linkedOrderId) : null);
  const defaultProduct = dispatch?.productName || linkedOrder?.productName || state.skus[0]?.productName || "";
  const defaultBagWt = dispatch?.bagWeightKg || linkedOrder?.bagWeightKg || state.skus.find((s) => s.productName === defaultProduct)?.standardBagWeightKg || 25;
  const defaultBags = dispatch
    ? dispatch.bagsDispatched
    : linkedOrder
    ? Math.max(1, Math.round((Number(linkedOrder.totalWeightKg || 0) - Number(linkedOrder.dispatchedWeightKg || 0)) / defaultBagWt))
    : 20;

  const d = dispatch || {
    date: todayIsoDate(),
    drReference: `DR-${Date.now().toString().slice(-5)}`,
    productName: defaultProduct,
    customer: linkedOrder?.customer || "",
    bagsDispatched: defaultBags,
    bagWeightKg: defaultBagWt,
    linkedOrderId: linkedOrder?.id || "",
    sourcePlant: state.skus.find((s) => s.productName === defaultProduct)?.section || "",
    driverName: "",
    truckNumber: "",
    helperName: "",
    remarks: "",
    isHeld: false,
    heldRemarks: "",
    returnConfirmed: false,
    returnedBags: 1,
    returnedWeightKg: defaultBagWt,
    returnReason: RETURN_REASONS[0]
  };

  openModal(
    isEdit ? `Edit Dispatch • ${d.drReference}` : "Log Delivery Dispatch",
    `
      <form id="dispatch-form" class="form-grid">
        <div class="form-field">
          <label>Link to Customer Order</label>
          <select name="linkedOrderId">
            <option value="">Unlinked / Direct Dispatch</option>
            ${openOrders
              .map(
                (o) =>
                  `<option value="${escapeAttr(o.id)}" ${o.id === d.linkedOrderId ? "selected" : ""}>${escapeAttr(o.orderCode)} • ${escapeAttr(o.customer)} • ${escapeAttr(o.productName)} (${Math.max(0, Math.round(o.totalWeightKg - o.dispatchedWeightKg))} kg left)</option>`
              )
              .join("")}
          </select>
        </div>
        ${
          !isEdit
            ? `<label style="font-size:12px;"><input type="checkbox" name="createRushOrder" ${!d.linkedOrderId ? "" : ""} /> Create linked Fulfilled Rush Order automatically (when unlinked)</label>`
            : ""
        }
        <div class="form-row-2">
          <div class="form-field">
            <label>Dispatch Date</label>
            <input name="date" type="date" value="${escapeAttr(d.date)}" required />
          </div>
          <div class="form-field">
            <label>DR Reference</label>
            <input name="drReference" value="${escapeAttr(d.drReference)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Feed Product (SKU)</label>
            ${renderSkuSearchField({ idPrefix: "dispatch", skus: state.skus, selectedProduct: d.productName })}
          </div>
          <div class="form-field">
            <label>Customer</label>
            <input name="customer" value="${escapeAttr(d.customer)}" list="disp-cust-dl" placeholder="Customer name" required />
            ${customerDatalist(state, "disp-cust-dl")}
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Bags Dispatched</label>
            <input name="bagsDispatched" type="number" min="1" value="${escapeAttr(d.bagsDispatched)}" required />
          </div>
          <div class="form-field">
            <label>Bag Weight (kg)</label>
            <input name="bagWeightKg" type="number" step="0.1" min="0.1" value="${escapeAttr(d.bagWeightKg)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Source Plant</label>
            <select name="sourcePlant">
              <option value="">Unspecified</option>
              ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}" ${sec === d.sourcePlant ? "selected" : ""}>${escapeAttr(sec)}</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label>Driver Name</label>
            <input name="driverName" value="${escapeAttr(d.driverName || "")}" placeholder="Driver" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Truck Plate / No.</label>
            <input name="truckNumber" value="${escapeAttr(d.truckNumber || "")}" placeholder="e.g., ABC-1234" />
          </div>
          <div class="form-field">
            <label>Helper Name</label>
            <input name="helperName" value="${escapeAttr(d.helperName || "")}" placeholder="Optional helper" />
          </div>
        </div>
        <div class="form-field">
          <label>Dispatch Remarks</label>
          <input name="remarks" value="${escapeAttr(d.remarks || "")}" placeholder="Optional delivery notes" />
        </div>

        <div class="sim-bar" style="display:grid; gap:8px;">
          <label style="font-weight:700;"><input type="checkbox" name="isHeld" ${d.isHeld ? "checked" : ""} /> Hold Shipment at Gate / QC</label>
          <div id="held-box" class="${d.isHeld ? "" : "hidden"} form-field">
            <label>Hold Remarks (required if held)</label>
            <input name="heldRemarks" value="${escapeAttr(d.heldRemarks || "")}" placeholder="Reason shipment is held" />
          </div>
          <label style="font-weight:700;"><input type="checkbox" name="returnConfirmed" ${d.returnConfirmed ? "checked" : ""} /> Record Customer Return</label>
          <div id="return-box" class="${d.returnConfirmed ? "form-grid" : "hidden"}">
            <div class="form-row-2">
              <div class="form-field">
                <label>Returned Bags</label>
                <input name="returnedBags" type="number" min="1" value="${escapeAttr(d.returnedBags || 1)}" />
              </div>
              <div class="form-field">
                <label>Returned Weight (kg)</label>
                <input name="returnedWeightKg" type="number" step="0.1" min="0.1" value="${escapeAttr(d.returnedWeightKg || d.bagWeightKg)}" />
              </div>
            </div>
            <div class="form-field">
              <label>Return Reason</label>
              <select name="returnReason">
                ${RETURN_REASONS.map((r) => `<option value="${escapeAttr(r)}" ${r === d.returnReason ? "selected" : ""}>${escapeAttr(r)}</option>`).join("")}
              </select>
            </div>
            ${
              !isEdit || !d.returnConfirmed
                ? `<label style="font-size:12px;"><input type="checkbox" name="autoQueueReprocess" checked /> Automatically queue return into Reprocess Quarantine</label>`
                : ""
            }
          </div>
        </div>

        <button type="submit" class="btn btn-primary">${isEdit ? "Save Dispatch Changes" : "Record Dispatch"}</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#dispatch-form");
      const heldBox = root.querySelector("#held-box");
      const returnBox = root.querySelector("#return-box");
      form.isHeld.onchange = () => heldBox.classList.toggle("hidden", !form.isHeld.checked);
      form.returnConfirmed.onchange = () => returnBox.classList.toggle("hidden", !form.returnConfirmed.checked);
      form.returnedBags.oninput = () => {
        form.returnedWeightKg.value = Number(form.returnedBags.value || 1) * Number(form.bagWeightKg.value || 25);
      };
      const selectDispatchSku = wireSkuSearchField(root, "dispatch", state.skus, form);
      form.linkedOrderId.onchange = () => {
        const ord = openOrders.find((o) => o.id === form.linkedOrderId.value);
        if (ord) {
          if (typeof selectDispatchSku === "function") {
            selectDispatchSku(ord.productName);
          } else {
            form.productName.value = ord.productName;
          }
          form.customer.value = ord.customer;
          form.bagWeightKg.value = ord.bagWeightKg;
          const remBags = Math.max(1, Math.round((ord.totalWeightKg - ord.dispatchedWeightKg) / (ord.bagWeightKg || 25)));
          form.bagsDispatched.value = remBags;
          const sku = state.skus.find((s) => s.productName === ord.productName);
          if (sku) form.sourcePlant.value = sku.section;
        }
      };
      form.productName.onchange = () => {
        const sku = state.skus.find((s) => s.productName === form.productName.value);
        if (sku) {
          form.bagWeightKg.value = sku.standardBagWeightKg;
          if (!form.sourcePlant.value) form.sourcePlant.value = sku.section;
        }
      };
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.saveDispatch(dispatch, {
          date: form.date.value,
          drReference: form.drReference.value,
          productName: form.productName.value,
          customer: form.customer.value,
          bagsDispatched: form.bagsDispatched.value,
          bagWeightKg: form.bagWeightKg.value,
          linkedOrderId: form.linkedOrderId.value,
          createRushOrder: form.createRushOrder ? form.createRushOrder.checked : false,
          sourcePlant: form.sourcePlant.value,
          driverName: form.driverName.value,
          truckNumber: form.truckNumber.value,
          helperName: form.helperName.value,
          remarks: form.remarks.value,
          isHeld: form.isHeld.checked,
          heldRemarks: form.heldRemarks.value,
          returnConfirmed: form.returnConfirmed.checked,
          returnedBags: form.returnedBags.value,
          returnedWeightKg: form.returnedWeightKg.value,
          returnReason: form.returnReason.value,
          autoQueueReprocess: form.autoQueueReprocess ? form.autoQueueReprocess.checked : false
        });
      };
    }
  );
}

export function openScheduleModal(state, { schedule = null, prefillSku = null, prefillOrder = null } = {}, actions) {
  const isEdit = Boolean(schedule);
  const openOrders = state.orders.filter((o) => o.status === "Open" || o.status === "Partially Dispatched");
  const skuObj = prefillSku || (prefillOrder ? state.skus.find((s) => s.productName === prefillOrder.productName) : state.skus[0]);
  const s = schedule || {
    scheduledDate: todayIsoDate(),
    section: skuObj?.section || PLANT_SECTIONS[0],
    productName: prefillOrder?.productName || skuObj?.productName || "",
    targetBags: prefillOrder ? Math.max(1, Math.round((prefillOrder.totalWeightKg - prefillOrder.dispatchedWeightKg) / (prefillOrder.bagWeightKg || 25))) : 80,
    bagWeightKg: prefillOrder?.bagWeightKg || skuObj?.standardBagWeightKg || 25,
    lineRemarks: skuObj?.defaultRemarks || LINE_REMARKS_OPTIONS[0],
    priority: prefillOrder?.rushOrder ? "Urgent" : prefillOrder ? "Order-Driven" : "Order-Driven",
    status: "Scheduled",
    linkedOrderId: prefillOrder?.id || "",
    linkedOrderCode: prefillOrder?.orderCode || ""
  };

  openModal(
    isEdit ? `Edit Schedule • ${s.productName}` : "Schedule Milling Run",
    `
      <form id="schedule-form" class="form-grid">
        <div class="form-row-2">
          <div class="form-field">
            <label>Scheduled Date</label>
            <input name="scheduledDate" type="date" value="${escapeAttr(s.scheduledDate)}" required />
          </div>
          <div class="form-field">
            <label>Plant Section</label>
            <select name="section" ${isEdit ? "disabled" : ""}>
              ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}" ${sec === s.section ? "selected" : ""}>${escapeAttr(sec)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-field">
          <label>Feed Product (SKU)</label>
          ${renderSkuSearchField({ idPrefix: "schedule", skus: state.skus, selectedProduct: s.productName, disabled: isEdit })}
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Target Bags</label>
            <input name="targetBags" type="number" min="1" value="${escapeAttr(s.targetBags)}" required />
          </div>
          <div class="form-field">
            <label>Bag Weight (kg)</label>
            <input name="bagWeightKg" type="number" step="0.1" min="0.1" value="${escapeAttr(s.bagWeightKg)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Priority</label>
            <select name="priority">
              ${SCHEDULE_PRIORITIES.map((p) => `<option value="${escapeAttr(p)}" ${p === s.priority ? "selected" : ""}>${escapeAttr(p)}</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label>Line Remarks</label>
            <input name="lineRemarks" value="${escapeAttr(s.lineRemarks)}" list="sched-remarks-dl" required />
            <datalist id="sched-remarks-dl">${LINE_REMARKS_OPTIONS.map((r) => `<option value="${escapeAttr(r)}"></option>`).join("")}</datalist>
          </div>
        </div>
        <div class="form-field">
          <label>Link Open Order (optional)</label>
          <select name="linkedOrderId">
            <option value="">None / Stock Build</option>
            ${openOrders
              .map(
                (o) => `<option value="${escapeAttr(o.id)}" ${o.id === s.linkedOrderId ? "selected" : ""}>${escapeAttr(o.orderCode)} • ${escapeAttr(o.customer)} (${escapeAttr(o.productName)})</option>`
              )
              .join("")}
          </select>
        </div>
        <button type="submit" class="btn btn-primary">${isEdit ? "Save Schedule Changes" : "Queue Milling Run"}</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#schedule-form");
      if (!isEdit) {
        form.productName.onchange = () => {
          const sku = state.skus.find((x) => x.productName === form.productName.value);
          if (sku) {
            form.section.value = sku.section;
            form.bagWeightKg.value = sku.standardBagWeightKg;
            if (sku.defaultRemarks) form.lineRemarks.value = sku.defaultRemarks;
          }
        };
        wireSkuSearchField(root, "schedule", state.skus, form);
      }
      form.onsubmit = async (e) => {
        e.preventDefault();
        const linked = openOrders.find((o) => o.id === form.linkedOrderId.value);
        await actions.saveSchedule(schedule, {
          scheduledDate: form.scheduledDate.value,
          section: form.section.value,
          productName: form.productName.value,
          targetBags: form.targetBags.value,
          bagWeightKg: form.bagWeightKg.value,
          priority: form.priority.value,
          lineRemarks: form.lineRemarks.value,
          status: schedule?.status || "Scheduled",
          linkedOrderId: linked?.id || "",
          linkedOrderCode: linked?.orderCode || "",
          linkedOrderIds: linked ? [linked.id] : [],
          linkedOrderCodes: linked ? [linked.orderCode] : []
        });
      };
    }
  );
}

export function openCompleteScheduleModal(schedule, actions) {
  openModal(
    `Complete Run & Log Batch • ${schedule.productName}`,
    `
      <form id="complete-sched-form" class="form-grid">
        <div style="font-size:13px; color:var(--muted);">
          Marks this scheduled run as <strong>Completed</strong> and posts the recovered bags directly to Production Batches &amp; Finished Stock.
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Completion Date</label>
            <input name="date" type="date" value="${escapeAttr(todayIsoDate())}" required />
          </div>
          <div class="form-field">
            <label>Bags Produced</label>
            <input name="bagsProduced" type="number" min="1" value="${escapeAttr(schedule.targetBags)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Actual Recovered (kg)</label>
            <input name="actualRecoveredKg" type="number" step="0.1" min="0.1" value="${escapeAttr(schedule.expectedWeightKg)}" required />
          </div>
          <div class="form-field">
            <label>Remarks</label>
            <input name="remarks" value="${escapeAttr(schedule.lineRemarks)}" />
          </div>
        </div>
        <button type="submit" class="btn btn-primary">Complete &amp; Post Batch</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#complete-sched-form");
      form.bagsProduced.oninput = () => {
        form.actualRecoveredKg.value = Number(form.bagsProduced.value || 1) * Number(schedule.bagWeightKg || 25);
      };
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.completeScheduleRun(schedule, {
          date: form.date.value,
          bagsProduced: form.bagsProduced.value,
          actualRecoveredKg: form.actualRecoveredKg.value,
          remarks: form.remarks.value
        });
      };
    }
  );
}

export function openBatchModal(state, existingBatch, actions) {
  const isEdit = Boolean(existingBatch);
  const b = existingBatch || {
    date: todayIsoDate(),
    section: state.skus[0]?.section || PLANT_SECTIONS[0],
    productName: state.skus[0]?.productName || "",
    bagsProduced: 60,
    bagWeightKg: state.skus[0]?.standardBagWeightKg || 25,
    actualRecoveredKg: 60 * (state.skus[0]?.standardBagWeightKg || 25),
    remarks: state.skus[0]?.defaultRemarks || LINE_REMARKS_OPTIONS[0]
  };

  openModal(
    isEdit ? `Edit Batch • ${b.productName}` : "Log Production Batch",
    `
      <form id="batch-form" class="form-grid">
        <div class="form-row-2">
          <div class="form-field">
            <label>Date</label>
            <input name="date" type="date" value="${escapeAttr(b.date)}" required />
          </div>
          <div class="form-field">
            <label>Plant Section</label>
            <select name="section">
              ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}" ${sec === b.section ? "selected" : ""}>${escapeAttr(sec)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-field">
          <label>Feed Product (SKU)</label>
          ${renderSkuSearchField({ idPrefix: "batch", skus: state.skus, selectedProduct: b.productName })}
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Bags Produced</label>
            <input name="bagsProduced" type="number" min="1" value="${escapeAttr(b.bagsProduced)}" required />
          </div>
          <div class="form-field">
            <label>Bag Weight (kg)</label>
            <input name="bagWeightKg" type="number" step="0.1" min="0.1" value="${escapeAttr(b.bagWeightKg)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Actual Recovered (kg)</label>
            <input name="actualRecoveredKg" type="number" step="0.1" min="0.1" value="${escapeAttr(b.actualRecoveredKg)}" required />
          </div>
          <div class="form-field">
            <label>Line Remarks</label>
            <input name="remarks" value="${escapeAttr(b.remarks || "")}" list="batch-rem-dl" />
            <datalist id="batch-rem-dl">${LINE_REMARKS_OPTIONS.map((r) => `<option value="${escapeAttr(r)}"></option>`).join("")}</datalist>
          </div>
        </div>
        <button type="submit" class="btn btn-primary">${isEdit ? "Save Batch Changes" : "Save Batch"}</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#batch-form");
      const recalc = () => {
        form.actualRecoveredKg.value = Number(form.bagsProduced.value || 0) * Number(form.bagWeightKg.value || 25);
      };
      form.productName.onchange = () => {
        const sku = state.skus.find((s) => s.productName === form.productName.value);
        if (sku) {
          form.section.value = sku.section;
          form.bagWeightKg.value = sku.standardBagWeightKg;
          if (!isEdit) form.remarks.value = sku.defaultRemarks || LINE_REMARKS_OPTIONS[0];
          recalc();
        }
      };
      wireSkuSearchField(root, "batch", state.skus, form);
      if (!isEdit) {
        form.bagsProduced.oninput = recalc;
        form.bagWeightKg.oninput = recalc;
      }
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.saveBatch(existingBatch, {
          date: form.date.value,
          section: form.section.value,
          productName: form.productName.value,
          bagsProduced: form.bagsProduced.value,
          bagWeightKg: form.bagWeightKg.value,
          actualRecoveredKg: form.actualRecoveredKg.value,
          remarks: form.remarks.value,
          scheduleRunId: existingBatch?.scheduleRunId || "",
          linkedOrderIds: existingBatch?.linkedOrderIds || [],
          linkedOrderCodes: existingBatch?.linkedOrderCodes || [],
          scheduledForCustomers: existingBatch?.scheduledForCustomers || []
        });
      };
    }
  );
}

export function openBulkBatchModal(actions) {
  openModal(
    "Bulk Paste Import Batches",
    `
      <form id="bulk-batch-form" class="form-grid">
        <div style="font-size:12px; color:var(--muted); line-height:1.45;">
          Paste rows from Excel/Sheets (Tab or Comma separated). Format:<br/>
          <code>Date (YYYY-MM-DD), Section, Product Name, Bags, BagKg, ActualKg, Remarks</code>
        </div>
        <div class="form-field">
          <label>Default Section (when omitted)</label>
          <select name="defaultSection">
            ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}">${escapeAttr(sec)}</option>`).join("")}
          </select>
        </div>
        <div class="form-field">
          <label>Batch Rows</label>
          <textarea name="rawText" rows="7" placeholder="${todayIsoDate()}, SAN ROQUE, Hog Starter Crumble, 60, 25, 1495, MIXING/CONVEYOR" required style="font-family:monospace; font-size:12px; padding:10px; border:1px solid var(--border); border-radius:10px;"></textarea>
        </div>
        <button type="submit" class="btn btn-primary">Import Validated Batches</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#bulk-batch-form");
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.bulkImportBatches(form.rawText.value, form.defaultSection.value);
      };
    }
  );
}

export function openRawMaterialModal(existingMat, actions) {
  const isEdit = Boolean(existingMat);
  const m = existingMat || {
    name: "",
    category: RAW_CATEGORIES[0],
    currentStockKg: 1000,
    reorderThresholdKg: 300,
    usageSharePct: 10,
    leadTimeDays: 3,
    safetyDays: 2,
    supplierName: "Macro Grain Supply",
    alertsEnabled: true,
    lastRestockedDate: todayIsoDate()
  };

  openModal(
    isEdit ? `Edit Raw Material • ${m.name}` : "Add Raw Material",
    `
      <form id="raw-form" class="form-grid">
        <div class="form-row-2">
          <div class="form-field">
            <label>Material Name</label>
            <input name="name" value="${escapeAttr(m.name)}" placeholder="e.g., Whole Yellow Corn" required />
          </div>
          <div class="form-field">
            <label>Category</label>
            <select name="category">
              ${RAW_CATEGORIES.map((c) => `<option value="${escapeAttr(c)}" ${c === m.category ? "selected" : ""}>${escapeAttr(c)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Current Stock (kg)</label>
            <input name="currentStockKg" type="number" step="0.1" min="0" value="${escapeAttr(m.currentStockKg)}" required />
          </div>
          <div class="form-field">
            <label>Reorder Threshold (kg)</label>
            <input name="reorderThresholdKg" type="number" step="0.1" min="0" value="${escapeAttr(m.reorderThresholdKg)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Fallback Usage Share (%)</label>
            <input name="usageSharePct" type="number" step="0.1" min="0.1" max="100" value="${escapeAttr(m.usageSharePct)}" required />
          </div>
          <div class="form-field">
            <label>Lead Time (days)</label>
            <input name="leadTimeDays" type="number" min="1" max="60" value="${escapeAttr(m.leadTimeDays)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Safety Days</label>
            <input name="safetyDays" type="number" min="0" max="30" value="${escapeAttr(m.safetyDays)}" required />
          </div>
          <div class="form-field">
            <label>Sector / Supplier Tag</label>
            <input name="supplierName" value="${escapeAttr(m.supplierName || "")}" placeholder="e.g., Micro • Fast Moving" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Last Restocked Date</label>
            <input name="lastRestockedDate" type="date" value="${escapeAttr(m.lastRestockedDate || todayIsoDate())}" />
          </div>
          <div style="display:flex; align-items:end; padding-bottom:6px; font-size:13px;">
            <label><input type="checkbox" name="alertsEnabled" ${m.alertsEnabled !== false ? "checked" : ""} /> Alerts Enabled</label>
          </div>
        </div>
        <button type="submit" class="btn btn-primary">${isEdit ? "Save Material Changes" : "Add Raw Material"}</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#raw-form");
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.saveRawMaterial(existingMat, {
          name: form.name.value,
          category: form.category.value,
          currentStockKg: form.currentStockKg.value,
          reorderThresholdKg: form.reorderThresholdKg.value,
          usageSharePct: form.usageSharePct.value,
          leadTimeDays: form.leadTimeDays.value,
          safetyDays: form.safetyDays.value,
          supplierName: form.supplierName.value,
          alertsEnabled: form.alertsEnabled.checked,
          lastRestockedDate: form.lastRestockedDate.value
        });
      };
    }
  );
}

export function openAdjustRawModal(mat, actions) {
  openModal(
    `Adjust Stock • ${mat.name}`,
    `
      <form id="adjust-raw-form" class="form-grid">
        <div style="font-size:13px; color:var(--muted);">Current on-hand stock: <strong>${Number(mat.currentStockKg || 0).toLocaleString()} kg</strong></div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Adjustment Mode</label>
            <select name="mode">
              <option value="add">+ Restock Received (kg)</option>
              <option value="sub">- Manual Consume / Issue (kg)</option>
            </select>
          </div>
          <div class="form-field">
            <label>Amount (kg)</label>
            <input name="amountKg" type="number" step="0.1" min="0.1" value="100" required />
          </div>
        </div>
        <button type="submit" class="btn btn-primary">Apply Stock Update</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#adjust-raw-form");
      form.onsubmit = async (e) => {
        e.preventDefault();
        const amt = Number(form.amountKg.value || 0);
        const delta = form.mode.value === "sub" ? -amt : amt;
        await actions.adjustRawMaterialStock(mat, delta);
      };
    }
  );
}

export function openBomModal(state, existingBom, actions) {
  const isEdit = Boolean(existingBom?.id);
  const stagedNewMaterials = [];

  const initialPool = buildUnifiedBomMaterialList({
    rawMaterials: state.rawMaterials || [],
    boms: state.boms || [],
    existingBom,
    draftLines: []
  });
  const b = existingBom || {
    productName: state.skus[0]?.productName || "",
    section: state.skus[0]?.section || PLANT_SECTIONS[0],
    batchBaseKg: 1000,
    yieldLossPct: 1.5,
    notes: "",
    lines: initialPool.slice(0, 2).map((m) => ({
      materialId: m.id,
      materialName: m.name,
      category: m.category,
      inclusionPct: 25
    }))
  };
  let draftLines = (
    b.lines && b.lines.length
      ? b.lines
      : [
          {
            materialId: initialPool[0]?.id || "",
            materialName: initialPool[0]?.name || "",
            category: initialPool[0]?.category || RAW_CATEGORIES[0],
            inclusionPct: 50
          }
        ]
  ).map((l) => ({ ...l }));

  const getUnifiedMaterials = () =>
    buildUnifiedBomMaterialList({
      rawMaterials: state.rawMaterials || [],
      boms: state.boms || [],
      existingBom,
      draftLines,
      extraMaterials: stagedNewMaterials
    });

  const matOptions = (selectedName, unifiedMaterials) => {
    const selectedClean = String(selectedName || "").trim();
    const byLower = new Map(unifiedMaterials.map((m) => [m.name.toLowerCase(), m]));
    const list = [...unifiedMaterials];
    if (selectedClean && !byLower.has(selectedClean.toLowerCase())) {
      list.unshift({
        id: "",
        name: selectedClean,
        category: RAW_CATEGORIES[0],
        sector: inferMaterialSector({ name: selectedClean }),
        movementTag: "CUSTOM",
        defaultInclusionPct: 1,
        currentStockKg: 0,
        inInventory: false,
        sourceLabel: "Custom"
      });
    }
    return list
      .map((m) => {
        const tag = m.inInventory ? `Added • ${formatKg(m.currentStockKg)} kg` : m.sourceLabel;
        return `<option value="${escapeAttr(m.name)}" ${m.name.toLowerCase() === selectedClean.toLowerCase() ? "selected" : ""}>${escapeAttr(m.name)} (${escapeAttr(tag)})</option>`;
      })
      .join("");
  };

  openModal(
    isEdit ? `Edit BOM Formula • ${b.productName}` : "Create Feed BOM Formula",
    `
      <form id="bom-form" class="form-grid">
        <div class="form-row-2">
          <div class="form-field">
            <label>Feed Product (SKU)</label>
            ${renderSkuSearchField({ idPrefix: "bom", skus: state.skus, selectedProduct: b.productName })}
          </div>
          <div class="form-field">
            <label>Plant Section</label>
            <select name="section">
              ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}" ${sec === b.section ? "selected" : ""}>${escapeAttr(sec)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Batch Base Size (kg)</label>
            <input name="batchBaseKg" type="number" step="10" min="1" value="${escapeAttr(b.batchBaseKg)}" required />
          </div>
          <div class="form-field">
            <label>Yield Loss (%)</label>
            <input name="yieldLossPct" type="number" step="0.1" min="0" max="50" value="${escapeAttr(b.yieldLossPct)}" required />
          </div>
        </div>
        <div class="form-field">
          <div class="bom-toolbar">
            <label style="margin:0;">Ingredient Lines (<span id="bom-total-pct">0</span>%)</label>
            <div class="bom-toolbar-actions">
              <button id="bom-pick-materials-btn" type="button" class="btn btn-sm">Pick Materials (${initialPool.length})</button>
              <button id="bom-new-mat-btn" type="button" class="btn btn-sm">+ New Material</button>
              <button id="bom-add-all-btn" type="button" class="btn btn-sm">+ Add All Materials (${initialPool.length})</button>
              <button id="bom-add-line-btn" type="button" class="btn btn-sm">+ Add Row</button>
              <button id="bom-balance-btn" type="button" class="btn btn-sm hidden">Scale to 100%</button>
            </div>
          </div>

          <div id="bom-new-mat-drawer" class="sku-csv-dropzone hidden" style="margin-top:8px; padding:10px 12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:12px;">Add New Raw Material (Saves to Inventory &amp; Future BOMs)</strong>
              <button id="bom-new-mat-close-btn" type="button" class="btn btn-sm">Hide</button>
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="bom-nm-name">Material Name *</label>
                <input id="bom-nm-name" type="text" placeholder="e.g., Fish Meal 60%" />
              </div>
              <div class="form-field">
                <label for="bom-nm-cat">Category</label>
                <select id="bom-nm-cat">
                  ${RAW_CATEGORIES.map((c) => `<option value="${escapeAttr(c)}">${escapeAttr(c)}</option>`).join("")}
                </select>
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="bom-nm-stock">Current Stock (kg)</label>
                <input id="bom-nm-stock" type="number" step="0.1" min="0" value="500" />
              </div>
              <div class="form-field">
                <label for="bom-nm-pct">Inclusion in This BOM (%)</label>
                <input id="bom-nm-pct" type="number" step="0.1" min="0.01" max="100" value="5" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="bom-nm-reorder">Reorder Threshold (kg)</label>
                <input id="bom-nm-reorder" type="number" step="1" min="0" value="200" />
              </div>
              <div class="form-field">
                <label for="bom-nm-supplier">Supplier / Sector Note</label>
                <input id="bom-nm-supplier" type="text" placeholder="e.g., Macro or Micro • Fast Moving" />
              </div>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <button id="bom-new-mat-save-btn" type="button" class="btn btn-primary btn-sm">Save Material &amp; Add to BOM</button>
            </div>
          </div>

          <div id="bom-picker-drawer" class="sku-search-panel hidden" style="margin-top:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:12px;">Pick Materials (Includes Existing, Added &amp; Catalog)</strong>
              <button id="bom-picker-close-btn" type="button" class="btn btn-sm">Done</button>
            </div>
            <div id="bom-picker-chips" class="chip-row" style="margin:0;"></div>
            <div class="form-row-2">
              <input id="bom-picker-search" type="search" placeholder="Search existing, added, or catalog materials..." />
              <input id="bom-picker-pct" type="number" step="0.1" min="0.01" max="100" placeholder="Optional % override (blank = default)" />
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <span id="bom-picker-count" style="font-size:11px; color:var(--muted);"></span>
              <div class="bom-toolbar-actions">
                <button id="bom-picker-add-selected-btn" type="button" class="btn btn-primary btn-sm" disabled>Add Selected (0)</button>
                <button id="bom-picker-add-visible-btn" type="button" class="btn btn-sm">Add All Matching</button>
              </div>
            </div>
            <div id="bom-picker-list" class="bom-picker-list"></div>
          </div>

          <div id="bom-total-indicator" class="bom-summary-indicator"></div>
          <div id="bom-lines-box" style="display:grid; gap:8px; margin-top:6px; max-height:340px; overflow-y:auto; padding-right:2px;"></div>
        </div>
        <div class="form-field">
          <label>Formula Notes</label>
          <input name="notes" value="${escapeAttr(b.notes || "")}" placeholder="Optional formulation notes" />
        </div>
        <button type="submit" class="btn btn-primary">Save BOM Formula</button>
      </form>
    `,
    (root) => {
      root.querySelector(".modal")?.classList.add("modal-wide");
      const form = root.querySelector("#bom-form");
      const linesBox = root.querySelector("#bom-lines-box");
      const totalLabel = root.querySelector("#bom-total-pct");
      const indicatorEl = root.querySelector("#bom-total-indicator");
      const pickBtn = root.querySelector("#bom-pick-materials-btn");
      const newMatBtn = root.querySelector("#bom-new-mat-btn");
      const addAllBtn = root.querySelector("#bom-add-all-btn");
      const balanceBtn = root.querySelector("#bom-balance-btn");

      const newMatDrawer = root.querySelector("#bom-new-mat-drawer");
      const nmNameInp = root.querySelector("#bom-nm-name");
      const nmCatSel = root.querySelector("#bom-nm-cat");
      const nmStockInp = root.querySelector("#bom-nm-stock");
      const nmPctInp = root.querySelector("#bom-nm-pct");
      const nmReorderInp = root.querySelector("#bom-nm-reorder");
      const nmSupplierInp = root.querySelector("#bom-nm-supplier");
      const nmSaveBtn = root.querySelector("#bom-new-mat-save-btn");

      const pickerDrawer = root.querySelector("#bom-picker-drawer");
      const pickerChipsEl = root.querySelector("#bom-picker-chips");
      const pickerSearchInp = root.querySelector("#bom-picker-search");
      const pickerPctInp = root.querySelector("#bom-picker-pct");
      const pickerCountEl = root.querySelector("#bom-picker-count");
      const pickerListEl = root.querySelector("#bom-picker-list");
      const pickerAddSelBtn = root.querySelector("#bom-picker-add-selected-btn");
      const pickerAddVisBtn = root.querySelector("#bom-picker-add-visible-btn");

      let pickerSource = "all"; // all | added | catalog | macro | micro
      let pickerQuery = "";
      const pickerSelectedLower = new Set();
      let activeMatSearchIdx = null;
      let activeMatSearchQuery = "";

      const appendUnifiedMaterial = (mat, pctOverride = null) => {
        if (!mat) return;
        const pct = pctOverride !== null && Number.isFinite(pctOverride) && pctOverride > 0
          ? Math.min(100, Number(pctOverride))
          : Math.min(100, Math.max(0.1, Number(mat.defaultInclusionPct || 1)));
        draftLines.push({
          materialId: mat.id || "",
          materialName: mat.name,
          category: mat.category || RAW_CATEGORIES[0],
          inclusionPct: pct,
          notes: mat.movementTag || ""
        });
      };

      const renderPicker = () => {
        if (pickerDrawer.classList.contains("hidden")) return;
        const unifiedMaterials = getUnifiedMaterials();
        const usedLower = new Set(draftLines.map((l) => String(l.materialName || "").trim().toLowerCase()));

        const counts = {
          all: unifiedMaterials.length,
          added: unifiedMaterials.filter((m) => m.inInventory).length,
          catalog: unifiedMaterials.filter((m) => !m.inInventory).length,
          macro: unifiedMaterials.filter((m) => !m.sector.isMicro).length,
          micro: unifiedMaterials.filter((m) => m.sector.isMicro).length
        };

        pickerChipsEl.innerHTML = [
          ["all", `All (${counts.all})`],
          ["added", `Existing / Added (${counts.added})`],
          ["catalog", `Catalog (${counts.catalog})`],
          ["macro", `Macro (${counts.macro})`],
          ["micro", `Micro (${counts.micro})`]
        ]
          .map(
            ([id, label]) =>
              `<button type="button" class="chip ${pickerSource === id ? "active" : ""}" data-picker-src="${id}">${label}</button>`
          )
          .join("");

        pickerChipsEl.querySelectorAll("[data-picker-src]").forEach((btn) => {
          btn.onclick = () => {
            pickerSource = btn.dataset.pickerSrc;
            renderPicker();
          };
        });

        const ql = pickerQuery.trim().toLowerCase();
        const filtered = unifiedMaterials.filter((m) => {
          if (pickerSource === "added" && !m.inInventory) return false;
          if (pickerSource === "catalog" && m.inInventory) return false;
          if (pickerSource === "macro" && m.sector.isMicro) return false;
          if (pickerSource === "micro" && !m.sector.isMicro) return false;
          if (!ql) return true;
          return (
            m.name.toLowerCase().includes(ql) ||
            m.category.toLowerCase().includes(ql) ||
            m.movementTag.toLowerCase().includes(ql) ||
            m.sourceLabel.toLowerCase().includes(ql)
          );
        });

        const addableFiltered = filtered.filter((m) => !usedLower.has(m.name.toLowerCase()));
        const selectedReady = unifiedMaterials.filter(
          (m) => pickerSelectedLower.has(m.name.toLowerCase()) && !usedLower.has(m.name.toLowerCase())
        );

        pickerCountEl.textContent = `${filtered.length} shown • ${addableFiltered.length} not yet in BOM`;
        pickerAddSelBtn.textContent = `Add Selected (${selectedReady.length})`;
        pickerAddSelBtn.disabled = selectedReady.length === 0;
        pickerAddVisBtn.textContent = `Add All Matching (${addableFiltered.length})`;
        pickerAddVisBtn.disabled = addableFiltered.length === 0;

        pickerListEl.innerHTML = filtered.length
          ? filtered
              .map((m) => {
                const key = m.name.toLowerCase();
                const inBom = usedLower.has(key);
                const checked = inBom || pickerSelectedLower.has(key);
                return `
                  <div class="bom-picker-item ${inBom ? "is-added" : checked ? "is-checked" : ""}">
                    <label style="display:flex; align-items:center; gap:8px; flex:1; cursor:${inBom ? "default" : "pointer"}; margin:0;">
                      <input type="checkbox" data-picker-chk="${escapeAttr(key)}" ${checked ? "checked" : ""} ${inBom ? "disabled" : ""} />
                      <div style="display:grid; gap:1px;">
                        <span style="font-weight:700; font-size:12px;">${escapeAttr(m.name)}</span>
                        <span style="font-size:11px; color:var(--muted);">${escapeAttr(m.movementTag)} • ${escapeAttr(m.category)} • ${escapeAttr(m.sourceLabel)}</span>
                      </div>
                    </label>
                    ${
                      inBom
                        ? `<span class="pill pill-neutral">In BOM</span>`
                        : `<button type="button" class="btn btn-sm" data-picker-quick="${escapeAttr(key)}">+ Add</button>`
                    }
                  </div>
                `;
              })
              .join("")
          : `<div class="sku-search-empty">No materials match "${escapeAttr(pickerQuery)}". Click "+ New Material" above to create it.</div>`;

        pickerListEl.querySelectorAll("[data-picker-chk]").forEach((chk) => {
          chk.onchange = () => {
            const k = chk.dataset.pickerChk;
            if (chk.checked) pickerSelectedLower.add(k);
            else pickerSelectedLower.delete(k);
            renderPicker();
          };
        });

        pickerListEl.querySelectorAll("[data-picker-quick]").forEach((btn) => {
          btn.onclick = () => {
            const k = btn.dataset.pickerQuick;
            const mat = getUnifiedMaterials().find((m) => m.name.toLowerCase() === k);
            if (!mat) return;
            const rawPct = Number(pickerPctInp.value);
            const pctOverride = pickerPctInp.value.trim() && Number.isFinite(rawPct) && rawPct > 0 ? rawPct : null;
            appendUnifiedMaterial(mat, pctOverride);
            pickerSelectedLower.delete(k);
            renderLines();
          };
        });
      };

      const updateTotal = () => {
        const unifiedMaterials = getUnifiedMaterials();
        const unifiedByLower = new Map(unifiedMaterials.map((m) => [m.name.toLowerCase(), m]));
        const batchBaseKg = Math.max(1, Number(form.batchBaseKg.value || 1000));
        const totalPct = draftLines.reduce((s, l) => s + Number(l.inclusionPct || 0), 0);
        const totalBatchReqKg = (totalPct / 100) * batchBaseKg;

        const seenNames = new Set();
        let macroCount = 0;
        let microCount = 0;
        let inventoryMatchedCount = 0;
        let catalogNewCount = 0;
        let totalInventoryStockKg = 0;
        let totalCatalogStockKg = 0;

        for (const l of draftLines) {
          const clean = String(l.materialName || "").trim();
          const key = clean.toLowerCase();
          const meta = unifiedByLower.get(key);
          const sector = meta?.sector || inferMaterialSector({ name: clean, category: l.category, supplierName: l.notes });
          if (sector.isMicro) microCount += 1;
          else macroCount += 1;

          if (key && !seenNames.has(key)) {
            seenNames.add(key);
            if (meta?.inInventory) {
              inventoryMatchedCount += 1;
              totalInventoryStockKg += meta.currentStockKg;
            } else {
              catalogNewCount += 1;
              totalCatalogStockKg += meta?.currentStockKg || 0;
            }
          }
        }

        const totalAllMaterialStockKg = totalInventoryStockKg + totalCatalogStockKg;
        const missingFromBomCount = unifiedMaterials.filter((m) => !seenNames.has(m.name.toLowerCase())).length;

        totalLabel.textContent = totalPct.toFixed(2);
        if (pickBtn) {
          pickBtn.textContent = `Pick Materials (${unifiedMaterials.length})`;
        }
        if (addAllBtn) {
          addAllBtn.textContent =
            missingFromBomCount > 0
              ? `+ Add All Materials (+${missingFromBomCount})`
              : `All Materials Added (${unifiedMaterials.length})`;
          addAllBtn.disabled = missingFromBomCount === 0;
        }
        if (balanceBtn) {
          const diff = Math.abs(totalPct - 100);
          balanceBtn.classList.toggle("hidden", !(draftLines.length > 0 && totalPct > 0 && diff > 0.15));
        }

        const pctTone = Math.abs(totalPct - 100) <= 0.15 ? "healthy" : totalPct > 100.15 ? "critical" : "warn";
        indicatorEl.innerHTML = `
          <div class="bom-ind-grid">
            <div class="bom-ind-cell">
              <span class="bom-ind-label">Added Materials</span>
              <strong>${draftLines.length} / ${unifiedMaterials.length}</strong>
              <span class="bom-ind-sub">Macro ${macroCount} • Micro ${microCount}</span>
            </div>
            <div class="bom-ind-cell">
              <span class="bom-ind-label">Total Stock Value</span>
              <strong>${escapeAttr(formatKg(totalAllMaterialStockKg))} kg</strong>
              <span class="bom-ind-sub">${inventoryMatchedCount} existing/added (${escapeAttr(formatKg(totalInventoryStockKg))} kg)${catalogNewCount > 0 ? ` • ${catalogNewCount} catalog` : ""}</span>
            </div>
            <div class="bom-ind-cell">
              <span class="bom-ind-label">Batch Req. Amount</span>
              <strong>${escapeAttr(formatKg(totalBatchReqKg))} kg</strong>
              <span class="bom-ind-sub"><span class="pill pill-${pctTone}" style="padding:1px 7px;">${totalPct.toFixed(1)}% formula</span></span>
            </div>
          </div>
        `;
      };

      const updateRowSearchPanel = (idx, autoSelectFirst = false) => {
        const unifiedMaterials = getUnifiedMaterials();
        const sel = linesBox.querySelector(`[data-bom-mat="${idx}"]`);
        const searchInp = linesBox.querySelector(`[data-bom-mat-search-input="${idx}"]`);
        const clearBtn = linesBox.querySelector(`[data-bom-mat-search-clear="${idx}"]`);
        const countEl = linesBox.querySelector(`[data-bom-mat-match-count="${idx}"]`);
        const resultsEl = linesBox.querySelector(`[data-bom-mat-search-results="${idx}"]`);
        const metaEl = linesBox.querySelector(`[data-bom-meta="${idx}"]`);
        if (!sel || !searchInp) return;

        activeMatSearchQuery = searchInp.value || "";
        const q = activeMatSearchQuery.trim();
        const filtered = filterUnifiedBomMaterials(unifiedMaterials, q);

        if (clearBtn) clearBtn.classList.toggle("hidden", !q);
        if (countEl) {
          countEl.textContent = q
            ? `${filtered.length} / ${unifiedMaterials.length}`
            : `${unifiedMaterials.length} items`;
        }

        const currentVal = String(sel.value || "").trim();
        const keepCurrent =
          !autoSelectFirst && filtered.some((m) => m.name.toLowerCase() === currentVal.toLowerCase());
        const nextMat = keepCurrent
          ? filtered.find((m) => m.name.toLowerCase() === currentVal.toLowerCase())
          : filtered[0] || null;
        const nextVal = nextMat?.name || "";

        sel.innerHTML = filtered.length
          ? matOptions(nextVal, filtered)
          : `<option value="">No materials match "${escapeAttr(q)}"</option>`;

        if (nextMat && nextVal.toLowerCase() !== currentVal.toLowerCase() && draftLines[idx]) {
          sel.value = nextMat.name;
          draftLines[idx].materialName = nextMat.name;
          draftLines[idx].materialId = nextMat.id || "";
          draftLines[idx].category = nextMat.category || RAW_CATEGORIES[0];
          if (metaEl) {
            const bKg = Math.max(1, Number(form.batchBaseKg.value || 1000));
            const reqKg = (Math.max(0, Number(draftLines[idx].inclusionPct || 0)) / 100) * bKg;
            metaEl.textContent = `${nextMat.inInventory ? "On hand" : "Catalog"} ${formatKg(nextMat.currentStockKg)} kg • ${formatKg(reqKg)} kg/run`;
          }
          updateTotal();
        }

        if (resultsEl) {
          if (!filtered.length) {
            resultsEl.innerHTML = `<div class="sku-search-empty">No materials match "${escapeAttr(q)}". Try "+ New Material" above.</div>`;
          } else {
            resultsEl.innerHTML = filtered
              .slice(0, 60)
              .map((m) => {
                const isCur = m.name.toLowerCase() === String(sel.value || "").trim().toLowerCase();
                const rightMeta = m.inInventory
                  ? `On hand ${formatKg(m.currentStockKg)} kg`
                  : m.sourceLabel;
                return `
                  <button type="button" class="sku-search-result-item ${isCur ? "active" : ""}" data-pick-bom-mat="${idx}" data-pick-mat-name="${escapeAttr(m.name)}">
                    <span class="sku-res-name">${escapeAttr(m.name)}</span>
                    <span class="sku-res-meta">${escapeAttr(m.movementTag)} • ${escapeAttr(rightMeta)}</span>
                  </button>
                `;
              })
              .join("");

            resultsEl.querySelectorAll(`[data-pick-bom-mat="${idx}"]`).forEach((itemBtn) => {
              itemBtn.onclick = () => {
                const pickedName = itemBtn.dataset.pickMatName;
                const mat = getUnifiedMaterials().find(
                  (m) => m.name.toLowerCase() === String(pickedName || "").toLowerCase()
                );
                if (!mat || !draftLines[idx]) return;
                draftLines[idx].materialName = mat.name;
                draftLines[idx].materialId = mat.id || "";
                draftLines[idx].category = mat.category || RAW_CATEGORIES[0];
                activeMatSearchIdx = null;
                activeMatSearchQuery = "";
                renderLines();
              };
            });
          }
        }
      };

      const renderLines = () => {
        const unifiedMaterials = getUnifiedMaterials();
        const unifiedByLower = new Map(unifiedMaterials.map((m) => [m.name.toLowerCase(), m]));
        const batchBaseKg = Math.max(1, Number(form.batchBaseKg.value || 1000));
        if (activeMatSearchIdx !== null && activeMatSearchIdx >= draftLines.length) {
          activeMatSearchIdx = null;
          activeMatSearchQuery = "";
        }

        linesBox.innerHTML = draftLines
          .map((l, idx) => {
            const pctVal = Math.max(0, Number(l.inclusionPct || 0));
            const reqKg = (pctVal / 100) * batchBaseKg;
            const meta = unifiedByLower.get(String(l.materialName || "").trim().toLowerCase());
            const stockTag = meta
              ? `${meta.inInventory ? "On hand" : "Catalog"} ${formatKg(meta.currentStockKg)} kg • ${formatKg(reqKg)} kg/run`
              : `${formatKg(reqKg)} kg/run`;
            const isSearchOpen = activeMatSearchIdx === idx;
            return `
              <div class="bom-line-wrap" data-bom-row="${idx}">
                <div class="bom-line-row">
                  <div class="bom-line-select-col">
                    <div class="sku-dropdown-row">
                      <select data-bom-mat="${idx}">${matOptions(l.materialName, unifiedMaterials)}</select>
                      <button
                        type="button"
                        class="btn btn-sm sku-search-toggle-btn ${isSearchOpen ? "active" : ""}"
                        data-bom-mat-search-btn="${idx}"
                        title="Search material"
                        aria-label="Search material for row ${idx + 1}"
                        aria-expanded="${isSearchOpen ? "true" : "false"}"
                      >
                        <span aria-hidden="true">🔍</span> Search
                      </button>
                    </div>
                  </div>
                  <input data-bom-pct="${idx}" type="number" step="0.01" min="0" max="100" value="${escapeAttr(l.inclusionPct)}" />
                  <button type="button" class="btn btn-danger btn-sm" data-bom-del="${idx}" ${draftLines.length <= 1 ? "disabled" : ""}>×</button>
                </div>
                <div id="bom-mat-search-box-${idx}" class="sku-search-panel ${isSearchOpen ? "" : "hidden"}" data-bom-mat-search-box="${idx}">
                  <div class="sku-search-input-row">
                    <input
                      type="search"
                      id="bom-mat-search-input-${idx}"
                      data-bom-mat-search-input="${idx}"
                      class="sku-search-input"
                      placeholder="Search existing, added, or catalog material..."
                      value="${isSearchOpen ? escapeAttr(activeMatSearchQuery) : ""}"
                      autocomplete="off"
                    />
                    <span data-bom-mat-match-count="${idx}" class="sku-match-count">${unifiedMaterials.length} items</span>
                    <button type="button" data-bom-mat-search-clear="${idx}" class="btn btn-sm sku-search-clear-btn ${isSearchOpen && activeMatSearchQuery ? "" : "hidden"}">Clear</button>
                    <button type="button" data-bom-mat-search-hide="${idx}" class="btn btn-sm sku-search-hide-btn">Hide</button>
                  </div>
                  <div data-bom-mat-search-results="${idx}" class="sku-search-results"></div>
                </div>
                <div class="bom-line-meta" data-bom-meta="${idx}">${escapeAttr(stockTag)}</div>
              </div>
            `;
          })
          .join("");

        linesBox.querySelectorAll("[data-bom-mat]").forEach((sel) => {
          sel.onchange = () => {
            const i = Number(sel.dataset.bomMat);
            const liveMap = new Map(getUnifiedMaterials().map((m) => [m.name.toLowerCase(), m]));
            const meta = liveMap.get(String(sel.value || "").trim().toLowerCase());
            draftLines[i].materialName = sel.value;
            draftLines[i].materialId = meta?.id || "";
            draftLines[i].category = meta?.category || RAW_CATEGORIES[0];
            if (activeMatSearchIdx === i) {
              activeMatSearchIdx = null;
              activeMatSearchQuery = "";
            }
            renderLines();
          };
        });

        linesBox.querySelectorAll("[data-bom-mat-search-btn]").forEach((btn) => {
          btn.onclick = () => {
            const i = Number(btn.dataset.bomMatSearchBtn);
            if (activeMatSearchIdx === i) {
              activeMatSearchIdx = null;
              activeMatSearchQuery = "";
              renderLines();
            } else {
              activeMatSearchIdx = i;
              activeMatSearchQuery = "";
              renderLines();
              const rowEl = linesBox.querySelector(`[data-bom-row="${i}"]`);
              rowEl?.scrollIntoView({ block: "nearest" });
              const inp = linesBox.querySelector(`[data-bom-mat-search-input="${i}"]`);
              inp?.focus();
              inp?.select();
            }
          };
        });

        linesBox.querySelectorAll("[data-bom-mat-search-input]").forEach((inp) => {
          const i = Number(inp.dataset.bomMatSearchInput);
          inp.oninput = () => updateRowSearchPanel(i, true);
          inp.onkeydown = (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              updateRowSearchPanel(i, true);
              const sel = linesBox.querySelector(`[data-bom-mat="${i}"]`);
              if (sel?.value) {
                activeMatSearchIdx = null;
                activeMatSearchQuery = "";
                renderLines();
              }
            } else if (e.key === "Escape") {
              e.preventDefault();
              activeMatSearchIdx = null;
              activeMatSearchQuery = "";
              renderLines();
            }
          };
        });

        linesBox.querySelectorAll("[data-bom-mat-search-clear]").forEach((btn) => {
          btn.onclick = () => {
            const i = Number(btn.dataset.bomMatSearchClear);
            const inp = linesBox.querySelector(`[data-bom-mat-search-input="${i}"]`);
            if (inp) {
              inp.value = "";
              activeMatSearchQuery = "";
              updateRowSearchPanel(i, false);
              inp.focus();
            }
          };
        });

        linesBox.querySelectorAll("[data-bom-mat-search-hide]").forEach((btn) => {
          btn.onclick = () => {
            activeMatSearchIdx = null;
            activeMatSearchQuery = "";
            renderLines();
          };
        });

        linesBox.querySelectorAll("[data-bom-pct]").forEach((inp) => {
          inp.oninput = () => {
            const i = Number(inp.dataset.bomPct);
            draftLines[i].inclusionPct = Number(inp.value || 0);
            const metaEl = linesBox.querySelector(`[data-bom-meta="${i}"]`);
            if (metaEl) {
              const bKg = Math.max(1, Number(form.batchBaseKg.value || 1000));
              const reqKg = (Math.max(0, Number(draftLines[i].inclusionPct || 0)) / 100) * bKg;
              const liveMap = new Map(getUnifiedMaterials().map((m) => [m.name.toLowerCase(), m]));
              const meta = liveMap.get(String(draftLines[i].materialName || "").trim().toLowerCase());
              metaEl.textContent = meta
                ? `${meta.inInventory ? "On hand" : "Catalog"} ${formatKg(meta.currentStockKg)} kg • ${formatKg(reqKg)} kg/run`
                : `${formatKg(reqKg)} kg/run`;
            }
            updateTotal();
          };
        });

        linesBox.querySelectorAll("[data-bom-del]").forEach((btn) => {
          btn.onclick = () => {
            if (draftLines.length > 1) {
              const delIdx = Number(btn.dataset.bomDel);
              draftLines.splice(delIdx, 1);
              if (activeMatSearchIdx === delIdx) {
                activeMatSearchIdx = null;
                activeMatSearchQuery = "";
              } else if (activeMatSearchIdx !== null && activeMatSearchIdx > delIdx) {
                activeMatSearchIdx -= 1;
              }
              renderLines();
            }
          };
        });

        if (activeMatSearchIdx !== null) {
          updateRowSearchPanel(activeMatSearchIdx, false);
        }
        updateTotal();
        renderPicker();
      };

      renderLines();

      const onHideAllPanels = () => {
        activeMatSearchIdx = null;
        activeMatSearchQuery = "";
      };
      root.addEventListener("10k:hideDropdownSearchPanels", onHideAllPanels);

      const onLiveMaterialsChanged = () => {
        if (!document.body.contains(form)) {
          window.removeEventListener("10k:rawMaterialsUpdated", onLiveMaterialsChanged);
          return;
        }
        renderLines();
      };
      window.addEventListener("10k:rawMaterialsUpdated", onLiveMaterialsChanged);

      form.batchBaseKg.oninput = () => {
        renderLines();
      };

      pickBtn.onclick = () => {
        pickerDrawer.classList.toggle("hidden");
        if (!pickerDrawer.classList.contains("hidden")) {
          newMatDrawer.classList.add("hidden");
          renderPicker();
          pickerSearchInp.focus();
        }
      };
      root.querySelector("#bom-picker-close-btn").onclick = () => {
        pickerDrawer.classList.add("hidden");
      };
      pickerSearchInp.oninput = () => {
        pickerQuery = pickerSearchInp.value;
        renderPicker();
      };
      pickerAddSelBtn.onclick = () => {
        const unifiedMaterials = getUnifiedMaterials();
        const usedLower = new Set(draftLines.map((l) => String(l.materialName || "").trim().toLowerCase()));
        const rawPct = Number(pickerPctInp.value);
        const pctOverride = pickerPctInp.value.trim() && Number.isFinite(rawPct) && rawPct > 0 ? rawPct : null;
        unifiedMaterials.forEach((m) => {
          const k = m.name.toLowerCase();
          if (pickerSelectedLower.has(k) && !usedLower.has(k)) {
            appendUnifiedMaterial(m, pctOverride);
            usedLower.add(k);
          }
        });
        pickerSelectedLower.clear();
        renderLines();
      };
      pickerAddVisBtn.onclick = () => {
        const unifiedMaterials = getUnifiedMaterials();
        const usedLower = new Set(draftLines.map((l) => String(l.materialName || "").trim().toLowerCase()));
        const ql = pickerQuery.trim().toLowerCase();
        const rawPct = Number(pickerPctInp.value);
        const pctOverride = pickerPctInp.value.trim() && Number.isFinite(rawPct) && rawPct > 0 ? rawPct : null;
        unifiedMaterials.forEach((m) => {
          if (pickerSource === "added" && !m.inInventory) return;
          if (pickerSource === "catalog" && m.inInventory) return;
          if (pickerSource === "macro" && m.sector.isMicro) return;
          if (pickerSource === "micro" && !m.sector.isMicro) return;
          if (
            ql &&
            !m.name.toLowerCase().includes(ql) &&
            !m.category.toLowerCase().includes(ql) &&
            !m.movementTag.toLowerCase().includes(ql) &&
            !m.sourceLabel.toLowerCase().includes(ql)
          ) {
            return;
          }
          if (!usedLower.has(m.name.toLowerCase())) {
            appendUnifiedMaterial(m, pctOverride);
            usedLower.add(m.name.toLowerCase());
          }
        });
        pickerSelectedLower.clear();
        renderLines();
      };

      newMatBtn.onclick = () => {
        newMatDrawer.classList.toggle("hidden");
        if (!newMatDrawer.classList.contains("hidden")) {
          pickerDrawer.classList.add("hidden");
          nmNameInp.focus();
        }
      };
      root.querySelector("#bom-new-mat-close-btn").onclick = () => {
        newMatDrawer.classList.add("hidden");
      };
      nmSaveBtn.onclick = async () => {
        const name = String(nmNameInp.value || "").trim();
        if (!name) {
          actions.showToast?.("Enter a raw material name.");
          nmNameInp.focus();
          return;
        }
        const category = nmCatSel.value || RAW_CATEGORIES[0];
        const currentStockKg = Math.max(0, Number(nmStockInp.value || 0));
        const inclusionPct = Math.min(100, Math.max(0.01, Number(nmPctInp.value || 1)));
        const reorderThresholdKg = Math.max(0, Number(nmReorderInp.value || 0));
        const supplierName = String(nmSupplierInp.value || "").trim();

        const existingMatch = (state.rawMaterials || []).find(
          (m) => String(m.name || "").trim().toLowerCase() === name.toLowerCase()
        );
        let savedRecord = existingMatch || null;
        if (!savedRecord && actions.createInlineRawMaterial) {
          nmSaveBtn.disabled = true;
          savedRecord = await actions.createInlineRawMaterial({
            name,
            category,
            currentStockKg,
            reorderThresholdKg,
            usageSharePct: inclusionPct,
            leadTimeDays: 4,
            safetyDays: 2,
            supplierName: supplierName || "Added via BOM",
            alertsEnabled: true
          });
          nmSaveBtn.disabled = false;
        }
        const stagedObj = savedRecord || {
          id: "",
          name,
          category,
          currentStockKg,
          reorderThresholdKg,
          usageSharePct: inclusionPct,
          leadTimeDays: 4,
          safetyDays: 2,
          supplierName: supplierName || "Added via BOM",
          alertsEnabled: true,
          inInventory: true
        };
        stagedNewMaterials.push(stagedObj);

        const existingDraftIdx = draftLines.findIndex(
          (l) => String(l.materialName || "").trim().toLowerCase() === name.toLowerCase()
        );
        if (existingDraftIdx >= 0) {
          draftLines[existingDraftIdx].materialId = stagedObj.id || draftLines[existingDraftIdx].materialId;
          draftLines[existingDraftIdx].category = stagedObj.category || category;
          draftLines[existingDraftIdx].inclusionPct = inclusionPct;
        } else {
          draftLines.push({
            materialId: stagedObj.id || "",
            materialName: stagedObj.name || name,
            category: stagedObj.category || category,
            inclusionPct,
            notes: stagedObj.supplierName || supplierName || ""
          });
        }

        nmNameInp.value = "";
        nmSupplierInp.value = "";
        newMatDrawer.classList.add("hidden");
        renderLines();
      };

      root.querySelector("#bom-add-line-btn").onclick = () => {
        const unifiedMaterials = getUnifiedMaterials();
        const used = new Set(draftLines.map((l) => String(l.materialName || "").trim().toLowerCase()));
        const nextMat = unifiedMaterials.find((m) => !used.has(m.name.toLowerCase())) || unifiedMaterials[0];
        if (!nextMat) return;
        appendUnifiedMaterial(nextMat);
        renderLines();
      };

      if (addAllBtn) {
        addAllBtn.onclick = () => {
          const unifiedMaterials = getUnifiedMaterials();
          const used = new Set(draftLines.map((l) => String(l.materialName || "").trim().toLowerCase()));
          const remaining = unifiedMaterials.filter((m) => !used.has(m.name.toLowerCase()));
          if (!remaining.length) return;
          for (const mat of remaining) {
            appendUnifiedMaterial(mat);
          }
          renderLines();
        };
      }

      if (balanceBtn) {
        balanceBtn.onclick = () => {
          const currentSum = draftLines.reduce((s, l) => s + Math.max(0, Number(l.inclusionPct || 0)), 0);
          if (currentSum <= 0 || !draftLines.length) return;
          let running = 0;
          draftLines.forEach((l, idx) => {
            if (idx === draftLines.length - 1) {
              l.inclusionPct = Number(Math.max(0.01, 100 - running).toFixed(2));
            } else {
              const scaled = Number(Math.max(0.01, (Math.max(0, Number(l.inclusionPct || 0)) / currentSum) * 100).toFixed(2));
              l.inclusionPct = scaled;
              running += scaled;
            }
          });
          renderLines();
        };
      }

      form.productName.onchange = () => {
        const sku = state.skus.find((x) => x.productName === form.productName.value);
        if (sku) form.section.value = sku.section;
      };
      wireSkuSearchField(root, "bom", state.skus, form);

      form.onsubmit = async (e) => {
        e.preventDefault();
        const unifiedMaterials = getUnifiedMaterials();
        const unifiedByLower = new Map(unifiedMaterials.map((m) => [m.name.toLowerCase(), m]));
        const invByLower = new Map(
          (state.rawMaterials || []).map((m) => [String(m.name || "").trim().toLowerCase(), m])
        );
        const missingInventoryToCreate = [];
        const seenMissing = new Set();

        const syncedLines = draftLines.map((l) => {
          const cleanName = String(l.materialName || "").trim();
          const key = cleanName.toLowerCase();
          const mat = invByLower.get(key);
          const meta = unifiedByLower.get(key);
          if (cleanName && !mat && !seenMissing.has(key)) {
            seenMissing.add(key);
            missingInventoryToCreate.push({
              name: cleanName,
              category: meta?.category || l.category || RAW_CATEGORIES[0],
              currentStockKg: Number(meta?.currentStockKg || 0),
              reorderThresholdKg: Number(meta?.reorderThresholdKg || 100),
              usageSharePct: Math.min(100, Math.max(0.1, Number(l.inclusionPct || meta?.defaultInclusionPct || 5))),
              leadTimeDays: Number(meta?.leadTimeDays || 4),
              safetyDays: Number(meta?.safetyDays || 2),
              supplierName: meta?.supplierName || l.notes || "Added via BOM",
              alertsEnabled: meta?.alertsEnabled !== false
            });
          }
          return {
            materialId: mat?.id || meta?.id || l.materialId || "",
            materialName: mat?.name || cleanName || meta?.name || "",
            category: mat?.category || meta?.category || l.category || RAW_CATEGORIES[0],
            inclusionPct: Number(l.inclusionPct || 0),
            notes: l.notes || ""
          };
        });
        window.removeEventListener("10k:rawMaterialsUpdated", onLiveMaterialsChanged);
        await actions.saveBom(
          existingBom,
          {
            productName: form.productName.value,
            section: form.section.value,
            batchBaseKg: form.batchBaseKg.value,
            yieldLossPct: form.yieldLossPct.value,
            lines: syncedLines,
            notes: form.notes.value
          },
          missingInventoryToCreate
        );
      };
    }
  );
}

export function openReprocessModal(state, { item = null, prefillDispatch = null } = {}, actions) {
  const isEdit = Boolean(item);
  const d = prefillDispatch;
  const r = item || {
    sourceDispatchId: d?.id || "",
    drReference: d?.drReference || "",
    customer: d?.customer || "",
    productName: d?.productName || state.skus[0]?.productName || "",
    section: d?.sourcePlant || state.skus.find((s) => s.productName === d?.productName)?.section || state.skus[0]?.section || PLANT_SECTIONS[0],
    returnedDate: d?.date || todayIsoDate(),
    returnedBags: d?.returnedBags || 1,
    bagWeightKg: d?.bagWeightKg || state.skus[0]?.standardBagWeightKg || 25,
    returnedWeightKg: d?.returnedWeightKg || d?.bagWeightKg || 25,
    returnReason: d?.returnReason || RETURN_REASONS[0],
    status: "Pending Reprocess",
    fastActionNeeded: true,
    flaggedToInventory: false,
    actionNotes: ""
  };

  openModal(
    isEdit ? `Edit Reprocess • ${r.productName}` : d ? `Queue Return ${d.drReference} for Reprocess` : "Log Reprocess / Quarantine Item",
    `
      <form id="reprocess-form" class="form-grid">
        <div class="form-row-2">
          <div class="form-field">
            <label>Feed Product (SKU)</label>
            ${renderSkuSearchField({ idPrefix: "reprocess", skus: state.skus, selectedProduct: r.productName })}
          </div>
          <div class="form-field">
            <label>Plant Section</label>
            <select name="section">
              ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}" ${sec === r.section ? "selected" : ""}>${escapeAttr(sec)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>DR Reference</label>
            <input name="drReference" value="${escapeAttr(r.drReference || "")}" placeholder="Optional DR #" />
          </div>
          <div class="form-field">
            <label>Customer</label>
            <input name="customer" value="${escapeAttr(r.customer || "")}" placeholder="Optional customer" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Returned Bags</label>
            <input name="returnedBags" type="number" min="1" value="${escapeAttr(r.returnedBags)}" required />
          </div>
          <div class="form-field">
            <label>Bag Weight (kg)</label>
            <input name="bagWeightKg" type="number" step="0.1" min="0.1" value="${escapeAttr(r.bagWeightKg)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Returned Weight (kg)</label>
            <input name="returnedWeightKg" type="number" step="0.1" min="0.1" value="${escapeAttr(r.returnedWeightKg)}" required />
          </div>
          <div class="form-field">
            <label>Returned Date</label>
            <input name="returnedDate" type="date" value="${escapeAttr(r.returnedDate)}" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Return Reason</label>
            <select name="returnReason">
              ${RETURN_REASONS.map((rr) => `<option value="${escapeAttr(rr)}" ${rr === r.returnReason ? "selected" : ""}>${escapeAttr(rr)}</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label>Status</label>
            <select name="status">
              ${REPROCESS_STATUSES.map((st) => `<option value="${escapeAttr(st)}" ${st === r.status ? "selected" : ""}>${escapeAttr(st)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-field">
          <label>Action Notes</label>
          <input name="actionNotes" value="${escapeAttr(r.actionNotes || "")}" placeholder="QC / milling notes" />
        </div>
        <label style="font-size:13px;"><input type="checkbox" name="fastActionNeeded" ${r.fastActionNeeded ? "checked" : ""} /> Fast Action Needed (Urgent QC)</label>
        <button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Save Reprocess Item"}</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#reprocess-form");
      form.returnedBags.oninput = () => {
        form.returnedWeightKg.value = Number(form.returnedBags.value || 1) * Number(form.bagWeightKg.value || 25);
      };
      form.productName.onchange = () => {
        const sku = state.skus.find((x) => x.productName === form.productName.value);
        if (sku) {
          form.section.value = sku.section;
          form.bagWeightKg.value = sku.standardBagWeightKg;
        }
      };
      wireSkuSearchField(root, "reprocess", state.skus, form);
      form.onsubmit = async (e) => {
        e.preventDefault();
        const st = form.status.value;
        await actions.saveReprocess(item, {
          sourceDispatchId: r.sourceDispatchId || "",
          drReference: form.drReference.value,
          customer: form.customer.value,
          productName: form.productName.value,
          section: form.section.value,
          returnedDate: form.returnedDate.value,
          returnedBags: form.returnedBags.value,
          bagWeightKg: form.bagWeightKg.value,
          returnedWeightKg: form.returnedWeightKg.value,
          reprocessedBags: item?.reprocessedBags || 0,
          reprocessedWeightKg: item?.reprocessedWeightKg || 0,
          returnReason: form.returnReason.value,
          status: st,
          fastActionNeeded: form.fastActionNeeded.checked,
          flaggedToInventory: st === "Flagged to Inventory",
          reprocessedDate: st === "Flagged to Inventory" ? todayIsoDate() : item?.reprocessedDate || "",
          actionNotes: form.actionNotes.value
        });
      };
    }
  );
}

export function openFlagReprocessModal(item, actions) {
  openModal(
    `Move to Inventory Stock • ${item.productName}`,
    `
      <form id="flag-reprocess-form" class="form-grid">
        <div style="font-size:13px; color:var(--muted);">
          Returned: <strong>${item.returnedBags} bags (${item.returnedWeightKg} kg)</strong>. Enter recovered quantity cleared back to Finished Goods stock.
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Reprocessed Bags</label>
            <input name="reprocessedBags" type="number" min="1" value="${escapeAttr(item.returnedBags)}" required />
          </div>
          <div class="form-field">
            <label>Reprocessed Weight (kg)</label>
            <input name="reprocessedWeightKg" type="number" step="0.1" min="0.1" value="${escapeAttr(item.returnedWeightKg)}" required />
          </div>
        </div>
        <div class="form-field">
          <label>QC Release Notes</label>
          <input name="actionNotes" value="${escapeAttr(item.actionNotes || "Cleared to finished stock")}" />
        </div>
        <button type="submit" class="btn btn-primary">Flag to Inventory</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#flag-reprocess-form");
      form.reprocessedBags.oninput = () => {
        form.reprocessedWeightKg.value = Number(form.reprocessedBags.value || 1) * Number(item.bagWeightKg || 25);
      };
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.saveReprocess(item, {
          ...item,
          reprocessedBags: form.reprocessedBags.value,
          reprocessedWeightKg: form.reprocessedWeightKg.value,
          status: "Flagged to Inventory",
          flaggedToInventory: true,
          fastActionNeeded: false,
          reprocessedDate: todayIsoDate(),
          actionNotes: form.actionNotes.value
        });
      };
    }
  );
}

export function openCustomerModal(existingCustomer, actions) {
  const isEdit = Boolean(existingCustomer);
  const c = existingCustomer || { name: "", notes: "", priority: false };
  openModal(
    isEdit ? `Edit Customer • ${c.name}` : "Add Customer",
    `
      <form id="customer-form" class="form-grid">
        <div class="form-field">
          <label>Customer / Account Name</label>
          <input name="name" value="${escapeAttr(c.name)}" placeholder="e.g., Bulacan Farm Supply" required />
        </div>
        <div class="form-field">
          <label>Notes / Route</label>
          <input name="notes" value="${escapeAttr(c.notes || "")}" placeholder="Delivery contact or route" />
        </div>
        <label style="font-size:13px;"><input type="checkbox" name="priority" ${c.priority ? "checked" : ""} /> Priority Customer</label>
        <button type="submit" class="btn btn-primary">${isEdit ? "Save Customer" : "Add Customer"}</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#customer-form");
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.saveCustomer(existingCustomer, {
          name: form.name.value,
          notes: form.notes.value,
          priority: form.priority.checked
        });
      };
    }
  );
}

export function openInviteMemberModal(actions) {
  openModal(
    "Invite Team Member",
    `
      <form id="invite-form" class="form-grid">
        <div class="form-field">
          <label>Google Email Address</label>
          <input name="email" type="email" placeholder="teammate@gmail.com" required />
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Plant Workspace Scope</label>
            <select name="plantSection">
              <option value="ALL">All Plants (Bulacan Plant)</option>
              ${PLANT_SECTIONS.map((sec) => `<option value="${escapeAttr(sec)}">${escapeAttr(sec)}</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label>Role</label>
            <select name="role">
              <option value="Operator">Operator</option>
              <option value="Viewer">Viewer</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label>Name / Position (optional)</label>
            <input name="displayName" placeholder="e.g., Shift Supervisor" />
          </div>
          <div class="form-field">
            <label>Personal Note for Gmail (optional)</label>
            <input name="customNote" placeholder="e.g., Join before morning shift" />
          </div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="submit" data-mode="gmail" class="btn btn-primary">Send to Google + Open Gmail</button>
          <button type="submit" data-mode="google" class="btn">Generate Code / Send Only</button>
        </div>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#invite-form");
      let chosenMode = "gmail";
      root.querySelectorAll("button[data-mode]").forEach((btn) => {
        btn.onclick = () => {
          chosenMode = btn.dataset.mode;
        };
      });
      form.onsubmit = async (e) => {
        e.preventDefault();
        await actions.sendInvite({
          email: form.email.value,
          displayName: form.displayName.value,
          plantSection: form.plantSection.value,
          role: form.role.value,
          customNote: form.customNote.value,
          openGmail: chosenMode === "gmail"
        });
      };
    }
  );
}

export function openRestoreJsonModal(actions) {
  openModal(
    "Restore JSON Workspace Backup (Admin)",
    `
      <form id="restore-json-form" class="form-grid">
        <div style="font-size:12px; color:var(--muted); line-height:1.45;">
          Select a JSON backup file exported from FeedMill Ops (Android or Web). Existing matching document IDs will be updated cleanly under Firestore rules.
        </div>
        <div class="form-field">
          <label>Choose Backup JSON File</label>
          <input id="restore-file-input" type="file" accept="application/json,.json" required />
        </div>
        <button type="submit" class="btn btn-primary">Restore Backup into Workspace</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#restore-json-form");
      const fileInp = root.querySelector("#restore-file-input");
      form.onsubmit = async (e) => {
        e.preventDefault();
        const file = fileInp.files?.[0];
        if (!file) return;
        const text = await file.text();
        await actions.restoreJsonBackup(text);
      };
    }
  );
}

export function openSelectiveResetModal(actions) {
  const options = [
    ["orders", "Customer Orders"],
    ["dispatches", "Dispatched Deliveries"],
    ["schedules", "Production Schedules"],
    ["production_batches", "Production Batches"],
    ["reprocess_items", "Reprocess Queue"],
    ["customers", "Customer Directory"],
    ["raw_materials", "Raw Materials"],
    ["boms", "Feed BOM Formulas"],
    ["breadcrumbs", "Activity History Logs"],
    ["skus", "Finished Goods SKUs"]
  ];

  openModal(
    "Selective Reset Workspace Data (Admin)",
    `
      <form id="reset-form" class="form-grid">
        <div style="font-size:12px; color:var(--critical); font-weight:700;">
          Warning: Checked collections will be permanently deleted from your active workspace!
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:13px;">
          ${options
            .map(([key, label]) => `<label><input type="checkbox" name="collections" value="${key}" /> ${escapeAttr(label)}</label>`)
            .join("")}
        </div>
        <div class="form-field">
          <label>Type RESET to confirm</label>
          <input name="confirmWord" placeholder="RESET" required />
        </div>
        <button type="submit" class="btn btn-danger">Permanently Delete Selected Data</button>
      </form>
    `,
    (root) => {
      const form = root.querySelector("#reset-form");
      form.onsubmit = async (e) => {
        e.preventDefault();
        if (form.confirmWord.value.trim().toUpperCase() !== "RESET") {
          return;
        }
        const selected = [...form.querySelectorAll('input[name="collections"]:checked')].map((el) => el.value);
        await actions.runSelectiveReset(selected);
      };
    }
  );
}

export function openMessengerShareModal({
  title = "Send Report to Messenger",
  defaultText = "",
  initialMode = "chat",
  initialFormat = "PDF",
  snapshotPlantOptions = [],
  onBuildSnapshotPayload = null,
  onDownloadFile = null,
  onCopySuccess = null,
  onSent = null
}) {
  const canSystemShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const canSendSnapshot = typeof onBuildSnapshotPayload === "function";
  const canAttachFile = typeof onDownloadFile === "function";

  const availableModes = ["chat"];
  if (canSendSnapshot) availableModes.push("snapshot");
  if (canAttachFile) availableModes.push("file");

  let activeMode = availableModes.includes(initialMode) ? initialMode : "chat";
  let selectedSnapshotPlant = null; // null = All Plants
  let selectedFormat = ["CSV", "XLS", "PDF"].includes(initialFormat) ? initialFormat : "PDF";
  let headerNote = "";
  let editableMessage = String(defaultText || "");
  let currentCanvas = null;
  let currentPayload = null;

  openModal(
    title,
    `
      <div id="messenger-share-box" class="form-grid">
        <div class="messenger-status-banner" id="messenger-status-banner">
          <span>Messenger Web Ready — send chat summary, high-res snapshot photo, or report file.</span>
        </div>

        ${
          availableModes.length > 1
            ? `
              <div class="segmented-row" role="tablist" aria-label="Messenger send mode">
                ${availableModes
                  .map((m) => {
                    const label = m === "chat" ? "Chat" : m === "snapshot" ? "Snapshot" : "File";
                    return `<button type="button" class="segmented-btn ${activeMode === m ? "active" : ""}" data-msg-mode="${m}">${label}</button>`;
                  })
                  .join("")}
              </div>
            `
            : ""
        }

        <div class="form-field">
          <label id="messenger-note-label" for="messenger-note-input"></label>
          <input id="messenger-note-input" placeholder="e.g., Morning shift / For Bulacan Plant team" />
        </div>

        <div id="messenger-mode-body" class="form-grid"></div>

        <div class="messenger-modal-footer">
          <button id="msg-cancel-btn" type="button" class="btn btn-sm">Cancel</button>
          <div class="messenger-modal-actions" id="messenger-footer-actions"></div>
        </div>
      </div>
    `,
    (root) => {
      const dialogEl = root.querySelector(".modal");
      if (dialogEl) dialogEl.classList.add("modal-messenger");

      const noteLabelEl = root.querySelector("#messenger-note-label");
      const noteInputEl = root.querySelector("#messenger-note-input");
      const modeBodyEl = root.querySelector("#messenger-mode-body");
      const footerActionsEl = root.querySelector("#messenger-footer-actions");
      const cancelBtn = root.querySelector("#msg-cancel-btn");
      if (cancelBtn) cancelBtn.onclick = closeModal;

      const composedChatMessage = () => {
        const note = headerNote.trim();
        return note ? `${note}\n\n${editableMessage}` : editableMessage;
      };

      const notify = (msg) => {
        if (onCopySuccess) onCopySuccess(msg);
      };

      const renderSnapshotIntoDom = () => {
        if (!canSendSnapshot) return;
        currentPayload = onBuildSnapshotPayload(selectedSnapshotPlant);
        currentCanvas = renderSnapshotToCanvas(currentPayload, headerNote);

        const frame = modeBodyEl.querySelector("#messenger-snapshot-frame");
        const metaEl = modeBodyEl.querySelector("#messenger-snapshot-meta");
        if (frame) {
          frame.innerHTML = "";
          frame.appendChild(currentCanvas);
        }
        if (metaEl && currentCanvas) {
          metaEl.textContent = `High-res snapshot (${currentCanvas.width}×${currentCanvas.height}) — sends as a photo in Messenger.`;
        }
      };

      const updateModeUi = () => {
        root.querySelectorAll("[data-msg-mode]").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.msgMode === activeMode);
        });

        if (noteLabelEl) {
          noteLabelEl.textContent =
            activeMode === "chat"
              ? "Optional Shift / Recipient Note"
              : activeMode === "snapshot"
              ? "Optional Note on Snapshot"
              : "Optional Messenger Caption";
        }

        if (activeMode === "chat") {
          const lineCount = editableMessage ? editableMessage.split("\n").length : 0;
          modeBodyEl.innerHTML = `
            <div class="form-field">
              <label for="messenger-text-area">Messenger Report Message</label>
              <textarea id="messenger-text-area" rows="9" style="font-family:monospace; font-size:12px; padding:10px; border:1px solid var(--border); border-radius:10px; resize:vertical;">${escapeAttr(editableMessage)}</textarea>
            </div>
            <div id="messenger-line-count" style="font-size:11px; color:var(--muted);">
              Full itemized report (${lineCount} lines) — scroll to review or edit before sending.
            </div>
          `;
          const textArea = modeBodyEl.querySelector("#messenger-text-area");
          const lineCountEl = modeBodyEl.querySelector("#messenger-line-count");
          textArea.oninput = () => {
            editableMessage = textArea.value;
            const linesNow = editableMessage ? editableMessage.split("\n").length : 0;
            if (lineCountEl) {
              lineCountEl.textContent = `Full itemized report (${linesNow} lines) — scroll to review or edit before sending.`;
            }
          };

          footerActionsEl.innerHTML = `
            <button id="msg-copy-btn" type="button" class="btn btn-sm">Copy</button>
            ${canSystemShare ? `<button id="msg-native-share-btn" type="button" class="btn btn-sm">Share</button>` : ""}
            <button id="msg-send-open-btn" type="button" class="btn btn-messenger btn-sm">Send to Messenger</button>
          `;

          footerActionsEl.querySelector("#msg-copy-btn").onclick = async () => {
            try {
              await navigator.clipboard.writeText(composedChatMessage());
              notify("Messenger summary copied to clipboard.");
            } catch (err) {
              notify(err?.message || "Clipboard copy failed.");
            }
          };

          const nativeBtn = footerActionsEl.querySelector("#msg-native-share-btn");
          if (nativeBtn) {
            nativeBtn.onclick = async () => {
              try {
                await navigator.share({ title, text: composedChatMessage() });
                if (onSent) onSent("Chat Summary");
                closeModal();
              } catch (_) {}
            };
          }

          footerActionsEl.querySelector("#msg-send-open-btn").onclick = async () => {
            try {
              await navigator.clipboard.writeText(composedChatMessage());
            } catch (_) {}
            window.open("https://www.messenger.com/", "_blank", "noopener");
            if (onSent) onSent("Chat Summary (copied — press Ctrl+V in Messenger)");
            closeModal();
          };
        } else if (activeMode === "snapshot") {
          const scopeChipsHtml =
            snapshotPlantOptions.length > 1
              ? `
                <div class="form-field">
                  <label>Snapshot Scope</label>
                  <div class="chip-row" id="snapshot-scope-chips">
                    <button type="button" class="chip ${selectedSnapshotPlant === null ? "active" : ""}" data-snap-plant="">All Plants</button>
                    ${snapshotPlantOptions
                      .map(
                        (plant) =>
                          `<button type="button" class="chip ${
                            selectedSnapshotPlant && selectedSnapshotPlant.toLowerCase() === plant.toLowerCase() ? "active" : ""
                          }" data-snap-plant="${escapeAttr(plant)}">${escapeAttr(plant)}</button>`
                      )
                      .join("")}
                  </div>
                </div>
              `
              : "";

          modeBodyEl.innerHTML = `
            ${scopeChipsHtml}
            <div class="snapshot-preview-frame" id="messenger-snapshot-frame" aria-label="Snapshot preview"></div>
            <div id="messenger-snapshot-meta" style="font-size:11px; color:var(--muted);"></div>
          `;

          modeBodyEl.querySelectorAll("[data-snap-plant]").forEach((chip) => {
            chip.onclick = () => {
              const val = chip.dataset.snapPlant || "";
              selectedSnapshotPlant = val ? val : null;
              modeBodyEl.querySelectorAll("[data-snap-plant]").forEach((c) => {
                c.classList.toggle("active", (c.dataset.snapPlant || "") === val);
              });
              renderSnapshotIntoDom();
            };
          });

          renderSnapshotIntoDom();

          footerActionsEl.innerHTML = `
            <button id="msg-copy-snap-btn" type="button" class="btn btn-sm">Copy Image</button>
            <button id="msg-save-snap-btn" type="button" class="btn btn-sm">Save Image</button>
            ${canSystemShare ? `<button id="msg-native-snap-btn" type="button" class="btn btn-sm">Share Photo</button>` : ""}
            <button id="msg-send-snap-btn" type="button" class="btn btn-messenger btn-sm">Send to Messenger</button>
          `;

          footerActionsEl.querySelector("#msg-copy-snap-btn").onclick = async () => {
            if (!currentCanvas) return;
            try {
              await copySnapshotImageToClipboard(currentCanvas);
              notify("Snapshot image copied! Press Ctrl+V in Messenger chat to paste it as a photo.");
            } catch (err) {
              notify(err?.message || "Image clipboard copy failed — use Save Image instead.");
            }
          };

          footerActionsEl.querySelector("#msg-save-snap-btn").onclick = async () => {
            if (!currentCanvas || !currentPayload) return;
            try {
              await downloadSnapshotJpeg(currentCanvas, currentPayload.fileName);
              notify(`Saved snapshot image: ${currentPayload.fileName}`);
            } catch (err) {
              notify(err?.message || "Failed to save snapshot image.");
            }
          };

          const nativeSnapBtn = footerActionsEl.querySelector("#msg-native-snap-btn");
          if (nativeSnapBtn) {
            nativeSnapBtn.onclick = async () => {
              if (!currentCanvas || !currentPayload) return;
              try {
                const blob = await canvasToBlob(currentCanvas, "image/jpeg", 0.94);
                const file = new File([blob], currentPayload.fileName, { type: "image/jpeg" });
                if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
                  await navigator.share({ title, files: [file] });
                  const plantTag = selectedSnapshotPlant || "All Plants";
                  if (onSent) onSent(`Snapshot (${plantTag})`);
                  closeModal();
                  return;
                }
                notify("Browser system share does not support image files — use Send to Messenger or Save Image.");
              } catch (err) {
                if (err?.name !== "AbortError") {
                  notify(err?.message || "Unable to share snapshot photo.");
                }
              }
            };
          }

          footerActionsEl.querySelector("#msg-send-snap-btn").onclick = async () => {
            if (!currentCanvas || !currentPayload) return;
            const plantTag = selectedSnapshotPlant || "All Plants";
            let copiedImage = false;
            try {
              await copySnapshotImageToClipboard(currentCanvas);
              copiedImage = true;
            } catch (_) {
              // Fallback: download JPG so user can attach/drag directly into Messenger
              try {
                await downloadSnapshotJpeg(currentCanvas, currentPayload.fileName);
              } catch (_) {}
            }
            window.open("https://www.messenger.com/", "_blank", "noopener");
            if (onSent) {
              onSent(
                copiedImage
                  ? `Snapshot (${plantTag}) copied to clipboard & Messenger opened — press Ctrl+V to paste photo`
                  : `Snapshot (${plantTag}) saved (${currentPayload.fileName}) & Messenger opened — drag or attach photo in chat`
              );
            }
            closeModal();
          };
        } else {
          const formats = [
            { id: "CSV", label: "CSV" },
            { id: "XLS", label: "XLS" },
            { id: "PDF", label: "PDF" }
          ];
          modeBodyEl.innerHTML = `
            <div class="form-field">
              <label>Attachment Format</label>
              <div class="chip-row" id="messenger-file-format-chips">
                ${formats
                  .map(
                    (f) =>
                      `<button type="button" class="chip ${selectedFormat === f.id ? "active" : ""}" data-attach-fmt="${f.id}">${f.label}</button>`
                  )
                  .join("")}
              </div>
            </div>
            <div id="messenger-file-hint" style="font-size:12px; color:var(--muted);">
              Generates a fresh ${selectedFormat} file to attach directly into Messenger.
            </div>
          `;
          modeBodyEl.querySelectorAll("[data-attach-fmt]").forEach((chip) => {
            chip.onclick = () => {
              selectedFormat = chip.dataset.attachFmt;
              modeBodyEl.querySelectorAll("[data-attach-fmt]").forEach((c) => {
                c.classList.toggle("active", c.dataset.attachFmt === selectedFormat);
              });
              const hint = modeBodyEl.querySelector("#messenger-file-hint");
              if (hint) {
                hint.textContent = `Generates a fresh ${selectedFormat} file to attach directly into Messenger.`;
              }
              const dlBtn = footerActionsEl.querySelector("#msg-download-file-btn");
              if (dlBtn) {
                dlBtn.textContent = `Download ${selectedFormat}`;
              }
            };
          });

          footerActionsEl.innerHTML = `
            <button id="msg-download-file-btn" type="button" class="btn btn-sm">Download ${selectedFormat}</button>
            <button id="msg-send-file-btn" type="button" class="btn btn-messenger btn-sm">Send to Messenger</button>
          `;

          footerActionsEl.querySelector("#msg-download-file-btn").onclick = () => {
            if (onDownloadFile) onDownloadFile(selectedFormat);
          };

          footerActionsEl.querySelector("#msg-send-file-btn").onclick = async () => {
            if (onDownloadFile) onDownloadFile(selectedFormat);
            const caption = headerNote.trim();
            if (caption) {
              try {
                await navigator.clipboard.writeText(caption);
              } catch (_) {}
            }
            window.open("https://www.messenger.com/", "_blank", "noopener");
            if (onSent) onSent(`Attachment (${selectedFormat}) ready & Messenger opened`);
            closeModal();
          };
        }
      };

      root.querySelectorAll("[data-msg-mode]").forEach((btn) => {
        btn.onclick = () => {
          activeMode = btn.dataset.msgMode;
          updateModeUi();
        };
      });

      noteInputEl.oninput = () => {
        headerNote = noteInputEl.value;
        if (activeMode === "snapshot") {
          renderSnapshotIntoDom();
        }
      };

      updateModeUi();
    }
  );
}

export function openEmailShareModal({
  title = "Send Plant Report via Email",
  defaultTo = "",
  defaultSubject = "",
  defaultBody = "",
  suggestedEmails = [],
  onDownloadCsv = null,
  onDownloadXls = null,
  onToast = null,
  onSent = null
}) {
  const uniqueSuggestions = [...new Set(suggestedEmails.map((e) => String(e || "").trim().toLowerCase()).filter(Boolean))];

  openModal(
    title,
    `
      <form id="email-share-form" class="form-grid">
        ${
          uniqueSuggestions.length
            ? `<div class="form-field">
                <label>Quick-Add Team Recipients</label>
                <div class="chip-row">
                  ${uniqueSuggestions
                    .map((email) => `<button type="button" class="chip" data-toggle-email="${escapeAttr(email)}">+ ${escapeAttr(email)}</button>`)
                    .join("")}
                </div>
              </div>`
            : ""
        }
        <div class="form-field">
          <label>To (comma-separated emails)</label>
          <input id="email-to-input" name="to" value="${escapeAttr(defaultTo)}" placeholder="manager@company.com, supervisor@gmail.com" />
        </div>
        <div class="form-field">
          <label>Subject</label>
          <input id="email-subject-input" name="subject" value="${escapeAttr(defaultSubject)}" required />
        </div>
        <div class="form-field">
          <label>Report Body</label>
          <textarea id="email-body-input" name="body" rows="10" style="font-family:monospace; font-size:12px; padding:10px; border:1px solid var(--border); border-radius:10px; resize:vertical;">${escapeAttr(defaultBody)}</textarea>
        </div>
        ${
          onDownloadCsv || onDownloadXls
            ? `<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; font-size:12px; color:var(--muted);">
                <span>Need an attachment?</span>
                ${onDownloadCsv ? `<button id="email-dl-csv-btn" type="button" class="btn btn-sm">Download CSV</button>` : ""}
                ${onDownloadXls ? `<button id="email-dl-xls-btn" type="button" class="btn btn-sm">Download Excel (.xls)</button>` : ""}
              </div>`
            : ""
        }
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button id="email-open-gmail-btn" type="button" class="btn btn-email">Send via Gmail</button>
          <button id="email-open-mailto-btn" type="button" class="btn btn-primary">Open Default Mail App</button>
          <button id="email-copy-body-btn" type="button" class="btn">Copy Email Text</button>
        </div>
      </form>
    `,
    (root) => {
      const toInp = root.querySelector("#email-to-input");
      const subjInp = root.querySelector("#email-subject-input");
      const bodyInp = root.querySelector("#email-body-input");

      const parseEmails = () =>
        toInp.value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

      const syncChips = () => {
        const current = new Set(parseEmails().map((e) => e.toLowerCase()));
        root.querySelectorAll("[data-toggle-email]").forEach((btn) => {
          const em = btn.dataset.toggleEmail.toLowerCase();
          btn.classList.toggle("active", current.has(em));
        });
      };
      syncChips();

      root.querySelectorAll("[data-toggle-email]").forEach((btn) => {
        btn.onclick = () => {
          const target = btn.dataset.toggleEmail;
          const list = parseEmails();
          const idx = list.findIndex((x) => x.toLowerCase() === target.toLowerCase());
          if (idx >= 0) list.splice(idx, 1);
          else list.push(target);
          toInp.value = list.join(", ");
          syncChips();
        };
      });

      const dlCsvBtn = root.querySelector("#email-dl-csv-btn");
      if (dlCsvBtn && onDownloadCsv) dlCsvBtn.onclick = () => onDownloadCsv();

      const dlXlsBtn = root.querySelector("#email-dl-xls-btn");
      if (dlXlsBtn && onDownloadXls) dlXlsBtn.onclick = () => onDownloadXls();

      root.querySelector("#email-open-gmail-btn").onclick = async () => {
        const to = toInp.value.trim();
        const subject = subjInp.value.trim();
        const fullBody = bodyInp.value;
        try {
          await navigator.clipboard.writeText(fullBody);
        } catch (_) {}
        const safeUrlBody =
          fullBody.length > 1600
            ? `${fullBody.slice(0, 1500)}\n\n... (Full report copied to clipboard — press Ctrl+V if needed)`
            : fullBody;
        const gmailUrl = buildGmailWebComposeUrl({ to, subject, body: safeUrlBody });
        window.open(gmailUrl, "_blank", "noopener");
        if (onSent) onSent("Opened Gmail compose window.");
      };

      root.querySelector("#email-open-mailto-btn").onclick = async () => {
        const to = toInp.value.trim();
        const subject = subjInp.value.trim();
        const fullBody = bodyInp.value;
        try {
          await navigator.clipboard.writeText(fullBody);
        } catch (_) {}
        const safeBody = fullBody.length > 1500 ? fullBody.slice(0, 1500) : fullBody;
        window.location.href = buildMailtoUrl({ to, subject, body: safeBody });
        if (onSent) onSent("Opened default Mail client.");
      };

      root.querySelector("#email-copy-body-btn").onclick = async () => {
        try {
          await navigator.clipboard.writeText(`Subject: ${subjInp.value.trim()}\n\n${bodyInp.value}`);
          if (onToast) onToast("Email subject & report copied to clipboard.");
        } catch (err) {
          if (onToast) onToast(err?.message || "Clipboard copy failed.");
        }
      };
    }
  );
}

