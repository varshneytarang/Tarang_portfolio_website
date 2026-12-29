import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function finalizeSamplerMesh(
  sampleGeoms: THREE.BufferGeometry[],
  sampleColors: THREE.Color[],
): THREE.Mesh {
  const coloredGeoms = sampleGeoms.map((g, i) => {
    const count = g.attributes.position.count;
    const colors = new Float32Array(count * 3);
    const col = sampleColors[i];
    for (let j = 0; j < count; j++) {
      colors[j * 3] = col.r;
      colors[j * 3 + 1] = col.g;
      colors[j * 3 + 2] = col.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  });
  const merged = mergeGeometries(coloredGeoms, false);
  return new THREE.Mesh(merged, new THREE.MeshBasicMaterial());
}

// ── Procedural Textures ─────────────────────────────────────
function createTerracottaTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 256;
  const cCan = document.createElement('canvas');
  cCan.width = cCan.height = size;
  const cCtx = cCan.getContext('2d')!;
  const bCan = document.createElement('canvas');
  bCan.width = bCan.height = size;
  const bCtx = bCan.getContext('2d')!;

  cCtx.fillStyle = '#a85a38';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = seededRandom(101);
  const rows = 16;
  const cols = 8;
  const rowH = size / rows;
  const colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = Math.floor(rand() * 28 - 14);
      cCtx.fillStyle = `rgb(${176 + shade}, ${96 + Math.floor(shade * 0.6)}, ${60 + Math.floor(shade * 0.4)})`;
      cCtx.fillRect(c * colW + offset + 1, r * rowH + 1, colW - 2, rowH - 2);
      const bVal = 150 + Math.floor(rand() * 40);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(c * colW + offset + 1.5, r * rowH + 1.5, colW - 3, rowH - 3);
    }
  }

  const map = new THREE.CanvasTexture(cCan);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(bCan);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

function createBronzeTexture(verdigrisBias = 0.14): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 256;
  const cCan = document.createElement('canvas');
  cCan.width = cCan.height = size;
  const cCtx = cCan.getContext('2d')!;
  const bCan = document.createElement('canvas');
  bCan.width = bCan.height = size;
  const bCtx = bCan.getContext('2d')!;

  cCtx.fillStyle = verdigrisBias > 0.3 ? '#628574' : '#9a6f36';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  const rand = seededRandom(202);
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 8;
    const isPatina = rand() > 1 - verdigrisBias;
    cCtx.fillStyle = isPatina
      ? 'rgba(78, 138, 118, 0.28)'
      : `rgba(${170 + Math.floor(rand() * 40)}, ${122 + Math.floor(rand() * 30)}, ${58 + Math.floor(rand() * 20)}, 0.18)`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const bv = 110 + Math.floor(rand() * 60);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(cCan);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(bCan);
  return { map, bump };
}

function createStoneTexture(baseHex: string, courseCount: number): THREE.CanvasTexture {
  const size = 256;
  const can = document.createElement('canvas');
  can.width = can.height = size;
  const ctx = can.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const rand = seededRandom(303);
  const rowH = size / courseCount;
  const colW = size / 6;
  for (let r = 0; r < courseCount; r++) {
    const off = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= 6; c++) {
      const v = Math.floor(rand() * 24 - 12);
      ctx.fillStyle = `rgba(${210 + v}, ${198 + v}, ${178 + v}, 0.35)`;
      ctx.fillRect(c * colW + off + 1, r * rowH + 1, colW - 2, rowH - 2);
    }
  }
  const tex = new THREE.CanvasTexture(can);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ── Era 1: Bronze Age — Indus Valley City ───────────────────
export function buildBronzeAgeCity() {
  const group = new THREE.Group();
  const { map, bump } = createTerracottaTexture();

  const clayMat = new THREE.MeshStandardMaterial({
    map, bumpMap: bump, bumpScale: 0.025, roughness: 0.84, metalness: 0.06, transparent: true, opacity: 1,
  });
  const darkBrickMat = new THREE.MeshStandardMaterial({
    color: 0x733c24, bumpMap: bump, bumpScale: 0.02, roughness: 0.9, metalness: 0.05, transparent: true, opacity: 1,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x264b5c, roughness: 0.25, metalness: 0.3, transparent: true, opacity: 1,
  });

  const risingBlocks: THREE.Mesh[] = [];
  const sampleGeoms: THREE.BufferGeometry[] = [];
  const sampleColors: THREE.Color[] = [];

  const addPart = (
    geom: THREE.BufferGeometry,
    mat: THREE.Material,
    pos: [number, number, number],
    colHex: number,
    animateRise = false,
  ) => {
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(...pos);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.targetY = pos[1];
    group.add(mesh);
    if (animateRise) risingBlocks.push(mesh);

    const cloned = geom.clone();
    cloned.translate(...pos);
    sampleGeoms.push(cloned.index ? cloned.toNonIndexed() : cloned);
    sampleColors.push(new THREE.Color(colHex));
  };

  addPart(new THREE.BoxGeometry(3.4, 0.22, 2.9), darkBrickMat, [0, -0.78, 0], 0x7c4028);
  addPart(new THREE.BoxGeometry(3.05, 0.14, 2.55), clayMat, [0, -0.6, 0], 0xb8623d);
  addPart(new THREE.BoxGeometry(1.05, 0.08, 0.72), waterMat, [-0.3, -0.5, 0.05], 0x3b6f84);
  for (let i = 0; i < 6; i++) {
    addPart(new THREE.CylinderGeometry(0.035, 0.04, 0.34, 10), clayMat, [-0.82 + i * 0.21, -0.36, -0.38], 0xc9734a, true);
    addPart(new THREE.CylinderGeometry(0.035, 0.04, 0.34, 10), clayMat, [-0.82 + i * 0.21, -0.36, 0.48], 0xc9734a, true);
  }

  const districts: [number, number, number, number, number][] = [
    [-1.05, -0.82, 0.62, 0.44, 0.56],
    [-0.25, -0.85, 0.58, 0.38, 0.52],
    [0.68, -0.82, 0.72, 0.52, 0.58],
    [0.85, 0.08, 0.68, 0.62, 0.64],
    [-1.02, 0.85, 0.64, 0.46, 0.54],
    [-0.12, 0.88, 0.74, 0.36, 0.48],
    [0.82, 0.86, 0.58, 0.48, 0.54],
  ];

  districts.forEach(([x, z, w, h, d], idx) => {
    const baseY = -0.53 + h * 0.5;
    addPart(new THREE.BoxGeometry(w, h, d), clayMat, [x, baseY, z], 0xc46b42, true);
    addPart(new THREE.BoxGeometry(w + 0.04, 0.06, 0.05), darkBrickMat, [x, baseY + h * 0.5 + 0.03, z - d * 0.46], 0x8d492d, true);
    addPart(new THREE.BoxGeometry(w + 0.04, 0.06, 0.05), darkBrickMat, [x, baseY + h * 0.5 + 0.03, z + d * 0.46], 0x8d492d, true);
    if (idx % 2 === 0) {
      addPart(new THREE.BoxGeometry(w * 0.48, h * 0.45, d * 0.48), clayMat, [x - w * 0.14, baseY + h * 0.5 + h * 0.22, z], 0xd48157, true);
    }
  });

  const kilnPos: [number, number, number] = [1.18, -0.36, -0.28];
  addPart(new THREE.CylinderGeometry(0.16, 0.22, 0.34, 16), darkBrickMat, kilnPos, 0x8d492d, true);
  addPart(new THREE.SphereGeometry(0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), clayMat, [kilnPos[0], kilnPos[1] + 0.17, kilnPos[2]], 0xc66f45, true);

  return {
    group,
    risingBlocks,
    kilnEmberPos: new THREE.Vector3(kilnPos[0], kilnPos[1] + 0.05, kilnPos[2] + 0.14),
    materials: [clayMat, darkBrickMat, waterMat],
    samplerMesh: finalizeSamplerMesh(sampleGeoms, sampleColors),
  };
}

// ── Era 2: Sparta — Corinthian Helmet & 5 Shields ───────────
export function buildSpartaScene() {
  const group = new THREE.Group();
  const { map, bump } = createBronzeTexture(0.12);

  const bronzeMat = new THREE.MeshStandardMaterial({
    map, bumpMap: bump, bumpScale: 0.02, roughness: 0.34, metalness: 0.82, side: THREE.DoubleSide, transparent: true, opacity: 1,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0x841c1c, roughness: 0.58, metalness: 0.25, side: THREE.DoubleSide, transparent: true, opacity: 1,
  });

  const sampleGeoms: THREE.BufferGeometry[] = [];
  const sampleColors: THREE.Color[] = [];
  const recordSample = (geom: THREE.BufferGeometry, matrix: THREE.Matrix4, colHex: number) => {
    const cloned = geom.clone();
    cloned.applyMatrix4(matrix);
    sampleGeoms.push(cloned.index ? cloned.toNonIndexed() : cloned);
    sampleColors.push(new THREE.Color(colHex));
  };

  const helmetGroup = new THREE.Group();
  helmetGroup.position.set(0, 0.22, 0.45);
  group.add(helmetGroup);

  const helmetProfile = [
    new THREE.Vector2(0.01, 0.62),
    new THREE.Vector2(0.28, 0.58),
    new THREE.Vector2(0.45, 0.42),
    new THREE.Vector2(0.49, 0.14),
    new THREE.Vector2(0.46, -0.18),
    new THREE.Vector2(0.54, -0.44),
  ];
  const skullGeom = new THREE.LatheGeometry(helmetProfile, 28, Math.PI * 0.22, Math.PI * 1.56);
  const skullMesh = new THREE.Mesh(skullGeom, bronzeMat);
  skullMesh.castShadow = true;
  helmetGroup.add(skullMesh);
  recordSample(skullGeom, new THREE.Matrix4().makeTranslation(0, 0.22, 0.45), 0xa8783a);

  const cheekShape = new THREE.Shape();
  cheekShape.moveTo(0, 0.12);
  cheekShape.lineTo(0.24, 0.05);
  cheekShape.lineTo(0.26, -0.38);
  cheekShape.lineTo(0.05, -0.42);
  cheekShape.closePath();
  const cheekGeom = new THREE.ExtrudeGeometry(cheekShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01 });

  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(cheekGeom, bronzeMat);
    cheek.position.set(side * 0.22, -0.02, 0.34);
    cheek.rotation.y = side * -0.52;
    cheek.castShadow = true;
    helmetGroup.add(cheek);
    cheek.updateMatrix();
    recordSample(cheekGeom, new THREE.Matrix4().makeTranslation(0, 0.22, 0.45).multiply(cheek.matrix), 0xa8783a);
  });

  const nasalGeom = new THREE.BoxGeometry(0.055, 0.26, 0.04);
  const nasal = new THREE.Mesh(nasalGeom, bronzeMat);
  nasal.position.set(0, -0.04, 0.49);
  helmetGroup.add(nasal);
  nasal.updateMatrix();
  recordSample(nasalGeom, new THREE.Matrix4().makeTranslation(0, 0.22, 0.45).multiply(nasal.matrix), 0xb88948);

  const crestGeom = new THREE.TorusGeometry(0.56, 0.075, 12, 32, Math.PI * 1.05);
  const crest = new THREE.Mesh(crestGeom, crimsonMat);
  crest.rotation.y = Math.PI * 0.5;
  crest.rotation.z = -Math.PI * 0.02;
  crest.position.set(0, 0.14, 0);
  crest.castShadow = true;
  helmetGroup.add(crest);
  crest.updateMatrix();
  recordSample(crestGeom, new THREE.Matrix4().makeTranslation(0, 0.22, 0.45).multiply(crest.matrix), 0x8c1e1e);

  const shields: THREE.Group[] = [];
  const shieldProfile = [
    new THREE.Vector2(0.0, 0.08),
    new THREE.Vector2(0.28, 0.06),
    new THREE.Vector2(0.46, 0.01),
    new THREE.Vector2(0.5, -0.02),
  ];
  const dishGeom = new THREE.LatheGeometry(shieldProfile, 28);
  dishGeom.rotateX(Math.PI * 0.5);
  const rimGeom = new THREE.TorusGeometry(0.49, 0.032, 10, 32);
  const bossGeom = new THREE.CylinderGeometry(0.09, 0.12, 0.06, 16);
  bossGeom.rotateX(Math.PI * 0.5);

  for (let i = 0; i < 5; i++) {
    const sGroup = new THREE.Group();
    const angle = (i - 2) * 0.28;
    const x = (i - 2) * 0.48;
    const z = -0.35 - Math.abs(i - 2) * 0.14;
    sGroup.position.set(x, -0.32, z);
    sGroup.rotation.y = -angle * 0.65;
    sGroup.userData.targetX = x;
    sGroup.userData.spreadX = x * 1.38;

    const dish = new THREE.Mesh(dishGeom, crimsonMat);
    const rim = new THREE.Mesh(rimGeom, bronzeMat);
    const boss = new THREE.Mesh(bossGeom, bronzeMat);
    boss.position.z = 0.08;
    dish.castShadow = true;
    rim.castShadow = true;
    sGroup.add(dish, rim, boss);
    group.add(sGroup);
    shields.push(sGroup);

    sGroup.updateMatrix();
    recordSample(dishGeom, sGroup.matrix, 0x841c1c);
    recordSample(rimGeom, sGroup.matrix, 0xa8783a);
  }

  return {
    group,
    helmetGroup,
    shields,
    materials: [bronzeMat, crimsonMat],
    samplerMesh: finalizeSamplerMesh(sampleGeoms, sampleColors),
  };
}

// ── Era 3: Greece — Antikythera Mechanism (Marble & Verdigris) ──
function createGearGeometry(outerR: number, innerR: number, teeth: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const toothRoot = outerR * 0.84;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.25;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.7;
    if (i === 0) shape.moveTo(Math.cos(a0) * toothRoot, Math.sin(a0) * toothRoot);
    else shape.lineTo(Math.cos(a0) * toothRoot, Math.sin(a0) * toothRoot);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * toothRoot, Math.sin(a3) * toothRoot);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 });
  geom.center();
  return geom;
}

export function buildGreeceAntikythera() {
  const group = new THREE.Group();
  const { map: verdigrisMap, bump } = createBronzeTexture(0.55);
  const marbleMap = createStoneTexture('#ded7c8', 6);

  const verdigrisMat = new THREE.MeshStandardMaterial({
    map: verdigrisMap, bumpMap: bump, bumpScale: 0.025, roughness: 0.48, metalness: 0.68, transparent: true, opacity: 1,
  });
  const marbleMat = new THREE.MeshStandardMaterial({
    map: marbleMap, roughness: 0.65, metalness: 0.06, transparent: true, opacity: 1,
  });

  const sampleGeoms: THREE.BufferGeometry[] = [];
  const sampleColors: THREE.Color[] = [];
  const record = (g: THREE.BufferGeometry, m: THREE.Matrix4, hex: number) => {
    const c = g.clone();
    c.applyMatrix4(m);
    sampleGeoms.push(c.index ? c.toNonIndexed() : c);
    sampleColors.push(new THREE.Color(hex));
  };

  // Carved marble housing frame with open cutaway
  const frameOuter = new THREE.Shape();
  frameOuter.moveTo(-1.1, -1.25);
  frameOuter.lineTo(1.1, -1.25);
  frameOuter.lineTo(1.1, 1.25);
  frameOuter.lineTo(-1.1, 1.25);
  frameOuter.closePath();
  const frameCut = new THREE.Path();
  frameCut.absarc(0, 0, 0.92, 0, Math.PI * 2, true);
  frameOuter.holes.push(frameCut);

  const frameGeom = new THREE.ExtrudeGeometry(frameOuter, { depth: 0.16, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 });
  frameGeom.center();
  const frameMesh = new THREE.Mesh(frameGeom, marbleMat);
  frameMesh.position.z = -0.14;
  frameMesh.castShadow = true;
  group.add(frameMesh);
  frameMesh.updateMatrix();
  record(frameGeom, frameMesh.matrix, 0xd8d0c0);

  // Interlocking verdigris gears + ratios
  const gearSpecs: { r: number; ir: number; teeth: number; pos: [number, number, number]; ratio: number }[] = [
    { r: 0.72, ir: 0.18, teeth: 28, pos: [0, 0, 0.02], ratio: 1 },
    { r: 0.42, ir: 0.1, teeth: 18, pos: [-0.52, 0.48, 0.12], ratio: -1.55 },
    { r: 0.36, ir: 0.09, teeth: 15, pos: [0.56, 0.42, 0.14], ratio: -1.86 },
    { r: 0.46, ir: 0.12, teeth: 20, pos: [0.46, -0.52, 0.08], ratio: -1.4 },
    { r: 0.32, ir: 0.08, teeth: 14, pos: [-0.54, -0.46, 0.16], ratio: 2.0 },
    { r: 0.24, ir: 0.06, teeth: 12, pos: [0.02, 0.62, 0.2], ratio: 2.4 },
  ];

  const gears: { mesh: THREE.Mesh; ratio: number }[] = [];
  gearSpecs.forEach((spec) => {
    const g = createGearGeometry(spec.r, spec.ir, spec.teeth, 0.06);
    const m = new THREE.Mesh(g, verdigrisMat);
    m.position.set(...spec.pos);
    m.castShadow = true;
    group.add(m);
    m.updateMatrix();
    record(g, m.matrix, 0x5c8b76);
    gears.push({ mesh: m, ratio: spec.ratio });
  });

  // Concentric dial ring & pointer hand
  const ringGeom = new THREE.TorusGeometry(0.86, 0.035, 10, 48);
  const ringMesh = new THREE.Mesh(ringGeom, verdigrisMat);
  ringMesh.position.z = 0.22;
  group.add(ringMesh);
  ringMesh.updateMatrix();
  record(ringGeom, ringMesh.matrix, 0x739c86);

  const handGeom = new THREE.BoxGeometry(0.75, 0.04, 0.025);
  const handMesh = new THREE.Mesh(handGeom, verdigrisMat);
  handMesh.position.set(0.3, 0, 0.26);
  group.add(handMesh);
  gears.push({ mesh: handMesh, ratio: 0.65 });

  return {
    group,
    gears,
    materials: [verdigrisMat, marbleMat],
    samplerMesh: finalizeSamplerMesh(sampleGeoms, sampleColors),
  };
}

// ── Era 4: Rome — Multi-Tiered Aqueduct (Limestone & Water Blue) ──
export function buildRomeAqueduct() {
  const group = new THREE.Group();
  const stoneMap = createStoneTexture('#cfc3ad', 12);

  const limestoneMat = new THREE.MeshStandardMaterial({
    map: stoneMap, roughness: 0.78, metalness: 0.06, transparent: true, opacity: 1,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x3b8ec4, emissive: 0x164a70, emissiveIntensity: 0.6, roughness: 0.18, metalness: 0.35, transparent: true, opacity: 1,
  });

  const sampleGeoms: THREE.BufferGeometry[] = [];
  const sampleColors: THREE.Color[] = [];
  const record = (g: THREE.BufferGeometry, m: THREE.Matrix4, hex: number) => {
    const c = g.clone();
    c.applyMatrix4(m);
    sampleGeoms.push(c.index ? c.toNonIndexed() : c);
    sampleColors.push(new THREE.Color(hex));
  };

  // Build 3 main arches (one per project)
  const archGroups: THREE.Group[] = [];
  const archShape = new THREE.Shape();
  archShape.moveTo(-0.48, -0.65);
  archShape.lineTo(-0.48, 0.55);
  archShape.lineTo(0.48, 0.55);
  archShape.lineTo(0.48, -0.65);
  archShape.lineTo(0.28, -0.65);
  archShape.lineTo(0.28, 0.05);
  archShape.absarc(0, 0.05, 0.28, 0, Math.PI, false);
  archShape.lineTo(-0.28, -0.65);
  archShape.closePath();

  const lowerArchGeom = new THREE.ExtrudeGeometry(archShape, { depth: 0.42, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 });
  lowerArchGeom.center();

  const upperArchGeom = lowerArchGeom.clone();
  upperArchGeom.scale(0.5, 0.52, 0.8);

  for (let i = 0; i < 3; i++) {
    const aGroup = new THREE.Group();
    const x = (i - 1) * 0.96;
    aGroup.position.set(x, -0.1, 0);
    aGroup.userData.targetY = -0.1;

    const lower = new THREE.Mesh(lowerArchGeom, limestoneMat);
    lower.castShadow = true;
    lower.receiveShadow = true;
    aGroup.add(lower);

    // Two upper tier arches per main bay (Pont du Gard cadence)
    [-0.24, 0.24].forEach((ux) => {
      const upper = new THREE.Mesh(upperArchGeom, limestoneMat);
      upper.position.set(ux, 0.88, 0);
      upper.castShadow = true;
      aGroup.add(upper);
      upper.updateMatrix();
      record(upperArchGeom, new THREE.Matrix4().makeTranslation(x, -0.1, 0).multiply(upper.matrix), 0xd3c7b2);
    });

    group.add(aGroup);
    archGroups.push(aGroup);
    aGroup.updateMatrix();
    record(lowerArchGeom, aGroup.matrix, 0xc9bca4);
  }

  // Top specus water channel + flowing water stream
  const troughGeom = new THREE.BoxGeometry(2.96, 0.14, 0.36);
  const trough = new THREE.Mesh(troughGeom, limestoneMat);
  trough.position.set(0, 1.15, 0);
  trough.castShadow = true;
  group.add(trough);
  trough.updateMatrix();
  record(troughGeom, trough.matrix, 0xd8cdb8);

  const waterGeom = new THREE.BoxGeometry(2.92, 0.08, 0.2);
  const waterMesh = new THREE.Mesh(waterGeom, waterMat);
  waterMesh.position.set(0, 1.24, 0);
  waterMesh.scale.x = 0.01;
  group.add(waterMesh);
  waterMesh.updateMatrix();
  record(waterGeom, new THREE.Matrix4().makeTranslation(0, 1.24, 0), 0x3b8ec4);

  return {
    group,
    archGroups,
    waterMesh,
    materials: [limestoneMat, waterMat],
    samplerMesh: finalizeSamplerMesh(sampleGeoms, sampleColors),
  };
}

// ── Era 5: Medieval — Gothic Cathedral & Jewel Stained Glass ──
export function buildMedievalCathedral() {
  const group = new THREE.Group();
  const stoneMap = createStoneTexture('#8d8982', 14);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneMap, roughness: 0.85, metalness: 0.08, transparent: true, opacity: 1,
  });

  // 3 jewel-toned stained glass materials (one per role in Experience)
  const jewelMats = [
    new THREE.MeshStandardMaterial({ color: 0xb8283c, emissive: 0xd93048, emissiveIntensity: 0.15, roughness: 0.2, transparent: true, opacity: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x2b6cb0, emissive: 0x3b8ce0, emissiveIntensity: 0.15, roughness: 0.2, transparent: true, opacity: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x2f855a, emissive: 0x38b276, emissiveIntensity: 0.15, roughness: 0.2, transparent: true, opacity: 1 }),
  ];

  const sampleGeoms: THREE.BufferGeometry[] = [];
  const sampleColors: THREE.Color[] = [];
  const record = (g: THREE.BufferGeometry, m: THREE.Matrix4, hex: number) => {
    const c = g.clone();
    c.applyMatrix4(m);
    sampleGeoms.push(c.index ? c.toNonIndexed() : c);
    sampleColors.push(new THREE.Color(hex));
  };

  const addStone = (g: THREE.BufferGeometry, pos: [number, number, number], hex = 0x8f8a82) => {
    const m = new THREE.Mesh(g, stoneMat);
    m.position.set(...pos);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    m.updateMatrix();
    record(g, m.matrix, hex);
    return m;
  };

  // Nave + twin flanking towers + spires
  addStone(new THREE.BoxGeometry(1.5, 1.55, 1.1), [0, -0.2, 0]);
  [-0.82, 0.82].forEach((tx) => {
    addStone(new THREE.BoxGeometry(0.46, 1.9, 0.65), [tx, -0.02, 0.12]);
    addStone(new THREE.ConeGeometry(0.32, 0.92, 6), [tx, 1.38, 0.12], 0x77736c);
  });
  // Central gable
  addStone(new THREE.ConeGeometry(0.68, 0.65, 4), [0, 0.9, 0.1]);

  // 3 levels of stained glass (top = newest role, mid, bottom)
  const tier0 = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), jewelMats[0]); // Rose window
  tier0.position.set(0, 0.34, 0.57);
  group.add(tier0);
  record(new THREE.CircleGeometry(0.28, 24), new THREE.Matrix4().makeTranslation(0, 0.34, 0.57), 0xd93048);

  [-0.26, 0, 0.26].forEach((lx) => {
    const lancet = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.04), jewelMats[1]);
    lancet.position.set(lx, -0.18, 0.57);
    group.add(lancet);
    record(new THREE.BoxGeometry(0.14, 0.42, 0.04), new THREE.Matrix4().makeTranslation(lx, -0.18, 0.57), 0x3b8ce0);
  });

  [-0.82, 0.82].forEach((tx) => {
    const portalGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.04), jewelMats[2]);
    portalGlass.position.set(tx, -0.58, 0.46);
    group.add(portalGlass);
    record(new THREE.BoxGeometry(0.18, 0.38, 0.04), new THREE.Matrix4().makeTranslation(tx, -0.58, 0.46), 0x38b276);
  });

  return {
    group,
    jewelMats,
    materials: [stoneMat, ...jewelMats],
    samplerMesh: finalizeSamplerMesh(sampleGeoms, sampleColors),
  };
}

// ── Era 6: Industry — 1850 Steam Engine & Rail/Sea Route Map ──
export function buildIndustrySteam() {
  const group = new THREE.Group();
  const { map: brassMap } = createBronzeTexture(0.05);

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x2a303b, roughness: 0.52, metalness: 0.78, transparent: true, opacity: 1,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    map: brassMap, roughness: 0.26, metalness: 0.88, transparent: true, opacity: 1,
  });
  const routeMat = new THREE.MeshStandardMaterial({
    color: 0xf0a83c, emissive: 0xffb020, emissiveIntensity: 0.85, roughness: 0.3, transparent: true, opacity: 1,
  });
  const steamMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4f0, roughness: 0.9, transparent: true, opacity: 0.45,
  });

  const sampleGeoms: THREE.BufferGeometry[] = [];
  const sampleColors: THREE.Color[] = [];
  const record = (g: THREE.BufferGeometry, m: THREE.Matrix4, hex: number) => {
    const c = g.clone();
    c.applyMatrix4(m);
    sampleGeoms.push(c.index ? c.toNonIndexed() : c);
    sampleColors.push(new THREE.Color(hex));
  };

  // Map plinth base
  const mapBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.62, 0.14, 32), ironMat);
  mapBase.position.set(0, -0.78, 0);
  mapBase.receiveShadow = true;
  group.add(mapBase);
  mapBase.updateMatrix();
  record(new THREE.CylinderGeometry(1.55, 1.62, 0.14, 32), mapBase.matrix, 0x353c48);

  // Locomotive body
  const loco = new THREE.Group();
  loco.position.set(0, -0.32, 0);
  group.add(loco);

  const boilerGeom = new THREE.CylinderGeometry(0.32, 0.32, 1.35, 20);
  boilerGeom.rotateZ(Math.PI * 0.5);
  const boiler = new THREE.Mesh(boilerGeom, ironMat);
  boiler.position.set(0.1, 0.12, 0);
  boiler.castShadow = true;
  loco.add(boiler);
  boiler.updateMatrix();
  record(boilerGeom, new THREE.Matrix4().makeTranslation(0, -0.32, 0).multiply(boiler.matrix), 0x3a414e);

  // Brass steam dome + funnel
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), brassMat);
  dome.position.set(0.05, 0.44, 0);
  loco.add(dome);
  dome.updateMatrix();
  record(new THREE.SphereGeometry(0.16, 16, 12), new THREE.Matrix4().makeTranslation(0, -0.32, 0).multiply(dome.matrix), 0xc49545);

  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.46, 16), ironMat);
  funnel.position.set(0.55, 0.52, 0);
  loco.add(funnel);
  funnel.updateMatrix();
  record(new THREE.CylinderGeometry(0.12, 0.08, 0.46, 16), new THREE.Matrix4().makeTranslation(0, -0.32, 0).multiply(funnel.matrix), 0x2f3540);

  // Cab
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.68), brassMat);
  cab.position.set(-0.62, 0.24, 0);
  cab.castShadow = true;
  loco.add(cab);
  cab.updateMatrix();
  record(new THREE.BoxGeometry(0.52, 0.72, 0.68), new THREE.Matrix4().makeTranslation(0, -0.32, 0).multiply(cab.matrix), 0xb88940);

  // Drive wheels
  const wheels: THREE.Mesh[] = [];
  [-0.55, -0.05, 0.45].forEach((wx) => {
    [-0.36, 0.36].forEach((wz) => {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 8, 20), brassMat);
      w.position.set(wx, -0.22, wz);
      loco.add(w);
      wheels.push(w);
      w.updateMatrix();
      record(new THREE.TorusGeometry(0.19, 0.045, 8, 20), new THREE.Matrix4().makeTranslation(0, -0.32, 0).multiply(w.matrix), 0xc49545);
    });
  });

  // Rail & sea route arcs over the map
  const routeCurves = [
    new THREE.CatmullRomCurve3([new THREE.Vector3(-1.3, -0.68, 0.4), new THREE.Vector3(-0.3, -0.4, 0.75), new THREE.Vector3(1.25, -0.68, 0.35)]),
    new THREE.CatmullRomCurve3([new THREE.Vector3(-1.1, -0.68, -0.5), new THREE.Vector3(0.1, -0.38, -0.85), new THREE.Vector3(1.3, -0.68, -0.25)]),
  ];
  const routes = routeCurves.map((curve) => {
    const tg = new THREE.TubeGeometry(curve, 32, 0.02, 8, false);
    const tm = new THREE.Mesh(tg, routeMat);
    group.add(tm);
    record(tg, new THREE.Matrix4(), 0xf0a83c);
    return tm;
  });

  // Steam puffs
  const puffs = [0, 1, 2].map((i) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.09 + i * 0.03, 12, 12), steamMat);
    p.position.set(0.55 - i * 0.12, 0.48 + i * 0.25, 0);
    group.add(p);
    return p;
  });

  return {
    group,
    wheels,
    routes,
    puffs,
    materials: [ironMat, brassMat, routeMat, steamMat],
    samplerMesh: finalizeSamplerMesh(sampleGeoms, sampleColors),
  };
}

// ── Era 7: Turning Point (1947–today) — Transistor & Screen Light ──
export function buildTurningTransistor() {
  const group = new THREE.Group();

  const siliconMat = new THREE.MeshStandardMaterial({
    color: 0x10141c, roughness: 0.28, metalness: 0.65, transparent: true, opacity: 1,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6a83c, emissive: 0x523408, emissiveIntensity: 0.35, roughness: 0.22, metalness: 0.92, transparent: true, opacity: 1,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x6ba6ff, emissive: 0x3b7be0, emissiveIntensity: 0.9, roughness: 0.15, transparent: true, opacity: 1,
  });

  const sampleGeoms: THREE.BufferGeometry[] = [];
  const sampleColors: THREE.Color[] = [];
  const record = (g: THREE.BufferGeometry, m: THREE.Matrix4, hex: number) => {
    const c = g.clone();
    c.applyMatrix4(m);
    sampleGeoms.push(c.index ? c.toNonIndexed() : c);
    sampleColors.push(new THREE.Color(hex));
  };

  // Sculpted TO-92 / point-contact transistor package + collar + screen-lit silicon die
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.66, 24, 1, false, 0, Math.PI * 1.45), siliconMat);
  cap.position.set(0, 0.28, 0);
  cap.rotation.y = -Math.PI * 0.22;
  cap.castShadow = true;
  group.add(cap);
  cap.updateMatrix();
  record(new THREE.CylinderGeometry(0.46, 0.46, 0.66, 24), cap.matrix, 0x1f2838);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 24), screenMat);
  collar.position.set(0, -0.05, 0);
  group.add(collar);
  collar.updateMatrix();
  record(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 24), collar.matrix, 0x6ba6ff);

  // 3 gold leads (Emitter, Base, Collector)
  [-0.24, 0, 0.24].forEach((lx) => {
    const leadGeom = new THREE.CylinderGeometry(0.032, 0.032, 0.95, 12);
    const lead = new THREE.Mesh(leadGeom, goldMat);
    lead.position.set(lx, -0.56, 0);
    group.add(lead);
    lead.updateMatrix();
    record(leadGeom, lead.matrix, 0xe6a83c);
  });

  // Blinking amber cursor bar right in front of the transistor
  const cursorMat = new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 1 });
  const cursorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.04), cursorMat);
  cursorMesh.position.set(0.72, 0.12, 0.3);
  group.add(cursorMesh);

  return {
    group,
    cursorMesh,
    cursorMat,
    materials: [siliconMat, goldMat, screenMat, cursorMat],
    samplerMesh: finalizeSamplerMesh(sampleGeoms, sampleColors),
  };
}

