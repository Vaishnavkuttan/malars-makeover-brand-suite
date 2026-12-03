import { LockupMode, ThemeKey } from './types';
import { LOGICAL_SIZE, THEMES } from './themes';
import { drawSpacedCentered, setupRetinaCanvas } from './utils';
import { drawEmblemGeometry } from './emblem-engine';
import { renderBrandScene } from './motion-engine';
import { drawDpRings } from './exporters';

export function renderAllBrandKitCanvases() {
  const bpEl = document.getElementById('blueprintCanvas');
  if (bpEl) {
    const ctx = setupRetinaCanvas(bpEl, LOGICAL_SIZE, LOGICAL_SIZE);
    ctx.clearRect(0, 0, 400, 400);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.14)';
    ctx.lineWidth = 0.75;
    for (let g = 40; g <= 360; g += 20) {
      ctx.beginPath();
      ctx.moveTo(g, 30);
      ctx.lineTo(g, 370);
      ctx.moveTo(30, g);
      ctx.lineTo(370, g);
      ctx.stroke();
    }

    ctx.save();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(104, 94, 192, 124);
    ctx.beginPath();
    ctx.arc(200, 156, 54, 0, Math.PI * 2);
    ctx.moveTo(287, 156);
    ctx.arc(200, 156, 87.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(200, 195);
    ctx.scale(1.22, 1.22);
    ctx.translate(-200, -156);
    drawEmblemGeometry(ctx, { palette: THEMES.maroon });
    ctx.restore();

    const nodes = [
      [200, 144], [200, 168], [139, 166], [261, 166],
      [200, 193], [107, 214], [293, 214], [200, 246]
    ];
    ctx.fillStyle = '#F4DB84';
    nodes.forEach(([nx, ny]) => {
      ctx.beginPath();
      ctx.arc(nx, ny, 2.6, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#D4AF37';
    ctx.font = "600 8.5px 'Montserrat', sans-serif";
    drawSpacedCentered(ctx, "1X CLEAR SPACE (TILAK HEIGHT)", 200, 78, 1.8);
    drawSpacedCentered(ctx, "1.618 : 1 GOLDEN PROPORTION", 200, 336, 1.8);
  }

  const lockupSpecs: { id: string; lockup: LockupMode; theme: ThemeKey }[] = [
    { id: 'kitLockupVertMaroon', lockup: 'vertical', theme: 'maroon' },
    { id: 'kitLockupVertIvory', lockup: 'vertical', theme: 'ivory' },
    { id: 'kitLockupHorizMaroon', lockup: 'horizontal', theme: 'maroon' },
    { id: 'kitLockupHorizIvory', lockup: 'horizontal', theme: 'ivory' },
    { id: 'kitLockupIconMaroon', lockup: 'icon', theme: 'maroon' },
    { id: 'kitLockupIconIvory', lockup: 'icon', theme: 'ivory' }
  ];
  lockupSpecs.forEach(sp => {
    const el = document.getElementById(sp.id) as HTMLCanvasElement | null;
    if (!el) return;
    const ctx = setupRetinaCanvas(el, LOGICAL_SIZE, LOGICAL_SIZE);
    renderBrandScene(ctx, {
      themeKey: sp.theme,
      lockup: sp.lockup,
      motion: 'organic',
      progress: 1,
      drawBg: true
    });
  });

  drawFrameCanvas('frameSqMaroon', 'square', 'maroon');
  drawFrameCanvas('frameSqIvory', 'square', 'ivory');
  drawFrameCanvas('frameCirMaroon', 'circle', 'maroon');
  drawFrameCanvas('frameCirIvory', 'circle', 'ivory');
}

function drawFrameCanvas(canvasId, shape, themeKey) {
  const el = document.getElementById(canvasId);
  if (!el) return;
  const ctx = setupRetinaCanvas(el, LOGICAL_SIZE, LOGICAL_SIZE);
  const palette = THEMES[themeKey];

  ctx.clearRect(0, 0, 400, 400);

  if (shape === 'square') {
    renderBrandScene(ctx, {
      themeKey,
      lockup: 'vertical',
      motion: 'organic',
      progress: 1,
      drawBg: true
    });
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(18, 18, 364, 364);
    ctx.globalAlpha = 0.55;
    ctx.strokeRect(25, 25, 350, 350);
    ctx.globalAlpha = 1;
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.arc(200, 200, 174, 0, Math.PI * 2);
    ctx.clip();

    renderBrandScene(ctx, {
      themeKey,
      lockup: 'vertical',
      motion: 'organic',
      progress: 1,
      drawBg: true
    });
    ctx.restore();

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
    ctx.globalAlpha = 1;
  }
}


