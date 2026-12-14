// VESNA — Interactive 28-Letter + ʼ Reformed Uzbek Latin Alphabet Section
// Supports 3 switchable layout concepts so the user can preview and keep one.

import { UZ_ALPHABET, EDU_ITEMS, openEduGame, getLetterWords, LETTER_GAME_MODES } from './edu-engine.js';
import { t as ct } from './senior-content.js';
import { ALPHA_QUIZ, getLang, uiText } from './content-i18n.js';
import { drawIllustration } from './edu-art.js';
import { isDayMode, onThemeChange } from './theme.ts';
import { STUDIO_ARTWORKS, getAlphaMotionKind, renderCircularOrbHtml } from './game-visuals.ts';

type IdeaId = 'matrix' | 'strip' | 'cards';
type FilterId = 'all' | 'yangi' | 'unli' | 'undosh' | 'belgi';

interface AlphabetEntry {
  num: number;
  upper: string;
  lower: string;
  example: string;
  words?: string[];
  art: string;
  hint: string;
  type: FilterId;
}

const LETTERS = UZ_ALPHABET as AlphabetEntry[];

const IDEA_KEY = 'vesna.alphabet.idea';
const SAVED_IDEA = (() => {
  try {
    const v = localStorage.getItem(IDEA_KEY);
    return v === 'matrix' || v === 'strip' || v === 'cards' ? v : 'matrix';
  } catch {
    return 'matrix';
  }
})();

// Model-like form descriptor for the inline self-check (Django ModelForm-inspired schema)
interface AlphabetCheckSchema {
  title: string;
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

type AlphaQuizItem = { q: string; opts: string[]; a: string };

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildCheckForLetter(entry: AlphabetEntry): AlphabetCheckSchema {
  if (entry.type === 'belgi') {
    return {
      title: uiText('alphaMarkCheckTitle'),
      prompt: uiText('alphaMarkCheckPrompt'),
      options: shuffleArr(['Maʼno', 'Anor', 'Şar', 'Çoynak']),
      answer: 'Maʼno',
      explain: uiText('alphaMarkCheckExplain', { word: 'Maʼno' })
    };
  }
  const distractors = shuffleArr(LETTERS.filter((l) => l.upper !== entry.upper && l.type !== 'belgi'))
    .slice(0, 3)
    .map((l) => l.example);
  const wordChoices = entry.words && entry.words.length ? entry.words : [entry.example];
  const answer = wordChoices[Math.floor(Math.random() * wordChoices.length)];
  const opts = shuffleArr([answer, ...distractors]);
  return {
    title: uiText('alphaCheckTitle', { n: entry.num }),
    prompt: uiText('alphaCheckPrompt', { letter: `${entry.upper} ${entry.lower}` }),
    options: opts,
    answer,
    explain: uiText('alphaCheckExplain', { word: answer, n: entry.num, letter: entry.upper })
  };
}

function accentForEntry(entry: AlphabetEntry): string {
  if (entry.type === 'yangi') return '#10b981';
  if (entry.type === 'belgi') return '#059669';
  if (entry.type === 'unli') return '#2563eb';
  return '#6d5ce7';
}

function entryHint(entry: AlphabetEntry): string {
  if (entry.type === 'belgi') return uiText('alphaHintMark');
  if (entry.type === 'yangi') return uiText('alphaHintNew', { n: entry.num, upper: entry.upper, lower: entry.lower });
  if (entry.type === 'unli') return uiText('alphaHintVowel', { n: entry.num });
  return uiText('alphaHintConsonant', { n: entry.num });
}

function findKidsItem(gameType: string, letter?: string) {
  return EDU_ITEMS.find((it: any) => it.gameType === gameType && (!letter || (it.config as { letter?: string }).letter === letter))
    || EDU_ITEMS.find((it: any) => it.gameType === gameType)
    || EDU_ITEMS[0];
}

function launchRelatedGame(entry: AlphabetEntry): void {
  if (entry.type === 'belgi') openEduGame(findKidsItem('balloon-pop', 'ʼ'));
  else if (entry.type === 'yangi') openEduGame(findKidsItem('picture-hunt', entry.upper));
  else if (entry.type === 'unli') openEduGame(findKidsItem('xylophone-notes'));
  else openEduGame(findKidsItem('letter-trace'));
}

export function createAlphabetView() {
  const section = document.getElementById('view-alphabet') as HTMLElement | null;
  const host = document.getElementById('alpha-host') as HTMLElement | null;

  if (!section || !host) {
    return {
      el: section || document.createElement('div'),
      enter() {},
      leave() {}
    };
  }
  const hostEl: HTMLElement = host;

  let activeIdea: IdeaId = SAVED_IDEA;
  let activeFilter: FilterId = 'all';
  let selectedIdx = 21; // Start on #22 Ç ç so reformed letters are immediately clear
  let matrixSubTab: 'trace' | 'check' = 'trace';
  let expandedCardIdx: number | null = 21;
  let quizIdx = 0;
  let quizStreak = 0;
  let quizFeedback: { text: string; ok: boolean } | null = null;
  let isVisible = false;
  let rafId = 0;
  let activeArtCanvases: Array<{ canvas: HTMLCanvasElement; art: string; accent: string; size: number }> = [];

  let quizTimer = 0;

  // Mini tracing state
  let traceStrokes: Array<Array<{ x: number; y: number }>> = [];
  let traceCanvasCleanup: (() => void) | null = null;

  const CARD_QUIZ_BANK = ((ALPHA_QUIZ as Record<string, AlphaQuizItem[]>)[getLang()] || ALPHA_QUIZ.uz) as AlphaQuizItem[];
  let quizOrder = shuffleArr(CARD_QUIZ_BANK.map((_: AlphaQuizItem, i: number) => i));
  let shuffledQuizOpts = shuffleArr(CARD_QUIZ_BANK[quizOrder[0]].opts);

  // Desktop floating illustration preview (no card clutter)
  const canHoverPreview =
    typeof window !== 'undefined' &&
    !('ontouchstart' in window || navigator.maxTouchPoints > 0) &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let previewBox: HTMLDivElement | null = null;
  let previewCanvas: HTMLCanvasElement | null = null;
  let previewCtx: CanvasRenderingContext2D | null = null;
  let previewCap: HTMLDivElement | null = null;
  let hoveredEntry: AlphabetEntry | null = null;
  let previewRaf = 0;

  if (canHoverPreview) {
    previewBox = document.createElement('div');
    previewBox.className = 'alpha-hover-preview';
    previewBox.setAttribute('aria-hidden', 'true');
    previewCanvas = document.createElement('canvas');
    previewCanvas.width = 148;
    previewCanvas.height = 110;
    previewCtx = previewCanvas.getContext('2d');
    previewCap = document.createElement('div');
    previewCap.className = 'alpha-hp-caption';
    previewBox.append(previewCanvas, previewCap);
    document.body.appendChild(previewBox);
  }

  function positionHoverPreview(clientX: number, clientY: number) {
    if (!previewBox) return;
    const left = Math.min(window.innerWidth - 196, Math.max(12, clientX + 20));
    const top = Math.min(window.innerHeight - 168, Math.max(68, clientY - 78));
    previewBox.style.left = `${Math.round(left)}px`;
    previewBox.style.top = `${Math.round(top)}px`;
  }

  function stopHoverPreview() {
    hoveredEntry = null;
    if (previewRaf) {
      cancelAnimationFrame(previewRaf);
      previewRaf = 0;
    }
    if (previewBox) previewBox.classList.remove('is-visible');
  }

  function drawHoverFrame(now: number) {
    if (!hoveredEntry || !previewCtx || !previewCanvas) return;
    previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    drawIllustration(
      previewCtx,
      hoveredEntry.art,
      previewCanvas.width / 2,
      previewCanvas.height / 2,
      84,
      now * 0.001,
      accentForEntry(hoveredEntry)
    );
  }

  function tickHoverPreview(now: number) {
    previewRaf = 0;
    if (!hoveredEntry || !previewBox || !previewBox.classList.contains('is-visible') || !isVisible) return;
    drawHoverFrame(now);
    previewRaf = requestAnimationFrame(tickHoverPreview);
  }

  function showHoverPreview(entry: AlphabetEntry, clientX: number, clientY: number) {
    if (!canHoverPreview || !previewBox || !previewCap) return;
    hoveredEntry = entry;
    const glyphLabel = entry.type === 'belgi' ? 'ʼ' : `${entry.upper} ${entry.lower}`;
    previewCap.textContent = `${glyphLabel} · ${entry.example}`;
    positionHoverPreview(clientX, clientY);
    drawHoverFrame(performance.now());
    previewBox.classList.add('is-visible');
    if (!previewRaf) previewRaf = requestAnimationFrame(tickHoverPreview);
  }

  function stopArtLoop() {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function startArtLoop() {
    stopArtLoop();
    if (!isVisible) return;
    let lastTick = 0;
    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible) return;
      if (!document.hidden && !document.body.classList.contains('is-game-open') && (!lastTick || now - lastTick >= 42)) {
        lastTick = now;
        const t = now * 0.001;
        for (const item of activeArtCanvases) {
          if (!item.canvas.isConnected) continue;
          const ctx = item.canvas.getContext('2d');
          if (!ctx) continue;
          const w = item.canvas.width;
          const h = item.canvas.height;
          ctx.clearRect(0, 0, w, h);
          drawIllustration(ctx, item.art, w / 2, h / 2, item.size, t, item.accent);
        }
      }
      if (isVisible) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function attachMiniTracePad(canvas: HTMLCanvasElement, entry: AlphabetEntry) {
    if (traceCanvasCleanup) {
      traceCanvasCleanup();
      traceCanvasCleanup = null;
    }

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let cssW = 320;
    const cssH = 164;
    let bgBuf = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const day = isDayMode();

    const setupSizingAndGuide = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(240, rect.width || 320);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.height = cssH + 'px';

      bgBuf = document.createElement('canvas');
      bgBuf.width = canvas.width;
      bgBuf.height = canvas.height;
      const bgCtx = bgBuf.getContext('2d');
      if (bgCtx) {
        bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        bgCtx.strokeStyle = day ? 'rgba(30, 27, 75, 0.12)' : 'rgba(255, 255, 255, 0.14)';
        bgCtx.setLineDash([5, 5]);
        bgCtx.lineWidth = 1;
        [cssH * 0.24, cssH * 0.5, cssH * 0.78].forEach((y) => {
          bgCtx.beginPath();
          bgCtx.moveTo(16, y);
          bgCtx.lineTo(cssW - 16, y);
          bgCtx.stroke();
        });
        bgCtx.setLineDash([]);

        const label = entry.type === 'belgi' ? 'ʼ' : `${entry.upper} ${entry.lower}`;
        bgCtx.font = `800 ${entry.type === 'belgi' ? 110 : 78}px "Nunito", sans-serif`;
        bgCtx.textAlign = 'center';
        bgCtx.textBaseline = 'middle';
        bgCtx.fillStyle = day ? 'rgba(30, 27, 75, 0.08)' : 'rgba(255, 255, 255, 0.09)';
        bgCtx.fillText(label, cssW / 2, cssH / 2 + 4);
        bgCtx.strokeStyle = day ? 'rgba(37, 99, 235, 0.38)' : 'rgba(52, 211, 153, 0.38)';
        bgCtx.lineWidth = 1.5;
        bgCtx.setLineDash([4, 4]);
        bgCtx.strokeText(label, cssW / 2, cssH / 2 + 4);
        bgCtx.setLineDash([]);
      }
    };

    let drawing = false;
    let currentStroke: Array<{ x: number; y: number }> = [];

    const drawPad = () => {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.drawImage(bgBuf, 0, 0, cssW, cssH);

      // User strokes
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 8;
      ctx.strokeStyle = day ? '#2563eb' : '#34d399';
      for (const s of traceStrokes) {
        if (s.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(s[0].x, s[0].y);
        for (let i = 1; i < s.length; i++) ctx.lineTo(s[i].x, s[i].y);
        ctx.stroke();
      }
      ctx.restore();
    };

    setupSizingAndGuide();

    const getPt = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      drawing = true;
      currentStroke = [getPt(e)];
      traceStrokes.push(currentStroke);
      drawPad();
    };
    const onMove = (e: PointerEvent) => {
      if (!drawing) return;
      e.preventDefault();
      currentStroke.push(getPt(e));
      drawPad();
    };
    const onUp = () => {
      drawing = false;
    };

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        setupSizingAndGuide();
        drawPad();
      }, 120);
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('resize', onResize, { passive: true });
    drawPad();

    traceCanvasCleanup = () => {
      clearTimeout(resizeTimer);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
    };
  }

  function render() {
    stopHoverPreview();
    clearTimeout(quizTimer);
    quizTimer = 0;
    if (traceCanvasCleanup) {
      traceCanvasCleanup();
      traceCanvasCleanup = null;
    }
    activeArtCanvases = [];

    const entry = LETTERS[selectedIdx] || LETTERS[0];
    const accent = accentForEntry(entry);

    const ideaTabs: Array<{ id: IdeaId; label: string; desc: string }> = [
      { id: 'matrix', label: uiText('alphaTabMatrix'), desc: uiText('alphaTabMatrixDesc') },
      { id: 'strip', label: uiText('alphaTabStrip'), desc: uiText('alphaTabStripDesc') },
      { id: 'cards', label: uiText('alphaTabCards'), desc: uiText('alphaTabCardsDesc') }
    ];

    hostEl.innerHTML = '';

    const shell = document.createElement('div');
    shell.className = 'alpha-studio-shell';

    // Top Studio Header + Circular 3D Medallion + 3-Concept Switcher
    const header = document.createElement('header');
    header.className = 'alpha-studio-head';
    header.innerHTML = `
      <div class="alpha-head-left">
        <div class="v-studio-medallion" data-motion="float-letter" style="--portal-accent:#6d5ce7" aria-hidden="true">
          <span class="v-portal-fallback">Aa</span>
          <img src="${STUDIO_ARTWORKS.alphabet}" alt="" loading="lazy" referrerpolicy="no-referrer" />
        </div>
        <div class="alpha-head-title-wrap">
          <h1 class="alpha-head-title">${uiText('alphaTitle')} <span class="alpha-count-tag">${uiText('alphaCountTag')}</span></h1>
          <p class="alpha-head-sub">${uiText('alphaSub')}</p>
        </div>
      </div>
      <div class="alpha-idea-switcher" role="tablist" aria-label="${uiText('alphaIdeaAria')}">
        ${ideaTabs
          .map(
            (tab) => `
          <button type="button" class="alpha-idea-btn ${activeIdea === tab.id ? 'is-active' : ''}" data-idea="${tab.id}" role="tab" aria-selected="${activeIdea === tab.id}">
            <strong>${tab.label}</strong>
            <span>${tab.desc}</span>
          </button>`
          )
          .join('')}
      </div>
    `;
    const headImg = header.querySelector('.v-studio-medallion img') as HTMLImageElement | null;
    headImg?.addEventListener('error', () => {
      headImg.style.display = 'none';
    });
    shell.appendChild(header);

    header.querySelectorAll('.alpha-idea-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = (btn as HTMLElement).dataset.idea as IdeaId;
        if (!next || next === activeIdea) return;
        activeIdea = next;
        try {
          localStorage.setItem(IDEA_KEY, next);
        } catch {}
        render();
      });
    });

    // Render active design idea
    if (activeIdea === 'matrix') {
      renderMatrixIdea(shell, entry, accent);
    } else if (activeIdea === 'strip') {
      renderStripIdea(shell, entry, accent);
    } else {
      renderCardsIdea(shell);
    }

    // Integrated Language & Alphabet Mini-Games + 2-Player PvP Duel Dock
    renderIntegratedLanguageGames(shell, entry);

    hostEl.appendChild(shell);
    startArtLoop();
  }

  function renderIntegratedLanguageGames(shell: HTMLElement, entry: AlphabetEntry) {
    const letter = entry.type === 'belgi' ? 'ʼ' : entry.upper;
    const words = getLetterWords(letter);
    const samples = words.slice(0, 6).map((w: { word: string }) => w.word).join(' · ');
    const baseItem = {
      id: 900 + entry.num,
      category: uiText('alphaCategory'),
      year: uiText('alphaYear'),
      accent: accentForEntry(entry),
      art: entry.art,
      bg: 'prism'
    };

    const duelItem = () => ({
      ...baseItem,
      glyph: '1v2',
      subGlyph: uiText('alphaDuelSub'),
      title: uiText('alphaDuelTitle', { letter }),
      desc: uiText('alphaDuelDesc', { letter }),
      gameType: 'pvp-duel',
      config: { track: 'lang', letter, words, directPvp: true }
    });

    const modeItem = (mode: (typeof LETTER_GAME_MODES)[number], directPvp: boolean) => {
      const isDuel = mode.id === 'pvp';
      return {
        ...baseItem,
        glyph: mode.glyph,
        subGlyph: mode.sub,
        title: `${letter} · ${mode.title}`,
        desc: uiText('alphaGameDesc', { letter, mode: mode.title, samples }),
        gameType: isDuel ? 'pvp-duel' : 'letter-lab',
        config: isDuel
          ? { track: 'lang', letter, words, directPvp: true }
          : { letter, mode: mode.id, words, directPvp }
      };
    };

    const dock = document.createElement('section');
    dock.className = 'alpha-games-dock';
    dock.setAttribute('aria-label', uiText('alphaGamesAria', { letter }));

    dock.innerHTML = `
      <div class="alpha-games-head">
        <div>
          <h2 class="alpha-games-title">${uiText('alphaGamesTitle', { letter, count: LETTER_GAME_MODES.length })}</h2>
          <p class="alpha-games-sub">${uiText('alphaSamples')} ${samples}</p>
        </div>
        <button type="button" class="edu-btn-primary alpha-pvp-cta" id="alpha-pvp-duel-btn">1v2 ${ct('pvp')}</button>
      </div>
      <div class="alpha-games-grid"></div>
    `;

    dock.querySelector('#alpha-pvp-duel-btn')?.addEventListener('click', () => openEduGame(duelItem()));

    const MODE_ORB_IDS = [1, 2, 5, 7, 8, 9, 28, 29, 32, 35, 38, 42];
    const grid = dock.querySelector('.alpha-games-grid') as HTMLElement;
    LETTER_GAME_MODES.forEach((mode, modeIdx) => {
      const orbId = MODE_ORB_IDS[modeIdx % MODE_ORB_IDS.length];
      const card = document.createElement('div');
      card.className = 'alpha-game-card';
      card.innerHTML = `
        <button type="button" class="alpha-game-btn" data-role="play">
          ${renderCircularOrbHtml(orbId, 'mini')}
          <span class="alpha-game-info">
            <strong>${mode.title}</strong>
            <small>${mode.sub}</small>
          </span>
          <span class="alpha-game-go" aria-hidden="true">→</span>
        </button>
        <button type="button" class="alpha-game-pvp-btn" data-role="pvp" title="${ct('pvp')}" aria-label="${uiText('alphaPvpAria', { mode: mode.title })}">1v2</button>
      `;
      card.querySelector('[data-role="play"]')?.addEventListener('click', () => openEduGame(modeItem(mode, false)));
      card.querySelector('[data-role="pvp"]')?.addEventListener('click', () => openEduGame(modeItem(mode, true)));
      grid.appendChild(card);
    });

    shell.appendChild(dock);
  }

  // ── IDEA 1: Glass Matrix (29 cells) + Interactive Practice Stage ──────────
  function renderMatrixIdea(shell: HTMLElement, entry: AlphabetEntry, accent: string) {
    const filters: Array<{ id: FilterId; label: string }> = [
      { id: 'all', label: uiText('alphaAll') },
      { id: 'yangi', label: uiText('alphaNew') },
      { id: 'unli', label: uiText('alphaVowelsFilter') },
      { id: 'undosh', label: uiText('alphaConsonantsFilter') },
      { id: 'belgi', label: uiText('alphaMarkFilter') }
    ];

    const filterRow = document.createElement('div');
    filterRow.className = 'alpha-filter-row';
    filters.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `alpha-filter-btn ${activeFilter === f.id ? 'is-active' : ''}`;
      b.textContent = f.label;
      b.addEventListener('click', () => {
        activeFilter = f.id;
        render();
      });
      filterRow.appendChild(b);
    });
    shell.appendChild(filterRow);

    const gridLayout = document.createElement('div');
    gridLayout.className = 'alpha-matrix-layout';

    // Left: 29-letter numbered matrix
    const board = document.createElement('div');
    board.className = 'alpha-matrix-board';
    const filtered = activeFilter === 'all' ? LETTERS : LETTERS.filter((l) => l.type === activeFilter);

    filtered.forEach((l) => {
      const idx = l.num - 1;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.dataset.motion = getAlphaMotionKind(l.type);
      cell.style.setProperty('--cell-accent', accentForEntry(l));
      cell.className = [
        'alpha-matrix-cell',
        idx === selectedIdx ? 'is-selected' : '',
        l.type === 'yangi' ? 'is-reformed' : '',
        l.type === 'belgi' ? 'is-mark' : ''
      ]
        .filter(Boolean)
        .join(' ');
      cell.innerHTML = `
        <span class="alpha-cell-top">
          <span class="alpha-cell-num">${String(l.num).padStart(2, '0')}</span>
          <span class="alpha-cell-orb" aria-hidden="true"></span>
        </span>
        <span class="alpha-cell-glyph">${l.type === 'belgi' ? 'ʼ' : `${l.upper} <small>${l.lower}</small>`}</span>
        <span class="alpha-cell-word">${l.example}</span>
      `;
      cell.addEventListener('click', () => {
        stopHoverPreview();
        selectedIdx = idx;
        traceStrokes = [];
        render();
      });
      if (canHoverPreview) {
        cell.addEventListener('mouseenter', (e) => showHoverPreview(l, e.clientX, e.clientY));
        cell.addEventListener('mousemove', (e) => positionHoverPreview(e.clientX, e.clientY));
        cell.addEventListener('mouseleave', () => stopHoverPreview());
      }
      board.appendChild(cell);
    });

    // Right: Selected letter spotlight + mini write & form check
    const stage = document.createElement('aside');
    stage.className = 'alpha-stage-card';

    const artWrap = document.createElement('div');
    artWrap.className = 'alpha-stage-top';

    const glyphBox = document.createElement('div');
    glyphBox.className = 'alpha-stage-hero';
    const displayPair = entry.type === 'belgi' ? 'ʼ' : `${entry.upper} ${entry.lower}`;
    glyphBox.innerHTML = `
      <div class="alpha-stage-meta">
        <span>${String(entry.num).padStart(2, '0')} / 29</span>
        <span>·</span>
        <span>${entry.type === 'belgi' ? uiText('alphaMark') : entry.type === 'unli' ? uiText('alphaVowel') : uiText('alphaConsonant')}</span>
      </div>
      <div class="alpha-stage-pair" style="--entry-accent:${accent}">${displayPair}</div>
      <div class="alpha-stage-words">
        ${(entry.words || [entry.example]).map((w) => `<span class="alpha-word-chip">${w}</span>`).join('')}
      </div>
    `;

    const stageOrb = document.createElement('div');
    stageOrb.className = 'v-stage-orb';
    stageOrb.dataset.motion = getAlphaMotionKind(entry.type);
    stageOrb.style.setProperty('--orb-accent', accent);
    const artCanvas = document.createElement('canvas');
    artCanvas.width = 124;
    artCanvas.height = 124;
    artCanvas.className = 'alpha-stage-art';
    activeArtCanvases.push({ canvas: artCanvas, art: entry.art, accent, size: 96 });
    stageOrb.appendChild(artCanvas);

    artWrap.append(glyphBox, stageOrb);
    stage.appendChild(artWrap);

    // Practice tabs: Yozib kör | Tekşiruv
    const subTabs = document.createElement('div');
    subTabs.className = 'alpha-subtabs';
    subTabs.innerHTML = `
      <button type="button" class="alpha-subtab ${matrixSubTab === 'trace' ? 'is-active' : ''}" data-sub="trace">${uiText('alphaTrace')}</button>
      <button type="button" class="alpha-subtab ${matrixSubTab === 'check' ? 'is-active' : ''}" data-sub="check">${uiText('alphaCheck')}</button>
      <button type="button" class="pill-btn alpha-open-game-btn">${uiText('alphaOpenGame')}</button>
    `;
    subTabs.querySelectorAll('[data-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        matrixSubTab = (b as HTMLElement).dataset.sub as 'trace' | 'check';
        render();
      });
    });
    subTabs.querySelector('.alpha-open-game-btn')?.addEventListener('click', () => launchRelatedGame(entry));
    stage.appendChild(subTabs);

    const labBody = document.createElement('div');
    labBody.className = 'alpha-lab-body';

    if (matrixSubTab === 'trace') {
      const padCanvas = document.createElement('canvas');
      padCanvas.className = 'alpha-mini-pad';
      const padActions = document.createElement('div');
      padActions.className = 'alpha-pad-actions';
      padActions.innerHTML = `
        <span class="alpha-pad-hint">${entryHint(entry)}</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="pill-btn" id="alpha-trace-prev" aria-label="${uiText('alphaPrev')}">←</button>
          <button type="button" class="pill-btn" id="alpha-trace-next" aria-label="${uiText('alphaNext')}">→</button>
          <button type="button" class="pill-btn" id="alpha-clear-pad">${uiText('alphaClear')}</button>
        </div>
      `;
      labBody.append(padCanvas, padActions);
      stage.appendChild(labBody);
      requestAnimationFrame(() => attachMiniTracePad(padCanvas, entry));
      padActions.querySelector('#alpha-trace-prev')?.addEventListener('click', () => {
        selectedIdx = (selectedIdx - 1 + LETTERS.length) % LETTERS.length;
        traceStrokes = [];
        render();
      });
      padActions.querySelector('#alpha-trace-next')?.addEventListener('click', () => {
        selectedIdx = (selectedIdx + 1) % LETTERS.length;
        traceStrokes = [];
        render();
      });
      padActions.querySelector('#alpha-clear-pad')?.addEventListener('click', () => {
        traceStrokes = [];
        attachMiniTracePad(padCanvas, entry);
      });
    } else {
      const schema = buildCheckForLetter(entry);
      const formBox = document.createElement('div');
      formBox.className = 'alpha-check-form';
      formBox.innerHTML = `
        <div class="alpha-check-prompt">${schema.prompt}</div>
        <div class="alpha-check-opts">
          ${schema.options.map((o) => `<button type="button" class="alpha-check-opt" data-val="${o}">${o}</button>`).join('')}
        </div>
        <div class="alpha-check-msg" id="alpha-check-msg"></div>
      `;
      formBox.querySelectorAll('.alpha-check-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = (btn as HTMLElement).dataset.val || '';
          const msgEl = formBox.querySelector('#alpha-check-msg') as HTMLElement;
          formBox.querySelectorAll('.alpha-check-opt').forEach((x) => x.classList.remove('is-correct', 'is-wrong'));
          if (val === schema.answer) {
            btn.classList.add('is-correct');
            msgEl.textContent = schema.explain;
            msgEl.style.color = isDayMode() ? '#059669' : '#34d399';
          } else {
            btn.classList.add('is-wrong');
            msgEl.textContent = uiText('alphaRetry');
            msgEl.style.color = isDayMode() ? '#4338ca' : '#93c5fd';
          }
        });
      });
      labBody.appendChild(formBox);
      stage.appendChild(labBody);
    }

    gridLayout.append(board, stage);
    shell.appendChild(gridLayout);
  }

  // ── IDEA 2: Editorial Spotlight Strip + Old-to-New Live Converter ─────────
  function renderStripIdea(shell: HTMLElement, entry: AlphabetEntry, accent: string) {
    const spotlight = document.createElement('div');
    spotlight.className = 'alpha-spotlight';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'alpha-nav-arrow';
    prevBtn.textContent = '←';
    prevBtn.setAttribute('aria-label', uiText('alphaPrev'));
    prevBtn.addEventListener('click', () => {
      selectedIdx = (selectedIdx - 1 + LETTERS.length) % LETTERS.length;
      render();
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'alpha-nav-arrow';
    nextBtn.textContent = '→';
    nextBtn.setAttribute('aria-label', uiText('alphaNext'));
    nextBtn.addEventListener('click', () => {
      selectedIdx = (selectedIdx + 1) % LETTERS.length;
      render();
    });

    const center = document.createElement('div');
    center.className = 'alpha-spot-center';

    const spotOrb = document.createElement('div');
    spotOrb.className = 'v-stage-orb';
    spotOrb.dataset.motion = getAlphaMotionKind(entry.type);
    spotOrb.style.setProperty('--orb-accent', accent);
    const artCanvas = document.createElement('canvas');
    artCanvas.width = 148;
    artCanvas.height = 148;
    artCanvas.className = 'alpha-spot-art';
    activeArtCanvases.push({ canvas: artCanvas, art: entry.art, accent, size: 112 });
    spotOrb.appendChild(artCanvas);

    const info = document.createElement('div');
    info.className = 'alpha-spot-info';
    info.innerHTML = `
      <div class="alpha-spot-pos">${uiText('alphaOrder')} <strong>${String(entry.num).padStart(2, '0')} / 29</strong></div>
      <div class="alpha-spot-diff">
        <span class="alpha-diff-new">${entry.type === 'belgi' ? 'ʼ' : `${entry.upper} ${entry.lower}`}</span>
      </div>
      <p class="alpha-spot-hint">${entryHint(entry)}</p>
      <div class="alpha-stage-words">
        ${(entry.words || [entry.example]).map((w) => `<span class="alpha-word-chip">${w}</span>`).join('')}
      </div>
    `;

    const actionCol = document.createElement('div');
    actionCol.className = 'alpha-spot-actions';
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'edu-btn-primary';
    playBtn.textContent = uiText('alphaPlayLetter');
    playBtn.addEventListener('click', () => launchRelatedGame(entry));
    actionCol.appendChild(playBtn);

    center.append(spotOrb, info, actionCol);
    spotlight.append(prevBtn, center, nextBtn);
    shell.appendChild(spotlight);

    // Horizontal tactile dock strip (1..29)
    const stripWrap = document.createElement('div');
    stripWrap.className = 'alpha-strip-dock';
    LETTERS.forEach((l, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `alpha-strip-item ${i === selectedIdx ? 'is-active' : ''}`;
      btn.innerHTML = `<small>${String(l.num).padStart(2, '0')}</small><strong>${l.upper}</strong>`;
      btn.addEventListener('click', () => {
        selectedIdx = i;
        render();
      });
      stripWrap.appendChild(btn);
    });
    shell.appendChild(stripWrap);

    requestAnimationFrame(() => {
      const act = stripWrap.querySelector('.is-active') as HTMLElement | null;
      act?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
  }

  // ── IDEA 3: Quick Test & Full 28-Letter + ʼ Interactive Shelf ───────────
  function renderCardsIdea(shell: HTMLElement) {
    // Quick 1-click Quiz Challenge + Complete 29-item Interactive List
    const lowerGrid = document.createElement('div');
    lowerGrid.className = 'alpha-cards-lower';

    // Mini Quiz Box
    const realQIdx = quizOrder[quizIdx % quizOrder.length];
    const qData = CARD_QUIZ_BANK[realQIdx];
    const quizCard = document.createElement('div');
    quizCard.className = 'alpha-quiz-card';
    quizCard.innerHTML = `
      <div class="alpha-quiz-head">
        <strong>${uiText('alphaQuizCount', { n: (quizIdx % quizOrder.length) + 1, total: quizOrder.length })}</strong>
        <span class="alpha-streak">★ ${quizStreak}</span>
      </div>
      <p class="alpha-quiz-q">${qData.q}</p>
      <div class="alpha-check-opts">
        ${shuffledQuizOpts.map((o) => `<button type="button" class="alpha-check-opt" data-val="${o}">${o}</button>`).join('')}
      </div>
      <div class="alpha-check-msg" style="color:${quizFeedback ? (quizFeedback.ok ? (isDayMode() ? '#059669' : '#34d399') : (isDayMode() ? '#4338ca' : '#93c5fd')) : ''}">${quizFeedback ? quizFeedback.text : ''}</div>
    `;
    quizCard.querySelectorAll('.alpha-check-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = (btn as HTMLElement).dataset.val || '';
        if (val === qData.a) {
          quizStreak++;
          quizFeedback = { text: uiText('alphaCorrect'), ok: true };
          render();
          clearTimeout(quizTimer);
          quizTimer = window.setTimeout(() => {
            quizTimer = 0;
            quizIdx++;
            if (quizIdx % quizOrder.length === 0) {
              const last = quizOrder[quizOrder.length - 1];
              quizOrder = shuffleArr(CARD_QUIZ_BANK.map((_, i) => i));
              if (quizOrder[0] === last && quizOrder.length > 1) {
                [quizOrder[0], quizOrder[1]] = [quizOrder[1], quizOrder[0]];
              }
            }
            const nextQ = CARD_QUIZ_BANK[quizOrder[quizIdx % quizOrder.length]];
            shuffledQuizOpts = shuffleArr(nextQ.opts);
            quizFeedback = null;
            if (isVisible && activeIdea === 'cards') render();
          }, 950);
        } else {
          quizStreak = 0;
          quizFeedback = { text: uiText('alphaWrong'), ok: false };
          render();
        }
      });
    });

    // Full 29-item Compact Reference Shelf (clickable to trace directly)
    const refCard = document.createElement('div');
    refCard.className = 'alpha-ref-card';
    const refTitle = document.createElement('div');
    refTitle.className = 'alpha-ref-head';
    refTitle.innerHTML = `<strong>${uiText('alphaFullOrder')}</strong><span>${uiText('alphaClickTrace')}</span>`;
    refCard.appendChild(refTitle);

    const refList = document.createElement('div');
    refList.className = 'alpha-ref-grid';
    LETTERS.forEach((l, i) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `alpha-ref-row ${expandedCardIdx === i ? 'is-active' : ''}`;
      row.innerHTML = `
        <span class="alpha-ref-num">${l.num}.</span>
        <strong class="alpha-ref-glyph">${l.type === 'belgi' ? 'ʼ' : `${l.upper} ${l.lower}`}</strong>
        <span class="alpha-ref-ex">${l.example}</span>
      `;
      row.addEventListener('click', () => {
        stopHoverPreview();
        expandedCardIdx = i;
        selectedIdx = i;
        openEduGame({ ...EDU_ITEMS[1], config: { ...(EDU_ITEMS[1].config || {}), startLetter: l.upper } });
      });
      if (canHoverPreview) {
        row.addEventListener('mouseenter', (e) => showHoverPreview(l, e.clientX, e.clientY));
        row.addEventListener('mousemove', (e) => positionHoverPreview(e.clientX, e.clientY));
        row.addEventListener('mouseleave', () => stopHoverPreview());
      }
      refList.appendChild(row);
    });
    refCard.appendChild(refList);

    lowerGrid.append(quizCard, refCard);
    shell.appendChild(lowerGrid);
  }

  // Re-render pad stroke colors cleanly on Day/Night toggle
  onThemeChange(() => {
    if (isVisible) render();
  });

  // Keyboard ← / → support in Strip mode
  window.addEventListener('keydown', (e) => {
    if (!isVisible || activeIdea !== 'strip') return;
    if ((document.activeElement as HTMLElement)?.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') {
      selectedIdx = (selectedIdx + 1) % LETTERS.length;
      render();
    } else if (e.key === 'ArrowLeft') {
      selectedIdx = (selectedIdx - 1 + LETTERS.length) % LETTERS.length;
      render();
    }
  });

  return {
    el: section,
    enter() {
      isVisible = true;
      render();
    },
    leave() {
      isVisible = false;
      stopHoverPreview();
      clearTimeout(quizTimer);
      quizTimer = 0;
      stopArtLoop();
      if (traceCanvasCleanup) {
        traceCanvasCleanup();
        traceCanvasCleanup = null;
      }
    }
  };
}
