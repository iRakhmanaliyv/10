import * as THREE from 'three';
import gsap from 'gsap';
window.gsap = gsap;
import { EDU_ITEMS, EDU_ITEMS_UZ, getKidsProgress, isEduGameOpen, openEduGameLazy, closeEduGameLazy, loadEduEngine } from './edu-catalog.ts';
import { CATEGORY_KEY, CATEGORY_ORDER, YEAR_KEY, YEAR_ORDER, categoryName, yearName, getLang, localizeGameItem, localizeGameItems, uiText } from './content-i18n.js';
import { initLivingBackground, initLiquidGlassNavbar, setLivingBgRoute, spawnBgPulse } from './living-bg.ts';
import { createMagicalLearningWorld } from './learning-sphere.ts';
import { isDayMode, onThemeChange } from './theme.ts';
import { isModernDesign, onDesignSystemChange } from './design-system.ts';
import { initMotionSensor, getMotionParallax } from './motion-sensor.ts';
import { LEARNING_PORTALS, getGameVisual, renderCircularOrbHtml } from './game-visuals.ts';
import {
  debounce,
  isSoftwareWebGL,
  isLowEndDevice,
  getInitialQualityTier,
  getTierDpr,
  createAdaptiveQualityMonitor
} from './perf.ts';

window.__alifBoot = 'modules-ok';

const isSoftwareGl = isSoftwareWebGL();
let qualityTier = getInitialQualityTier();
const lowEnd = qualityTier === 'low' || isLowEndDevice() || isSoftwareGl;
document.body.classList.toggle('is-low-end', lowEnd);

initMotionSensor();
initLivingBackground();
const syncDockPill = initLiquidGlassNavbar();

// ── 1. Shared Data & Helpers ─────────────────────────────────────────────────
const ITEMS = EDU_ITEMS;
const PALETTE = {
  night: 0x0b0719,
  violet: 0xa78bfa,
  violetDeep: 0x4c1d95,
  cyan: 0x2563eb,
  magenta: 0x34d399
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouchDevice = () => ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

function makeLoopDriver(renderer, onFrame) {
  let running = false;
  let rafId = 0;
  let timerId = 0;
  let lastTime = 0;
  let lastDraw = 0;
  let minFrameMs = lowEnd && !isSoftwareGl ? 1000 / 35 : 0;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!running) {
          try { gl.deleteSync(sync); } catch {}
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          try { gl.deleteSync(sync); } catch {}
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    } else {
      timerId = window.setTimeout(cb, 80);
    }
  }

  function tick(now) {
    if (!running || document.hidden) return;
    const t = typeof now === 'number' ? now : performance.now();
    if (minFrameMs && lastDraw && t - lastDraw < minFrameMs - 1) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    lastDraw = t;
    const dt = lastTime ? Math.min((t - lastTime) / 1000, 0.05) : 1 / 60;
    lastTime = t;
    onFrame(dt, t / 1000, t);
    if (!running) return;
    if (isSoftwareGl) {
      afterDraw(() => tick(performance.now()));
    } else {
      rafId = requestAnimationFrame(tick);
    }
  }

  return {
    setMinFrameMs(ms) {
      minFrameMs = isSoftwareGl ? 0 : Math.max(0, ms);
    },
    start() {
      if (running || document.hidden) return;
      running = true;
      lastTime = performance.now();
      lastDraw = 0;
      rafId = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    }
  };
}

// ── 2. Shared Dock & Dynamic Route Router ────────────────────────────────────
const dockEl = document.getElementById('dock');
const menuBtn = document.getElementById('dock-menu-btn');
const menuPanel = document.getElementById('dock-menu-panel');
const tabEls = Array.from(dockEl.querySelectorAll('.dock-tab'));
let dockRevealed = false;
let menuOpen = false;

function revealDock(immediate = false) {
  if (dockRevealed) return;
  dockRevealed = true;
  dockEl.style.pointerEvents = 'auto';
  if (immediate || reducedMotion) {
    gsap.set(dockEl, { y: 0, opacity: 1 });
    syncDockPill();
  } else {
    gsap.fromTo(dockEl, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', onComplete: syncDockPill });
  }
  requestAnimationFrame(syncDockPill);
}

function setMenuOpen(open) {
  menuOpen = open;
  menuBtn.classList.toggle('is-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuPanel.classList.toggle('is-open', open);
  menuPanel.setAttribute('aria-hidden', String(!open));
}

menuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  setMenuOpen(!menuOpen);
});

document.addEventListener('pointerdown', (e) => {
  if (menuOpen && !menuPanel.contains(e.target) && !menuBtn.contains(e.target)) {
    setMenuOpen(false);
  }
});

const viewBuilders = {};
const viewInstances = {};
const viewPromises = {};
let currentRoute = null;
let routeEpoch = 0;
let activeViewDriver = null;

window.addEventListener('alif:gamemodal', () => {
  if (!activeViewDriver) return;
  if (isEduGameOpen()) activeViewDriver.stop();
  else if (!document.hidden) activeViewDriver.start();
});

window.addEventListener('alif:open-random-game', () => {
  const featuredIds = [1, 2, 5, 10, 17, 22, 23, 25, 27, 31];
  const pool = featuredIds.map((id) => ITEMS.find((it) => it.id === id)).filter(Boolean);
  const list = pool.length ? pool : ITEMS;
  const pick = list[Math.floor(Math.random() * list.length)];
  if (pick) void openEduGameLazy(pick);
});

document.addEventListener('visibilitychange', () => {
  if (!activeViewDriver) return;
  if (document.hidden) activeViewDriver.stop();
  else if (!isEduGameOpen()) activeViewDriver.start();
});

window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const ag = document.getElementById('about-guide-panel');
  if (ag && ag.classList.contains('is-open')) return;
  if (menuOpen) {
    setMenuOpen(false);
    return;
  }
  if (isEduGameOpen()) {
    void closeEduGameLazy();
  }
});

function parseHash() {
  const h = (window.location.hash || '#gallery').replace('#', '').toLowerCase();
  return (h === 'projects' || h === 'alphabet' || h === 'math' || h === 'about' || h === 'gallery') ? h : 'gallery';
}

function updateDockTabs(route) {
  for (const tab of tabEls) {
    tab.classList.toggle('is-active', tab.dataset.route === route);
  }
  requestAnimationFrame(syncDockPill);
}

function ensureViewInstance(r) {
  if (viewInstances[r]) return Promise.resolve(viewInstances[r]);
  if (!viewPromises[r]) {
    viewPromises[r] = Promise.resolve(viewBuilders[r]()).then((inst) => {
      viewInstances[r] = inst;
      return inst;
    });
  }
  return viewPromises[r];
}

async function switchRoute(nextRoute) {
  if (nextRoute === currentRoute && viewInstances[nextRoute]) return;
  const epoch = ++routeEpoch;
  setMenuOpen(false);
  updateDockTabs(nextRoute);
  setLivingBgRoute(nextRoute);

  const prevRoute = currentRoute;
  currentRoute = nextRoute;

  try {
    const nextInst = await ensureViewInstance(nextRoute);
    if (epoch !== routeEpoch || !nextInst) return;

    if (!prevRoute || !viewInstances[prevRoute]) {
      nextInst.el.style.visibility = 'visible';
      nextInst.el.style.opacity = '1';
      if (nextRoute !== 'gallery' || reducedMotion) {
        revealDock(nextRoute !== 'gallery' && reducedMotion);
      }
      nextInst.enter(true);
      window.dispatchEvent(new Event('alif:ready'));
      return;
    }

    const prevInst = viewInstances[prevRoute];
    if (prevInst === nextInst) return;

    gsap.killTweensOf(prevInst.el);
    gsap.killTweensOf(nextInst.el);

    gsap.to(prevInst.el, {
      opacity: 0,
      duration: reducedMotion ? 0 : 0.32,
      ease: 'power2.in',
      onComplete: () => {
        prevInst.leave();
        prevInst.el.style.visibility = 'hidden';
        if (epoch !== routeEpoch) return;

        nextInst.el.style.visibility = 'visible';
        nextInst.el.style.opacity = '0';
        revealDock(false);
        nextInst.enter(false);

        gsap.to(nextInst.el, {
          opacity: 1,
          duration: reducedMotion ? 0 : 0.46,
          ease: 'power2.out'
        });
      }
    });
  } catch (err) {
    console.error('[vesna] Route load failed:', err);
    revealDock(true);
    const fallbackEl = document.getElementById(`view-${nextRoute}`) || document.getElementById('view-gallery');
    if (fallbackEl) {
      fallbackEl.style.visibility = 'visible';
      fallbackEl.style.opacity = '1';
    }
  }
}

window.addEventListener('hashchange', () => {
  void switchRoute(parseHash());
});

let pendingProjectsCategory = null;

window.addEventListener('alif:projects-filter', (e) => {
  const cat = e?.detail?.category;
  if (cat) pendingProjectsCategory = String(cat);
});

document.querySelectorAll('[data-route]').forEach((el) => {
  el.addEventListener('click', (e) => {
    const target = el.getAttribute('href');
    if (target && target.startsWith('#')) {
      setMenuOpen(false);
      if (window.location.hash === target) {
        e.preventDefault();
      }
    }
  });
});

// ── 3. View 1: Hero Magical Learning World Sphere ────────────────────────────
viewBuilders.gallery = () => {
  const section = document.getElementById('view-gallery');
  const host = document.getElementById('gal-canvas');
  const hintEl = document.getElementById('gal-hint');
  const captionInner = document.getElementById('gal-caption-inner');
  const orbitEl = document.getElementById('gal-orbit');
  const heroEl = section.querySelector('.v-hero');
  const touch = isTouchDevice();
  const FEATURED_GAME_IDS = [2, 5, 10, 17, 22, 25];
  const ORBIT_SLOTS = [
    { cos: -0.78, sin: -0.68, delay: '0s' },
    { cos: 0.42, sin: -0.96, delay: '-1.1s' },
    { cos: 0.98, sin: -0.34, delay: '-2.2s' },
    { cos: 0.98, sin: 0.36, delay: '-3.3s' },
    { cos: 0.46, sin: 0.94, delay: '-4.4s' },
    { cos: -0.76, sin: 0.68, delay: '-5.2s' }
  ];
  let orbitCards = [];

  const portalsEl = document.getElementById('v-hero-portals');
  const heroProgressBtn = document.getElementById('v-hero-progress');

  heroProgressBtn?.addEventListener('click', (e) => {
    const prog = getKidsProgress();
    const nextIdx = Math.min(EDU_ITEMS_UZ.length - 1, Math.max(0, prog.games || 0));
    const base = EDU_ITEMS_UZ[nextIdx] || EDU_ITEMS_UZ[0];
    if (base) {
      const localized = localizeGameItem(base, getLang());
      spawnBgPulse(e.clientX || window.innerWidth * 0.25, e.clientY || window.innerHeight * 0.5, localized.accent);
      void openEduGameLazy(localized);
    }
  });

  function renderHeroPortals() {
    if (!portalsEl) return;
    const lang = getLang();
    portalsEl.setAttribute('aria-label', uiText('heroPortalsAria', null, lang));
    portalsEl.innerHTML = '';
    LEARNING_PORTALS.forEach((portal) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v-portal-btn';
      btn.dataset.motion = portal.motion;
      btn.style.setProperty('--portal-accent', portal.accent);
      const label = uiText(portal.labelKey, null, lang);
      btn.setAttribute('aria-label', `${label} — ${uiText('motionExplore', null, lang)}`);
      btn.innerHTML = `
        <span class="v-portal-orb">
          <span class="v-portal-ring" aria-hidden="true"></span>
          <span class="v-portal-fallback" aria-hidden="true">${label.slice(0, 2)}</span>
          <img src="${portal.image}" alt="${label}" loading="lazy" referrerpolicy="no-referrer" />
        </span>
        <span class="v-portal-label">${label}</span>
      `;
      const img = btn.querySelector('img');
      img?.addEventListener('error', () => {
        img.style.display = 'none';
      });
      btn.addEventListener('click', (e) => {
        spawnBgPulse(e.clientX, e.clientY, portal.accent);
        if (portal.route === 'projects' && portal.filterCategory) {
          pendingProjectsCategory = portal.filterCategory;
          window.dispatchEvent(new CustomEvent('alif:projects-filter', { detail: { category: portal.filterCategory } }));
        }
        window.location.hash = `#${portal.route}`;
      });
      portalsEl.appendChild(btn);
    });
  }

  function renderOrbitCards() {
    if (!orbitEl) return;
    const lang = getLang();
    orbitEl.setAttribute('aria-label', uiText('galleryFeaturedAria'));
    const featured = FEATURED_GAME_IDS
      .map((id) => EDU_ITEMS_UZ.find((it) => it.id === id))
      .filter(Boolean)
      .map((it) => localizeGameItem(it, lang));

    if (orbitCards.length !== featured.length) {
      orbitEl.innerHTML = '';
      orbitCards = featured.map((item, idx) => {
        const vis = getGameVisual(item.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'gal-card';
        card.dataset.motion = vis.motion;
        card.style.setProperty('--card-accent', vis.accent || item.accent || '#6d5ce7');
        card.style.setProperty('--delay', ORBIT_SLOTS[idx]?.delay || '0s');
        card.innerHTML = `
          <div class="gal-card-orb-wrap">${renderCircularOrbHtml(item.id, 'orbit')}</div>
          <div class="gal-card-body">
            <span class="gal-card-top">
              <span class="gal-card-num">${String(idx + 1).padStart(2, '0')}</span>
              <span class="gal-card-cat"></span>
            </span>
            <strong class="gal-card-title"></strong>
            <span class="gal-card-hover-sub"></span>
          </div>
          <span class="gal-card-arrow" aria-hidden="true">↗</span>
        `;
        card.addEventListener('click', (e) => {
          const base = EDU_ITEMS_UZ.find((it) => it.id === item.id) || item;
          const localized = localizeGameItem(base, getLang());
          spawnBgPulse(e.clientX, e.clientY, vis.accent || localized.accent);
          void openEduGameLazy(localized);
        });
        if (!touch && !reducedMotion) {
          card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            const mx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
            const my = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
            card.style.setProperty('--mx', mx.toFixed(2));
            card.style.setProperty('--my', my.toFixed(2));
          });
          card.addEventListener('pointerleave', () => {
            card.style.setProperty('--mx', '0');
            card.style.setProperty('--my', '0');
          });
        }
        orbitEl.appendChild(card);
        return { card, id: item.id };
      });
    }

    orbitCards.forEach(({ card, id }) => {
      const base = EDU_ITEMS_UZ.find((it) => it.id === id);
      if (!base) return;
      const item = localizeGameItem(base, lang);
      const titleEl = card.querySelector('.gal-card-title');
      const catEl = card.querySelector('.gal-card-cat');
      const subEl = card.querySelector('.gal-card-hover-sub');
      if (titleEl) titleEl.textContent = item.title;
      if (catEl) catEl.textContent = item.category;
      if (subEl) subEl.textContent = item.subGlyph || uiText('playAction');
      card.setAttribute('aria-label', `${item.title} — ${item.category}`);
    });
  }

  function syncHeroProgress() {
    const prog = getKidsProgress();
    const done = Math.min(EDU_ITEMS_UZ.length, prog.games || 0);
    const stars = prog.stars || 0;
    const starsEl = document.getElementById('hero-stars-val');
    const gamesEl = document.getElementById('hero-games-val');
    const goEl = document.getElementById('hero-progress-go');
    const barEl = document.getElementById('hero-progress-bar');
    if (starsEl) starsEl.textContent = `★ ${stars}`;
    if (gamesEl) {
      gamesEl.textContent = uiText('heroGamesProgress', {
        done,
        total: EDU_ITEMS_UZ.length,
        stars
      });
    }
    if (goEl) goEl.textContent = uiText('heroProgressAction');
    if (barEl) {
      const pct = done === 0 && stars === 0
        ? 4
        : Math.min(100, Math.max(8, Math.round((done / EDU_ITEMS_UZ.length) * 100)));
      barEl.style.width = `${pct}%`;
    }
  }

  function syncHeroCopy() {
    const modern = isModernDesign();
    if (heroEl) {
      const kicker = heroEl.querySelector('.v-hero-kicker');
      if (kicker) kicker.textContent = uiText('galleryKicker');
      const title = heroEl.querySelector('.v-hero-title');
      if (title) title.innerHTML = `${uiText('galleryTitleBefore')}<em>${uiText('galleryTitleEm')}</em>`;
      const copy = heroEl.querySelector('.v-hero-copy');
      if (copy) copy.textContent = uiText('galleryCopy');
      const primaryCta = heroEl.querySelector('.v-link--primary');
      if (primaryCta) primaryCta.textContent = modern ? uiText('galleryStartLearning') : uiText('galleryCtaGames');
      const secCtas = heroEl.querySelectorAll('.v-link--secondary');
      if (secCtas[0]) secCtas[0].textContent = uiText('galleryCtaLetters');
      if (secCtas[1]) secCtas[1].textContent = uiText('galleryCtaMath');
      const stats = heroEl.querySelector('.v-hero-stats');
      if (stats) stats.innerHTML = `<span><b>28</b> ${uiText('galleryStatLetters')}</span><i>·</i><span><b>42</b> ${uiText('galleryStatGames')}</span><i>·</i><span><b>3D</b> ${uiText('galleryStatWorld')}</span>`;
    }
    if (hintEl) hintEl.textContent = uiText('sphereHint');
    syncHeroProgress();
    renderHeroPortals();
    renderOrbitCards();
  }
  syncHeroCopy();

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: qualityTier === 'high' && !touch && !isSoftwareGl,
    powerPreference: qualityTier === 'low' ? 'default' : 'high-performance'
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(PALETTE.night, 0);
  renderer.setPixelRatio(getTierDpr(qualityTier));
  renderer.setSize(window.innerWidth, window.innerHeight);
  host.appendChild(renderer.domElement);

  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
  camera.position.set(0, 0, 9.6);

  const px = (v) => v * (2 * 9.6 * Math.tan((44 * Math.PI) / 360)) / Math.max(1, window.innerHeight);

  function getLayout() {
    const vw = window.innerWidth;
    const vh = Math.max(1, window.innerHeight);
    const isPhone = vw <= 720;
    const isTablet = vw > 720 && vw <= 1079;
    const isConstellation = vw >= 1080 && vh >= 640;
    const radPx = isPhone
      ? Math.min(118, vw * 0.31, vh * 0.175)
      : isTablet
        ? Math.min(168, vw * 0.21, vh * 0.24)
        : Math.min(206, vw * 0.165, vh * 0.265);
    const offsetXPx = isPhone ? 0 : (isTablet ? Math.min(170, vw * 0.18) : Math.min(220, vw * 0.17));
    const offsetYPx = isPhone ? Math.min(18, vh * 0.02) : (isConstellation ? 4 : Math.min(22, vh * 0.03));
    return { vw, vh, isPhone, isTablet, isConstellation, radPx, offsetXPx, offsetYPx };
  }

  let layout = getLayout();
  let canvasRect = renderer.domElement.getBoundingClientRect();

  const world = createMagicalLearningWorld({
    renderer,
    scene,
    isDay: isDayMode(),
    isSoftwareGl,
    reducedMotion,
    qualityTier
  });

  function positionOrbitCards() {
    if (!orbitEl || !orbitCards.length) return;
    if (!layout.isConstellation) {
      orbitEl.classList.add('is-shelf');
      orbitEl.classList.remove('is-floating');
      orbitCards.forEach(({ card }) => {
        card.style.removeProperty('--ox');
        card.style.removeProperty('--oy');
      });
      return;
    }
    orbitEl.classList.remove('is-shelf');
    orbitEl.classList.toggle('is-floating', !reducedMotion && !lowEnd);
    const cx = layout.vw / 2 + layout.offsetXPx;
    const cy = layout.vh / 2 - layout.offsetYPx;
    const cardW = 196;
    const cardH = 82;
    const heroRect = heroEl ? heroEl.getBoundingClientRect() : null;
    const minLeft = heroRect ? heroRect.right + cardW * 0.5 + 20 : layout.vw * 0.39 + cardW * 0.5;
    const maxLeft = layout.vw - cardW * 0.5 - 20;
    const minTop = 64 + cardH * 0.5 + 16;
    const maxTop = layout.vh - cardH * 0.5 - 78;
    const orbitRx = layout.radPx + Math.min(126, layout.vw * 0.09);
    const orbitRy = layout.radPx + Math.min(86, layout.vh * 0.095);

    orbitCards.forEach(({ card }, idx) => {
      const slot = ORBIT_SLOTS[idx % ORBIT_SLOTS.length];
      const x = Math.min(maxLeft, Math.max(minLeft, cx + slot.cos * orbitRx));
      const y = Math.min(maxTop, Math.max(minTop, cy + slot.sin * orbitRy));
      card.style.setProperty('--ox', `${Math.round(x)}px`);
      card.style.setProperty('--oy', `${Math.round(y)}px`);
    });
  }

  const applyLayout = () => {
    layout = getLayout();
    camera.aspect = layout.vw / Math.max(1, layout.vh);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getTierDpr(qualityTier));
    renderer.setSize(layout.vw, layout.vh);
    canvasRect = renderer.domElement.getBoundingClientRect();
    world.root.position.set(px(layout.offsetXPx), px(layout.offsetYPx), 0);
    world.setRadius(px(layout.radPx));
    positionOrbitCards();
  };
  applyLayout();

  if (!isSoftwareGl) {
    try { renderer.compile(scene, camera); } catch {}
  }

  const unsubTheme = onThemeChange((theme) => {
    world.setTheme(theme === 'light');
  });

  let hoveredTopic = null;
  let captionKey = '';

  function updateCaption(topic, force = false) {
    if (!captionInner) return;
    const nextKey = topic ? topic.id : 'default';
    if (!force && nextKey === captionKey) return;
    captionKey = nextKey;

    const title = topic ? uiText(`sphereTopic_${topic.id}_title`) : uiText('sphereDefaultTitle');
    const cat = topic ? uiText(`sphereTopic_${topic.id}_cat`) : uiText('sphereDefaultCat');

    const renderNow = () => {
      captionInner.innerHTML = `<span class="gal-cap-title">${title}</span><span class="gal-cap-cat">${cat}</span>`;
      if (!reducedMotion) {
        gsap.fromTo(captionInner, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'expo.out' });
      } else {
        gsap.set(captionInner, { yPercent: 0, opacity: 1 });
      }
    };

    gsap.killTweensOf(captionInner);
    if (captionInner.innerHTML && !force && !reducedMotion) {
      gsap.to(captionInner, {
        yPercent: -60,
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
        onComplete: renderNow
      });
    } else {
      renderNow();
    }
  }
  updateCaption(null, true);

  const onLangChange = () => {
    syncHeroCopy();
    updateCaption(hoveredTopic, true);
  };
  window.addEventListener('alif:lang', onLangChange);
  window.addEventListener('alif:progress', syncHeroProgress);
  window.addEventListener('alif:gamemodal', syncHeroProgress);
  const unsubDesign = onDesignSystemChange(() => {
    syncHeroCopy();
  });

  let velYaw = 0;
  let velPitch = 0;
  let targetYaw = -0.18;
  let targetPitch = 0.08;
  let smoothYaw = targetYaw;
  let smoothPitch = targetPitch;
  let userInteracted = false;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(-99, -99);
  let pointerClientX = window.innerWidth / 2;
  let pointerClientY = window.innerHeight / 2;
  let pointerDirty = false;
  let lastRaycastCheckMs = 0;
  let lastInteractionMs = performance.now();
  let isIdle = false;
  let isDragging = false;
  let downX = 0;
  let downY = 0;
  let prevX = 0;
  let prevY = 0;
  let totalPath = 0;

  function markInteraction() {
    lastInteractionMs = performance.now();
    if (isIdle) {
      isIdle = false;
      driver.setMinFrameMs(qualityTier === 'low' ? 1000 / 35 : 0);
    }
  }

  function updateCursorStyle(hitTopic) {
    if (isDragging) {
      host.style.cursor = 'grabbing';
      return;
    }
    if (hitTopic) {
      host.style.cursor = 'pointer';
      return;
    }
    const cx = layout.vw / 2 + layout.offsetXPx;
    const cy = layout.vh / 2 - layout.offsetYPx;
    const dx = pointerClientX - cx;
    const dy = pointerClientY - cy;
    const hitR = layout.radPx * 1.18;
    host.style.cursor = (dx * dx + dy * dy <= hitR * hitR) ? 'grab' : 'default';
  }

  function raycastAt(clientX, clientY) {
    pointerNdc.x = ((clientX - canvasRect.left) / Math.max(1, canvasRect.width)) * 2 - 1;
    pointerNdc.y = -((clientY - canvasRect.top) / Math.max(1, canvasRect.height)) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(world.hitMeshes, true);
    if (!hits.length) return null;
    return world.getTopicFromObject(hits[0].object);
  }

  host.addEventListener('pointerdown', (e) => {
    markInteraction();
    isDragging = true;
    downX = prevX = e.clientX;
    downY = prevY = e.clientY;
    totalPath = 0;
    pointerClientX = e.clientX;
    pointerClientY = e.clientY;
    updateCursorStyle(null);
  });

  const onPointerMove = (e) => {
    if (currentRoute !== 'gallery') return;
    if (isDragging || Math.abs(e.clientX - pointerClientX) + Math.abs(e.clientY - pointerClientY) > 2) {
      markInteraction();
    }
    pointerClientX = e.clientX;
    pointerClientY = e.clientY;
    if (!touch) pointerDirty = true;

    if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      totalPath += Math.hypot(dx, dy);
      prevX = e.clientX;
      prevY = e.clientY;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 3) {
        userInteracted = true;
      }
      velYaw += dx * 0.00125;
      velPitch += dy * 0.00095;
    }
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onPointerUp = (e) => {
    if (!isDragging || currentRoute !== 'gallery') return;
    markInteraction();
    isDragging = false;
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    const isClick = moved < 6 && totalPath < 10;

    if (isClick) {
      const hit = raycastAt(e.clientX, e.clientY);
      if (hit) {
        userInteracted = true;
        spawnBgPulse(e.clientX, e.clientY, hit.accent);
        window.location.hash = `#${hit.route}`;
      }
    }
    if (!touch) pointerDirty = true;
  };
  window.addEventListener('pointerup', onPointerUp, { passive: true });

  host.addEventListener('wheel', (e) => {
    if (currentRoute !== 'gallery') return;
    const cx = layout.vw / 2 + layout.offsetXPx;
    const cy = layout.vh / 2 - layout.offsetYPx;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const hitR = layout.radPx * 1.35;
    if (dx * dx + dy * dy <= hitR * hitR) {
      e.preventDefault();
      markInteraction();
      userInteracted = true;
      velYaw += (e.deltaY + e.deltaX) * 0.00028;
    }
  }, { passive: false });

  let introPlayed = false;
  function runEntrance() {
    if (introPlayed) return;
    introPlayed = true;
    revealDock(reducedMotion);
    if (reducedMotion) {
      world.sphereGroup.rotation.set(0.08, -0.18, 0);
      gsap.set(hintEl, { opacity: 0.9 });
      return;
    }
    gsap.fromTo(
      world.root.scale,
      { x: 0.86, y: 0.86, z: 0.86 },
      { x: 1, y: 1, z: 1, duration: 1.05, ease: 'expo.out' }
    );
    gsap.fromTo(hintEl, { opacity: 0, y: 6 }, { opacity: 0.85, y: 0, duration: 0.8, delay: 0.35, ease: 'expo.out' });
  }

  let driver = null;
  let qualityMonitor = null;
  try {
    qualityMonitor = createAdaptiveQualityMonitor(qualityTier, (nextTier) => {
      if (nextTier === qualityTier) return;
      qualityTier = nextTier;
      document.body.classList.toggle('is-low-end', nextTier === 'low' || isSoftwareGl);
      renderer.setPixelRatio(getTierDpr(nextTier));
      renderer.setSize(layout.vw, layout.vh);
      canvasRect = renderer.domElement.getBoundingClientRect();
      world.setQuality(nextTier);
      if (driver) {
        driver.setMinFrameMs(isIdle ? (nextTier === 'low' ? 1000 / 18 : 1000 / 26) : (nextTier === 'low' ? 1000 / 35 : 0));
      }
      window.dispatchEvent(new CustomEvent('alif:quality', { detail: { tier: nextTier } }));
    });
  } catch (err) {
    console.warn('[vesna] Adaptive quality monitor unavailable:', err);
  }

  driver = makeLoopDriver(renderer, (dt, elapsed, nowMs) => {
    const nowIdle = !isDragging && !hoveredTopic && (nowMs - lastInteractionMs > 4500);
    if (nowIdle !== isIdle) {
      isIdle = nowIdle;
      driver.setMinFrameMs(
        isIdle
          ? (qualityTier === 'low' ? 1000 / 18 : 1000 / 26)
          : (qualityTier === 'low' ? 1000 / 35 : 0)
      );
    }

    if (!isIdle && !isSoftwareGl && qualityMonitor && typeof qualityMonitor.recordFrame === 'function') {
      qualityMonitor.recordFrame(dt);
    }

    const frameScale = dt * 60;
    const friction = Math.pow(0.935, frameScale);
    velYaw *= friction;
    velPitch *= friction;

    targetYaw += velYaw * frameScale;
    targetPitch = THREE.MathUtils.clamp(targetPitch + velPitch * frameScale, -0.58, 0.58);

    if (!userInteracted && !reducedMotion) {
      targetYaw += 0.0014 * frameScale;
    }

    const smoothAmt = 1 - Math.pow(1 - 0.12, frameScale);
    smoothYaw += (targetYaw - smoothYaw) * smoothAmt;
    smoothPitch += (targetPitch - smoothPitch) * smoothAmt;

    const motion = getMotionParallax();
    world.sphereGroup.rotation.order = 'YXZ';
    world.sphereGroup.rotation.y = smoothYaw + motion.x * 0.16;
    world.sphereGroup.rotation.x = smoothPitch - motion.y * 0.1;

    if (pointerDirty && !isDragging && nowMs - lastRaycastCheckMs >= 32) {
      pointerDirty = false;
      lastRaycastCheckMs = nowMs;
      const hit = raycastAt(pointerClientX, pointerClientY);
      updateCursorStyle(hit);
      if ((hit?.id || null) !== (hoveredTopic?.id || null)) {
        hoveredTopic = hit;
        updateCaption(hit);
      }
    }

    world.update(dt, elapsed, hoveredTopic ? hoveredTopic.id : null, isIdle);

    camera.position.x = motion.x * 0.32;
    camera.position.y = -motion.y * 0.22;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  });

  const debouncedLayout = debounce(applyLayout, 140);
  window.addEventListener('resize', debouncedLayout);
  window.addEventListener('orientationchange', debouncedLayout);

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    driver.stop();
    unsubTheme();
    unsubDesign();
    window.removeEventListener('alif:lang', onLangChange);
    window.removeEventListener('alif:progress', syncHeroProgress);
    window.removeEventListener('alif:gamemodal', syncHeroProgress);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('resize', debouncedLayout);
    window.removeEventListener('orientationchange', debouncedLayout);
    world.dispose();
    renderer.dispose();
  }
  window.addEventListener('pagehide', dispose, { once: true });

  window.__vesnaPerf = () => ({
    tier: qualityTier,
    isIdle,
    dpr: renderer.getPixelRatio(),
    stats: world.getStats(),
    render: {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles
    },
    memory: {
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures
    }
  });

  return {
    el: section,
    enter() {
      markInteraction();
      applyLayout();
      runEntrance();
      activeViewDriver = driver;
      if (!isEduGameOpen()) driver.start();
      if (qualityMonitor && typeof qualityMonitor.reset === 'function') {
        qualityMonitor.reset();
      }
    },
    leave() {
      if (activeViewDriver === driver) activeViewDriver = null;
      driver.stop();
      hoveredTopic = null;
      updateCaption(null, true);
    },
    dispose
  };
};

// ── 4. View 2: Projects (Refined Editorial Game Card Grid + Lazy Hover Preview) ────
viewBuilders.projects = () => {
  const section = document.getElementById('view-projects');
  const host = document.getElementById('proj-host');
  const touch = isTouchDevice();

  const MODERN_CATEGORY_KEYS = ['alifbo', 'oqish', 'raqamlar', 'qoshish', 'ayirish', 'matematika', 'mantiq'];
  const MODERN_CATEGORY_GROUPS = {
    alifbo: ['alifbo', 'tanlov'],
    oqish: ['oqish'],
    raqamlar: ['raqamlar'],
    qoshish: ['qoshish'],
    ayirish: ['ayirish'],
    matematika: ['matematika', 'sinov'],
    mantiq: ['mantiq', 'ijod']
  };

  let activeCategoryKey = 'all';
  let activeYearKey = 'all';
  let searchQuery = '';
  let localizedItems = [];
  let categoryKeys = [];
  let yearKeys = [];

  function getCategoryKey(item) {
    if (item.categoryKey) return item.categoryKey;
    const base = EDU_ITEMS_UZ.find((x) => x.id === item.id);
    return CATEGORY_KEY[base?.category || item.category] || 'alifbo';
  }

  function getYearKey(item) {
    if (item.yearKey) return item.yearKey;
    const base = EDU_ITEMS_UZ.find((x) => x.id === item.id);
    return YEAR_KEY[base?.year || item.year] || 'beginner';
  }

  function getDifficultyMeta(yearKey) {
    if (yearKey === 'first') return { level: 1, label: uiText('diffEasy') };
    if (yearKey === 'prep') return { level: 3, label: uiText('diffPrep') };
    return { level: 2, label: uiText('diffMedium') };
  }

  function syncCatalogLocale() {
    const lang = getLang();
    const all = localizeGameItems(EDU_ITEMS_UZ, lang).map((it) => ({
      ...it,
      categoryKey: getCategoryKey(it),
      yearKey: getYearKey(it)
    }));
    localizedItems = [
      ...all.filter((it) => it.id === 22 || it.id === 42),
      ...all.filter((it) => it.id !== 22 && it.id !== 42)
    ];

    if (isModernDesign()) {
      categoryKeys = ['all', ...MODERN_CATEGORY_KEYS];
      yearKeys = ['all'];
      if (!categoryKeys.includes(activeCategoryKey)) {
        const mapped = Object.keys(MODERN_CATEGORY_GROUPS).find((k) => MODERN_CATEGORY_GROUPS[k].includes(activeCategoryKey));
        activeCategoryKey = mapped || 'all';
      }
      activeYearKey = 'all';
    } else {
      const presentCats = [...new Set(localizedItems.map((it) => it.categoryKey))];
      const presentYears = [...new Set(localizedItems.map((it) => it.yearKey))];
      categoryKeys = ['all', ...CATEGORY_ORDER.filter((k) => presentCats.includes(k)), ...presentCats.filter((k) => !CATEGORY_ORDER.includes(k))];
      yearKeys = ['all', ...YEAR_ORDER.filter((k) => presentYears.includes(k)), ...presentYears.filter((k) => !YEAR_ORDER.includes(k))];
      if (!categoryKeys.includes(activeCategoryKey)) activeCategoryKey = 'all';
      if (!yearKeys.includes(activeYearKey)) activeYearKey = 'all';
    }
  }
  syncCatalogLocale();

  host.innerHTML = `
    <header class="proj-header">
      <div class="proj-header-copy">
        <h1 class="proj-title">${uiText('navGames')}</h1>
        <span class="proj-count" id="proj-count">${uiText('projectCount', { count: localizedItems.length, total: localizedItems.length })}</span>
      </div>
      <div class="proj-worlds-strip" id="proj-worlds-strip" aria-label="${uiText('heroPortalsAria')}"></div>
    </header>
    <div class="proj-controls">
      <label class="proj-search-wrap">
        <span class="proj-search-icon" aria-hidden="true">⌕</span>
        <input id="proj-search-input" class="proj-search-input" type="search" placeholder="${uiText('projectSearch')}" autocomplete="off" aria-label="${uiText('projectSearchAria')}" />
      </label>
      <div class="proj-filter-links" id="proj-filter-links" aria-label="${uiText('projectFiltersAria')}"></div>
    </div>
    <div class="proj-list" id="proj-list"></div>
  `;

  const titleEl = host.querySelector('.proj-title');
  const countEl = host.querySelector('#proj-count');
  const worldsStripEl = host.querySelector('#proj-worlds-strip');
  const searchInput = host.querySelector('#proj-search-input');
  const filterEl = host.querySelector('#proj-filter-links');
  const listEl = host.querySelector('#proj-list');

  let drawCardFn = null;
  let drawCardLoading = false;
  function ensureDrawCard() {
    if (drawCardFn || drawCardLoading) return;
    drawCardLoading = true;
    void loadEduEngine().then((mod) => {
      drawCardFn = mod.drawEduCardFrame;
      if (hoveredItem && previewCtx && previewBox?.classList.contains('is-visible')) {
        drawCardFn(previewCtx, 480, 270, hoveredItem, performance.now() * 0.001, 1);
      }
    });
  }

  let previewBox = null;
  let previewCanvas = null;
  let previewCtx = null;
  let hoveredItem = null;
  let previewRaf = 0;

  if (!touch && !reducedMotion) {
    previewBox = document.createElement('div');
    previewBox.className = 'proj-hover-preview';
    previewBox.setAttribute('aria-hidden', 'true');
    previewCanvas = document.createElement('canvas');
    previewCanvas.width = 480;
    previewCanvas.height = 270;
    previewCtx = previewCanvas.getContext('2d');
    previewBox.appendChild(previewCanvas);
    document.body.appendChild(previewBox);
  }

  function stopPreview() {
    hoveredItem = null;
    if (previewRaf) {
      cancelAnimationFrame(previewRaf);
      previewRaf = 0;
    }
    if (previewBox) previewBox.classList.remove('is-visible');
  }

  function tickPreview(now) {
    previewRaf = 0;
    if (!hoveredItem || !previewCtx || !previewBox || !previewBox.classList.contains('is-visible')) return;
    if (drawCardFn) {
      drawCardFn(previewCtx, 480, 270, hoveredItem, now * 0.001, 1);
    }
    previewRaf = requestAnimationFrame(tickPreview);
  }

  function positionPreview(clientX, clientY) {
    if (!previewBox) return;
    const left = Math.min(window.innerWidth - 320, Math.max(16, clientX + 26));
    const top = Math.min(window.innerHeight - 190, Math.max(72, clientY - 84));
    previewBox.style.left = `${Math.round(left)}px`;
    previewBox.style.top = `${Math.round(top)}px`;
  }

  function showPreview(item, clientX, clientY) {
    if (!previewBox || !previewCtx) return;
    hoveredItem = item;
    positionPreview(clientX, clientY);
    ensureDrawCard();
    if (!previewBox.classList.contains('is-visible')) {
      if (drawCardFn) drawCardFn(previewCtx, 480, 270, item, performance.now() * 0.001, 1);
      previewBox.classList.add('is-visible');
    }
    if (!previewRaf) previewRaf = requestAnimationFrame(tickPreview);
  }

  function normalizeFilter(value) {
    return String(value || '')
      .toLocaleLowerCase('uz')
      .replace(/[ʻ‘’`ʼ]/g, "'");
  }

  function getFiltered() {
    const q = normalizeFilter(searchQuery.trim());
    const modern = isModernDesign();
    const allowedCats = activeCategoryKey === 'all'
      ? null
      : (modern ? (MODERN_CATEGORY_GROUPS[activeCategoryKey] || [activeCategoryKey]) : [activeCategoryKey]);

    return localizedItems.filter((it) => {
      if (allowedCats && !allowedCats.includes(it.categoryKey)) return false;
      if (!modern && activeYearKey !== 'all' && it.yearKey !== activeYearKey) return false;
      if (q) {
        const hay = normalizeFilter([it.title, it.subGlyph, it.category, it.year, it.desc, it.glyph].join(' '));
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderWorldPortals() {
    if (!worldsStripEl) return;
    const lang = getLang();
    worldsStripEl.setAttribute('aria-label', uiText('heroPortalsAria', null, lang));
    worldsStripEl.innerHTML = '';
    LEARNING_PORTALS.forEach((portal) => {
      const cat = portal.filterCategory || 'all';
      const active = activeCategoryKey === cat;
      const label = uiText(portal.labelKey, null, lang);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `proj-world-btn${active ? ' is-active' : ''}`;
      btn.dataset.motion = portal.motion;
      btn.style.setProperty('--portal-accent', portal.accent);
      btn.setAttribute('aria-pressed', String(active));
      btn.innerHTML = `
        <span class="proj-world-orb">
          <span class="v-portal-fallback" aria-hidden="true">${label.slice(0, 2)}</span>
          <img src="${portal.image}" alt="${label}" loading="lazy" referrerpolicy="no-referrer" />
        </span>
        <span class="proj-world-label">${label}</span>
      `;
      const img = btn.querySelector('img');
      img?.addEventListener('error', () => {
        img.style.display = 'none';
      });
      btn.addEventListener('click', () => {
        activeCategoryKey = activeCategoryKey === cat ? 'all' : cat;
        renderWorldPortals();
        renderFilters();
        renderList();
      });
      worldsStripEl.appendChild(btn);
    });
  }

  function renderFilters() {
    filterEl.innerHTML = '';
    const lang = getLang();
    const modern = isModernDesign();
    const makeLink = (label, active, onClick) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `proj-filter-link${active ? ' is-active' : ''}`;
      btn.textContent = label;
      btn.setAttribute('aria-pressed', String(active));
      btn.addEventListener('click', onClick);
      return btn;
    };

    categoryKeys.forEach((key) => {
      const label = key === 'all' ? uiText('projectAll') : categoryName(lang, key);
      filterEl.appendChild(makeLink(label, activeCategoryKey === key, () => {
        activeCategoryKey = key;
        renderWorldPortals();
        renderFilters();
        renderList();
      }));
    });

    if (!modern && yearKeys.length > 1) {
      const sep = document.createElement('span');
      sep.className = 'proj-filter-sep';
      sep.setAttribute('aria-hidden', 'true');
      filterEl.appendChild(sep);

      yearKeys.forEach((key) => {
        const label = key === 'all' ? uiText('projectAllAges') : yearName(lang, key);
        filterEl.appendChild(makeLink(label, activeYearKey === key, () => {
          activeYearKey = key;
          renderFilters();
          renderList();
        }));
      });
    }
  }

  function renderList() {
    stopPreview();
    const filtered = getFiltered();
    if (countEl) countEl.textContent = uiText('projectCount', { count: filtered.length, total: localizedItems.length });
    listEl.innerHTML = '';

    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'proj-empty';
      empty.textContent = uiText('projectEmpty');
      listEl.appendChild(empty);
      return;
    }

    const playLabel = uiText('playAction');

    filtered.forEach((it, idx) => {
      const diff = getDifficultyMeta(it.yearKey);
      const vis = getGameVisual(it.id);
      const card = document.createElement('article');
      card.className = 'proj-row';
      card.tabIndex = 0;
      card.dataset.motion = vis.motion;
      card.style.setProperty('--card-accent', vis.accent || it.accent || '#6d5ce7');
      card.style.setProperty('--stagger', `${Math.min(idx, 12) * 30}ms`);
      card.setAttribute('aria-label', `${it.title} — ${it.category} · ${diff.label}`);
      card.innerHTML = `
        <div class="proj-card-head">
          <div class="proj-meta-line">
            <span class="proj-row-num">${String(idx + 1).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span class="proj-card-diff diff--${diff.level}" title="${it.year}">${diff.label}</span>
          </div>
          <span class="proj-row-glyph">${it.glyph}</span>
        </div>
        <div class="proj-orb-stage">
          ${renderCircularOrbHtml(it.id, 'card')}
        </div>
        <div class="proj-row-main">
          <h2 class="proj-row-title">${it.title}</h2>
          <p class="proj-row-desc">${it.desc}</p>
          <p class="proj-hover-detail">${it.subGlyph}</p>
        </div>
        <div class="proj-card-foot">
          <span class="proj-row-meta">${it.category}</span>
          <div class="proj-card-actions">
            <button type="button" class="proj-row-pvp" title="1 vs 2 PvP" aria-label="${it.title} — 1v2 PvP">1v2</button>
            <button type="button" class="proj-play-cta" aria-label="${playLabel}: ${it.title}">${playLabel}</button>
            <span class="proj-row-arrow" aria-hidden="true">↗</span>
          </div>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('.proj-card-actions button')) return;
        stopPreview();
        void openEduGameLazy(it);
      });
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
          e.preventDefault();
          stopPreview();
          void openEduGameLazy(it);
        }
      });
      card.querySelector('.proj-play-cta')?.addEventListener('click', (e) => {
        e.stopPropagation();
        stopPreview();
        void openEduGameLazy(it);
      });
      card.querySelector('.proj-row-pvp')?.addEventListener('click', (e) => {
        e.stopPropagation();
        stopPreview();
        void openEduGameLazy({ ...it, config: { ...(it.config || {}), pvpMode: true } });
      });

      if (!touch && !reducedMotion) {
        card.addEventListener('mouseenter', (e) => showPreview(it, e.clientX, e.clientY));
        card.addEventListener('mousemove', (e) => {
          positionPreview(e.clientX, e.clientY);
          const r = card.getBoundingClientRect();
          const mx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
          const my = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
          card.style.setProperty('--mx', mx.toFixed(2));
          card.style.setProperty('--my', my.toFixed(2));
        });
        card.addEventListener('mouseleave', () => {
          stopPreview();
          card.style.setProperty('--mx', '0');
          card.style.setProperty('--my', '0');
        });
      }

      listEl.appendChild(card);
    });
  }

  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value || '';
    renderList();
  });

  onThemeChange(() => {
    if (hoveredItem && previewCtx && previewBox?.classList.contains('is-visible') && drawCardFn) {
      drawCardFn(previewCtx, 480, 270, hoveredItem, performance.now() * 0.001, 1);
    }
  });

  onDesignSystemChange(() => {
    syncCatalogLocale();
    renderWorldPortals();
    renderFilters();
    renderList();
  });

  window.addEventListener('alif:lang', () => {
    syncCatalogLocale();
    if (titleEl) titleEl.textContent = uiText('navGames');
    if (searchInput) {
      searchInput.placeholder = uiText('projectSearch');
      searchInput.setAttribute('aria-label', uiText('projectSearchAria'));
    }
    if (filterEl) filterEl.setAttribute('aria-label', uiText('projectFiltersAria'));
    renderWorldPortals();
    renderFilters();
    renderList();
  });

  renderWorldPortals();
  renderFilters();
  renderList();

  return {
    el: section,
    enter() {
      activeViewDriver = null;
      if (pendingProjectsCategory && categoryKeys.includes(pendingProjectsCategory)) {
        activeCategoryKey = pendingProjectsCategory;
        pendingProjectsCategory = null;
        renderWorldPortals();
        renderFilters();
        renderList();
      }
      if (section) section.scrollTop = 0;
      ensureDrawCard();
    },
    leave() {
      stopPreview();
    }
  };
};

// ── 5. Lazy Route Views (Split into separate chunks) ─────────────────────────
viewBuilders.about = () => import('./about-view.js').then((m) => m.createAboutView({
  makeLoopDriver,
  PALETTE,
  reducedMotion,
  isTouchDevice,
  getCurrentRoute: () => currentRoute,
  setActiveViewDriver: (drv, onlyIf) => {
    if (!onlyIf || activeViewDriver === onlyIf) activeViewDriver = drv;
  }
}));

viewBuilders.alphabet = () => import('./alphabet-view.ts').then((m) => m.createAlphabetView());
viewBuilders.math = () => import('./math-view.ts').then((m) => m.createMathView());

// ── 6. Non-Blocking Instant Boot ─────────────────────────────────────────────
const initialRoute = parseHash();
void switchRoute(initialRoute);
if (initialRoute !== 'gallery') {
  revealDock(false);
}
