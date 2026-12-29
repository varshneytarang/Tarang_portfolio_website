import { makePixelCanvas, px } from './pixelSprites.ts';

// ── 1. SPARTA (c. 480 BCE) ──────────────────────────────────
const SPARTA = {
  sky: '#0B0C14',
  mountain: '#241B22',
  stone: '#524944',
  bronze: '#B8843B',
  bronzeDark: '#704B1B',
  crimson: '#8C1D1D',
  crimsonBright: '#B82E2E',
  amber: '#FFB020',
};

export function drawSpartaSky(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  px(ctx, 0, 0, 320, 180, SPARTA.sky);
  // Laconia mountain ridge
  for (let x = 0; x < 320; x += 8) {
    const h = 38 + Math.round(Math.sin(x * 0.04) * 14 + Math.cos(x * 0.09) * 8);
    px(ctx, x, 140 - h, 8, h + 40, SPARTA.mountain);
  }
  return canvas;
}

export function drawSpartaHelmet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(48, 48);
  // Crimson horsehair crest
  px(ctx, 14, 4, 20, 6, SPARTA.crimsonBright);
  px(ctx, 10, 8, 28, 5, SPARTA.crimson);
  // Bronze dome & cheek guards
  px(ctx, 13, 13, 22, 14, SPARTA.bronze);
  px(ctx, 11, 17, 26, 10, SPARTA.bronze);
  px(ctx, 12, 27, 8, 12, SPARTA.bronzeDark);
  px(ctx, 28, 27, 8, 12, SPARTA.bronzeDark);
  px(ctx, 22, 25, 4, 10, SPARTA.bronze); // nasal
  px(ctx, 15, 24, 6, 4, SPARTA.sky); // eye slits
  px(ctx, 27, 24, 6, 4, SPARTA.sky);
  return canvas;
}

export function drawSpartaShieldWall(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(160, 44);
  for (let i = 0; i < 5; i++) {
    const cx = 18 + i * 31;
    const cy = 22;
    for (let y = -14; y <= 14; y++) {
      for (let x = -14; x <= 14; x++) {
        const d = Math.hypot(x, y);
        if (d <= 14 && d >= 11) px(ctx, cx + x, cy + y, SPARTA.bronze);
        else if (d < 11) px(ctx, cx + x, cy + y, SPARTA.crimson);
      }
    }
    px(ctx, cx - 2, cy - 2, 4, 4, SPARTA.bronzeDark);
  }
  return canvas;
}

export function drawSpartaBrazierSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(96, 32);
  for (let f = 0; f < 4; f++) {
    const ox = f * 24;
    px(ctx, ox + 6, 20, 12, 10, SPARTA.stone);
    px(ctx, ox + 4, 18, 16, 3, SPARTA.bronzeDark);
    const fh = f % 2 === 0 ? 9 : 6;
    px(ctx, ox + 8, 18 - fh, 8, fh, SPARTA.amber);
    px(ctx, ox + 10, 19 - fh, 4, fh - 2, '#FFE082');
  }
  return canvas;
}

// ── 2. GREECE (c. 100 BCE) ──────────────────────────────────
const GREECE = {
  sky: '#09111C',
  sea: '#153447',
  seaLight: '#285A73',
  marble: '#DED8C8',
  marbleShade: '#9E9788',
  verdigris: '#4F8A74',
  verdigrisDark: '#2E5447',
  owl: '#D6C8B0',
  owlShade: '#7D6F5D',
};

export function drawGreeceSkySea(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  px(ctx, 0, 0, 320, 132, GREECE.sky);
  px(ctx, 0, 132, 320, 48, GREECE.sea);
  for (let x = 0; x < 320; x += 16) {
    px(ctx, x + 2, 138, 8, 1, GREECE.seaLight);
    px(ctx, x + 8, 152, 10, 1, GREECE.seaLight);
  }
  return canvas;
}

export function drawGreeceColumns(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(120, 80);
  [12, 42, 72, 102].forEach((x) => {
    px(ctx, x - 2, 12, 12, 4, GREECE.marble);
    px(ctx, x, 16, 8, 56, GREECE.marble);
    px(ctx, x + 2, 16, 2, 56, GREECE.marbleShade);
    px(ctx, x - 2, 72, 12, 6, GREECE.marbleShade);
  });
  px(ctx, 4, 6, 114, 6, GREECE.marble);
  return canvas;
}

export function drawGearSprite(radius: number): HTMLCanvasElement {
  const size = radius * 2 + 8;
  const { canvas, ctx } = makePixelCanvas(size, size);
  const c = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - c + 0.5;
      const dy = y - c + 0.5;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.sin(ang * 10) > 0.2 ? 2 : 0;
      if (d < radius + tooth && d > radius * 0.35) {
        px(ctx, x, y, d > radius - 2 ? GREECE.verdigris : GREECE.verdigrisDark);
      }
    }
  }
  return canvas;
}

export function drawOwlSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(96, 20);
  for (let f = 0; f < 4; f++) {
    const ox = f * 24;
    px(ctx, ox + 9, 8, 6, 7, GREECE.owl);
    px(ctx, ox + 10, 5, 4, 3, GREECE.owl);
    px(ctx, ox + 11, 6, 1, 1, '#FFB020');
    const wingY = f === 0 ? 4 : f === 2 ? 12 : 8;
    px(ctx, ox + 2, wingY, 7, 3, GREECE.owlShade);
    px(ctx, ox + 15, wingY, 7, 3, GREECE.owlShade);
  }
  return canvas;
}

export function drawGreekShipSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(160, 28);
  for (let f = 0; f < 4; f++) {
    const ox = f * 40;
    px(ctx, ox + 6, 18, 28, 4, '#6E472B');
    px(ctx, ox + 18, 4, 2, 14, '#8A5C38');
    px(ctx, ox + 10, 6, 14, 9, GREECE.marble);
    const oarDx = f % 2 === 0 ? -1 : 1;
    px(ctx, ox + 12 + oarDx, 20, 2, 5, GREECE.marbleShade);
    px(ctx, ox + 22 + oarDx, 20, 2, 5, GREECE.marbleShade);
  }
  return canvas;
}

// ── 3. ROME (c. 50 CE) ──────────────────────────────────────
const ROME = {
  sky: '#0E1019',
  hills: '#26211D',
  limestone: '#D1C4AC',
  limestoneDark: '#8E806A',
  water: '#3B8EC4',
  waterBright: '#7CD0FF',
  crimson: '#8C1D1D',
  gold: '#E5A93B',
};

export function drawRomeSky(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  px(ctx, 0, 0, 320, 180, ROME.sky);
  px(ctx, 0, 126, 320, 54, ROME.hills);
  return canvas;
}

export function drawRomeArchUnit(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(44, 68);
  px(ctx, 0, 0, 44, 10, ROME.limestone);
  px(ctx, 0, 10, 10, 58, ROME.limestone);
  px(ctx, 34, 10, 10, 58, ROME.limestone);
  // Arch curve pixels
  for (let y = 10; y < 26; y++) {
    for (let x = 10; x < 34; x++) {
      const d = Math.hypot(x - 22, y - 26);
      if (d > 12) px(ctx, x, y, ROME.limestoneDark);
    }
  }
  return canvas;
}

export function drawRomeWaterSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(264, 8);
  for (let f = 0; f < 2; f++) {
    const ox = f * 132;
    px(ctx, ox, 2, 132, 4, ROME.water);
    for (let x = f * 6; x < 132; x += 12) {
      px(ctx, ox + x, 2, 5, 2, ROME.waterBright);
    }
  }
  return canvas;
}

export function drawRomanSoldierSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(96, 24);
  for (let f = 0; f < 4; f++) {
    const ox = f * 24;
    px(ctx, ox + 9, 2, 6, 3, ROME.crimson); // crest
    px(ctx, ox + 10, 5, 4, 4, ROME.limestone); // helm
    px(ctx, ox + 8, 9, 8, 7, ROME.crimson); // tunic
    px(ctx, ox + 5, 9, 4, 9, ROME.gold); // shield
    const legA = f === 0 ? -1 : f === 2 ? 1 : 0;
    px(ctx, ox + 9 + legA, 16, 2, 6, ROME.limestoneDark);
    px(ctx, ox + 13 - legA, 16, 2, 6, ROME.limestoneDark);
  }
  return canvas;
}

export function drawEagleSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(96, 20);
  for (let f = 0; f < 4; f++) {
    const ox = f * 24;
    px(ctx, ox + 9, 8, 6, 4, ROME.limestoneDark);
    px(ctx, ox + 15, 7, 3, 2, ROME.gold);
    const wy = f === 0 ? 3 : f === 2 ? 12 : 7;
    px(ctx, ox + 2, wy, 8, 3, ROME.limestone);
    px(ctx, ox + 13, wy, 8, 3, ROME.limestone);
  }
  return canvas;
}

export function drawMilestone(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(12, 26);
  px(ctx, 2, 2, 8, 22, ROME.limestone);
  px(ctx, 0, 22, 12, 4, ROME.limestoneDark);
  px(ctx, 4, 6, 4, 2, ROME.gold);
  return canvas;
}

// ── 4. MEDIEVAL (c. 1200 CE) ────────────────────────────────
export function drawMedievalCathedral(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  px(ctx, 0, 0, 320, 180, '#090B12');
  // Nave & twin spires
  px(ctx, 180, 74, 84, 86, '#4D4B47');
  px(ctx, 174, 52, 20, 108, '#5E5B55');
  px(ctx, 250, 52, 20, 108, '#5E5B55');
  for (let y = 0; y < 28; y++) {
    const w = Math.max(2, Math.round((y / 28) * 18));
    px(ctx, 184 - Math.floor(w / 2), 24 + y, w, 1, '#3D3B37');
    px(ctx, 260 - Math.floor(w / 2), 24 + y, w, 1, '#3D3B37');
  }
  // 3 jewel stained-glass tiers
  px(ctx, 214, 84, 16, 16, '#D93048'); // Rose window (ruby)
  px(ctx, 198, 110, 10, 20, '#3B8CE0'); // Sapphire lancets
  px(ctx, 217, 110, 10, 20, '#3B8CE0');
  px(ctx, 236, 110, 10, 20, '#3B8CE0');
  px(ctx, 180, 134, 8, 18, '#38B276'); // Emerald portals
  px(ctx, 256, 134, 8, 18, '#38B276');
  return canvas;
}

// ── 5. INDUSTRY (c. 1850 CE) ────────────────────────────────
export function drawIndustryBackdrop(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  px(ctx, 0, 0, 320, 180, '#0B0E16');
  px(ctx, 0, 134, 320, 46, '#1B202B');
  // Viaduct & glowing rail/sea route map arcs
  px(ctx, 0, 126, 320, 8, '#2F3644');
  for (let x = 20; x < 300; x += 6) {
    const arcY = 148 - Math.round(Math.sin((x / 320) * Math.PI) * 14);
    px(ctx, x, arcY, 3, 2, '#FFB020');
  }
  return canvas;
}

export function drawTrainSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(128, 36);
  for (let f = 0; f < 2; f++) {
    const ox = f * 64;
    px(ctx, ox + 6, 10, 16, 18, '#B88940'); // brass cab
    px(ctx, ox + 22, 14, 30, 14, '#2D3442'); // iron boiler
    px(ctx, ox + 44, 4, 6, 10, '#1D222B'); // funnel
    px(ctx, ox + 32, 10, 8, 4, '#C49545'); // brass dome
    // 3 drive wheels
    [14, 28, 42].forEach((wx) => {
      px(ctx, ox + wx, 26, 8, 8, '#B88940');
      px(ctx, ox + wx + 2 + f, 29, 3, 2, '#0B0E16');
    });
  }
  return canvas;
}

// ── 6. ALGORITHMIC ERA (WWII to 2005) ───────────────────────
export function drawAlgorithmicBackdrop(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  px(ctx, 0, 0, 320, 180, '#070B12');
  // Early mainframe / Bombe rotor frame on right half
  px(ctx, 174, 24, 108, 22, '#1A2436');
  [184, 204, 224, 244, 264].forEach((rx) => {
    px(ctx, rx, 29, 10, 12, '#3B5882');
    px(ctx, rx + 3, 33, 4, 4, '#FFB020');
  });

  // Connected graph / algorithm tree below
  const edges: [number, number, number, number][] = [
    [228, 62, 192, 98],
    [228, 62, 264, 98],
    [192, 98, 174, 134],
    [192, 98, 210, 134],
    [264, 98, 246, 134],
    [264, 98, 282, 134],
  ];
  edges.forEach(([x1, y1, x2, y2]) => {
    const steps = 14;
    for (let s = 0; s <= steps; s++) {
      px(ctx, x1 + ((x2 - x1) * s) / steps, y1 + ((y2 - y1) * s) / steps, 2, 2, '#2B4C7E');
    }
  });
  const nodes: [number, number][] = [
    [228, 62], [192, 98], [264, 98], [174, 134], [210, 134], [246, 134], [282, 134],
  ];
  nodes.forEach(([nx, ny], i) => {
    px(ctx, nx - 4, ny - 4, 9, 9, i === 0 ? '#FFB020' : '#4E79B8');
    px(ctx, nx - 2, ny - 2, 5, 5, '#070B12');
  });
  return canvas;
}

export function drawTuringTapeSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(240, 12);
  for (let f = 0; f < 2; f++) {
    const ox = f * 120;
    px(ctx, ox, 2, 120, 8, '#1B2538');
    for (let x = f * 6; x < 116; x += 12) {
      px(ctx, ox + x, 4, 4, 4, '#7AA2E3');
    }
  }
  return canvas;
}

// ── 7. TURNING POINT (1947–today) ───────────────────────────
export function drawTurningBackdrop(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  px(ctx, 0, 0, 320, 180, '#05070C');
  // Circuit traces from edges
  for (let x = 0; x < 110; x += 4) px(ctx, x, 60, 2, 2, '#2B4C7E');
  for (let x = 210; x < 320; x += 4) px(ctx, x, 110, 2, 2, '#2B4C7E');
  for (let y = 0; y < 70; y += 4) px(ctx, 210, y, 2, 2, '#FFB020');
  return canvas;
}

export function drawTransistorSprite(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(36, 48);
  px(ctx, 8, 4, 20, 20, '#141923');
  px(ctx, 6, 22, 24, 4, '#5998FF'); // screen-lit silicon collar
  px(ctx, 10, 26, 2, 18, '#E6A83C');
  px(ctx, 17, 26, 2, 18, '#E6A83C');
  px(ctx, 24, 26, 2, 18, '#E6A83C');
  return canvas;
}

export function drawSatelliteSprite(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(28, 16);
  px(ctx, 10, 4, 8, 8, '#B8C4D9');
  px(ctx, 2, 6, 7, 4, '#3B7BE0');
  px(ctx, 19, 6, 7, 4, '#3B7BE0');
  px(ctx, 13, 1, 2, 3, '#FFB020');
  return canvas;
}
