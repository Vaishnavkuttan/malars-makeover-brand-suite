let toastTimer: ReturnType<typeof setTimeout> | undefined = undefined;
export function showToast(text: string) {
  const toastPill = document.getElementById('toastPill') as HTMLElement | null;
  if (!toastPill) return;
  toastPill.textContent = text;
  toastPill.classList.add('show');
  if (toastTimer !== undefined) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastPill.classList.remove('show'), 2500);
}



export function setupRetinaCanvas(canvas, logicalW, logicalH) {
  const dpr = Math.max(window.devicePixelRatio || 1, 3);
  const w = Math.round(logicalW * dpr);
  const h = Math.round(logicalH * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return ctx!;
}



export function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function subProg(t, start, end) {
  return clamp01((t - start) / (end - start));
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function easeOutElastic(t) {
  if (t === 0 || t === 1) return t;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}



export function measureSpacedText(ctx, text, spacing) {
  const chars = text.split('');
  let w = 0;
  for (let i = 0; i < chars.length; i++) {
    w += ctx.measureText(chars[i]).width;
    if (i < chars.length - 1) w += spacing;
  }
  return w;
}

export function drawSpacedCentered(ctx, text, cx, y, spacing) {
  const totalW = measureSpacedText(ctx, text, spacing);
  let x = cx - totalW / 2;
  const chars = text.split('');
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, y);
    x += ctx.measureText(chars[i]).width + spacing;
  }
}

export function drawSpacedLeft(ctx, text, startX, y, spacing) {
  let x = startX;
  const chars = text.split('');
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, y);
    x += ctx.measureText(chars[i]).width + spacing;
  }
}

function drawVerticalStackText(ctx, palette, textProg) {
  if (textProg <= 0.01) return;
  ctx.save();
  const p = clamp01(textProg);
  ctx.globalAlpha *= p;
  const liftY = (1 - p) * 8;

  const halfW = 54 * p;
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(200 - halfW, 221);
  ctx.lineTo(200 + halfW, 221);
  ctx.stroke();

  ctx.fillStyle = palette.ink;
  ctx.font = "600 28px 'Cinzel', Georgia, serif";
  ctx.textBaseline = 'alphabetic';
  drawSpacedCentered(ctx, "MALAR'S", 200, 254 + liftY, 6.5);

  ctx.fillStyle = palette.goldText || palette.gold;
  ctx.font = "500 9.8px 'Montserrat', sans-serif";
  drawSpacedCentered(ctx, "MAKEOVER • STUDIO", 200, 280 + liftY, 3.3);

  ctx.restore();
}



export function easeInOutSine(t: number) { return -(Math.cos(Math.PI * clamp01(t)) - 1) / 2; }

export function xLerp(a: number, b: number, t: number) { return a + (b - a) * t; }
