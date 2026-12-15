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

function drawRoundBrandBadge(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save();

  // Outer round disc with subtle gold double-ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#2B070C';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 4, 0, Math.PI * 2);
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.stroke();

  // Official butterfly-"M" crest centered inside the round badge (source center 200,145)
  if (typeof Path2D !== 'undefined') {
    const crestScale = (radius * 1.15) / 140;
    ctx.translate(cx, cy);
    ctx.scale(crestScale, crestScale);
    ctx.translate(-200, -145);

    const antennae = new Path2D(
      'M197 133C195 113 189 96 178 83C176 80 172 81 173 84C178 94 190 110 197 133ZM203 133C205 113 211 96 222 83C224 80 228 81 227 84C222 94 210 110 203 133Z'
    );
    const upperWings = new Path2D(
      'M200 165C185 130 158 106 120 100C118 122 130 144 158 148C134 140 125 125 127 109C158 114 182 136 197 176L200 198L203 176C218 136 242 114 273 109C275 125 266 140 242 148C270 144 282 122 280 100C242 106 215 130 200 165Z'
    );
    const lowerWings = new Path2D(
      'M136 119C168 129 183 151 179 175C175 191 165 199 150 202C142 183 146 163 162 153C151 163 148 179 154 193C167 190 173 181 174 169C175 150 161 132 136 119ZM264 119C232 129 217 151 221 175C225 191 235 199 250 202C258 183 254 163 238 153C249 163 252 179 246 193C233 190 227 181 226 169C225 150 239 132 264 119Z'
    );

    ctx.fillStyle = '#D4AF37';
    ctx.fill(antennae);
    ctx.fill(lowerWings);
    ctx.fillStyle = '#FAF6F0';
    ctx.fill(upperWings);

    ctx.beginPath();
    ctx.arc(200, 208, 3.1, 0, Math.PI * 2);
    ctx.fillStyle = '#D4AF37';
    ctx.fill();
  }

  ctx.restore();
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

  // Round logo badge on the left of the header
  drawRoundBrandBadge(ctx, PAD_X + 36, (headerH - 3) / 2, 35);
  const headerTextX = PAD_X + 88;

  ctx.fillStyle = '#F4DB84';
  ctx.font = '700 12px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText('CONSULTATION BOOKING SUMMARY', headerTextX, 38);

  ctx.fillStyle = '#FAF6F0';
  ctx.font = '600 28px "Cinzel", Georgia, serif';
  ctx.fillText("MALAR'S MAKEOVER STUDIO", headerTextX, 74);

  ctx.fillStyle = 'rgba(250, 246, 240, 0.84)';
  ctx.font = '500 13px "Montserrat", "Segoe UI", Arial, sans-serif';
  ctx.fillText('Guduvanchery, Chennai · Studio & Venue Travel Across Tamil Nadu', headerTextX, 100);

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
