import { ButterflyCrestOpts, EmblemDrawOpts, EmblemStyle, Point2D, ThemePalette } from './types';
import { M_POINTS, hexToRgba, state } from './themes';
import { clamp01, drawSpacedCentered, drawSpacedLeft, measureSpacedText } from './utils';

export function getMPathPoints(mStyle?: EmblemStyle): Point2D[] {
  if (mStyle === 'lotus') {
    const pts: Point2D[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      pts.push({
        x: u*u*158 + 2*u*t*155 + t*t*164,
        y: u*u*176 + 2*u*t*140 + t*t*112
      });
    }
    for (let i = 1; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      pts.push({
        x: u*u*164 + 2*u*t*184 + t*t*200,
        y: u*u*112 + 2*u*t*122 + t*t*146
      });
    }
    for (let i = 1; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      pts.push({
        x: u*u*200 + 2*u*t*216 + t*t*236,
        y: u*u*146 + 2*u*t*122 + t*t*112
      });
    }
    for (let i = 1; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      pts.push({
        x: u*u*236 + 2*u*t*245 + t*t*242,
        y: u*u*112 + 2*u*t*140 + t*t*176
      });
    }
    return pts;
  }
  return M_POINTS;
}

export function drawStyledM(ctx: CanvasRenderingContext2D, palette: ThemePalette, mProg: number, lw: number, sketchMode?: boolean, mStyle?: EmblemStyle) {
  const style = mStyle || state.mStyle || 'editorial';
  const p = clamp01(mProg);
  if (p <= 0.01) return null;

  ctx.save();
  ctx.strokeStyle = palette.ink;
  ctx.fillStyle = palette.ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (sketchMode) ctx.setLineDash([5, 2]);

  if (style === 'editorial' && !sketchMode) {
    const scaleRatio = lw / 4.5;
    const thinW = 2.6 * scaleRatio;
    const thickW = 5.4 * scaleRatio;
    let head: number[] | null = null;

    const s1 = clamp01(p / 0.28);
    if (s1 > 0) {
      const y1 = 176 + (111 - 176) * s1;
      ctx.lineWidth = thinW * 1.15;
      ctx.beginPath();
      ctx.moveTo(162, 176);
      ctx.lineTo(162, y1);
      ctx.stroke();
      head = [162, y1];
    }

    const s2 = clamp01((p - 0.28) / 0.26);
    if (s2 > 0) {
      const x2 = 162 + (200 - 162) * s2;
      const y2 = 111 + (147 - 111) * s2;
      ctx.lineWidth = thickW;
      ctx.beginPath();
      ctx.moveTo(162, 111);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      head = [x2, y2];
    }

    const s3 = clamp01((p - 0.54) / 0.22);
    if (s3 > 0) {
      const x3 = 200 + (238 - 200) * s3;
      const y3 = 147 + (111 - 147) * s3;
      ctx.lineWidth = thinW;
      ctx.beginPath();
      ctx.moveTo(200, 147);
      ctx.lineTo(x3, y3);
      ctx.stroke();
      head = [x3, y3];
    }

    const s4 = clamp01((p - 0.76) / 0.24);
    if (s4 > 0) {
      const y4 = 111 + (176 - 111) * s4;
      ctx.lineWidth = thickW;
      ctx.beginPath();
      ctx.moveTo(238, 111);
      ctx.lineTo(238, y4);
      ctx.stroke();
      head = [238, y4];
    }

    const serifP = clamp01((p - 0.85) / 0.15);
    if (serifP > 0.01) {
      ctx.lineWidth = 1.8 * scaleRatio;
      const sw = 5.5 * serifP;
      ctx.beginPath();
      ctx.moveTo(162 - sw, 111); ctx.lineTo(162 + sw * 0.7, 111);
      ctx.moveTo(238 - sw * 0.7, 111); ctx.lineTo(238 + sw, 111);
      ctx.moveTo(162 - sw * 0.85, 176); ctx.lineTo(162 + sw * 0.85, 176);
      ctx.moveTo(238 - sw * 0.85, 176); ctx.lineTo(238 + sw * 0.85, 176);
      ctx.stroke();
    }

    ctx.restore();
    return head;
  }

  const pts = getMPathPoints(style);
  ctx.lineWidth = lw;
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segs.push(d);
    total += d;
  }
  let rem = total * p;
  let head = [pts[0].x, pts[0].y];
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < segs.length; i++) {
    if (rem <= 0) break;
    if (rem >= segs[i]) {
      ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
      rem -= segs[i];
      head = [pts[i + 1].x, pts[i + 1].y];
    } else {
      const r = rem / segs[i];
      head = [
        pts[i].x + (pts[i + 1].x - pts[i].x) * r,
        pts[i].y + (pts[i + 1].y - pts[i].y) * r
      ];
      ctx.lineTo(head[0], head[1]);
      rem = 0;
    }
  }
  ctx.stroke();
  ctx.restore();
  return head;
}

export function drawButterflyBrushCrest(ctx: CanvasRenderingContext2D, opts: ButterflyCrestOpts) {
  const {
    palette,
    brushProg = 1,
    upperWingProg = 1,
    lowerWingProg = 1,
    haloProg = 1,
    tilakProg = 1,
    wingSpread = 0,
    tilakDropY = 0,
    rippleProg = 0,
    sketchMode = false,
    shimmerSweep = -1
  } = opts;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (sketchMode) ctx.setLineDash([4, 2]);

  // Tilak ripple
  if (rippleProg > 0.01 && rippleProg < 0.99) {
    ctx.save();
    ctx.strokeStyle = palette.gold;
    ctx.globalAlpha = (1 - rippleProg) * 0.72;
    ctx.lineWidth = 1.6 * (1 - rippleProg * 0.45);
    ctx.beginPath();
    ctx.arc(200, 87, 6 + rippleProg * 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 1. Pedestal Bead (center bottom gold dot below needle V tip)
  if (haloProg > 0.01 && !sketchMode) {
    const hp = clamp01(haloProg);
    ctx.save();
    ctx.globalAlpha *= hp;
    ctx.fillStyle = palette.gold;
    ctx.beginPath();
    ctx.arc(200, 208, 2.8 * hp, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Upper Ivory Haute-Couture Ribbon 'M'-Wings + Razor-Sharp Center Needle V (R1-B)
  if (upperWingProg > 0.01) {
    const s = clamp01(upperWingProg);
    const ang = wingSpread * 0.28;

    const drawUpperRibbon = (sign) => {
      ctx.save();
      ctx.translate(200, 152);
      ctx.rotate(sign * ang);
      ctx.scale(0.76 + 0.24 * s, s);
      ctx.translate(-200, -152);
      ctx.beginPath();
      if (sign < 0) {
        ctx.moveTo(200, 165);
        ctx.bezierCurveTo(185, 130, 158, 106, 120, 100);
        ctx.bezierCurveTo(118, 122, 130, 144, 158, 148);
        ctx.bezierCurveTo(134, 140, 125, 125, 127, 109);
        ctx.bezierCurveTo(158, 114, 182, 136, 197, 176);
        ctx.lineTo(200, 198);
      } else {
        ctx.moveTo(200, 165);
        ctx.bezierCurveTo(215, 130, 242, 106, 280, 100);
        ctx.bezierCurveTo(282, 122, 270, 144, 242, 148);
        ctx.bezierCurveTo(266, 140, 275, 125, 273, 109);
        ctx.bezierCurveTo(242, 114, 218, 136, 203, 176);
        ctx.lineTo(200, 198);
      }
      ctx.closePath();
      if (sketchMode) {
        ctx.strokeStyle = palette.ink;
        ctx.lineWidth = 2.0;
        ctx.stroke();
      } else {
        ctx.fillStyle = palette.ink;
        ctx.fill();
      }
      ctx.restore();
    };
    drawUpperRibbon(-1);
    drawUpperRibbon(1);
  }

  // 3. Slender Imperial Gold Inner 'M' S-Veins & Slim Teardrop Hindwings (R1-B)
  if (lowerWingProg > 0.01) {
    const s = clamp01(lowerWingProg);
    const ang = wingSpread * 0.22;

    const drawLowerRibbon = (sign) => {
      ctx.save();
      ctx.translate(200, 164);
      ctx.rotate(-sign * ang);
      ctx.scale(0.80 + 0.20 * s, s);
      ctx.translate(-200, -164);
      ctx.beginPath();
      if (sign < 0) {
        ctx.moveTo(136, 119);
        ctx.bezierCurveTo(168, 129, 183, 151, 179, 175);
        ctx.bezierCurveTo(175, 191, 165, 199, 150, 202);
        ctx.bezierCurveTo(142, 183, 146, 163, 162, 153);
        ctx.bezierCurveTo(151, 163, 148, 179, 154, 193);
        ctx.bezierCurveTo(167, 190, 173, 181, 174, 169);
        ctx.bezierCurveTo(175, 150, 161, 132, 136, 119);
      } else {
        ctx.moveTo(264, 119);
        ctx.bezierCurveTo(232, 129, 217, 151, 221, 175);
        ctx.bezierCurveTo(225, 191, 235, 199, 250, 202);
        ctx.bezierCurveTo(258, 183, 254, 163, 238, 153);
        ctx.bezierCurveTo(249, 163, 252, 179, 246, 193);
        ctx.bezierCurveTo(233, 190, 227, 181, 226, 169);
        ctx.bezierCurveTo(225, 150, 239, 132, 264, 119);
      }
      ctx.closePath();
      if (sketchMode) {
        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        ctx.fillStyle = palette.gold;
        ctx.fill();
      }
      ctx.restore();
    };
    drawLowerRibbon(-1);
    drawLowerRibbon(1);
  }

  // 4 & 5. Fine Haute-Couture Whisper Taper Antennae (2B)
  const antProg = Math.max(tilakProg, brushProg * 0.01);
  if (antProg > 0.01) {
    const s = clamp01(tilakProg);
    const drawAntenna = (sign) => {
      ctx.save();
      ctx.translate(200, 133 + tilakDropY);
      ctx.scale(s, s);
      ctx.translate(-200, -133);
      ctx.beginPath();
      if (sign < 0) {
        ctx.moveTo(197, 133);
        ctx.bezierCurveTo(195, 113, 189, 96, 178, 83);
        ctx.bezierCurveTo(176, 80, 172, 81, 173, 84);
        ctx.bezierCurveTo(178, 94, 190, 110, 197, 133);
      } else {
        ctx.moveTo(203, 133);
        ctx.bezierCurveTo(205, 113, 211, 96, 222, 83);
        ctx.bezierCurveTo(224, 80, 228, 81, 227, 84);
        ctx.bezierCurveTo(222, 94, 210, 110, 203, 133);
      }
      ctx.closePath();
      if (sketchMode) {
        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else {
        ctx.fillStyle = palette.gold;
        ctx.fill();
      }
      ctx.restore();
    };
    drawAntenna(-1);
    drawAntenna(1);
  }

  // 6. Specular Shimmer Sweep
  if (shimmerSweep >= -0.4 && shimmerSweep <= 1.4) {
    ctx.save();
    const sx = 110 + shimmerSweep * 180;
    const gc = palette.isLight ? '236, 205, 110' : '255, 246, 214';
    const grad = ctx.createLinearGradient(sx - 24, 100, sx + 24, 198);
    grad.addColorStop(0, `rgba(${gc}, 0)`);
    grad.addColorStop(0.5, `rgba(${gc}, 0.88)`);
    grad.addColorStop(1, `rgba(${gc}, 0)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(200, 165);
    ctx.bezierCurveTo(185, 130, 158, 106, 120, 100);
    ctx.bezierCurveTo(118, 122, 130, 144, 158, 148);
    ctx.bezierCurveTo(134, 140, 125, 125, 127, 109);
    ctx.bezierCurveTo(158, 114, 182, 136, 197, 176);
    ctx.lineTo(200, 198);
    ctx.lineTo(203, 176);
    ctx.bezierCurveTo(218, 136, 242, 114, 273, 109);
    ctx.bezierCurveTo(275, 125, 266, 140, 242, 148);
    ctx.bezierCurveTo(270, 144, 282, 122, 280, 100);
    ctx.bezierCurveTo(242, 106, 215, 130, 200, 165);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function drawEmblemGeometry(ctx: CanvasRenderingContext2D, opts: EmblemDrawOpts) {
  const {
    palette,
    mProg = 1,
    outerLotusProg = 1,
    innerLotusProg = 1,
    tilakProg = 1,
    petalSpread = 0,
    tilakDropY = 0,
    rippleProg = 0,
    sketchMode = false,
    bevelFlash = 0,
    shimmerSweep = -1
  } = opts;

  if (state.mStyle === 'crest') {
    return drawButterflyBrushCrest(ctx, {
      palette,
      brushProg: mProg,
      upperWingProg: outerLotusProg,
      lowerWingProg: innerLotusProg,
      haloProg: Math.max(outerLotusProg, innerLotusProg),
      tilakProg,
      wingSpread: petalSpread,
      tilakDropY,
      rippleProg,
      sketchMode,
      shimmerSweep
    });
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (rippleProg > 0.01 && rippleProg < 0.99) {
    ctx.save();
    ctx.strokeStyle = palette.gold;
    ctx.globalAlpha = (1 - rippleProg) * 0.65;
    ctx.lineWidth = 1.6 * (1 - rippleProg * 0.5);
    ctx.beginPath();
    ctx.arc(200, 124, 6 + rippleProg * 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (bevelFlash > 0.01) {
    ctx.save();
    ctx.translate(4.5 * bevelFlash, 4.5 * bevelFlash);
    ctx.globalAlpha = bevelFlash * 0.65;
    ctx.strokeStyle = palette.goldLight || palette.gold;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(M_POINTS[0].x, M_POINTS[0].y);
    for (let i = 1; i < M_POINTS.length; i++) ctx.lineTo(M_POINTS[i].x, M_POINTS[i].y);
    ctx.stroke();
    ctx.restore();
  }

  // 1. OUTER 2 CRADLING LOTUS PETALS (OPTION 3: MERGED NON-CROSSING GEOMETRY + SOFT TRANSLUCENT INK FILL)
  if (outerLotusProg > 0.01) {
    ctx.save();
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = sketchMode ? 2.4 : 4.0;
    if (sketchMode) ctx.setLineDash([4, 2]);

    const s = clamp01(outerLotusProg);
    const spreadAngle = petalSpread * 0.38;
    const outerFill = hexToRgba(palette.ink, sketchMode ? 0 : (palette.isLight ? 0.08 : 0.12));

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
    if (outerFill && !sketchMode) {
      ctx.fillStyle = outerFill;
      ctx.fill();
    }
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
    if (outerFill && !sketchMode) {
      ctx.fillStyle = outerFill;
      ctx.fill();
    }
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // 2. "M" MONOGRAM
  if (mProg > 0.01) {
    drawStyledM(ctx, palette, mProg, sketchMode ? 2.4 : 4.5, sketchMode, state.mStyle);
  }

  // 3. INNER 3 UPRIGHT IMPERIAL GOLD LOTUS PETALS (OPTION 3: LAYERED TRANSLUCENT FILLS)
  if (innerLotusProg > 0.01) {
    ctx.save();
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = sketchMode ? 2.2 : 3.8;
    if (sketchMode) ctx.setLineDash([4, 2]);

    const s = clamp01(innerLotusProg);
    const innerSpread = petalSpread * 0.28;
    const goldFillSide = hexToRgba(palette.gold, sketchMode ? 0 : 0.18);
    const goldFillCenter = hexToRgba(palette.gold, sketchMode ? 0 : 0.25);

    // Center upright petal
    ctx.save();
    ctx.translate(200, 196);
    ctx.scale(0.82 + 0.18 * s, s);
    ctx.translate(-200, -196);
    ctx.beginPath();
    ctx.moveTo(200, 196);
    ctx.quadraticCurveTo(188, 174, 200, 154);
    ctx.quadraticCurveTo(212, 174, 200, 196);
    ctx.closePath();
    if (goldFillCenter && !sketchMode) {
      ctx.fillStyle = goldFillCenter;
      ctx.fill();
    }
    ctx.lineWidth = sketchMode ? 2.2 : 4.0;
    ctx.stroke();
    ctx.restore();

    // Left inner petal
    ctx.save();
    ctx.translate(200, 196);
    ctx.rotate(-innerSpread);
    ctx.scale(0.82 + 0.18 * s, s);
    ctx.translate(-200, -196);
    ctx.beginPath();
    ctx.moveTo(200, 196);
    ctx.quadraticCurveTo(174, 186, 174, 164);
    ctx.quadraticCurveTo(193, 170, 200, 196);
    ctx.closePath();
    if (goldFillSide && !sketchMode) {
      ctx.fillStyle = goldFillSide;
      ctx.fill();
    }
    ctx.stroke();
    ctx.restore();

    // Right inner petal
    ctx.save();
    ctx.translate(200, 196);
    ctx.rotate(innerSpread);
    ctx.scale(0.82 + 0.18 * s, s);
    ctx.translate(-200, -196);
    ctx.beginPath();
    ctx.moveTo(200, 196);
    ctx.quadraticCurveTo(226, 186, 226, 164);
    ctx.quadraticCurveTo(207, 170, 200, 196);
    ctx.closePath();
    if (goldFillSide && !sketchMode) {
      ctx.fillStyle = goldFillSide;
      ctx.fill();
    }
    ctx.stroke();
    ctx.restore();

    // Delicate gold pedestal bead at base node
    if (!sketchMode) {
      ctx.fillStyle = palette.goldLight || palette.gold;
      ctx.beginPath();
      ctx.arc(200, 198, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 4. IMPERIAL GOLD TILAK JEWEL
  if (tilakProg > 0.01) {
    ctx.save();
    const s = clamp01(tilakProg);
    ctx.translate(200, 124 + tilakDropY);
    ctx.scale(s, s);
    ctx.translate(-200, -124);

    if (sketchMode) {
      ctx.strokeStyle = palette.gold;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(200, 114);
      ctx.quadraticCurveTo(209, 124, 200, 134);
      ctx.quadraticCurveTo(191, 124, 200, 114);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.fillStyle = palette.gold;
      ctx.beginPath();
      ctx.moveTo(200, 114);
      ctx.quadraticCurveTo(209, 124, 200, 134);
      ctx.quadraticCurveTo(191, 124, 200, 114);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. SPECULAR GOLD SHIMMER SWEEP
  if (shimmerSweep >= -0.4 && shimmerSweep <= 1.4) {
    ctx.save();
    const sx = 110 + shimmerSweep * 180;
    const gc = palette.isLight ? '236, 205, 110' : '255, 246, 214';
    const grad = ctx.createLinearGradient(sx - 24, 145, sx + 24, 175);
    grad.addColorStop(0, `rgba(${gc}, 0)`);
    grad.addColorStop(0.5, `rgba(${gc}, 0.85)`);
    grad.addColorStop(1, `rgba(${gc}, 0)`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(200, 198); ctx.quadraticCurveTo(152, 198, 124, 172); ctx.quadraticCurveTo(146, 166, 162, 176); ctx.quadraticCurveTo(170, 192, 200, 198);
    ctx.moveTo(200, 198); ctx.quadraticCurveTo(248, 198, 276, 172); ctx.quadraticCurveTo(254, 166, 238, 176); ctx.quadraticCurveTo(230, 192, 200, 198);
    ctx.moveTo(M_POINTS[0].x, M_POINTS[0].y);
    for (let i = 1; i < M_POINTS.length; i++) ctx.lineTo(M_POINTS[i].x, M_POINTS[i].y);
    ctx.stroke();

    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(200, 196); ctx.quadraticCurveTo(188, 174, 200, 154); ctx.quadraticCurveTo(212, 174, 200, 196);
    ctx.moveTo(200, 196); ctx.quadraticCurveTo(174, 186, 174, 164); ctx.quadraticCurveTo(193, 170, 200, 196);
    ctx.moveTo(200, 196); ctx.quadraticCurveTo(226, 186, 226, 164); ctx.quadraticCurveTo(207, 170, 200, 196);
    ctx.stroke();

    ctx.fillStyle = grad;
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



export function drawVerticalStackText(ctx: CanvasRenderingContext2D, palette: ThemePalette, textProg: number) {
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

  // Two delicate 5-petal blossoms perched over the first "A" in MALAR'S
  const drawCanvasFlower = (cx: number, cy: number, radius: number, rotDeg: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotDeg * Math.PI) / 180);
    const petalFill = palette.isLight ? (palette.gold || '#D4AF37') : '#D4AF37';
    const petalStroke = palette.isLight ? (palette.ink || '#4A0E17') : '#4A0E17';
    ctx.fillStyle = petalFill;
    ctx.strokeStyle = petalStroke;
    ctx.lineWidth = 0.65;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(
        Math.cos(a) * radius * 0.56,
        Math.sin(a) * radius * 0.56,
        radius * 0.48,
        radius * 0.34,
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = petalStroke;
    ctx.fill();
    ctx.restore();
  };
  drawCanvasFlower(159.5, 236.2 + liftY, 4.1, -18);
  drawCanvasFlower(164.4, 243.4 + liftY, 3.4, 14);

  ctx.fillStyle = palette.goldText || palette.gold;
  ctx.font = "500 9.8px 'Montserrat', sans-serif";
  drawSpacedCentered(ctx, "MAKEOVER • STUDIO", 200, 280 + liftY, 3.3);

  ctx.restore();
}
