import { PHONE_DISPLAY } from '../data/studioData';
import type { BookingSummary } from './bookingLogic';

interface ColumnSpec {
  label: string;
  width: number;
  getValue: (row: BookingSummary['rows'][number]) => string;
}

const COLUMNS: ColumnSpec[] = [
  { label: 'Section', width: 102, getValue: (r) => r.sectionLabel },
  { label: 'Person', width: 92, getValue: (r) => r.person },
  { label: 'Service', width: 196, getValue: (r) => r.service },
  { label: 'Occasion / Event', width: 136, getValue: (r) => r.event },
  { label: 'Date', width: 108, getValue: (r) => r.dateDisplay },
  { label: 'Time Slot / Ready By', width: 158, getValue: (r) => r.timeDisplay },
  { label: 'Styling', width: 168, getValue: (r) => r.stylingDisplay },
  { label: 'Drape Category & Qty', width: 202, getValue: (r) => r.drapeDisplay },
  { label: 'Amount', width: 110, getValue: (r) => r.amountDisplay },
];

const CANVAS_WIDTH = 1360;
const PAD_X = 44;
const TABLE_WIDTH = COLUMNS.reduce((sum, c) => sum + c.width, 0); // 1272px

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return ['—'];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break unusually long single token if needed
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : ['—'];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderSummaryCanvas(summary: BookingSummary): HTMLCanvasElement {
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) throw new Error('Canvas 2D context unavailable');

  const cellPadX = 10;
  const cellPadY = 12;
  const lineHeight = 19;

  mctx.font = '500 13px "Montserrat", "Segoe UI", Arial, sans-serif';
  const measuredRows = summary.rows.map((row) => {
    const colLines = COLUMNS.map((col) =>
      wrapLines(mctx, col.getValue(row), col.width - cellPadX * 2)
    );
    const maxLines = Math.max(...colLines.map((l) => l.length), 1);
    const height = maxLines * lineHeight + cellPadY * 2;
    return { row, colLines, height };
  });

  mctx.font = '600 14.5px "Montserrat", "Segoe UI", Arial, sans-serif';
  const clientNameLines = wrapLines(mctx, summary.clientNameDisplay, 376);
  const venueLines = wrapLines(mctx, summary.venueDisplay, TABLE_WIDTH - 440);
  const metaLineCount = Math.max(clientNameLines.length, venueLines.length, 1);

  mctx.font = '500 13.5px "Montserrat", "Segoe UI", Arial, sans-serif';
  const totalNoteLines = wrapLines(mctx, summary.totalNote, TABLE_WIDTH - 40);
  const cancelDetailLines = wrapLines(mctx, summary.cancellation.detail, TABLE_WIDTH - 40);

  const headerH = 124;
  const metaBarH = 38 + metaLineCount * 20;
  const tableHeaderH = 44;
  const rowsHeight = measuredRows.reduce((sum, r) => sum + r.height, 0);
  const totalBoxH = 88 + totalNoteLines.length * 19;
  const cancelBoxH = 56 + cancelDetailLines.length * 19;
  const footerH = 48;

  const totalHeight =
    headerH + 22 + metaBarH + 20 + tableHeaderH + rowsHeight + 22 + totalBoxH + 16 + cancelBoxH + footerH;

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.scale(scale, scale);

  // Canvas backdrop
  ctx.fillStyle = '#FAF6F0';
  ctx.fillRect(0, 0, CANVAS_WIDTH, totalHeight);

  // Top Royal Maroon Studio Header
  const grad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, headerH);
  grad.addColorStop(0, '#2B070C');
  grad.addColorStop(0.55, '#4A0E17');
  grad.addColorStop(1, '#2B070C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, headerH);

  // Gold accent line under header
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, headerH - 3, CANVAS_WIDTH, 3);

  ctx.fillStyle = '#F4DB84';
  ctx.font = '700 12px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText('CONSULTATION BOOKING SUMMARY', PAD_X, 38);

  ctx.fillStyle = '#FAF6F0';
  ctx.font = '600 28px "Cinzel", Georgia, serif';
  ctx.fillText("MALAR'S MAKEOVER STUDIO", PAD_X, 74);

  ctx.fillStyle = 'rgba(250, 246, 240, 0.84)';
  ctx.font = '500 13px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText('Guduvanchery, Chennai · Studio & Venue Travel Across Tamil Nadu', PAD_X, 100);

  // Right contact info
  ctx.textAlign = 'right';
  ctx.fillStyle = '#F4DB84';
  ctx.font = '700 15px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText(`Call / WhatsApp: ${PHONE_DISPLAY}`, CANVAS_WIDTH - PAD_X, 66);
  ctx.fillStyle = 'rgba(250, 246, 240, 0.78)';
  ctx.font = '500 12.5px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText('@malarsmakeover', CANVAS_WIDTH - PAD_X, 90);
  ctx.textAlign = 'left';

  // Client & Venue Meta Bar
  let y = headerH + 22;
  drawRoundedRect(ctx, PAD_X, y, TABLE_WIDTH, metaBarH, 10);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#785B0F';
  ctx.font = '700 11px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText('CLIENT NAME', PAD_X + 20, y + 22);
  ctx.fillText('VENUE / CITY', PAD_X + 420, y + 22);

  ctx.fillStyle = '#4A0E17';
  ctx.font = '600 14.5px "Montserrat", "Segoe UI", Arial, sans-serif';
  clientNameLines.forEach((line, i) => {
    ctx.fillText(line, PAD_X + 20, y + 43 + i * 20);
  });
  venueLines.forEach((line, i) => {
    ctx.fillText(line, PAD_X + 420, y + 43 + i * 20);
  });

  // Table Container
  y += metaBarH + 20;
  const tableStartY = y;

  // Table Header Bar
  drawRoundedRect(ctx, PAD_X, y, TABLE_WIDTH, tableHeaderH, 8);
  ctx.fillStyle = '#4A0E17';
  ctx.fill();

  let colX = PAD_X;
  ctx.fillStyle = '#F4DB84';
  ctx.font = '700 12px "Montserrat", "Segoe UI", Arial, sans-serif';
  for (const col of COLUMNS) {
    ctx.fillText(col.label.toUpperCase(), colX + cellPadX, y + 27);
    colX += col.width;
  }

  y += tableHeaderH;

  // Table Body Rows
  measuredRows.forEach(({ colLines, height }, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F6F0E6';
    ctx.fillRect(PAD_X, y, TABLE_WIDTH, height);

    ctx.strokeStyle = 'rgba(74, 14, 23, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD_X, y + height);
    ctx.lineTo(PAD_X + TABLE_WIDTH, y + height);
    ctx.stroke();

    let cx = PAD_X;
    COLUMNS.forEach((col, cIdx) => {
      if (cIdx > 0) {
        ctx.strokeStyle = 'rgba(74, 14, 23, 0.08)';
        ctx.beginPath();
        ctx.moveTo(cx, y);
        ctx.lineTo(cx, y + height);
        ctx.stroke();
      }
      ctx.fillStyle = cIdx === 0 || cIdx === COLUMNS.length - 1 ? '#4A0E17' : '#3B181E';
      ctx.font =
        cIdx === 0 || cIdx === COLUMNS.length - 1
          ? '700 13px "Montserrat", "Segoe UI", Arial, sans-serif'
          : '500 13px "Montserrat", "Segoe UI", Arial, sans-serif';
      colLines[cIdx].forEach((line, lIdx) => {
        ctx.fillText(line, cx + cellPadX, y + cellPadY + 13 + lIdx * lineHeight);
      });
      cx += col.width;
    });

    y += height;
  });

  // Outer Table Border
  ctx.strokeStyle = 'rgba(74, 14, 23, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(PAD_X, tableStartY, TABLE_WIDTH, tableHeaderH + rowsHeight);

  // Actual Budget & 30% Advance Box
  y += 22;
  drawRoundedRect(ctx, PAD_X, y, TABLE_WIDTH, totalBoxH, 10);
  ctx.fillStyle = '#2B070C';
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.fillStyle = '#F4DB84';
  ctx.font = '700 19px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText(summary.totalDisplay, PAD_X + 20, y + 34);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 14px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText(summary.advanceLineDisplay, PAD_X + 20, y + 58);

  ctx.fillStyle = 'rgba(250, 246, 240, 0.84)';
  ctx.font = '500 13px "Montserrat", "Segoe UI", Arial, sans-serif';
  totalNoteLines.forEach((line, i) => {
    ctx.fillText(line, PAD_X + 20, y + 82 + i * 19);
  });

  // Cancellation Policy Box
  y += totalBoxH + 16;
  drawRoundedRect(ctx, PAD_X, y, TABLE_WIDTH, cancelBoxH, 10);
  ctx.fillStyle = summary.cancellation.isLocked ? '#FDF0ED' : '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = summary.cancellation.isLocked ? '#B91C1C' : 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.fillStyle = summary.cancellation.isLocked ? '#991B1B' : '#4A0E17';
  ctx.font = '700 14px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText(`Cancellation Policy · ${summary.cancellation.headline}`, PAD_X + 20, y + 29);

  ctx.fillStyle = '#4A0E17';
  ctx.font = '500 13px "Montserrat", "Segoe UI", Arial, sans-serif';
  cancelDetailLines.forEach((line, i) => {
    ctx.fillText(line, PAD_X + 20, y + 50 + i * 19);
  });

  // Footer note
  y += cancelBoxH + 28;
  ctx.fillStyle = 'rgba(74, 14, 23, 0.65)';
  ctx.font = '500 12px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText(
    'Consultation summary generated on malarsmakeover studio website. No online payment collected here—30% advance confirms your booking on WhatsApp.',
    PAD_X,
    y
  );

  return canvas;
}

function buildSummaryFilename(clientNameDisplay: string): string {
  const raw = clientNameDisplay.trim();
  if (!raw || raw === 'Not provided') {
    return 'Malar-booking-summary.png';
  }
  const safeName = raw
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 48);
  return safeName ? `Malar-booking-summary_${safeName}.png` : 'Malar-booking-summary.png';
}

export async function downloadSummaryAsPng(summary: BookingSummary): Promise<void> {
  const canvas = renderSummaryCanvas(summary);
  const filename = buildSummaryFilename(summary.clientNameDisplay);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((result) => resolve(result), 'image/png')
  );
  if (!blob) {
    // Fallback to Data URL
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }

  // On iOS Safari, navigator.share with a PNG File provides a native Save Image sheet;
  // everywhere else (Desktop + Android Chrome), direct Blob URL <a download> saves immediately.
  const isIos =
    typeof navigator !== 'undefined' &&
    (/iP(ad|hone|od)/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

  if (isIos && typeof navigator.share === 'function' && typeof File !== 'undefined') {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Malar's Makeover Studio — Booking Summary" });
        return;
      } catch {
        // User cancelled share sheet or browser declined -> fall back to download/open
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
