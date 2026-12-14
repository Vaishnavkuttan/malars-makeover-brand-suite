import { PetalDef, RenderSceneOpts, ThemeKey, ThemePalette } from './types';
import { LOGICAL_SIZE, MOTION_LABELS, M_POINTS, THEMES, hexToRgba, state } from './themes';
import {
  clamp01,
  drawSpacedCentered,
  drawSpacedLeft,
  measureSpacedText,
  easeInOutSine,
  easeOutBack,
  easeOutCubic,
  easeOutElastic,
  subProg,
} from './utils';
import {
  drawButterflyBrushCrest,
  drawEmblemGeometry,
  drawStyledM,
  drawVerticalStackText,
  getMPathPoints,
} from './emblem-engine';

export function renderBrandScene(ctx: CanvasRenderingContext2D, opts: RenderSceneOpts = {}) {
  const {
    themeKey = state.theme,
    lockup = state.lockup,
    motion = state.motion,
    progress = 1,
    elapsedMs = 3000,
    drawBg = true,
    skipBgFill = false
  } = opts;

  let activePalette = THEMES[themeKey || 'maroon'] || THEMES.maroon;
  let bgOverride: string | null = null;

  if (motion === 'cascade' || motion === 'construct' || motion === 'grand') {
    return renderExtraMotion(ctx, { themeKey, lockup, motion, progress, elapsedMs, drawBg, skipBgFill });
  }

  let mProg = 1;
  let outerLotusProg = 1;
  let innerLotusProg = 1;
  let tilakProg = 1;
  let textProg = 1;
  let petalSpread = 0;
  let tilakDropY = 0;
  let rippleProg = 0;
  let sketchMode = false;
  let bevelFlash = 0;
  let shimmerSweep = -1;
  let globalScale = 1;
  let globalAlpha = 1;
  let showBlueprintGrid = false;
  let guideBeamProg = 0;

  if (motion === 'organic') {
    const tDrop = subProg(progress, 0.0, 0.34);
    tilakProg = easeOutBack(tDrop);
    tilakDropY = (1 - easeOutElastic(tDrop)) * -26;
    rippleProg = subProg(progress, 0.16, 0.56);

    const pBurst = subProg(progress, 0.18, 0.66);
    outerLotusProg = easeOutBack(pBurst);
    innerLotusProg = easeOutBack(subProg(progress, 0.26, 0.72));
    petalSpread = Math.sin(pBurst * Math.PI) * 0.55;

    mProg = easeOutCubic(subProg(progress, 0.42, 0.82));
    textProg = easeOutCubic(subProg(progress, 0.56, 0.98));
  } else if (motion === 'sketch') {
    if (progress < 0.32) {
      const sp = subProg(progress, 0.0, 0.32);
      activePalette = THEMES.ivory;
      bgOverride = '#FAF6F0';
      sketchMode = true;
      mProg = easeOutCubic(subProg(sp, 0.0, 0.55));
      outerLotusProg = easeOutCubic(subProg(sp, 0.25, 0.80));
      innerLotusProg = easeOutCubic(subProg(sp, 0.45, 0.95));
      tilakProg = easeOutCubic(subProg(sp, 0.65, 1.0));
      textProg = 0;
    } else if (progress < 0.66) {
      const gp = subProg(progress, 0.32, 0.66);
      activePalette = THEMES.maroon;
      bgOverride = '#360910';
      showBlueprintGrid = true;
      bevelFlash = Math.sin(gp * Math.PI);
      textProg = easeOutCubic(subProg(gp, 0.35, 1.0));
    } else {
      const rp = subProg(progress, 0.66, 1.0);
      showBlueprintGrid = rp < 0.45;
      bevelFlash = (1 - rp) * 0.25;
      textProg = 1;
    }
  } else if (motion === 'precision') {
    if (progress < 0.38) {
      const gp = subProg(progress, 0.0, 0.38);
      guideBeamProg = gp;
      showBlueprintGrid = true;
      mProg = easeOutCubic(subProg(gp, 0.12, 0.65));
      outerLotusProg = easeOutCubic(subProg(gp, 0.30, 0.80));
      innerLotusProg = easeOutCubic(subProg(gp, 0.45, 0.92));
      tilakProg = easeOutBack(subProg(gp, 0.60, 1.0));
      textProg = easeOutCubic(subProg(gp, 0.55, 1.0));
    } else if (progress < 0.54) {
      const cp = subProg(progress, 0.38, 0.54);
      activePalette = THEMES.maroon;
      bgOverride = '#4A0E17';
      globalScale = 1 + (1 - easeOutCubic(cp)) * 0.035;
    } else if (progress < 0.70) {
      const cp = subProg(progress, 0.54, 0.70);
      activePalette = THEMES.ivory;
      bgOverride = '#FAF6F0';
      globalScale = 1 + (1 - easeOutCubic(cp)) * 0.035;
    } else if (progress < 0.84) {
      const cp = subProg(progress, 0.70, 0.84);
      activePalette = THEMES.noir;
      bgOverride = '#141011';
      globalScale = 1 + (1 - easeOutCubic(cp)) * 0.035;
    } else {
      const cp = subProg(progress, 0.84, 1.0);
      activePalette = THEMES[themeKey || 'maroon'] || THEMES.maroon;
      globalScale = 1 + (1 - easeOutCubic(cp)) * 0.025;
    }
  } else if (motion === 'luxury') {
    mProg = easeOutCubic(subProg(progress, 0.0, 0.44));
    outerLotusProg = easeOutCubic(subProg(progress, 0.24, 0.62));
    innerLotusProg = easeOutCubic(subProg(progress, 0.38, 0.76));
    tilakProg = easeOutBack(subProg(progress, 0.54, 0.86));
    textProg = easeOutCubic(subProg(progress, 0.48, 0.98));
  } else if (motion === 'shimmer') {
    const fadeIn = easeOutCubic(subProg(progress, 0.0, 0.35));
    globalAlpha = fadeIn;
    globalScale = 0.96 + 0.04 * fadeIn;
    textProg = easeOutCubic(subProg(progress, 0.15, 0.55));
    if (progress > 0.25 && progress < 0.98) {
      const sweepT = subProg(progress, 0.25, 0.98);
      shimmerSweep = -0.3 + sweepT * 1.6;
    }
  } else if (motion === 'bloom') {
    const p = easeOutBack(subProg(progress, 0.0, 0.76));
    globalScale = 0.76 + 0.24 * p;
    globalAlpha = clamp01(progress * 2.4);
    innerLotusProg = easeOutBack(subProg(progress, 0.16, 0.82));
    tilakProg = easeOutBack(subProg(progress, 0.32, 0.90));
    textProg = easeOutCubic(subProg(progress, 0.36, 0.98));
  }

  ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

  const fillBg = bgOverride || (drawBg ? activePalette.bg : null);
  if (fillBg && !skipBgFill) {
    ctx.fillStyle = fillBg;
    ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

    const radGrad = ctx.createRadialGradient(200, 170, 15, 200, 195, 225);
    radGrad.addColorStop(0, activePalette.isLight ? '#FFFFFF' : (activePalette.bgGlow || fillBg));
    radGrad.addColorStop(1, fillBg);
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
  }

  if (showBlueprintGrid) {
    drawBlueprintOverlay(ctx, activePalette.gold, guideBeamProg);
  }

  ctx.save();
  ctx.globalAlpha = globalAlpha;

  if (lockup === 'vertical') {
    ctx.save();
    ctx.translate(200, 165);
    ctx.scale(globalScale, globalScale);
    ctx.translate(-200, -165);
    drawEmblemGeometry(ctx, {
      palette: activePalette,
      mProg,
      outerLotusProg,
      innerLotusProg,
      tilakProg,
      petalSpread,
      tilakDropY,
      rippleProg,
      sketchMode,
      bevelFlash,
      shimmerSweep
    });
    ctx.restore();

    drawVerticalStackText(ctx, activePalette, textProg);
  } else if (lockup === 'horizontal') {
    ctx.font = "600 24px 'Cinzel', Georgia, serif";
    const mainW = measureSpacedText(ctx, "MALAR'S", 5.0);
    ctx.font = "500 8.8px 'Montserrat', sans-serif";
    const subW = measureSpacedText(ctx, "MAKEOVER • STUDIO", 2.6);
    const textBlockW = Math.max(mainW, subW);

    const iconScale = 0.74 * globalScale;
    const iconVisualW = 152 * iconScale;
    const gapToDivider = 14;
    const gapFromDivider = 16;
    const totalLockupW = iconVisualW + gapToDivider + gapFromDivider + textBlockW;
    const startX = (LOGICAL_SIZE - totalLockupW) / 2;

    const midY = 200;
    const iconCenterX = startX + iconVisualW / 2;
    const dividerX = startX + iconVisualW + gapToDivider;
    const textStartX = dividerX + gapFromDivider;

    ctx.save();
    ctx.translate(iconCenterX, midY);
    ctx.scale(iconScale, iconScale);
    ctx.translate(-200, -156);
    drawEmblemGeometry(ctx, {
      palette: activePalette,
      mProg,
      outerLotusProg,
      innerLotusProg,
      tilakProg,
      petalSpread,
      tilakDropY,
      rippleProg,
      sketchMode,
      bevelFlash,
      shimmerSweep
    });
    ctx.restore();

    if (textProg > 0.01) {
      ctx.save();
      const tp = clamp01(textProg);
      ctx.globalAlpha *= tp;
      const slideX = (1 - tp) * 8;

      ctx.strokeStyle = activePalette.gold;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha *= 0.7;
      ctx.beginPath();
      ctx.moveTo(dividerX, midY - 24);
      ctx.lineTo(dividerX, midY + 24);
      ctx.stroke();
      ctx.globalAlpha = tp * globalAlpha;

      ctx.fillStyle = activePalette.ink;
      ctx.font = "600 24px 'Cinzel', Georgia, serif";
      ctx.textBaseline = 'alphabetic';
      drawSpacedLeft(ctx, "MALAR'S", textStartX + slideX, midY - 3, 5.0);

      ctx.strokeStyle = activePalette.gold;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(textStartX + slideX, midY + 6);
      ctx.lineTo(textStartX + slideX + textBlockW * tp, midY + 6);
      ctx.stroke();

      ctx.fillStyle = activePalette.goldText || activePalette.gold;
      ctx.font = "500 8.8px 'Montserrat', sans-serif";
      drawSpacedLeft(ctx, "MAKEOVER • STUDIO", textStartX + slideX, midY + 21, 2.6);

      ctx.restore();
    }
  } else if (lockup === 'icon') {
    const iconScale = 1.45 * globalScale;
    ctx.save();
    ctx.translate(200, 200);
    ctx.scale(iconScale, iconScale);
    ctx.translate(-200, -156);
    drawEmblemGeometry(ctx, {
      palette: activePalette,
      mProg,
      outerLotusProg,
      innerLotusProg,
      tilakProg,
      petalSpread,
      tilakDropY,
      rippleProg,
      sketchMode,
      bevelFlash,
      shimmerSweep
    });
    ctx.restore();
  }

  ctx.restore();

  return { bg: fillBg, palette: activePalette };
}

function drawBlueprintOverlay(ctx, goldColor, beamProg) {
  ctx.save();
  ctx.strokeStyle = goldColor;
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 0.85;
  ctx.setLineDash([3, 3]);

  ctx.beginPath();
  ctx.moveTo(200, 28);
  ctx.lineTo(200, 372);
  ctx.moveTo(28, 165);
  ctx.lineTo(372, 165);
  ctx.arc(200, 165, 52, 0, Math.PI * 2);
  ctx.moveTo(284, 165);
  ctx.arc(200, 165, 84, 0, Math.PI * 2);
  ctx.stroke();

  if (beamProg > 0.01) {
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.35 * (1 - beamProg * 0.4);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(60, 40);
    ctx.lineTo(340, 320);
    ctx.moveTo(340, 40);
    ctx.lineTo(60, 320);
    ctx.stroke();
  }

  ctx.restore();
}



const EXTRA_MOTION_MS = { cascade: 4200, construct: 4600, grand: 4800 };

Object.defineProperty(state, 'animDuration', {
  configurable: true,
  get() { return EXTRA_MOTION_MS[state.motion] || 2600; }
});
export const EXTRA_MOTION_LABELS = (() => { MOTION_LABELS.cascade = '7. PETAL CASCADE';
MOTION_LABELS.construct = '8. GOLDEN CONSTRUCTION';
MOTION_LABELS.grand = '9. SIGNATURE GRAND REVEAL'; })();

const xLerp = (a, b, t) => a + (b - a) * t;

export function xEaseInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function xEaseOutBounce(t) {
  const n1 = 7.5625, d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}

export const X_PETALS: Record<string, PetalDef> = {
  outerL: { c: 'ink',  lw: 4.0, fillAlpha: 0.12, pivot: [162, 183], q: [[200, 198, 152, 198, 124, 172], [124, 172, 146, 166, 162, 176], [162, 176, 170, 192, 200, 198]] },
  outerR: { c: 'ink',  lw: 4.0, fillAlpha: 0.12, pivot: [238, 183], q: [[200, 198, 248, 198, 276, 172], [276, 172, 254, 166, 238, 176], [238, 176, 230, 192, 200, 198]] },
  innerC: { c: 'gold', lw: 4.0, fillAlpha: 0.25, pivot: [200, 175], q: [[200, 196, 188, 174, 200, 154], [200, 154, 212, 174, 200, 196]] },
  innerL: { c: 'gold', lw: 3.8, fillAlpha: 0.18, pivot: [187, 180], q: [[200, 196, 174, 186, 174, 164], [174, 164, 193, 170, 200, 196]] },
  innerR: { c: 'gold', lw: 3.8, fillAlpha: 0.18, pivot: [213, 180], q: [[200, 196, 226, 186, 226, 164], [226, 164, 207, 170, 200, 196]] }
};

export function xPetalPath(ctx, def) {
  ctx.beginPath();
  ctx.moveTo(def.q[0][0], def.q[0][1]);
  def.q.forEach(s => ctx.quadraticCurveTo(s[2], s[3], s[4], s[5]));
}

export function xPetalPoints(def, perCurve = 28) {
  const pts: [number, number][] = [];
  def.q.forEach((s, k) => {
    for (let i = (k === 0 ? 0 : 1); i <= perCurve; i++) {
      const t = i / perCurve, u = 1 - t;
      pts.push([u * u * s[0] + 2 * u * t * s[2] + t * t * s[4], u * u * s[1] + 2 * u * t * s[3] + t * t * s[5]]);
    }
  });
  return pts;
}

export function xStrokePartial(ctx, pts, frac) {
  if (frac <= 0) return null;
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    lens.push(d);
    total += d;
  }
  let rem = total * Math.min(1, frac);
  let head = pts[0];
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < lens.length && rem > 0; i++) {
    if (rem >= lens[i]) {
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      rem -= lens[i];
      head = [pts[i + 1][0], pts[i + 1][1]];
    } else {
      const r = rem / lens[i];
      head = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r];
      ctx.lineTo(head[0], head[1]);
      rem = 0;
    }
  }
  ctx.stroke();
  return head;
}

export function xMStatic(ctx, palette, lw) {
  drawStyledM(ctx, palette, 1, lw, false, state.mStyle);
}

export function xTilak(ctx, palette, ty, scale, alpha) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(200, 124 + ty);
  ctx.scale(scale, scale);
  ctx.translate(-200, -124);
  ctx.fillStyle = palette.gold;
  ctx.beginPath();
  ctx.moveTo(200, 114);
  ctx.quadraticCurveTo(209, 124, 200, 134);
  ctx.quadraticCurveTo(191, 124, 200, 114);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function xSparkle(ctx, palette, cx, cy, s, alpha) {
  if (s <= 0.3 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = palette.isLight ? palette.gold : '#FFF6D6';
  const k = s * 0.16;
  ctx.beginPath();
  ctx.moveTo(cx, cy - s); ctx.lineTo(cx + k, cy - k);
  ctx.lineTo(cx + s, cy); ctx.lineTo(cx + k, cy + k);
  ctx.lineTo(cx, cy + s); ctx.lineTo(cx - k, cy + k);
  ctx.lineTo(cx - s, cy); ctx.lineTo(cx - k, cy - k);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function xPenGlow(ctx, palette, p, strength) {
  if (!p || strength <= 0.01) return;
  const core = palette.isLight ? '74,14,23' : '255,246,214';
  const mid = palette.isLight ? '212,175,55' : '244,219,132';
  ctx.save();
  const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 9);
  g.addColorStop(0, `rgba(${core},${(0.95 * strength).toFixed(3)})`);
  g.addColorStop(0.35, `rgba(${mid},${(0.55 * strength).toFixed(3)})`);
  g.addColorStop(1, 'rgba(212,175,55,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p[0], p[1], 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function xLetterLayout(ctx, text, cx, spacing) {
  const chars = text.split('');
  const widths = chars.map(c => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  return chars.map((c, i) => {
    const o = { ch: c, x, w: widths[i] };
    x += widths[i] + spacing;
    return o;
  });
}

/* ---------------- 7. PETAL CASCADE ---------------- */
const X_FLIGHT = {
  outerL: { dx: -190, dy: -30,  rot: -1.5, s0: 0.5, delay: 0.00, dur: 0.44 },
  outerR: { dx: 190,  dy: -30,  rot: 1.5,  s0: 0.5, delay: 0.05, dur: 0.44 },
  innerC: { dx: 0,    dy: 170,  rot: 0.7,  s0: 0.3, delay: 0.12, dur: 0.44 },
  innerL: { dx: -120, dy: -150, rot: -2.2, s0: 0.3, delay: 0.18, dur: 0.44 },
  innerR: { dx: 120,  dy: -150, rot: 2.2,  s0: 0.3, delay: 0.23, dur: 0.44 }
};

function xDrawFlyingPetal(ctx, palette, key, p) {
  const def = X_PETALS[key], f = X_FLIGHT[key];
  const q = subProg(p, f.delay, f.delay + f.dur);
  if (q <= 0) return;
  const draw = (qq, a) => {
    const k = 1 - easeOutBack(qq);
    const sc = xLerp(f.s0, 1, easeOutCubic(qq));
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(def.pivot[0] + f.dx * k, def.pivot[1] + f.dy * k);
    ctx.rotate(f.rot * k);
    ctx.scale(sc, sc);
    ctx.translate(-def.pivot[0], -def.pivot[1]);
    if (def.fillAlpha && qq >= 0.85) {
      ctx.fillStyle = hexToRgba(def.c === 'ink' ? palette.ink : palette.gold, palette.isLight && def.c === 'ink' ? 0.08 : def.fillAlpha);
      xPetalPath(ctx, def);
      ctx.fill();
    }
    ctx.strokeStyle = def.c === 'ink' ? palette.ink : palette.gold;
    ctx.lineWidth = def.lw;
    xPetalPath(ctx, def);
    ctx.stroke();
    ctx.restore();
  };
  if (q < 1) {
    [0.07, 0.14].forEach((d, i) => { if (q - d > 0) draw(q - d, 0.16 / (i + 1)); });
  }
  draw(q, clamp01(q * 4));
}

export function drawCascadeEmblem(ctx, palette, p) {
  if (state.mStyle === 'crest') {
    return drawButterflyBrushCrest(ctx, {
      palette,
      brushProg: easeOutBack(subProg(p, 0.45, 0.72)),
      upperWingProg: easeOutBack(subProg(p, 0.08, 0.44)),
      lowerWingProg: easeOutBack(subProg(p, 0.25, 0.58)),
      haloProg: easeOutCubic(subProg(p, 0.50, 0.78)),
      tilakProg: easeOutBack(subProg(p, 0.68, 0.86)),
      tilakDropY: -28 * (1 - xEaseOutBounce(subProg(p, 0.68, 0.86)))
    });
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const gl = Math.sin(Math.PI * subProg(p, 0.28, 0.62));
  if (gl > 0.01) {
    const g = ctx.createRadialGradient(200, 178, 0, 200, 178, 120);
    g.addColorStop(0, `rgba(212,175,55,${(0.2 * gl).toFixed(3)})`);
    g.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-200, -200, 800, 800);
  }

  xDrawFlyingPetal(ctx, palette, 'outerL', p);
  xDrawFlyingPetal(ctx, palette, 'outerR', p);

  if (p >= 0.72) {
    xMStatic(ctx, palette, 4.5);
  } else if (p >= 0.46) {
    const s1 = easeOutBack(subProg(p, 0.46, 0.62));
    const s2 = easeOutCubic(subProg(p, 0.60, 0.72));
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(162, 176); ctx.lineTo(162, 176 - 66 * Math.max(0, s1));
    ctx.moveTo(238, 176); ctx.lineTo(238, 176 - 66 * Math.max(0, s1));
    ctx.stroke();
    if (s2 > 0) {
      ctx.beginPath();
      ctx.moveTo(162, 110); ctx.lineTo(xLerp(162, 200, s2), xLerp(110, 146, s2));
      ctx.moveTo(238, 110); ctx.lineTo(xLerp(238, 200, s2), xLerp(110, 146, s2));
      ctx.stroke();
    }
  }

  xDrawFlyingPetal(ctx, palette, 'innerC', p);
  xDrawFlyingPetal(ctx, palette, 'innerL', p);
  xDrawFlyingPetal(ctx, palette, 'innerR', p);

  const tq = subProg(p, 0.68, 0.84);
  if (tq > 0) {
    xTilak(ctx, palette, -34 * (1 - xEaseOutBounce(tq)), xLerp(0.5, 1, easeOutBack(tq)), clamp01(tq * 5));
  }
  const sq = subProg(p, 0.76, 0.94);
  if (sq > 0 && sq < 1) xSparkle(ctx, palette, 200, 124, 15 * Math.sin(Math.PI * sq), Math.sin(Math.PI * sq));
}

function xCascadeText(ctx, palette, p) {
  ctx.save();
  ctx.textBaseline = 'alphabetic';

  const rp = easeOutCubic(subProg(p, 0.64, 0.84));
  if (rp > 0.001) {
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    const n = 28, x1 = 146 + 108 * rp;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = 146 + (x1 - 146) * t;
      const y = 221 + Math.sin(t * 8) * 2.6 * (1 - rp);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.font = "600 28px 'Cinzel', Georgia, serif";
  xLetterLayout(ctx, "MALAR'S", 200, 6.5).forEach((g, i) => {
    const q = subProg(p, 0.68 + i * 0.024, 0.68 + i * 0.024 + 0.17);
    if (q <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp01(q * 3);
    ctx.fillStyle = palette.ink;
    ctx.fillText(g.ch, g.x, 254 + (1 - easeOutBack(q)) * 24);
    ctx.restore();
  });

  ctx.font = "500 9.8px 'Montserrat', sans-serif";
  const fp = easeOutCubic(subProg(p, 0.80, 0.995));
  if (fp > 0.01) {
    const L2 = xLetterLayout(ctx, 'MAKEOVER • STUDIO', 200, 3.3);
    const half = (L2.length - 1) / 2;
    L2.forEach((g, i) => {
      const u = (i - half) / half;
      const px = 200 + (g.x + g.w / 2 - 200) * (1 + 0.38 * (1 - fp));
      const py = 280 + 40 * (1 - fp) * (1 - u * u);
      ctx.save();
      ctx.globalAlpha = clamp01(fp * 2.2);
      ctx.translate(px, py);
      ctx.rotate(-u * 0.55 * (1 - fp));
      ctx.fillStyle = palette.goldText || palette.gold;
      ctx.fillText(g.ch, -g.w / 2, 0);
      ctx.restore();
    });
  }
  ctx.restore();
}

/* ---------------- 8. GOLDEN CONSTRUCTION ---------------- */
export function drawConstructEmblem(ctx, palette, p) {
  if (state.mStyle === 'crest') {
    return drawButterflyBrushCrest(ctx, {
      palette,
      brushProg: easeOutCubic(subProg(p, 0.34, 0.52)),
      upperWingProg: easeOutCubic(subProg(p, 0.20, 0.40)),
      lowerWingProg: easeOutCubic(subProg(p, 0.46, 0.64)),
      haloProg: easeOutCubic(subProg(p, 0.55, 0.74)),
      tilakProg: easeOutBack(subProg(p, 0.60, 0.72)),
      shimmerSweep: p >= 0.72 && p <= 0.88 ? subProg(p, 0.72, 0.88) : -1
    });
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const wk = xEaseInOut(subProg(p, 0.56, 0.74));
  const lwOf = fin => xLerp(1.5, fin, wk);
  const heads: (number[] | null)[] = [];
  const trace = (key, a, b) => {
    const q = subProg(p, a, b);
    if (q <= 0) return;
    const def = X_PETALS[key];
    ctx.strokeStyle = def.c === 'ink' ? palette.ink : palette.gold;
    ctx.lineWidth = lwOf(def.lw);
    if (q >= 1) { xPetalPath(ctx, def); ctx.stroke(); }
    else heads.push(xStrokePartial(ctx, xPetalPoints(def), xEaseInOut(q)));
  };
  trace('outerL', 0.20, 0.36);
  trace('outerR', 0.20, 0.36);
  const mq = subProg(p, 0.34, 0.50);
  if (mq >= 1) {
    xMStatic(ctx, palette, lwOf(4.5));
  } else if (mq > 0) {
    heads.push(drawStyledM(ctx, palette, xEaseInOut(mq), lwOf(4.5), false, state.mStyle));
  }
  trace('innerC', 0.46, 0.57);
  trace('innerL', 0.50, 0.61);
  trace('innerR', 0.50, 0.61);
  heads.forEach(h => xPenGlow(ctx, palette, h, 1));

  const tq = subProg(p, 0.60, 0.70);
  if (tq > 0) xTilak(ctx, palette, 0, xLerp(0.4, 1, easeOutBack(tq)), clamp01(tq * 4));
  const sq = subProg(p, 0.66, 0.82);
  if (sq > 0 && sq < 1) xSparkle(ctx, palette, 200, 124, 15 * Math.sin(Math.PI * sq), Math.sin(Math.PI * sq));

  const sw = subProg(p, 0.72, 0.88);
  if (sw > 0 && sw < 1) {
    const sx = xLerp(90, 310, xEaseInOut(sw));
    const g = ctx.createLinearGradient(sx - 21, 152, sx + 21, 168);
    const gc = palette.isLight ? '236,205,110' : '255,246,214';
    g.addColorStop(0, `rgba(${gc},0)`);
    g.addColorStop(0.5, `rgba(${gc},0.88)`);
    g.addColorStop(1, `rgba(${gc},0)`);
    ctx.save();
    ctx.strokeStyle = g;
    Object.keys(X_PETALS).forEach(key => {
      ctx.lineWidth = X_PETALS[key].lw;
      xPetalPath(ctx, X_PETALS[key]);
      ctx.stroke();
    });
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(M_POINTS[0].x, M_POINTS[0].y);
    for (let i = 1; i < M_POINTS.length; i++) ctx.lineTo(M_POINTS[i].x, M_POINTS[i].y);
    ctx.stroke();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(200, 114);
    ctx.quadraticCurveTo(209, 124, 200, 134);
    ctx.quadraticCurveTo(191, 124, 200, 114);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function xConstructText(ctx, palette, p) {
  ctx.save();
  ctx.textBaseline = 'alphabetic';

  const rp = easeOutCubic(subProg(p, 0.72, 0.86));
  if (rp > 0.001) {
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(200 - 54 * rp, 221);
    ctx.lineTo(200 + 54 * rp, 221);
    ctx.stroke();
  }

  const e1 = easeOutCubic(subProg(p, 0.74, 0.96));
  if (e1 > 0.005) {
    ctx.font = "600 28px 'Cinzel', Georgia, serif";
    ctx.save();
    ctx.globalAlpha = e1;
    ctx.fillStyle = palette.ink;
    xLetterLayout(ctx, "MALAR'S", 200, xLerp(16, 6.5, e1)).forEach(g => ctx.fillText(g.ch, g.x, 254 + (1 - e1) * 6));
    ctx.restore();
  }
  const e2 = easeOutCubic(subProg(p, 0.82, 1.0));
  if (e2 > 0.005) {
    ctx.font = "500 9.8px 'Montserrat', sans-serif";
    ctx.save();
    ctx.globalAlpha = e2;
    ctx.fillStyle = palette.goldText || palette.gold;
    xLetterLayout(ctx, 'MAKEOVER • STUDIO', 200, xLerp(9, 3.3, e2)).forEach(g => ctx.fillText(g.ch, g.x, 280 + (1 - e2) * 4));
    ctx.restore();
  }
  ctx.restore();
}

/* ---------------- 9. SIGNATURE GRAND REVEAL ----------------
   Exact Requested Sequence:
   1) (Golden Construction) M letter & sparkle of Tilak effect  [0.00 -> 0.22]
   2) (Petal Cascade) 3 Small Yellow/Gold petals (innerC/L/R)    [0.20 -> 0.44]
   3) (Organic Lotus Bounce) 2 Big White/Ivory petals (outerL/R) [0.42 -> 0.62]
   4) (Organic Lotus Bounce) Tilak drop & golden ripple ring     [0.60 -> 0.78]
   5) Royal Shimmer (glow) specular metallic sweep across mark   [0.74 -> 0.90]
   6) Soft Bloom (bloom) gentle scale breath & wordmark reveal   [0.84 -> 1.00]
   ---------------------------------------------------------- */
export function drawGrandEmblem(ctx, palette, p) {
  if (state.mStyle === 'crest') {
    const bloomP = easeOutBack(subProg(p, 0.82, 1.0));
    const bloomScale = p > 0.82 ? (0.96 + 0.04 * bloomP) : 1;
    ctx.save();
    if (p > 0.82) {
      ctx.translate(200, 152);
      ctx.scale(bloomScale, bloomScale);
      ctx.translate(-200, -152);
    }

    // Ambient warm gold aura
    const glowAmt = Math.sin(Math.PI * subProg(p, 0.68, 1.0));
    if (glowAmt > 0.01) {
      const rg = ctx.createRadialGradient(200, 148, 6, 200, 148, 138);
      rg.addColorStop(0, `rgba(212,175,55,${(0.30 * glowAmt).toFixed(3)})`);
      rg.addColorStop(1, 'rgba(212,175,55,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-100, -100, 600, 600);
    }

    // Stage 1: Brush rises smoothly with sparkle trail
    const brushP = subProg(p, 0.0, 0.22);
    const brushQ = easeOutBack(brushP);
    const lowerQ = easeOutBack(subProg(p, 0.18, 0.44));

    // Stage 3: Ivory 'M'-wings unfold with graceful butterfly wing-beat flutter
    const upperP = subProg(p, 0.38, 0.64);
    const upperQ = clamp01(easeOutBack(upperP));
    const flutter = upperP > 0 && upperP < 1
      ? Math.sin(upperP * Math.PI * 2.5) * (1 - upperP) * 0.45
      : 0;

    const haloQ = easeOutCubic(subProg(p, 0.44, 0.66));
    const tilakP = subProg(p, 0.58, 0.76);
    const tilakQ = easeOutBack(tilakP);
    const tilakDropY = tilakP > 0 ? (1 - easeOutElastic(tilakP)) * -28 : 0;
    const rippleP = subProg(p, 0.64, 0.86);
    const swP = subProg(p, 0.72, 0.90);

    drawButterflyBrushCrest(ctx, {
      palette,
      brushProg: brushQ,
      upperWingProg: upperQ,
      lowerWingProg: lowerQ,
      haloProg: haloQ,
      tilakProg: tilakQ,
      wingSpread: flutter,
      tilakDropY,
      rippleProg: rippleP,
      shimmerSweep: (swP > 0 && swP < 1) ? swP : -1
    });

    // Secondary outer golden ripple ring for Tilak drop
    if (rippleP > 0.14 && rippleP < 0.99) {
      const r2 = (rippleP - 0.14) / 0.86;
      ctx.save();
      ctx.strokeStyle = palette.goldLight || palette.gold;
      ctx.globalAlpha = (1 - r2) * 0.48;
      ctx.lineWidth = 1.2 * (1 - r2 * 0.5);
      ctx.beginPath();
      ctx.arc(200, 79, 8 + r2 * 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Gold dust motes drifting from butterfly wingtips during Stage 3 & 4
    const dustP = subProg(p, 0.42, 0.80);
    if (dustP > 0 && dustP < 1) {
      const dustAlpha = Math.sin(Math.PI * dustP) * 0.85;
      const motes = [
        [-1, -18, -22], [-1, -34, -8], [-1, -24, 14],
        [1, -18, -22],  [1, -34, -8],  [1, -24, 14]
      ];
      motes.forEach(([side, dx, dy], idx) => {
        const mx = 200 + side * (82 + Math.abs(dx) * dustP);
        const my = 114 + dy * dustP;
        const mr = (2.2 - (idx % 3) * 0.5) * Math.sin(Math.PI * dustP);
        if (mr > 0.1) {
          ctx.save();
          ctx.globalAlpha = dustAlpha;
          ctx.fillStyle = palette.goldLight || palette.gold;
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });
    }

    // Stage 1: Brush tip sparkle burst
    const initSpkQ = subProg(p, 0.08, 0.24);
    if (initSpkQ > 0 && initSpkQ < 1) {
      const spkEnv = Math.sin(Math.PI * initSpkQ);
      xSparkle(ctx, palette, 200, 102, 18 * spkEnv, spkEnv);
    }
    ctx.restore();
    return;
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Step 6: Soft Bloom (gentle scale breath & luminous halo at the finale)
  const bloomP = easeOutBack(subProg(p, 0.84, 1.0));
  const bloomScale = p > 0.84 ? (0.955 + 0.045 * bloomP) : 1;

  ctx.save();
  if (p > 0.84) {
    ctx.translate(200, 165);
    ctx.scale(bloomScale, bloomScale);
    ctx.translate(-200, -165);
  }

  // Ambient golden glow during Royal Shimmer & Soft Bloom (Steps 5 & 6)
  const glowAmt = Math.sin(Math.PI * subProg(p, 0.72, 1.0));
  if (glowAmt > 0.01) {
    const rg = ctx.createRadialGradient(200, 165, 6, 200, 165, 130);
    rg.addColorStop(0, `rgba(212,175,55,${(0.28 * glowAmt).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-100, -100, 600, 600);
  }

  // Step 1: (Golden Construction) M letter pen trace & sparkle of Tilak effect (0.00 -> 0.22)
  const mq = subProg(p, 0.0, 0.16);
  const wk = xEaseInOut(subProg(p, 0.12, 0.22));
  const mLw = xLerp(1.5, 4.5, wk);
  if (mq >= 1) {
    xMStatic(ctx, palette, mLw);
  } else if (mq > 0) {
    const head = drawStyledM(ctx, palette, xEaseInOut(mq), mLw, false, state.mStyle);
    xPenGlow(ctx, palette, head, 1);
  }

  const initSpkQ = subProg(p, 0.08, 0.24);
  if (initSpkQ > 0 && initSpkQ < 1) {
    const spkEnv = Math.sin(Math.PI * initSpkQ);
    xSparkle(ctx, palette, 200, 124, 18 * spkEnv, spkEnv);
  }

  // Step 2: (Petal Cascade) 3 Small Yellow/Gold petals (innerC, innerL, innerR) (0.20 -> 0.44)
  const petalLandingGlow = Math.sin(Math.PI * subProg(p, 0.26, 0.46));
  if (petalLandingGlow > 0.01) {
    const pg = ctx.createRadialGradient(200, 178, 0, 200, 178, 120);
    pg.addColorStop(0, `rgba(212,175,55,${(0.24 * petalLandingGlow).toFixed(3)})`);
    pg.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.fillStyle = pg;
    ctx.fillRect(-200, -200, 800, 800);
  }

  const goldFlights = {
    innerC: { dx: 0,    dy: 170,  rot: 0.7,  s0: 0.3, delay: 0.20, dur: 0.20 },
    innerL: { dx: -120, dy: -150, rot: -2.2, s0: 0.3, delay: 0.23, dur: 0.20 },
    innerR: { dx: 120,  dy: -150, rot: 2.2,  s0: 0.3, delay: 0.26, dur: 0.20 }
  };
  ['innerC', 'innerL', 'innerR'].forEach(key => {
    const def = X_PETALS[key], f = goldFlights[key];
    const q = subProg(p, f.delay, f.delay + f.dur);
    if (q <= 0) return;
    const drawP = (qq, a) => {
      const k = 1 - easeOutBack(qq);
      const sc = xLerp(f.s0, 1, easeOutCubic(qq));
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(def.pivot[0] + f.dx * k, def.pivot[1] + f.dy * k);
      ctx.rotate(f.rot * k);
      ctx.scale(sc, sc);
      ctx.translate(-def.pivot[0], -def.pivot[1]);
      ctx.strokeStyle = palette.gold;
      ctx.lineWidth = def.lw;
      xPetalPath(ctx, def);
      ctx.stroke();
      ctx.restore();
    };
    if (q < 1) {
      [0.07, 0.14].forEach((d, i) => { if (q - d > 0) drawP(q - d, 0.16 / (i + 1)); });
    }
    drawP(q, clamp01(q * 4));
  });

  // Step 3: (Organic Lotus Bounce) 2 Big White/Ivory petals spring outward along arcs (0.42 -> 0.62)
  const outerP = subProg(p, 0.42, 0.62);
  if (outerP > 0.01) {
    ctx.save();
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 4.5;
    const s = clamp01(easeOutBack(outerP));
    const spreadAngle = Math.sin(outerP * Math.PI) * 0.55 * 0.38;

    const outerFill = hexToRgba(palette.ink, palette.isLight ? 0.08 : 0.12);

    // Left outer petal
    ctx.save();
    ctx.translate(200, 198);
    ctx.rotate(-spreadAngle);
    ctx.scale(0.84 + 0.16 * s, s);
    ctx.translate(-200, -198);
    ctx.beginPath();
    ctx.moveTo(200, 198);
    ctx.quadraticCurveTo(152, 198, 124, 172);
    ctx.quadraticCurveTo(146, 166, 162, 176);
    ctx.quadraticCurveTo(170, 192, 200, 198);
    ctx.closePath();
    if (outerFill) { ctx.fillStyle = outerFill; ctx.fill(); }
    ctx.stroke();
    ctx.restore();

    // Right outer petal
    ctx.save();
    ctx.translate(200, 198);
    ctx.rotate(spreadAngle);
    ctx.scale(0.84 + 0.16 * s, s);
    ctx.translate(-200, -198);
    ctx.beginPath();
    ctx.moveTo(200, 198);
    ctx.quadraticCurveTo(248, 198, 276, 172);
    ctx.quadraticCurveTo(254, 166, 238, 176);
    ctx.quadraticCurveTo(230, 192, 200, 198);
    ctx.closePath();
    if (outerFill) { ctx.fillStyle = outerFill; ctx.fill(); }
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // Step 4: (Organic Lotus Bounce) Tilak drop & expanding golden ripple ring (0.60 -> 0.78)
  const tDrop = subProg(p, 0.60, 0.76);
  if (tDrop > 0) {
    const tScale = easeOutBack(tDrop);
    const tDropY = (1 - easeOutElastic(tDrop)) * -26;
    xTilak(ctx, palette, tDropY, tScale, clamp01(tDrop * 5));
  }
  const rippleP = subProg(p, 0.66, 0.84);
  if (rippleP > 0.01 && rippleP < 0.99) {
    ctx.save();
    ctx.strokeStyle = palette.gold;
    ctx.globalAlpha = (1 - rippleP) * 0.74;
    ctx.lineWidth = 1.7 * (1 - rippleP * 0.45);
    ctx.beginPath();
    ctx.arc(200, 124, 6 + rippleP * 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Step 5: Royal Shimmer (glow) — Metallic specular light sweep across the emblem (0.74 -> 0.90)
  const sw = subProg(p, 0.74, 0.90);
  if (sw > 0 && sw < 1) {
    const sx = xLerp(90, 310, xEaseInOut(sw));
    const g = ctx.createLinearGradient(sx - 22, 150, sx + 22, 170);
    const gc = palette.isLight ? '236,205,110' : '255,246,214';
    g.addColorStop(0, `rgba(${gc},0)`);
    g.addColorStop(0.5, `rgba(${gc},0.92)`);
    g.addColorStop(1, `rgba(${gc},0)`);
    ctx.save();
    ctx.strokeStyle = g;
    Object.keys(X_PETALS).forEach(key => {
      ctx.lineWidth = X_PETALS[key].lw;
      xPetalPath(ctx, X_PETALS[key]);
      ctx.stroke();
    });
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(M_POINTS[0].x, M_POINTS[0].y);
    for (let i = 1; i < M_POINTS.length; i++) ctx.lineTo(M_POINTS[i].x, M_POINTS[i].y);
    ctx.stroke();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(200, 114);
    ctx.quadraticCurveTo(209, 124, 200, 134);
    ctx.quadraticCurveTo(191, 124, 200, 114);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function xGrandText(ctx, palette, p) {
  // Step 6: Soft Bloom typography entrance (0.84 -> 1.00)
  const tp = easeOutCubic(subProg(p, 0.84, 1.0));
  if (tp <= 0.01) return;
  drawVerticalStackText(ctx, palette, tp);
}

/* ---------------- shared scene wrapper (all three lockups) ---------------- */
export function renderExtraMotion(ctx: CanvasRenderingContext2D, opts: RenderSceneOpts) {
  const { themeKey, lockup, motion, progress, drawBg, skipBgFill } = opts;
  const palette = THEMES[themeKey || 'maroon'] || THEMES.maroon;
  const p = clamp01(progress);

  ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
  const fillBg = drawBg ? palette.bg : null;
  if (fillBg && !skipBgFill) {
    ctx.fillStyle = fillBg;
    ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
    const radGrad = ctx.createRadialGradient(200, 170, 15, 200, 195, 225);
    radGrad.addColorStop(0, palette.isLight ? '#FFFFFF' : (palette.bgGlow || fillBg));
    radGrad.addColorStop(1, fillBg);
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
  }

  const emblem = motion === 'cascade'
    ? drawCascadeEmblem
    : motion === 'construct'
      ? drawConstructEmblem
      : drawGrandEmblem;
  const verticalText = motion === 'cascade'
    ? xCascadeText
    : motion === 'construct'
      ? xConstructText
      : xGrandText;

  ctx.save();
  if (lockup === 'vertical') {
    emblem(ctx, palette, p);
    verticalText(ctx, palette, p);
    if (motion === 'grand') {
      const frameProg = easeOutCubic(subProg(p, 0.78, 1.0));
      if (frameProg > 0.01) {
        const pad = 16;
        const size = LOGICAL_SIZE - pad * 2;
        const half = size / 2;
        const perim = size * 2;
        const drawn = perim * frameProg;
        ctx.save();
        ctx.strokeStyle = hexToRgba(palette.gold, 0.42 * frameProg);
        ctx.lineWidth = 1;
        // Symmetrical left & right hairline trace from top-center to bottom-center
        for (const dir of [-1, 1]) {
          let rem = drawn;
          ctx.beginPath();
          ctx.moveTo(LOGICAL_SIZE / 2, pad);
          const topSeg = Math.min(rem, half);
          ctx.lineTo(LOGICAL_SIZE / 2 + dir * topSeg, pad);
          rem -= topSeg;
          if (rem > 0) {
            const sideSeg = Math.min(rem, size);
            ctx.lineTo(LOGICAL_SIZE / 2 + dir * half, pad + sideSeg);
            rem -= sideSeg;
          }
          if (rem > 0) {
            const botSeg = Math.min(rem, half);
            ctx.lineTo(LOGICAL_SIZE / 2 + dir * (half - botSeg), pad + size);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  } else if (lockup === 'horizontal') {
    ctx.font = "600 24px 'Cinzel', Georgia, serif";
    const mainW = measureSpacedText(ctx, "MALAR'S", 5.0);
    ctx.font = "500 8.8px 'Montserrat', sans-serif";
    const subW = measureSpacedText(ctx, 'MAKEOVER • STUDIO', 2.6);
    const textBlockW = Math.max(mainW, subW);
    const iconScale = 0.74;
    const iconVisualW = 152 * iconScale;
    const totalW = iconVisualW + 14 + 16 + textBlockW;
    const startX = (LOGICAL_SIZE - totalW) / 2;
    const midY = 200;
    const dividerX = startX + iconVisualW + 14;
    const textStartX = dividerX + 16;

    ctx.save();
    ctx.translate(startX + iconVisualW / 2, midY);
    ctx.scale(iconScale, iconScale);
    ctx.translate(-200, -156);
    emblem(ctx, palette, p);
    ctx.restore();

    const tp = easeOutCubic(subProg(p, 0.84, 1.0));
    if (tp > 0.01) {
      const slideX = (1 - tp) * 8;
      ctx.save();
      ctx.textBaseline = 'alphabetic';
      ctx.globalAlpha = tp * 0.7;
      ctx.strokeStyle = palette.gold;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(dividerX, midY - 24);
      ctx.lineTo(dividerX, midY + 24);
      ctx.stroke();
      ctx.globalAlpha = tp;
      ctx.fillStyle = palette.ink;
      ctx.font = "600 24px 'Cinzel', Georgia, serif";
      drawSpacedLeft(ctx, "MALAR'S", textStartX + slideX, midY - 3, 5.0);
      ctx.strokeStyle = palette.gold;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(textStartX + slideX, midY + 6);
      ctx.lineTo(textStartX + slideX + textBlockW * tp, midY + 6);
      ctx.stroke();
      ctx.fillStyle = palette.goldText || palette.gold;
      ctx.font = "500 8.8px 'Montserrat', sans-serif";
      drawSpacedLeft(ctx, 'MAKEOVER • STUDIO', textStartX + slideX, midY + 21, 2.6);
      ctx.restore();
    }
  } else {
    ctx.translate(200, 200);
    ctx.scale(1.45, 1.45);
    ctx.translate(-200, -156);
    emblem(ctx, palette, p);
  }
  ctx.restore();

  return { bg: fillBg, palette };
}


