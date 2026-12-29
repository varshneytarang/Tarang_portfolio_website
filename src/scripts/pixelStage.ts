import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  drawBronzeSky,
  drawBronzeSun,
  drawBronzeFarCitadel,
  drawBronzeMidCity,
  drawDroppingBricks,
  drawBronzeForeground,
  drawKilnFireSheet,
  drawBullockCartSheet,
  drawRiverBoatSheet,
} from './pixelSprites.ts';
import {
  drawSpartaSky,
  drawSpartaHelmet,
  drawSpartaShieldWall,
  drawSpartaBrazierSheet,
  drawGreeceSkySea,
  drawGreeceColumns,
  drawGearSprite,
  drawOwlSheet,
  drawGreekShipSheet,
  drawRomeSky,
  drawRomeArchUnit,
  drawRomeWaterSheet,
  drawRomanSoldierSheet,
  drawEagleSheet,
  drawMilestone,
  drawMedievalCathedral,
  drawIndustryBackdrop,
  drawTrainSheet,
  drawAlgorithmicBackdrop,
  drawTuringTapeSheet,
  drawTurningBackdrop,
  drawTransistorSprite,
  drawSatelliteSprite,
} from './pixelSpritesEras.ts';

gsap.registerPlugin(ScrollTrigger);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function addLayer(parent: HTMLElement, source: HTMLCanvasElement, cls: string): HTMLCanvasElement {
  source.className = `px-layer ${cls}`;
  parent.appendChild(source);
  return source;
}

function createSprite(
  parent: HTMLElement,
  sheet: HTMLCanvasElement,
  frameW: number,
  frameH: number,
  cls: string,
): { el: HTMLDivElement; setFrame: (f: number) => void } {
  const el = document.createElement('div');
  el.className = `px-sprite ${cls}`;
  el.style.width = `${frameW}px`;
  el.style.height = `${frameH}px`;
  el.style.backgroundImage = `url(${sheet.toDataURL()})`;
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundSize = `${sheet.width}px ${sheet.height}px`;
  parent.appendChild(el);
  return {
    el,
    setFrame: (f: number) => {
      el.style.backgroundPosition = `${-f * frameW}px 0px`;
    },
  };
}

export function initPixelStage(stage: HTMLElement): void {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReduced = reducedMotionQuery.matches;

  const world = document.createElement('div');
  world.className = 'px-world';
  stage.appendChild(world);

  const updateWorldScale = () => {
    const rect = stage.getBoundingClientRect();
    const isMobile = window.innerWidth < 900;
    const scale = isMobile
      ? Math.max(1, Math.floor(rect.width / 320))
      : Math.max(1, Math.ceil(Math.max(rect.width / 320, rect.height / 180)));
    world.style.transform = `translate(-50%, -50%) scale(${scale})`;
  };
  updateWorldScale();
  window.addEventListener('resize', updateWorldScale);

  // ── 1. BRONZE AGE ─────────────────────────────────────────
  const bronze = document.createElement('div');
  bronze.className = 'px-era';
  world.appendChild(bronze);
  addLayer(bronze, drawBronzeSky(), 'px-layer--sky');
  const bronzeSun = addLayer(bronze, drawBronzeSun(), 'px-sun');
  bronzeSun.style.zIndex = '2';
  const bronzeFar = addLayer(bronze, drawBronzeFarCitadel(), 'px-layer--far');
  const bronzeMid = addLayer(bronze, drawBronzeMidCity(), 'px-layer--mid');
  const brickA = addLayer(bronze, drawDroppingBricks(), 'px-bricks');
  const brickB = addLayer(bronze, drawDroppingBricks(), 'px-bricks');
  const cart = createSprite(bronze, drawBullockCartSheet(), 48, 28, 'px-cart');
  const boat = createSprite(bronze, drawRiverBoatSheet(), 44, 28, 'px-boat');
  const bronzeFg = addLayer(bronze, drawBronzeForeground(), 'px-layer--fg');
  const kiln = createSprite(bronze, drawKilnFireSheet(), 16, 24, 'px-kiln');

  // ── 2. SPARTA ─────────────────────────────────────────────
  const sparta = document.createElement('div');
  sparta.className = 'px-era';
  world.appendChild(sparta);
  addLayer(sparta, drawSpartaSky(), 'px-layer--sky');
  const spartaShields = addLayer(sparta, drawSpartaShieldWall(), 'px-layer--mid');
  const spartaHelmet = addLayer(sparta, drawSpartaHelmet(), 'px-layer--fg');
  const brazier = createSprite(sparta, drawSpartaBrazierSheet(), 24, 32, 'px-brazier');

  // ── 3. GREECE ─────────────────────────────────────────────
  const greece = document.createElement('div');
  greece.className = 'px-era';
  world.appendChild(greece);
  addLayer(greece, drawGreeceSkySea(), 'px-layer--sky');
  const greeceCols = addLayer(greece, drawGreeceColumns(), 'px-layer--far');
  const gearA = addLayer(greece, drawGearSprite(18), 'px-gear');
  const gearB = addLayer(greece, drawGearSprite(12), 'px-gear');
  const owl = createSprite(greece, drawOwlSheet(), 24, 20, 'px-owl');
  const ship = createSprite(greece, drawGreekShipSheet(), 40, 28, 'px-ship');

  // ── 4. ROME ───────────────────────────────────────────────
  const rome = document.createElement('div');
  rome.className = 'px-era';
  world.appendChild(rome);
  addLayer(rome, drawRomeSky(), 'px-layer--sky');
  const arches = [0, 1, 2].map(() => addLayer(rome, drawRomeArchUnit(), 'px-arch'));
  const romeWater = createSprite(rome, drawRomeWaterSheet(), 132, 8, 'px-water');
  const milestones = [0, 1, 2].map(() => addLayer(rome, drawMilestone(), 'px-milestone'));
  const soldier = createSprite(rome, drawRomanSoldierSheet(), 24, 24, 'px-soldier');
  const eagle = createSprite(rome, drawEagleSheet(), 24, 20, 'px-eagle');

  // ── 5. MEDIEVAL ───────────────────────────────────────────
  const medieval = document.createElement('div');
  medieval.className = 'px-era';
  world.appendChild(medieval);
  const cathedral = addLayer(medieval, drawMedievalCathedral(), 'px-layer--mid');

  // ── 6. INDUSTRY ───────────────────────────────────────────
  const industry = document.createElement('div');
  industry.className = 'px-era';
  world.appendChild(industry);
  addLayer(industry, drawIndustryBackdrop(), 'px-layer--sky');
  const train = createSprite(industry, drawTrainSheet(), 64, 36, 'px-train');

  // ── 7. COMPETITIVE PROGRAMMING (WWII to 2005) ─────────────
  const cpEra = document.createElement('div');
  cpEra.className = 'px-era';
  world.appendChild(cpEra);
  addLayer(cpEra, drawAlgorithmicBackdrop(), 'px-layer--sky');
  const turingTape = createSprite(cpEra, drawTuringTapeSheet(), 120, 12, 'px-tape');

  // ── 8. TURNING POINT ──────────────────────────────────────
  const turning = document.createElement('div');
  turning.className = 'px-era';
  world.appendChild(turning);
  addLayer(turning, drawTurningBackdrop(), 'px-layer--sky');
  const transistor = addLayer(turning, drawTransistorSprite(), 'px-transistor');
  const satellite = addLayer(turning, drawSatelliteSprite(), 'px-satellite');

  // Traveling amber spark (lives across all eras, ends as blinking cursor)
  const spark = document.createElement('div');
  spark.className = 'px-amber-spark';
  world.appendChild(spark);

  const eraGroups = [bronze, sparta, greece, rome, medieval, industry, cpEra, turning];
  const eraIds = ['intro', 'skills', 'about', 'projects', 'experience', 'achievements', 'competitive-programming', 'contact'];
  const eraYears = ['2500 BCE', '480 BCE', '100 BCE', '50 CE', '1200 CE', '1850 CE', '1939–2005', '2005–2026'];

  // Panel entrances: strictly top-to-bottom, with pixels assembling directly into each panel
  const panelColors = ['#0D121C', '#182235', '#F3ECE0', '#B7C0CF', '#FFB020'];
  const renderPanelPixelAssembly = (
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    p: number,
  ) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    if (p <= 0.01 || p >= 0.99) return;

    const revealY = Math.floor(p * h);
    const bandH = 26;
    const count = 900;
    let s = 48271;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const tx = Math.floor(rnd() * w);
      const ty = Math.floor(revealY - bandH * 0.4 + rnd() * bandH);
      if (ty < 0 || ty >= h) continue;
      // Pixels converge downward from above into their exact slot on the panel edge
      const dist = (1 - p) * (12 + rnd() * 24);
      const py = Math.max(0, Math.min(h - 2, Math.floor(ty - dist * (1 - p))));
      ctx.fillStyle = panelColors[i % panelColors.length];
      ctx.fillRect(tx, py, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }
  };

  if (!prefersReduced) {
    eraIds.forEach((id) => {
      const panel = document.querySelector<HTMLElement>(`#${id} .era-panel`);
      if (!panel) return;

      const pCanvas = document.createElement('canvas');
      pCanvas.className = 'panel-pixel-form';
      pCanvas.setAttribute('aria-hidden', 'true');
      pCanvas.width = 160;
      pCanvas.height = Math.max(120, Math.round((panel.offsetHeight / Math.max(panel.offsetWidth, 1)) * 160));
      panel.appendChild(pCanvas);
      const pCtx = pCanvas.getContext('2d')!;
      pCtx.imageSmoothingEnabled = false;

      if (id === 'intro') {
        gsap.fromTo(
          panel,
          { clipPath: 'inset(0% 0% 100% 0%)', y: -14 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            duration: 0.65,
            ease: 'steps(12)',
            clearProps: 'clipPath,transform',
            onUpdate() {
              renderPanelPixelAssembly(pCanvas, pCtx, this.progress());
            },
            onComplete() {
              pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
            },
          },
        );
      } else {
        gsap.fromTo(
          panel,
          { clipPath: 'inset(0% 0% 100% 0%)', y: -14 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            ease: 'steps(12)',
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: `#${id}`,
              start: 'top 95%',
              end: 'top 58%',
              scrub: true,
              onUpdate: (self) => {
                renderPanelPixelAssembly(pCanvas, pCtx, self.progress);
              },
            },
          },
        );
      }
    });
  }

  // Track 0..1 progress per era section + active nav/year
  const progresses = [0.35, 0, 0, 0, 0, 0, 0, 0];
  const yearEl = document.getElementById('year-counter');
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-links a[data-nav-target]'));

  const setActiveEra = (idx: number) => {
    if (yearEl) yearEl.textContent = eraYears[idx];
    const id = eraIds[idx];
    navLinks.forEach((link) => {
      if (link.dataset.navTarget === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  eraIds.forEach((id, idx) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        progresses[idx] = self.progress;
      },
    });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 52%',
      end: 'bottom 48%',
      onEnter: () => setActiveEra(idx),
      onEnterBack: () => setActiveEra(idx),
    });
  });

  let rafId = 0;
  const startTime = performance.now();

  const render = (now: number) => {
    if (document.hidden) return;
    const elapsed = (now - startTime) / 1000;

    // Pick dominant active era (highest progress in [0.05..0.95], or closest)
    let activeIdx = 0;
    let bestScore = -1;
    for (let i = 0; i < progresses.length; i++) {
      const p = progresses[i];
      const dist = Math.abs(p - 0.5);
      const score = p > 0 && p < 1 ? 1 - dist : 0;
      if (score > bestScore) {
        bestScore = score;
        activeIdx = i;
      }
    }

    eraGroups.forEach((g, idx) => {
      const p = progresses[idx];
      const visible = idx === activeIdx || (p > 0.02 && p < 0.98);
      g.style.display = visible ? 'block' : 'none';
      if (visible) {
        if (prefersReduced || idx === 0 && p <= 0.35) {
          g.style.clipPath = 'inset(0% 0% 0% 0%)';
          g.style.opacity = '1';
        } else {
          // Top-to-bottom pixel wipe as each era enters from the top
          const enterPct = clamp(p / 0.22, 0, 1);
          const bottomClip = Math.round((1 - enterPct) * 100);
          g.style.clipPath = `inset(0% 0% ${bottomClip}% 0%)`;
          const op = p > 0.9 ? (1 - p) / 0.1 : 1;
          g.style.opacity = String(idx === activeIdx ? Math.max(op, 0.9) : op);
        }
      }
    });

    const p0 = prefersReduced ? 0.5 : progresses[0];
    const arrive0 = clamp(p0 / 0.3, 0, 1);
    const act0 = clamp((p0 - 0.3) / 0.45, 0, 1);
    const leave0 = clamp((p0 - 0.75) / 0.25, 0, 1);

    bronzeSun.style.transform = `translate3d(218px, ${Math.round(112 - arrive0 * 64 + leave0 * 24)}px, 0)`;
    bronzeFar.style.transform = `translate3d(${Math.round(-act0 * 10 - leave0 * 14)}px, 0, 0)`;
    bronzeMid.style.transform = `translate3d(${Math.round(-act0 * 18 - leave0 * 24)}px, 0, 0)`;
    bronzeFg.style.transform = `translate3d(${Math.round(-act0 * 28 - leave0 * 36)}px, 0, 0)`;
    brickA.style.transform = `translate3d(141px, ${Math.round(32 + clamp((arrive0 - 0.1) / 0.6, 0, 1) * 66)}px, 0)`;
    brickB.style.transform = `translate3d(253px, ${Math.round(24 + clamp((arrive0 - 0.3) / 0.6, 0, 1) * 70)}px, 0)`;
    cart.el.style.transform = `translate3d(${Math.round(-48 + arrive0 * 96 + act0 * 75 + leave0 * 80)}px, 102px, 0)`;
    boat.el.style.transform = `translate3d(${Math.round(320 - arrive0 * 110 - act0 * 90 - leave0 * 90)}px, ${133 + (prefersReduced ? 0 : Math.round(Math.sin(elapsed * 2.5)))}px, 0)`;
    kiln.el.style.transform = `translate3d(${Math.round(275 - act0 * 28 - leave0 * 36)}px, 108px, 0)`;

    // Sparta
    const p1 = prefersReduced ? 0.5 : progresses[1];
    const a1 = clamp(p1 / 0.3, 0, 1);
    const act1 = clamp((p1 - 0.3) / 0.45, 0, 1);
    spartaShields.style.transform = `translate3d(${Math.round(-120 + a1 * 145)}px, 102px, 0)`;
    spartaHelmet.style.transform = `translate3d(78px, ${Math.round(140 - a1 * 76 + act1 * 6)}px, 0)`;
    brazier.el.style.transform = `translate3d(24px, 118px, 0)`;

    // Greece
    const p2 = prefersReduced ? 0.5 : progresses[2];
    const a2 = clamp(p2 / 0.3, 0, 1);
    const act2 = clamp((p2 - 0.3) / 0.45, 0, 1);
    greeceCols.style.transform = `translate3d(172px, ${Math.round(140 - a2 * 82)}px, 0)`;
    gearA.style.transform = `translate3d(${Math.round(330 - a2 * 130)}px, 58px, 0) rotate(${Math.round(p2 * 360)}deg)`;
    gearB.style.transform = `translate3d(${Math.round(-40 + a2 * 212)}px, 84px, 0) rotate(${Math.round(-p2 * 520)}deg)`;
    owl.el.style.transform = `translate3d(${Math.round(320 - p2 * 260)}px, ${Math.round(26 + Math.sin(p2 * 8) * 6)}px, 0)`;
    ship.el.style.transform = `translate3d(${Math.round(280 - act2 * 140)}px, 128px, 0)`;

    // Rome
    const p3 = prefersReduced ? 0.5 : progresses[3];
    arches.forEach((arch, i) => {
      const u = clamp((p3 - i * 0.12) / 0.25, 0, 1);
      arch.style.transform = `translate3d(${16 + i * 44}px, ${Math.round(130 - u * 64)}px, 0)`;
    });
    romeWater.el.style.transform = `translate3d(16px, 60px, 0)`;
    milestones.forEach((ms, i) => {
      const u = clamp((p3 - 0.2 - i * 0.14) / 0.22, 0, 1);
      ms.style.transform = `translate3d(${28 + i * 44}px, ${Math.round(160 - u * 34)}px, 0)`;
    });
    soldier.el.style.transform = `translate3d(${Math.round(180 - p3 * 135)}px, 118px, 0)`;
    eagle.el.style.transform = `translate3d(${Math.round(140 - p3 * 120)}px, ${Math.round(12 + Math.sin(p3 * Math.PI) * 32)}px, 0)`;

    // Medieval
    const p4 = prefersReduced ? 0.5 : progresses[4];
    cathedral.style.transform = `translate3d(0, ${Math.round(45 - clamp(p4 / 0.35, 0, 1) * 45)}px, 0)`;

    // Industry
    const p5 = prefersReduced ? 0.5 : progresses[5];
    train.el.style.transform = `translate3d(${Math.round(-64 + p5 * 220)}px, 94px, 0)`;

    // Algorithmic Era (WWII to 2005)
    turingTape.el.style.transform = `translate3d(168px, 150px, 0)`;

    // Turning point / Modern Era (2005 to 2026)
    const p7 = prefersReduced ? 0.5 : progresses[7];
    const a7 = clamp(p7 / 0.35, 0, 1);
    transistor.style.transform = `translate3d(76px, ${Math.round(-50 + a7 * 112)}px, 0)`;
    satellite.style.transform = `translate3d(${Math.round(30 + p7 * 110)}px, 24px, 0)`;

    // Traveling amber spark -> blinking cursor in Modern Era
    const sparkTargets = [
      [282 - act0 * 28, 126],
      [35, 130],
      [220, 74],
      [82, 62],
      [221, 90],
      [210, 108],
      [228, 62],
      [122, 78],
    ];
    const [sx, sy] = sparkTargets[activeIdx];
    spark.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0)`;
    if (activeIdx === 7) {
      spark.classList.add('px-amber-spark--cursor');
      spark.style.opacity = prefersReduced || Math.sin(elapsed * 4.5) > 0 ? '1' : '0.15';
    } else {
      spark.classList.remove('px-amber-spark--cursor');
      spark.style.opacity = '1';
    }

    // Sprite frame animations
    if (!prefersReduced) {
      const f4 = Math.floor(elapsed * 6) % 4;
      const f2 = Math.floor(elapsed * 5) % 2;
      cart.setFrame(Math.floor((elapsed * 3 + p0 * 14) % 4));
      boat.setFrame(f4);
      kiln.setFrame(f4);
      brazier.setFrame(f4);
      owl.setFrame(f4);
      ship.setFrame(f4);
      romeWater.setFrame(f2);
      soldier.setFrame(Math.floor((elapsed * 4 + p3 * 16) % 4));
      eagle.setFrame(f4);
      train.setFrame(f2);
      turingTape.setFrame(f2);
    }

    rafId = requestAnimationFrame(render);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(rafId);
    else rafId = requestAnimationFrame(render);
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    prefersReduced = e.matches;
  });

  rafId = requestAnimationFrame(render);
}
