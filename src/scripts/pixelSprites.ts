/**
 * pixelSprites.ts
 * Integer-grid 2D pixel art generator for The Engineer's Chronicle.
 * All sprites & layers are drawn on exact integer pixel grids with
 * imageSmoothingEnabled = false and limited per-era palettes.
 */

export const BRONZE_PALETTE = {
  skyDark: '#0A0E17',
  skyMid: '#18141E',
  dusk: '#3A1F1B',
  sun: '#F5B041',
  sunGlow: '#D97B29',
  farCitadel: '#2D1A18',
  farHighlight: '#472821',
  clayDark: '#592E1F',
  clayMid: '#9E4D2E',
  clayLight: '#CF7A4E',
  sand: '#D9B282',
  sandDark: '#9E7B54',
  riverDark: '#1E4352',
  riverMid: '#2E6678',
  riverFoam: '#79B4C2',
  amber: '#FFB020',
  amberBright: '#FFE082',
  wood: '#6E472B',
  ox: '#B89B7A',
  oxShade: '#7A634A',
  sail: '#E8D8BE',
  smoke: '#6A5B56',
} as const;

export function makePixelCanvas(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

export function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Layer 0: Night-to-dusk dithered sky (320x180) */
export function drawBronzeSky(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  px(ctx, 0, 0, 320, 180, BRONZE_PALETTE.skyDark);
  px(ctx, 0, 80, 320, 50, BRONZE_PALETTE.skyMid);
  px(ctx, 0, 125, 320, 55, BRONZE_PALETTE.dusk);

  // Bayer-like checkerboard dither transitions
  for (let x = 0; x < 320; x += 2) {
    for (let y = 74; y < 86; y += 2) {
      px(ctx, x + (y % 4 === 0 ? 0 : 1), y, 1, 1, BRONZE_PALETTE.skyMid);
    }
    for (let y = 118; y < 130; y += 2) {
      px(ctx, x + (y % 4 === 0 ? 0 : 1), y, 1, 1, BRONZE_PALETTE.dusk);
    }
  }

  // Faint stars in upper sky
  const stars = [
    [24, 18], [58, 34], [102, 14], [148, 42], [190, 22], [235, 38], [278, 16], [302, 48],
    [40, 58], [122, 62], [214, 54], [262, 64],
  ];
  stars.forEach(([sx, sy]) => px(ctx, sx, sy, 1, 1, '#B8C4D9'));
  return canvas;
}

/** Pixel Sun (32x32) */
export function drawBronzeSun(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(32, 32);
  const cx = 16;
  const cy = 16;
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - cx + 0.5, y - cy + 0.5);
      if (d < 10) px(ctx, x, y, BRONZE_PALETTE.sun);
      else if (d < 14 && (x + y) % 2 === 0) px(ctx, x, y, BRONZE_PALETTE.sunGlow);
    }
  }
  return canvas;
}

/** Layer 1: Far Citadel & Ziggurat Silhouette (320x180) */
export function drawBronzeFarCitadel(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  // Distant terraced mound + granary + date palms
  px(ctx, 110, 108, 140, 32, BRONZE_PALETTE.farCitadel);
  px(ctx, 130, 96, 90, 14, BRONZE_PALETTE.farCitadel);
  px(ctx, 152, 86, 46, 12, BRONZE_PALETTE.farHighlight);
  px(ctx, 152, 86, 46, 2, BRONZE_PALETTE.clayDark);

  // Distant palm silhouettes
  [88, 96, 260, 272].forEach((tx) => {
    px(ctx, tx, 106, 2, 18, BRONZE_PALETTE.farCitadel);
    px(ctx, tx - 4, 104, 10, 2, BRONZE_PALETTE.farHighlight);
    px(ctx, tx - 3, 102, 8, 2, BRONZE_PALETTE.farHighlight);
  });
  return canvas;
}

/** Layer 2: Mid Street Grid, Great Bath & Houses Base (320x180) */
export function drawBronzeMidCity(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);

  // Stepped mudbrick terrace & street deck
  px(ctx, 0, 130, 320, 24, BRONZE_PALETTE.sandDark);
  px(ctx, 0, 126, 320, 5, BRONZE_PALETTE.sand);

  // Orthogonal street grid lines
  for (let x = 20; x < 320; x += 48) {
    px(ctx, x, 126, 3, 22, BRONZE_PALETTE.clayDark);
  }

  // Great Bath sunken basin (center-right)
  px(ctx, 184, 122, 56, 8, BRONZE_PALETTE.clayDark);
  px(ctx, 188, 124, 48, 4, BRONZE_PALETTE.riverMid);

  // Ground-floor brick foundations
  const houses = [
    [138, 114, 34, 14],
    [248, 110, 38, 18],
    [290, 116, 26, 12],
  ];
  houses.forEach(([x, y, w, h]) => {
    px(ctx, x, y, w, h, BRONZE_PALETTE.clayMid);
    px(ctx, x, y, w, 2, BRONZE_PALETTE.clayLight);
    // Brick coursing
    for (let by = y + 3; by < y + h; by += 4) {
      for (let bx = x + (by % 8 === 0 ? 2 : 0); bx < x + w - 2; bx += 6) {
        px(ctx, bx, by, 4, 2, BRONZE_PALETTE.clayDark);
      }
    }
    // Doorway
    px(ctx, x + Math.floor(w / 2) - 2, y + h - 7, 5, 7, BRONZE_PALETTE.skyDark);
  });

  return canvas;
}

/** Dropping brick cluster sprite (28x16) */
export function drawDroppingBricks(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(28, 16);
  const bricks = [
    [2, 10, 8, 4], [12, 10, 8, 4], [21, 10, 6, 4],
    [5, 5, 8, 4], [15, 5, 8, 4],
    [9, 0, 9, 4],
  ];
  bricks.forEach(([x, y, w, h]) => {
    px(ctx, x, y, w, h, BRONZE_PALETTE.clayLight);
    px(ctx, x, y + h - 1, w, 1, BRONZE_PALETTE.clayDark);
  });
  return canvas;
}

/** Layer 3: Foreground Indus River & Kiln Base (320x180) */
export function drawBronzeForeground(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(320, 180);
  // Indus river along bottom
  px(ctx, 0, 148, 320, 32, BRONZE_PALETTE.riverDark);
  px(ctx, 0, 148, 320, 6, BRONZE_PALETTE.riverMid);

  // Brick kiln on the terrace (right-center)
  px(ctx, 272, 118, 22, 14, BRONZE_PALETTE.clayDark);
  px(ctx, 275, 112, 16, 6, BRONZE_PALETTE.clayMid);
  px(ctx, 279, 108, 8, 4, BRONZE_PALETTE.clayLight);
  // Kiln arch opening
  px(ctx, 279, 123, 8, 9, BRONZE_PALETTE.skyDark);
  return canvas;
}

/** 4-frame Kiln Fire + Smoke sprite sheet (horizontal strip: 4 frames of 16x24) */
export function drawKilnFireSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(64, 24);
  for (let f = 0; f < 4; f++) {
    const ox = f * 16;
    const h = f % 2 === 0 ? 7 : 5;
    px(ctx, ox + 5, 22 - h, 6, h, BRONZE_PALETTE.sunGlow);
    px(ctx, ox + 6, 23 - h, 4, h - 2, BRONZE_PALETTE.amber);
    px(ctx, ox + 7, 21, 2, 2, BRONZE_PALETTE.amberBright);

    // Rising smoke pixel puffs
    const sy = 10 - f * 2;
    px(ctx, ox + 6 + (f % 2), sy, 3, 2, BRONZE_PALETTE.smoke);
    px(ctx, ox + 8 - (f % 2), sy - 4, 2, 2, BRONZE_PALETTE.smoke);
  }
  return canvas;
}

/** 4-frame Bullock Cart sprite sheet (horizontal strip: 4 frames of 48x28) */
export function drawBullockCartSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(192, 28);
  for (let f = 0; f < 4; f++) {
    const ox = f * 48;
    // Wooden cart bed & cargo
    px(ctx, ox + 4, 12, 18, 6, BRONZE_PALETTE.wood);
    px(ctx, ox + 6, 8, 12, 4, BRONZE_PALETTE.clayLight); // brick cargo
    px(ctx, ox + 22, 14, 10, 2, BRONZE_PALETTE.wood); // yoke pole

    // Turning spoked wheel (4 rotation phases)
    const wx = ox + 12;
    const wy = 20;
    px(ctx, wx - 4, wy - 4, 9, 9, BRONZE_PALETTE.clayDark);
    px(ctx, wx - 3, wy - 3, 7, 7, BRONZE_PALETTE.skyDark);
    px(ctx, wx, wy, 1, 1, BRONZE_PALETTE.sand);
    if (f % 2 === 0) {
      px(ctx, wx - 3, wy, 7, 1, BRONZE_PALETTE.wood);
      px(ctx, wx, wy - 3, 1, 7, BRONZE_PALETTE.wood);
    } else {
      px(ctx, wx - 2, wy - 2, 1, 1, BRONZE_PALETTE.wood);
      px(ctx, wx + 2, wy + 2, 1, 1, BRONZE_PALETTE.wood);
      px(ctx, wx + 2, wy - 2, 1, 1, BRONZE_PALETTE.wood);
      px(ctx, wx - 2, wy + 2, 1, 1, BRONZE_PALETTE.wood);
    }

    // Bullock body, head & horns
    px(ctx, ox + 28, 11, 12, 7, BRONZE_PALETTE.ox);
    px(ctx, ox + 39, 9, 5, 5, BRONZE_PALETTE.ox);
    px(ctx, ox + 42, 7, 2, 2, BRONZE_PALETTE.sand); // horn

    // Walking legs (4-frame gait)
    const legA = f === 0 ? -1 : f === 2 ? 1 : 0;
    const legB = -legA;
    px(ctx, ox + 29 + legA, 18, 2, 6, BRONZE_PALETTE.oxShade);
    px(ctx, ox + 37 + legB, 18, 2, 6, BRONZE_PALETTE.oxShade);
  }
  return canvas;
}

/** 4-frame Indus River Boat sprite sheet (horizontal strip: 4 frames of 44x28) */
export function drawRiverBoatSheet(): HTMLCanvasElement {
  const { canvas, ctx } = makePixelCanvas(176, 28);
  for (let f = 0; f < 4; f++) {
    const ox = f * 44;
    // Reed & wood hull
    px(ctx, ox + 6, 18, 30, 4, BRONZE_PALETTE.wood);
    px(ctx, ox + 4, 16, 4, 3, BRONZE_PALETTE.clayMid);
    px(ctx, ox + 34, 16, 4, 3, BRONZE_PALETTE.clayMid);

    // Mast & reed sail
    px(ctx, ox + 20, 4, 2, 14, BRONZE_PALETTE.wood);
    px(ctx, ox + 12, 5, 9, 9, BRONZE_PALETTE.sail);

    // Rowing oar animation
    const oarDx = f === 1 ? -2 : f === 3 ? 2 : 0;
    const oarDy = f === 2 ? 2 : 0;
    px(ctx, ox + 25 + oarDx, 17 + oarDy, 2, 7, BRONZE_PALETTE.sand);

    // Water wake ripples
    px(ctx, ox + 34 + (f % 2) * 2, 22, 6, 1, BRONZE_PALETTE.riverFoam);
  }
  return canvas;
}
