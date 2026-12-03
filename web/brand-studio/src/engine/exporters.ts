import { LockupMode, OutlineFontDef, ThemeKey, ThemePalette } from './types';
import { LOGICAL_SIZE, MOTION_LABELS, M_POINTS, THEMES, state } from './themes';
import { clamp01, showToast } from './utils';
import { renderBrandScene } from './motion-engine';

export function triggerFileDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const OUTLINE_FONTS: Record<string, OutlineFontDef> = {"cinzel":{"upm":1000,"g":{"'":{"a":190,"d":"M54 700 149 714Q150 695 145.5 664Q141 633 129.5 600.5Q118 568 97.5 540.5Q77 513 45 500L33 505Q46 549 51.5 579Q57 609 57.5 636.5Q58 664 54 700Z"},"A":{"a":715,"d":"M356 718 645 68Q660 38 683 25Q707 10 730 10H738V0H451V10H460Q479 10 494 27Q508 42 499 70L444 212H197L141 73Q133 53 138 39Q143 25 155 17.5Q167 10 179 10H188V0H-22V10H-13Q10 10 35 25Q56 37 71 65L302 596Q304 600 310.5 615.5Q317 631 325.5 651Q334 671 340 689.5Q346 708 347 718ZM323 521 213 250H429Z"},"L":{"a":598,"d":"M582 190 532 0H48V10H61Q87 10 105.5 28.5Q124 47 125 73V627Q124 653 105.5 671.5Q87 690 61 690H48V700H324V690H311Q285 690 266.5 671.5Q248 653 247 627V39H381Q432 39 469 57.5Q506 76 531 110.5Q556 145 572 190Z"},"M":{"a":946,"d":"M767 714H776L859 73Q864 43 884.5 26.5Q905 10 932 10H948V0H675V9H690Q707 9 718 22.5Q729 36 729 52V57L688 456L493 90L484 73Q475 55 466 30Q457 5 456 -18H446L190 453L149 57V52Q149 36 160.5 22.5Q172 9 188 9H203V0H-1V10H15Q42 10 63 26.5Q84 43 88 73L168 714H178L477 176Z"},"R":{"a":724,"d":"M127 73V627Q126 653 107.5 671.5Q89 690 63 690H50V700H369Q414 700 454.5 689Q495 678 526 655Q557 632 574.5 596.5Q592 561 592 512Q592 468 573 425Q554 382 517 353.5Q480 325 426 321Q453 312 477.5 287.5Q502 263 518 239Q519 238 530.5 220.5Q542 203 559 178Q576 153 594.5 128Q613 103 627 86Q649 60 667.5 43.5Q686 27 707 18.5Q728 10 755 10V0H672Q620 0 579.5 11Q539 22 509 44Q479 66 457 99Q451 108 440 126.5Q429 145 416 168Q403 191 390.5 212.5Q378 234 369.5 251Q361 268 358 275Q342 304 323 322Q304 340 282 342V352Q284 352 295 351.5Q306 351 320 352Q347 353 374.5 362Q402 371 424 395.5Q446 420 456 464Q458 473 460 487Q462 501 461 516Q458 586 425 622Q392 658 341 660Q322 661 301 660.5Q280 660 265 660H249V73Q249 47 268 28.5Q287 10 313 10H325V0H50V10H63Q89 10 107.5 28.5Q126 47 127 73Z"},"S":{"a":544,"d":"M268 714Q287 714 313 712Q339 710 366 707Q375 705 384 704H443L442 683H441L434 565H424Q424 616 387.5 646Q351 676 293 676Q235 676 200.5 646Q166 616 165 573Q163 548 179.5 524.5Q196 501 224 481L417 338Q458 311 477 272.5Q496 234 494 186Q491 94 427.5 40Q364 -14 255 -14Q218 -14 179.5 -7.5Q141 -1 109 12.5Q77 26 58 45Q52 65 53 93.5Q54 122 61 152.5Q68 183 78 204H87Q83 153 104 111.5Q125 70 165.5 46.5Q206 23 261 24Q323 26 360.5 59Q398 92 398 144Q398 174 382 198.5Q366 223 332 243L151 380Q105 410 85.5 452.5Q66 495 69 541Q72 589 96 628.5Q120 668 163.5 691Q207 714 268 714Z"}}},"montserrat":{"upm":1000,"g":{" ":{"a":269,"d":""},"A":{"a":732,"d":"M-1 0 316 700H415L733 0H628L551 175H179L102 0ZM516 255 365 598 214 255Z"},"D":{"a":826,"d":"M105 0V700H400Q512 700 597.5 656Q683 612 730.5 533Q778 454 778 350Q778 246 730.5 167Q683 88 597.5 44Q512 0 400 0ZM205 87H394Q481 87 544.5 120Q608 153 643 212.5Q678 272 678 350Q678 429 643 488Q608 547 544.5 580Q481 613 394 613H205Z"},"E":{"a":670,"d":"M105 0V700H599V613H205V398H556V313H205V87H613V0Z"},"I":{"a":310,"d":"M105 0V700H205V0Z"},"K":{"a":719,"d":"M105 0V700H205V309L585 700H699L400 385L718 0H601L333 311L205 181V0Z"},"M":{"a":955,"d":"M105 0V700H187L479 208L767 700H849L850 0H754L753 510L500 85H454L201 507V0Z"},"O":{"a":840,"d":"M421 -8Q341 -8 272.5 19Q204 46 154 94.5Q104 143 76 208Q48 273 48 350Q48 427 76 492Q104 557 154 605.5Q204 654 272 681Q340 708 421 708Q501 708 568.5 681.5Q636 655 686.5 606.5Q737 558 764.5 493Q792 428 792 350Q792 272 764.5 207Q737 142 686.5 93.5Q636 45 568.5 18.5Q501 -8 421 -8ZM421 81Q479 81 528.5 101Q578 121 614.5 157.5Q651 194 671.5 243Q692 292 692 350Q692 408 671.5 457Q651 506 614.5 542.5Q578 579 528.5 599Q479 619 421 619Q362 619 312.5 599Q263 579 226 542.5Q189 506 168.5 457Q148 408 148 350Q148 292 168.5 243Q189 194 226 157.5Q263 121 312.5 101Q362 81 421 81Z"},"R":{"a":727,"d":"M105 0V700H378Q514 700 592 635.5Q670 571 670 456Q670 380 635 325.5Q600 271 535 242Q526 238 516 234L682 0H573L422 215Q401 213 378 213H205V0ZM205 298H375Q471 298 520.5 339.5Q570 381 570 456Q570 531 520.5 572Q471 613 375 613H205Z"},"S":{"a":621,"d":"M309 -8Q229 -8 156 16.5Q83 41 41 80L78 158Q118 123 180 100Q242 77 309 77Q370 77 408 91Q446 105 464 129.5Q482 154 482 185Q482 221 458.5 243Q435 265 397.5 278.5Q360 292 315 302Q270 312 224.5 325.5Q179 339 141.5 360Q104 381 81 416.5Q58 452 58 508Q58 562 86.5 607.5Q115 653 174.5 680.5Q234 708 326 708Q387 708 447 692Q507 676 551 646L518 566Q473 596 423 609.5Q373 623 326 623Q267 623 229 608Q191 593 173.5 568Q156 543 156 512Q156 475 179.5 453Q203 431 240.5 418Q278 405 323 394.5Q368 384 413.5 371Q459 358 496.5 337Q534 316 557 281Q580 246 580 191Q580 138 551 92.5Q522 47 461.5 19.5Q401 -8 309 -8Z"},"T":{"a":587,"d":"M244 0V613H4V700H583V613H343V0Z"},"U":{"a":791,"d":"M395 -8Q257 -8 178 71Q99 150 99 302V700H199V306Q199 189 250.5 135Q302 81 396 81Q491 81 542.5 135Q594 189 594 306V700H691V302Q691 150 612.5 71Q534 -8 395 -8Z"},"V":{"a":712,"d":"M307 0 -1 700H107L359 125L613 700H713L406 0Z"},"\u2022":{"a":314,"d":"M157 184Q133 184 112 195.5Q91 207 78.5 228Q66 249 66 276Q66 302 78.5 322.5Q91 343 112 355Q133 367 157 367Q182 367 202.5 355Q223 343 235 322.5Q247 302 247 276Q247 249 235 228Q223 207 202.5 195.5Q182 184 157 184Z"}}}};

export function outlineMeasure(fontKey: string, text: string, sizePx: number, spacing: number): number {
  const f = OUTLINE_FONTS[fontKey];
  const k = sizePx / f.upm;
  const chars = Array.from(text);
  let w = 0;
  chars.forEach((ch, i) => {
    w += f.g[ch].a * k;
    if (i < chars.length - 1) w += spacing;
  });
  return w;
}

export function outlineText(fontKey: string, text: string, sizePx: number, spacing: number, x: number, y: number, anchor: string, fill: string): string {
  const f = OUTLINE_FONTS[fontKey];
  const k = sizePx / f.upm;
  let cx = anchor === 'middle' ? x - outlineMeasure(fontKey, text, sizePx, spacing) / 2 : x;
  const parts: string[] = [];
  for (const ch of Array.from(text)) {
    const g = f.g[ch];
    if (g.d) {
      parts.push(`<path transform="translate(${cx.toFixed(2)},${y}) scale(${k.toFixed(5)},${(-k).toFixed(5)})" d="${g.d}"/>`);
    }
    cx += g.a * k + spacing;
  }
  return `<g fill="${fill}">${parts.join('')}</g>`;
}

export function buildVectorSvgString(lockup, themeKey) {
  const palette = THEMES[themeKey] || THEMES.maroon;
  const bgRect = palette.bg ? `<rect width="400" height="400" fill="${palette.bg}" />` : '';

  let emblemTransform = '';
  let textSvg = '';

  if (lockup === 'vertical') {
    textSvg = `
      <line x1="146" y1="221" x2="254" y2="221" stroke="${palette.gold}" stroke-width="1.6" />
      ${outlineText('cinzel', "MALAR'S", 28, 6.5, 200, 254, 'middle', palette.ink)}
      ${outlineText('montserrat', 'MAKEOVER \u2022 STUDIO', 9.8, 3.3, 200, 280, 'middle', palette.goldText)}
    `;
  } else if (lockup === 'horizontal') {
    const subtitle = 'MAKEOVER \u2022 STUDIO';
    const mainW = outlineMeasure('cinzel', "MALAR'S", 24, 5.0);
    const subW = outlineMeasure('montserrat', subtitle, 8.8, 2.6);
    const textBlockW = Math.max(mainW, subW);
    const iconScale = 0.74;
    const iconVisualW = 152 * iconScale;
    const totalW = iconVisualW + 14 + 16 + textBlockW;
    const startX = (400 - totalW) / 2;
    const midY = 200;
    const iconCX = startX + iconVisualW / 2;
    const dividerX = startX + iconVisualW + 14;
    const textX = dividerX + 16;
    emblemTransform = `transform="translate(${iconCX.toFixed(2)},${midY}) scale(${iconScale}) translate(-200,-156)"`;
    textSvg = `
      <line x1="${dividerX.toFixed(2)}" y1="${midY - 24}" x2="${dividerX.toFixed(2)}" y2="${midY + 24}" stroke="${palette.gold}" stroke-width="1.4" stroke-opacity="0.7" />
      ${outlineText('cinzel', "MALAR'S", 24, 5.0, textX, midY - 3, 'start', palette.ink)}
      <line x1="${textX.toFixed(2)}" y1="${midY + 6}" x2="${(textX + textBlockW).toFixed(2)}" y2="${midY + 6}" stroke="${palette.gold}" stroke-width="1.3" />
      ${outlineText('montserrat', subtitle, 8.8, 2.6, textX, midY + 21, 'start', palette.goldText)}
    `;
  } else {
    emblemTransform = 'transform="translate(200,200) scale(1.45) translate(-200,-156)"';
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="1600" height="1600">
  ${bgRect}
  <g ${emblemTransform} fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${state.mStyle === 'crest' ? `
    <path d="M 197 133 C 195 113, 189 96, 178 83 C 176 80, 172 81, 173 84 C 178 94, 190 110, 197 133 Z" fill="${palette.gold}" stroke="none" />
    <path d="M 203 133 C 205 113, 211 96, 222 83 C 224 80, 228 81, 227 84 C 222 94, 210 110, 203 133 Z" fill="${palette.gold}" stroke="none" />
    <path d="M 200 165 C 185 130, 158 106, 120 100 C 118 122, 130 144, 158 148 C 134 140, 125 125, 127 109 C 158 114, 182 136, 197 176 L 200 198 L 203 176 C 218 136, 242 114, 273 109 C 275 125, 266 140, 242 148 C 270 144, 282 122, 280 100 C 242 106, 215 130, 200 165 Z" fill="${palette.ink}" stroke="none" />
    <path d="M 136 119 C 168 129, 183 151, 179 175 C 175 191, 165 199, 150 202 C 142 183, 146 163, 162 153 C 151 163, 148 179, 154 193 C 167 190, 173 181, 174 169 C 175 150, 161 132, 136 119 Z" fill="${palette.gold}" stroke="none" />
    <path d="M 264 119 C 232 129, 217 151, 221 175 C 225 191, 235 199, 250 202 C 258 183, 254 163, 238 153 C 249 163, 252 179, 246 193 C 233 190, 227 181, 226 169 C 225 150, 239 132, 264 119 Z" fill="${palette.gold}" stroke="none" />
    <circle cx="200" cy="208" r="2.8" fill="${palette.gold}" stroke="none" />
    ` : `
    <!-- Outer Cradling Lotus Petals (Option 3: Merged Non-crossing Geometry + Translucent Fill) -->
    <path d="M 200 198 Q 152 198 124 172 Q 146 166 162 176 Q 170 192 200 198 Z" fill="${palette.isLight ? 'rgba(74, 14, 23, 0.08)' : 'rgba(250, 246, 240, 0.12)'}" stroke="${palette.ink}" stroke-width="4.0" />
    <path d="M 200 198 Q 248 198 276 172 Q 254 166 238 176 Q 230 192 200 198 Z" fill="${palette.isLight ? 'rgba(74, 14, 23, 0.08)' : 'rgba(250, 246, 240, 0.12)'}" stroke="${palette.ink}" stroke-width="4.0" />
    ${
state.mStyle === 'lotus'
  ? `<path d="M 158 176 Q 155 140 164 112 Q 184 122 200 146 Q 216 122 236 112 Q 245 140 242 176" stroke="${palette.ink}" stroke-width="4.5" />`
  : state.mStyle === 'editorial'
    ? `<g stroke="${palette.ink}">
         <line x1="162" y1="176" x2="162" y2="111" stroke-width="3.0" />
         <line x1="162" y1="111" x2="200" y2="147" stroke-width="5.4" />
         <line x1="200" y1="147" x2="238" y2="111" stroke-width="2.6" />
         <line x1="238" y1="111" x2="238" y2="176" stroke-width="5.4" />
         <line x1="156.5" y1="111" x2="165.8" y2="111" stroke-width="1.8" />
         <line x1="234.2" y1="111" x2="243.5" y2="111" stroke-width="1.8" />
         <line x1="157.3" y1="176" x2="166.7" y2="176" stroke-width="1.8" />
         <line x1="233.3" y1="176" x2="242.7" y2="176" stroke-width="1.8" />
       </g>`
    : `<polyline points="${M_POINTS.map(p => p.x + ',' + p.y).join(' ')}" stroke="${palette.ink}" stroke-width="4.5" />`
    }
    <!-- Inner 3 Upright Imperial Gold Petals (Option 3: Layered Nested Fills) -->
    <path d="M 200 196 Q 174 186 174 164 Q 193 170 200 196 Z" fill="rgba(212, 175, 55, 0.18)" stroke="${palette.gold}" stroke-width="3.8" />
    <path d="M 200 196 Q 226 186 226 164 Q 207 170 200 196 Z" fill="rgba(212, 175, 55, 0.18)" stroke="${palette.gold}" stroke-width="3.8" />
    <path d="M 200 196 Q 188 174 200 154 Q 212 174 200 196 Z" fill="rgba(212, 175, 55, 0.25)" stroke="${palette.gold}" stroke-width="4.0" />
    <!-- Auspicious Gold Tilak Jewel -->
    <path d="M 200 114 Q 209 124 200 134 Q 191 124 200 114 Z" fill="${palette.gold}" stroke="none" />
    <!-- Central Pedestal Gold Bead -->
    <circle cx="200" cy="198" r="3.5" fill="${palette.goldLight || palette.gold}" stroke="none" />
    `}
  </g>
  ${textSvg}
</svg>`;
}

export function exportSvg() {
  const svg = buildVectorSvgString(state.lockup, state.theme);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  triggerFileDownload(blob, `malars-makeover-${state.lockup}-${state.theme}.svg`);
  showToast('Downloaded Vector SVG');
}

export function drawDpRings(ctx, palette) {
  ctx.save();
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(200, 200, 174, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(200, 200, 165, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function exportPng(sizePx, isDp) {
  const off = document.createElement('canvas');
  off.width = sizePx;
  off.height = sizePx;
  const ctx = off.getContext('2d')!;
  const scale = sizePx / LOGICAL_SIZE;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const themeKey = isDp && state.theme === 'transparent' ? 'maroon' : state.theme;
  renderBrandScene(ctx, {
    themeKey,
    lockup: state.lockup,
    motion: 'organic',
    progress: 1,
    drawBg: themeKey !== 'transparent'
  });

  if (isDp) {
    drawDpRings(ctx, THEMES[themeKey]);
  }

  off.toBlob(blob => {
    if (!blob) return;
    const suffix = isDp ? 'dp-1080x1080' : `${sizePx}px`;
    triggerFileDownload(blob, `malars-makeover-${state.lockup}-${suffix}.png`);
    showToast(isDp ? 'Downloaded 1080×1080 DP' : `Downloaded ${sizePx}×${sizePx} PNG`);
  }, 'image/png');
}

export function exportRaster(format: 'jpeg' | 'webp', sizePx = 2048): void {
  const off = document.createElement('canvas');
  off.width = sizePx;
  off.height = sizePx;
  const ctx = off.getContext('2d')!;
  const scale = sizePx / LOGICAL_SIZE;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const themeKey = format === 'jpeg' && state.theme === 'transparent' ? 'ivory' : state.theme;
  renderBrandScene(ctx, {
    themeKey,
    lockup: state.lockup,
    motion: 'organic',
    progress: 1,
    drawBg: format === 'jpeg' || themeKey !== 'transparent'
  });

  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/webp';
  const ext = format === 'jpeg' ? 'jpg' : 'webp';
  off.toBlob(
    blob => {
      if (!blob) return;
      triggerFileDownload(blob, `malars-makeover-${state.lockup}-${themeKey}-${sizePx}px.${ext}`);
      showToast(`Downloaded ${sizePx}×${sizePx} ${ext.toUpperCase()}`);
    },
    mime,
    0.95
  );
}

window.downloadCustomAsset = function (lockup, themeKey, format) {
  if (format === 'svg') {
    const svg = buildVectorSvgString(lockup, themeKey);
    triggerFileDownload(
      new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
      `malars-kit-${lockup}-${themeKey}.svg`
    );
    showToast(`Downloaded ${lockup.toUpperCase()} SVG`);
    return;
  }
  const off = document.createElement('canvas');
  off.width = 1600;
  off.height = 1600;
  const ctx = off.getContext('2d')!;
  ctx.setTransform(4, 0, 0, 4, 0, 0);
  renderBrandScene(ctx, {
    themeKey,
    lockup,
    motion: 'organic',
    progress: 1,
    drawBg: true
  });
  off.toBlob(blob => {
    if (blob) {
      triggerFileDownload(blob, `malars-kit-${lockup}-${themeKey}.png`);
      showToast(`Downloaded ${lockup.toUpperCase()} PNG`);
    }
  }, 'image/png');
};

window.downloadFrameSpecimen = function (shape, themeKey) {
  const size = shape === 'square' ? 1080 : 1000;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d')!;
  const scale = size / LOGICAL_SIZE;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const palette = THEMES[themeKey];

  if (shape === 'square') {
    renderBrandScene(ctx, { themeKey, lockup: 'vertical', progress: 1, drawBg: true });
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, 16, 368, 368);
    ctx.globalAlpha = 0.55;
    ctx.strokeRect(23, 23, 354, 354);
  } else {
    renderBrandScene(ctx, { themeKey, lockup: 'vertical', progress: 1, drawBg: true });
    drawDpRings(ctx, palette);
  }

  off.toBlob(blob => {
    if (blob) {
      triggerFileDownload(blob, `malars-${shape}-${themeKey}-${size}px.png`);
      showToast(`Downloaded ${shape.toUpperCase()} ${size}×${size}`);
    }
  }, 'image/png');
};

window.copyColorHex = function (hex) {
  const ta = document.createElement('textarea');
  ta.value = hex;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast(`Copied ${hex}`);
};

window.previewMotionInStudio = function (motionKey) {
  state.motion = motionKey;
  (document.getElementById('motionSelect') as HTMLSelectElement).value = motionKey;
  const lbl = document.getElementById('activeMotionLabel'); if (lbl) lbl.textContent = MOTION_LABELS[motionKey];
  document.getElementById('navStudio')?.click();
  document.getElementById('dockBtnReplay')?.click();
};



export function exportHdReelVideo() {
  const renderOverlay = document.getElementById('renderOverlay')!;
  const renderSubtitle = document.getElementById('renderSubtitle')!;
  const renderBarFill = document.getElementById('renderBarFill')!;
  const renderPercent = document.getElementById('renderPercent')!;
  if (state.isRecording) return;
  if (typeof MediaRecorder === 'undefined') {
    showToast('Video recording is not supported in this browser');
    return;
  }

  document.getElementById('settingsPopover')?.classList.remove('open');
  state.isRecording = true;

  const dims = state.reelAspect === '9:16'
    ? { w: 1080, h: 1920 }
    : state.reelAspect === '16:9'
      ? { w: 1920, h: 1080 }
      : { w: 1080, h: 1080 };

  renderSubtitle.textContent = `${state.reelAspect} (${dims.w}×${dims.h}) • ${state.reelDuration.toFixed(1)}s`;
  renderBarFill.style.width = '0%';
  renderPercent.textContent = '0%';
  renderOverlay.classList.add('open');

  const outCanvas = document.createElement('canvas');
  outCanvas.width = dims.w;
  outCanvas.height = dims.h;
  const oCtx = outCanvas.getContext('2d')!;

  const artCanvas = document.createElement('canvas');
  artCanvas.width = 1600;
  artCanvas.height = 1600;
  const aCtx = artCanvas.getContext('2d')!;
  aCtx.setTransform(4, 0, 0, 4, 0, 0);

  const mimes = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4'
  ];
  const mimeType = mimes.find(m => MediaRecorder.isTypeSupported(m)) || '';
  const stream = outCanvas.captureStream(30);
  const recorder = mimeType
    ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6000000 })
    : new MediaRecorder(stream);

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = e => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  recorder.onstop = () => {
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
    triggerFileDownload(
      blob,
      `malars-makeover-${state.theme}-${dims.w}x${dims.h}-${state.reelDuration}s.${ext}`
    );
    state.isRecording = false;
    renderOverlay.classList.remove('open');
    showToast('HD Reel Video Downloaded!');
  };

  const totalMs = state.reelDuration * 1000;
  const startTime = performance.now();
  const activeTheme = state.theme === 'transparent' ? 'maroon' : state.theme;

  recorder.start();

  function renderVideoFrame(now) {
    const elapsed = now - startTime;
    const normT = clamp01(elapsed / totalMs);
    const pct = Math.round(normT * 100);
    renderBarFill.style.width = `${pct}%`;
    renderPercent.textContent = `${pct}%`;

    const revealWindow = (state.motion === 'cascade' || state.motion === 'construct' || state.motion === 'grand') ? 0.76 : 0.62;
    const animProg = clamp01(normT / revealWindow);

    const scene = renderBrandScene(aCtx, {
      themeKey: activeTheme,
      lockup: state.lockup,
      motion: state.motion,
      progress: animProg,
      elapsedMs: elapsed,
      drawBg: false,
      skipBgFill: true
    });
    const framePalette = scene.palette;
    const frameBg = scene.bg || framePalette.bg || '#2B070C';

    const holdProg = normT > 0.55 ? clamp01((normT - 0.55) / 0.45) : 0;
    const auraPulse = Math.max(0, Math.sin(holdProg * Math.PI));
    const cx = dims.w / 2;
    const cy = dims.h / 2;
    const outerR = Math.max(dims.w, dims.h) * 0.65;

    oCtx.globalCompositeOperation = 'source-over';
    oCtx.globalAlpha = 1;
    const baseGrad = oCtx.createRadialGradient(cx, cy, 24, cx, cy, outerR);
    if (framePalette.isLight) {
      baseGrad.addColorStop(0, framePalette.bgGlow || '#FFFFFF');
      baseGrad.addColorStop(0.55, frameBg);
      baseGrad.addColorStop(1, frameBg === '#F5E6E4' ? '#E8D2CF' : '#EFE5D4');
    } else {
      baseGrad.addColorStop(0, framePalette.bgGlow || '#6B1623');
      baseGrad.addColorStop(1, frameBg);
    }
    oCtx.fillStyle = baseGrad;
    oCtx.fillRect(0, 0, dims.w, dims.h);

    if (!framePalette.isLight) {
      const auraA = (0.05 + auraPulse * 0.07).toFixed(3);
      const auraR = Math.min(dims.w, dims.h) * 0.5;
      const aura = oCtx.createRadialGradient(cx, cy, 0, cx, cy, auraR);
      aura.addColorStop(0, `rgba(212, 175, 55, ${auraA})`);
      aura.addColorStop(1, 'rgba(212, 175, 55, 0)');
      oCtx.fillStyle = aura;
      oCtx.fillRect(0, 0, dims.w, dims.h);
    }

    const artBox = Math.min(dims.w, dims.h) * 1.25;
    const dx = (dims.w - artBox) / 2;
    const dy = (dims.h - artBox) / 2;
    oCtx.drawImage(artCanvas, dx, dy, artBox, artBox);

    oCtx.globalCompositeOperation = 'source-over';
    oCtx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
    oCtx.lineWidth = 2;
    const pad = Math.round(Math.min(dims.w, dims.h) * 0.045);
    oCtx.strokeRect(pad, pad, dims.w - pad * 2, dims.h - pad * 2);

    if (elapsed < totalMs) {
      requestAnimationFrame(renderVideoFrame);
    } else {
      recorder.stop();
    }
  }

  requestAnimationFrame(renderVideoFrame);
}


