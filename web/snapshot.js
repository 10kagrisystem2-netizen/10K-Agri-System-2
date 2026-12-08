import { wrapTextLines } from "./operations.js?v=20261204e";

const FONT_FAMILY = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

function getFontMetrics(ctx, font, fontSize) {
  ctx.font = font;
  const m = ctx.measureText("Mg");
  const ascent = typeof m.fontBoundingBoxAscent === "number" ? m.fontBoundingBoxAscent : fontSize * 0.82;
  const descent = typeof m.fontBoundingBoxDescent === "number" ? m.fontBoundingBoxDescent : fontSize * 0.22;
  return { ascent, descent };
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function formatGeneratedTimestamp(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

export function renderSnapshotToCanvas(payload, noteText = "") {
  const tables =
    Array.isArray(payload?.tables) && payload.tables.length > 0
      ? payload.tables
      : [
          {
            leftHeader: "INVENTORY SNAPSHOT",
            rightHeaderTop: "QUANTITY",
            rightHeaderBottom: "(BAGS)",
            rows: [{ label: "No matching records", value: "0" }],
            totalLabel: null,
            totalValue: null
          }
        ];

  const twoColumns = tables.length >= 2;
  const outerMargin = 28;
  const columnGap = 24;
  const tableWidth = twoColumns ? 740 : 840;
  const canvasWidth = twoColumns
    ? Math.floor(outerMargin * 2 + tableWidth * 2 + columnGap)
    : Math.floor(outerMargin * 2 + tableWidth);
  const leftColFraction = twoColumns ? 0.63 : 0.68;
  const tableHeaderHeight = 62;
  const singleLineRowHeight = 38;
  const rowLineHeight = 25;
  const rowVerticalPad = 18;
  const totalRowBaseHeight = 42;
  const totalLineHeight = 24;
  const tableSpacingY = 24;

  const styles = {
    title: { font: `700 26px ${FONT_FAMILY}`, size: 26, color: "rgb(22, 60, 36)" },
    subtitle: { font: `700 18px ${FONT_FAMILY}`, size: 18, color: "rgb(55, 68, 60)" },
    kpi: { font: `700 16.5px ${FONT_FAMILY}`, size: 16.5, color: "rgb(32, 78, 46)" },
    note: { font: `700 17px ${FONT_FAMILY}`, size: 17, color: "rgb(15, 76, 129)" },
    header: { font: `700 18.5px ${FONT_FAMILY}`, size: 18.5, color: "#ffffff" },
    cell: { font: `400 19px ${FONT_FAMILY}`, size: 19, color: "rgb(17, 24, 20)" },
    qty: { font: `700 20px ${FONT_FAMILY}`, size: 20, color: "rgb(17, 24, 20)" },
    total: { font: `700 18.5px ${FONT_FAMILY}`, size: 18.5, color: "rgb(22, 60, 36)" },
    footer: { font: `400 15px ${FONT_FAMILY}`, size: 15, color: "rgb(98, 110, 102)" }
  };

  // Offscreen measurement context
  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  const measureTextWithFont = (font) => (str) => {
    mCtx.font = font;
    return mCtx.measureText(str).width;
  };

  // Compute top summary banner blocks from wrapped lines & font metrics
  const bannerPadX = 18;
  const bannerPadTop = 16;
  const bannerPadBottom = 16;
  const bannerMaxW = canvasWidth - outerMargin * 2 - bannerPadX * 2;
  const bannerLines = [];
  let cursorY = outerMargin + bannerPadTop;
  let lastDescent = 0;

  const appendBannerBlock = (rawText, style, lineSpacing, blockGapTop) => {
    if (bannerLines.length > 0) {
      cursorY += blockGapTop;
    }
    const fm = getFontMetrics(mCtx, style.font, style.size);
    const lines = wrapTextLines(rawText, bannerMaxW, measureTextWithFont(style.font));
    lines.forEach((line, idx) => {
      if (idx === 0) {
        cursorY += fm.ascent;
      } else {
        cursorY += lineSpacing;
      }
      bannerLines.push({ text: line, baselineY: cursorY, style });
      lastDescent = fm.descent;
    });
    cursorY += lastDescent;
  };

  appendBannerBlock(payload.title || "10K AGRI FEEDS – BULACAN PLANT", styles.title, 30, 0);
  appendBannerBlock(payload.subtitle || "", styles.subtitle, 22, 6);
  if (payload.kpiSummary && String(payload.kpiSummary).trim()) {
    appendBannerBlock(payload.kpiSummary, styles.kpi, 22, 6);
  }
  if (noteText && String(noteText).trim()) {
    appendBannerBlock(`Note: ${String(noteText).trim()}`, styles.note, 22, 6);
  }

  const bannerBottom = cursorY + bannerPadBottom;
  const topBannerY = bannerBottom + 20;

  const leftW = tableWidth * leftColFraction;
  const rightW = tableWidth - leftW;
  const leftCellPadX = 14;
  const rightCellPadX = 12;

  const measuredTables = tables.map((table) => {
    const lHeaderLines = wrapTextLines(table.leftHeader || "", leftW - 24, measureTextWithFont(styles.header.font));
    const rHeaderLines = [table.rightHeaderTop, table.rightHeaderBottom]
      .filter((p) => p && String(p).trim().length > 0)
      .flatMap((part) => wrapTextLines(part, rightW - 18, measureTextWithFont(styles.header.font)));
    const hLineCount = Math.max(lHeaderLines.length, rHeaderLines.length);
    const measuredHeaderH = Math.max(tableHeaderHeight, 18 + hLineCount * 22);

    const rawRows = Array.isArray(table.rows) && table.rows.length > 0
      ? table.rows
      : [{ label: "No products", value: "0" }];

    const mRows = rawRows.map((r) => {
      const lLines = wrapTextLines(r.label || "", leftW - leftCellPadX * 2, measureTextWithFont(styles.cell.font));
      const rLines = wrapTextLines(r.value || "", rightW - rightCellPadX * 2, measureTextWithFont(styles.qty.font));
      const lineCount = Math.max(lLines.length, rLines.length);
      const height = lineCount <= 1 ? singleLineRowHeight : rowVerticalPad + lineCount * rowLineHeight;
      return { leftLines: lLines, rightLines: rLines, height };
    });

    const hasTotal = table.totalLabel != null && String(table.totalLabel).length > 0;
    const tLeftLines = hasTotal
      ? wrapTextLines(table.totalLabel, leftW - leftCellPadX * 2, measureTextWithFont(styles.total.font))
      : [];
    const tRightLines = hasTotal
      ? wrapTextLines(table.totalValue || "", rightW - rightCellPadX * 2, measureTextWithFont(styles.total.font))
      : [];
    const tLineCount = Math.max(tLeftLines.length, tRightLines.length);
    const tHeight = !hasTotal ? 0 : tLineCount <= 1 ? totalRowBaseHeight : rowVerticalPad + tLineCount * totalLineHeight;
    const sumRowsH = mRows.reduce((acc, r) => acc + r.height, 0);

    return {
      source: table,
      hasTotal,
      leftHeaderLines: lHeaderLines,
      rightHeaderLines: rHeaderLines,
      headerHeight: measuredHeaderH,
      rows: mRows,
      totalLeftLines: tLeftLines,
      totalRightLines: tRightLines,
      totalHeight: tHeight,
      totalTableHeight: measuredHeaderH + sumRowsH + tHeight
    };
  });

  // Distribute tables evenly across 1 or 2 columns
  const colAssignments = [];
  let maxContentBottom = topBannerY;
  if (!twoColumns) {
    for (const mTable of measuredTables) colAssignments.push([0, mTable]);
    const h =
      measuredTables.reduce((acc, t) => acc + t.totalTableHeight, 0) +
      Math.max(0, measuredTables.length - 1) * tableSpacingY;
    maxContentBottom = topBannerY + h;
  } else {
    let col0Y = topBannerY;
    let col1Y = topBannerY;
    for (const mTable of measuredTables) {
      if (col0Y <= col1Y) {
        colAssignments.push([0, mTable]);
        col0Y += mTable.totalTableHeight + tableSpacingY;
      } else {
        colAssignments.push([1, mTable]);
        col1Y += mTable.totalTableHeight + tableSpacingY;
      }
    }
    maxContentBottom = Math.max(col0Y, col1Y) - tableSpacingY;
  }

  const footerHeight = 40;
  const canvasHeight = Math.max(320, Math.floor(maxContentBottom + footerHeight + outerMargin));

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d");

  // Solid white canvas background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  // Top summary banner box
  const bannerW = canvasWidth - outerMargin * 2;
  const bannerH = bannerBottom - outerMargin;
  drawRoundedRectPath(ctx, outerMargin, outerMargin, bannerW, bannerH, 10);
  ctx.fillStyle = "rgb(242, 246, 241)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgb(26, 66, 42)";
  ctx.stroke();

  for (const line of bannerLines) {
    ctx.font = line.style.font;
    ctx.fillStyle = line.style.color;
    ctx.fillText(line.text, outerMargin + bannerPadX, line.baselineY);
  }

  const drawCenteredLinesInCell = (lines, cellTop, cellHeight, lineHeight, style, drawXForLine) => {
    if (!lines || !lines.length) return;
    const fm = getFontMetrics(ctx, style.font, style.size);
    const textHeight = fm.ascent + fm.descent;
    const blockHeight = (lines.length - 1) * lineHeight + textHeight;
    let baseline = cellTop + (cellHeight - blockHeight) / 2 + fm.ascent;
    ctx.font = style.font;
    ctx.fillStyle = style.color;
    for (const line of lines) {
      const xPos = drawXForLine(line, ctx.measureText(line).width);
      ctx.fillText(line, xPos, baseline);
      baseline += lineHeight;
    }
  };

  const colCursors = [topBannerY, topBannerY];
  for (const [colIdx, mTable] of colAssignments) {
    const x = colIdx === 0 ? outerMargin : outerMargin + tableWidth + columnGap;
    let y = colCursors[colIdx];
    const startY = y;
    const splitX = x + leftW;
    const endX = x + tableWidth;

    // Green header cell
    ctx.fillStyle = "rgb(42, 92, 22)";
    ctx.fillRect(x, y, tableWidth, mTable.headerHeight);

    ctx.beginPath();
    ctx.moveTo(splitX, y);
    ctx.lineTo(splitX, y + mTable.headerHeight);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "rgb(200, 220, 195)";
    ctx.stroke();

    drawCenteredLinesInCell(
      mTable.leftHeaderLines,
      y,
      mTable.headerHeight,
      22,
      styles.header,
      (_line, w) => x + (leftW - w) / 2
    );
    drawCenteredLinesInCell(
      mTable.rightHeaderLines,
      y,
      mTable.headerHeight,
      22,
      styles.header,
      (_line, w) => splitX + (rightW - w) / 2
    );

    y += mTable.headerHeight;

    // Data rows
    mTable.rows.forEach((row, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "#ffffff" : "rgb(244, 247, 245)";
      ctx.fillRect(x, y, tableWidth, row.height);

      drawCenteredLinesInCell(
        row.leftLines,
        y,
        row.height,
        rowLineHeight,
        styles.cell,
        () => x + leftCellPadX
      );
      drawCenteredLinesInCell(
        row.rightLines,
        y,
        row.height,
        rowLineHeight,
        styles.qty,
        (_line, w) => splitX + (rightW - w) / 2
      );

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(endX, y);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "rgb(74, 84, 78)";
      ctx.stroke();

      y += row.height;
    });

    // Total footer row
    if (mTable.hasTotal) {
      ctx.fillStyle = "rgb(228, 239, 225)";
      ctx.fillRect(x, y, tableWidth, mTable.totalHeight);

      drawCenteredLinesInCell(
        mTable.totalLeftLines,
        y,
        mTable.totalHeight,
        totalLineHeight,
        styles.total,
        () => x + leftCellPadX
      );
      drawCenteredLinesInCell(
        mTable.totalRightLines,
        y,
        mTable.totalHeight,
        totalLineHeight,
        styles.total,
        (_line, w) => splitX + (rightW - w) / 2
      );

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(endX, y);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "rgb(74, 84, 78)";
      ctx.stroke();

      y += mTable.totalHeight;
    }

    // Outer table border & column divider
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "rgb(74, 84, 78)";
    ctx.strokeRect(x, startY, tableWidth, y - startY);
    ctx.beginPath();
    ctx.moveTo(splitX, startY + mTable.headerHeight);
    ctx.lineTo(splitX, y);
    ctx.stroke();

    colCursors[colIdx] = y + tableSpacingY;
  }

  ctx.font = styles.footer.font;
  ctx.fillStyle = styles.footer.color;
  ctx.fillText(
    `Generated ${formatGeneratedTimestamp(new Date())} • 10K Agri Feeds FeedMill Ops`,
    outerMargin,
    canvasHeight - 16
  );

  return canvas;
}

export function canvasToBlob(canvas, mimeType = "image/jpeg", quality = 0.94) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode snapshot image."));
      },
      mimeType,
      quality
    );
  });
}

export async function copySnapshotImageToClipboard(canvas) {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof navigator.clipboard.write !== "function" ||
    typeof ClipboardItem === "undefined"
  ) {
    throw new Error("Image clipboard copy is not supported in this browser.");
  }
  const pngBlob = await canvasToBlob(canvas, "image/png", 1.0);
  await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
}

export async function downloadSnapshotJpeg(canvas, fileName) {
  const blob = await canvasToBlob(canvas, "image/jpeg", 0.94);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName || "Bulacan_Snapshot.jpg";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return blob;
}
