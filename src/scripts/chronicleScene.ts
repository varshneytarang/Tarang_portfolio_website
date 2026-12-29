import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  buildBronzeAgeCity,
  buildSpartaScene,
  buildGreeceAntikythera,
  buildRomeAqueduct,
  buildMedievalCathedral,
  buildIndustrySteam,
  buildTurningTransistor,
  seededRandom,
} from './eras.ts';

gsap.registerPlugin(ScrollTrigger);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function buildDustTransitionSystem(
  fromSamplerMesh: THREE.Mesh,
  toSamplerMesh: THREE.Mesh,
  pointCount: number,
): { points: THREE.Points; material: THREE.ShaderMaterial } {
  const samplerA = new MeshSurfaceSampler(fromSamplerMesh).build();
  const samplerB = new MeshSurfaceSampler(toSamplerMesh).build();

  const fromPos = new Float32Array(pointCount * 3);
  const toPos = new Float32Array(pointCount * 3);
  const fromColor = new Float32Array(pointCount * 3);
  const toColor = new Float32Array(pointCount * 3);
  const delays = new Float32Array(pointCount);
  const drifts = new Float32Array(pointCount * 3);

  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const c = new THREE.Color();
  const rand = seededRandom(777);

  for (let i = 0; i < pointCount; i++) {
    const i3 = i * 3;
    samplerA.sample(p, n, c);
    fromPos[i3] = p.x;
    fromPos[i3 + 1] = p.y;
    fromPos[i3 + 2] = p.z;
    fromColor[i3] = c.r;
    fromColor[i3 + 1] = c.g;
    fromColor[i3 + 2] = c.b;

    samplerB.sample(p, n, c);
    toPos[i3] = p.x;
    toPos[i3 + 1] = p.y;
    toPos[i3 + 2] = p.z;
    toColor[i3] = c.r;
    toColor[i3 + 1] = c.g;
    toColor[i3 + 2] = c.b;

    delays[i] = rand() * 0.25;
    drifts[i3] = (rand() - 0.5) * 1.4;
    drifts[i3 + 1] = -0.8 - rand() * 1.4;
    drifts[i3 + 2] = (rand() - 0.5) * 1.1;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(fromPos, 3));
  geom.setAttribute('aFromPos', new THREE.BufferAttribute(fromPos, 3));
  geom.setAttribute('aToPos', new THREE.BufferAttribute(toPos, 3));
  geom.setAttribute('aFromColor', new THREE.BufferAttribute(fromColor, 3));
  geom.setAttribute('aToColor', new THREE.BufferAttribute(toColor, 3));
  geom.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));
  geom.setAttribute('aDrift', new THREE.BufferAttribute(drifts, 3));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uProgress: { value: 0 },
      uOpacity: { value: 0 },
      uPointSize: { value: pointCount === 8000 ? 3.2 : 2.6 },
    },
    vertexShader: `
      attribute vec3 aFromPos;
      attribute vec3 aToPos;
      attribute vec3 aFromColor;
      attribute vec3 aToColor;
      attribute float aDelay;
      attribute vec3 aDrift;

      uniform float uProgress;
      uniform float uPointSize;

      varying vec3 vColor;

      void main() {
        float u = clamp((uProgress - aDelay) / 0.75, 0.0, 1.0);
        float e = u * u * (3.0 - 2.0 * u);
        vec3 pos = mix(aFromPos, aToPos, e) + aDrift * sin(3.14159265 * u);
        vColor = mix(aFromColor, aToColor, e);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = uPointSize * (8.0 / max(-mvPosition.z, 1.0));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vColor;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.1, d) * uOpacity;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
  });

  return { points: new THREE.Points(geom, material), material };
}

export function initChronicle(canvas: HTMLCanvasElement): void {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReduced = reducedMotionQuery.matches;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return;
  }

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const isMobile = () => window.innerWidth < 900;
  const updateDPR = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2));
  };
  updateDPR();
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.65, 8.2);

  const ambient = new THREE.AmbientLight(0x2a3142, 0.72);
  const keySpot = new THREE.DirectionalLight(0xffd29b, 2.4);
  keySpot.position.set(4.5, 7.5, 5.5);
  keySpot.castShadow = true;
  keySpot.shadow.mapSize.set(1024, 1024);
  keySpot.shadow.bias = -0.0005;

  const coolRim = new THREE.DirectionalLight(0x6382b8, 0.8);
  coolRim.position.set(-5.5, 2.5, -5.0);
  scene.add(ambient, keySpot, coolRim);

  // Build all 7 Eras
  const bronze = buildBronzeAgeCity();
  const sparta = buildSpartaScene();
  const greece = buildGreeceAntikythera();
  const rome = buildRomeAqueduct();
  const medieval = buildMedievalCathedral();
  const industry = buildIndustrySteam();
  const turning = buildTurningTransistor();

  const eras = [bronze, sparta, greece, rome, medieval, industry, turning];
  eras.forEach((era, i) => {
    era.group.visible = i === 0;
  });

  const stageGroup = new THREE.Group();
  eras.forEach((era) => stageGroup.add(era.group));
  scene.add(stageGroup);

  // Traveling amber ember
  const emberMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffb020 }),
  );
  const emberLight = new THREE.PointLight(0xffa420, 2.2, 4.5);
  emberMesh.add(emberLight);
  stageGroup.add(emberMesh);

  const emberAnchors = [
    bronze.kilnEmberPos,
    new THREE.Vector3(0.32, 0.26, 0.85),
    new THREE.Vector3(0.18, 0.14, 0.35),
    new THREE.Vector3(0.0, 1.32, 0.25),
    new THREE.Vector3(0.0, 0.34, 0.68),
    new THREE.Vector3(0.55, 0.24, 0.22),
    new THREE.Vector3(0.72, 0.12, 0.32),
  ];

  // Ambient dust motes
  const moteCount = isMobile() ? 120 : 280;
  const motePos = new Float32Array(moteCount * 3);
  const mRand = seededRandom(555);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (mRand() - 0.5) * 12;
    motePos[i * 3 + 1] = (mRand() - 0.5) * 7;
    motePos[i * 3 + 2] = (mRand() - 0.5) * 6;
  }
  const moteGeom = new THREE.BufferGeometry();
  moteGeom.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeom,
    new THREE.PointsMaterial({ color: 0xf0d6ad, size: 0.025, transparent: true, opacity: 0.35 }),
  );
  scene.add(motes);

  // All 6 dust transitions
  const dustCount = isMobile() ? 8000 : 30000;
  const dustSystems = [
    buildDustTransitionSystem(bronze.samplerMesh, sparta.samplerMesh, dustCount),
    buildDustTransitionSystem(sparta.samplerMesh, greece.samplerMesh, dustCount),
    buildDustTransitionSystem(greece.samplerMesh, rome.samplerMesh, dustCount),
    buildDustTransitionSystem(rome.samplerMesh, medieval.samplerMesh, dustCount),
    buildDustTransitionSystem(medieval.samplerMesh, industry.samplerMesh, dustCount),
    buildDustTransitionSystem(industry.samplerMesh, turning.samplerMesh, dustCount),
  ];
  dustSystems.forEach((d) => {
    d.points.visible = false;
    stageGroup.add(d.points);
  });

  const state = {
    transitions: [0, 0, 0, 0, 0, 0],
    live: [1, 0, 0, 0, 0, 0, 0],
  };

  const yearEl = document.getElementById('year-counter');
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-links a[data-nav-target]'));
  const setActiveNav = (id: string) => {
    for (const link of navLinks) {
      if (link.dataset.navTarget === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };

  const formatYear = (num: number): string => {
    const r = Math.round(num);
    if (r < 0) return `${Math.abs(r)} BCE`;
    if (r === 0) return '1 CE';
    return r >= 1947 ? `${r}` : `${r} CE`;
  };

  const eraIds = ['intro', 'skills', 'about', 'projects', 'experience', 'achievements', 'contact'];
  const eraNumericYears = [-2500, -480, -100, 50, 1200, 1850, 2026];

  for (let i = 1; i < eraIds.length; i++) {
    const el = document.getElementById(eraIds[i]);
    if (!el) continue;
    ScrollTrigger.create({
      trigger: el,
      start: isMobile() ? 'top bottom' : 'top 80%',
      end: isMobile() ? 'top 45%' : 'top 20%',
      scrub: true,
      onUpdate: (self) => {
        state.transitions[i - 1] = self.progress;
        if (yearEl) {
          const yA = eraNumericYears[i - 1];
          const yB = eraNumericYears[i];
          yearEl.textContent = formatYear(yA + (yB - yA) * self.progress);
        }
      },
    });

    ScrollTrigger.create({
      trigger: el,
      start: 'top 50%',
      end: 'bottom 30%',
      scrub: true,
      onUpdate: (self) => {
        state.live[i] = self.progress;
      },
    });
  }

  eraIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 48%',
      end: 'bottom 48%',
      onEnter: () => setActiveNav(id),
      onEnterBack: () => setActiveNav(id),
    });
  });

  const onResize = () => {
    updateDPR();
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };
  window.addEventListener('resize', onResize);

  const sideDirs = [1, -1, 1, -1, 1, -1, 0];
  const yTargets = [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 1.48];
  const startTime = performance.now();
  let rafId = 0;

  const renderFrame = (now: number) => {
    if (document.hidden) return;
    const elapsed = (now - startTime) / 1000;

    let stage = 0;
    let t = 0;
    for (let i = 0; i < state.transitions.length; i++) {
      if (state.transitions[i] > 0) {
        stage = i;
        t = state.transitions[i];
      }
    }

    if (isMobile()) {
      const mobileY = stage === 5 && t > 0.5 ? 0.55 : 0.15;
      stageGroup.position.set(0, mobileY, -0.8);
    } else {
      const offset = clamp((window.innerWidth / window.innerHeight) * 1.25, 1.55, 2.45);
      const travel = smoothstep(0, 1, t);
      const dir = sideDirs[stage] + (sideDirs[stage + 1] - sideDirs[stage]) * travel;
      const y = yTargets[stage] + (yTargets[stage + 1] - yTargets[stage]) * travel;
      stageGroup.position.set(offset * dir, y, 0);
    }

    const fromOpacity = prefersReduced ? (t < 0.5 ? 1 : 0) : 1 - smoothstep(0.0, 0.1, t);
    const toOpacity = prefersReduced ? (t >= 0.5 ? 1 : 0) : smoothstep(0.9, 1.0, t);
    const dustOpacity = prefersReduced
      ? 0
      : t <= 0.01 || t >= 0.99
        ? 0
        : t < 0.1
          ? smoothstep(0, 0.1, t)
          : t > 0.9
            ? 1 - smoothstep(0.9, 1, t)
            : 1;

    eras.forEach((era, idx) => {
      let op = 0;
      if (idx === stage) op = fromOpacity;
      else if (idx === stage + 1) op = toOpacity;
      era.group.visible = op > 0.01;
      era.materials.forEach((m) => (m.opacity = op));
    });

    dustSystems.forEach((d, idx) => {
      const active = idx === stage && dustOpacity > 0.01;
      d.points.visible = active;
      if (active) {
        d.material.uniforms.uProgress.value = t;
        d.material.uniforms.uOpacity.value = dustOpacity;
      }
    });

    // Era 1: Bronze Age brick rise
    const arrive = clamp(elapsed / 1.4, 0, 1);
    bronze.risingBlocks.forEach((m, idx) => {
      const u = clamp((arrive - (idx / bronze.risingBlocks.length) * 0.35) / 0.65, 0, 1);
      m.position.y = (m.userData.targetY as number) - (1 - u * u * (3 - 2 * u)) * 0.45;
    });

    // Era 2: Sparta helmet & shields
    sparta.helmetGroup.rotation.y = -0.35 + Math.sin(elapsed * 0.45) * 0.25 + state.live[1] * 0.9;
    const lockE = smoothstep(0, 0.65, state.live[1]);
    sparta.shields.forEach((s) => {
      const sx = s.userData.spreadX as number;
      const tx = s.userData.targetX as number;
      s.position.x = sx + (tx - sx) * lockE;
    });

    // Era 3: Greece Antikythera gears
    const gearAngle = state.live[2] * Math.PI * 2.2 + elapsed * 0.12;
    greece.gears.forEach((g) => {
      g.mesh.rotation.z = gearAngle * g.ratio;
    });

    // Era 4: Rome Aqueduct arches + water
    const rLive = state.live[3];
    rome.archGroups.forEach((a, idx) => {
      const u = clamp((rLive - idx * 0.16) / 0.35, 0, 1);
      const e = u * u * (3 - 2 * u);
      a.position.y = (a.userData.targetY as number) - (1 - e) * 0.65;
    });
    const waterScale = smoothstep(0.45, 0.9, rLive);
    rome.waterMesh.scale.x = Math.max(0.01, waterScale);
    rome.waterMesh.position.x = -1.46 * (1 - waterScale);

    // Era 5: Medieval Cathedral stained glass lights up per role
    const mLive = state.live[4];
    medieval.jewelMats.forEach((mat, idx) => {
      const lit = smoothstep(idx * 0.25, idx * 0.25 + 0.35, mLive);
      mat.emissiveIntensity = (0.2 + lit * 1.45) * mat.opacity;
    });

    // Era 6: Industry Steam wheels + steam puffs + route pulse
    const iLive = state.live[5];
    industry.wheels.forEach((w) => {
      w.rotation.z = -elapsed * 1.2 - iLive * Math.PI * 2;
    });
    industry.puffs.forEach((p, idx) => {
      const cycle = (elapsed * 0.55 + idx * 0.33) % 1;
      p.position.y = 0.45 + cycle * 0.85;
      p.position.x = 0.55 - cycle * 0.45;
      p.scale.setScalar(0.7 + cycle * 0.8);
    });

    // Era 7: Turning point blinking amber cursor
    const blink = Math.sin(elapsed * 4.2) > 0 ? 1 : 0.15;
    turning.cursorMat.opacity = turning.group.visible ? blink * turning.materials[0].opacity : 0;

    // Traveling amber ember
    const emberE = smoothstep(0, 1, t);
    emberMesh.position.lerpVectors(emberAnchors[stage], emberAnchors[stage + 1], emberE);
    emberMesh.position.y += Math.sin(Math.PI * emberE) * 0.75 + Math.sin(elapsed * 3.0) * 0.025;
    emberLight.intensity = 2.0 + Math.sin(elapsed * 4.5) * 0.35;
    emberMesh.visible = !(stage === 5 && t > 0.92); // Ember becomes the blinking cursor in Turning Point

    motes.visible = !prefersReduced;
    stageGroup.rotation.y = prefersReduced ? 0 : Math.sin(elapsed * 0.22) * 0.08;
    motes.rotation.y = prefersReduced ? 0 : elapsed * 0.02;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderFrame);
  };

  reducedMotionQuery.addEventListener('change', (e) => {
    prefersReduced = e.matches;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(rafId);
    else rafId = requestAnimationFrame(renderFrame);
  });

  rafId = requestAnimationFrame(renderFrame);
}
