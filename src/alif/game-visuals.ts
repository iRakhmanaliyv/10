// Individually Art-Directed Circular Visual Compositions & Motion Concepts
// Strictly unified palette: Purple, Pure White, Soft Sky Blue, Fresh Green, Light Mint Green

import imgAlphabet from '../assets/images/vesna_hero_alphabet_1797197724556.jpg';
import imgMath from '../assets/images/vesna_hero_math_1797197725629.jpg';
import imgReading from '../assets/images/vesna_cat_reading_1797197724818.jpg';
import imgLogic from '../assets/images/vesna_cat_logic_1797197725148.jpg';
import imgSpace from '../assets/images/vesna_cat_space_1797197728317.jpg';
import imgNature from '../assets/images/vesna_cat_nature_1797197726717.jpg';

export type MotionKind =
  | 'float-letter'
  | 'orbit-ring'
  | 'book-open'
  | 'math-assemble'
  | 'pendulum-tilt'
  | 'rocket-thrust'
  | 'ripple-hop'
  | 'logic-morph';

export interface LearningPortalDef {
  id: 'alphabet' | 'math' | 'reading' | 'logic' | 'space' | 'nature';
  labelKey: string;
  route: 'alphabet' | 'math' | 'projects';
  filterCategory?: string;
  image: string;
  accent: string;
  motion: MotionKind;
}

export const LEARNING_PORTALS: LearningPortalDef[] = [
  { id: 'alphabet', labelKey: 'portalAlpha', route: 'alphabet', filterCategory: 'alifbo', image: imgAlphabet, accent: '#6d5ce7', motion: 'float-letter' },
  { id: 'math', labelKey: 'portalMath', route: 'math', filterCategory: 'raqamlar', image: imgMath, accent: '#2563eb', motion: 'math-assemble' },
  { id: 'reading', labelKey: 'portalReading', route: 'projects', filterCategory: 'oqish', image: imgReading, accent: '#7c3aed', motion: 'book-open' },
  { id: 'logic', labelKey: 'portalLogic', route: 'projects', filterCategory: 'mantiq', image: imgLogic, accent: '#059669', motion: 'logic-morph' },
  { id: 'space', labelKey: 'portalSpace', route: 'projects', filterCategory: 'qoshish', image: imgSpace, accent: '#0284c7', motion: 'rocket-thrust' },
  { id: 'nature', labelKey: 'portalNature', route: 'projects', filterCategory: 'ayirish', image: imgNature, accent: '#10b981', motion: 'ripple-hop' }
];

export const STUDIO_ARTWORKS = {
  alphabet: imgAlphabet,
  math: imgMath,
  reading: imgReading,
  logic: imgLogic,
  space: imgSpace,
  nature: imgNature
};

export interface GameVisualSpec {
  id: number;
  motion: MotionKind;
  accent: string;
  ringTone: string;
  svg: string;
}

const C = {
  purple: '#6d5ce7',
  violet: '#7c3aed',
  lav: '#a78bfa',
  lavSoft: '#ede9fe',
  white: '#ffffff',
  snow: '#f8fafc',
  blue: '#2563eb',
  sky: '#38bdf8',
  skyLight: '#60a5fa',
  blueSoft: '#dbeafe',
  green: '#059669',
  mint: '#10b981',
  mintLight: '#34d399',
  mintSoft: '#d1fae5',
  ink: '#1e1b4b'
};

function wrapSvg(inner: string): string {
  return `<svg class="vo-svg" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

const UNIQUE_GAME_SPECS: Record<number, Omit<GameVisualSpec, 'id'>> = {
  // 1. Şer va Şar — Friendly geometric lion + floating Ş balloon
  1: {
    motion: 'float-letter',
    accent: C.purple,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <circle cx="40" cy="40" r="30" fill="${C.lavSoft}" fill-opacity="0.55"/>
        <circle cx="33" cy="44" r="17" fill="${C.lav}" fill-opacity="0.35"/>
      </g>
      <g class="vo-layer-mid">
        <circle cx="33" cy="44" r="12" fill="${C.white}" stroke="${C.purple}" stroke-width="2.4"/>
        <circle cx="24" cy="34" r="4" fill="${C.purple}"/>
        <circle cx="42" cy="34" r="4" fill="${C.purple}"/>
        <circle cx="29" cy="43" r="1.7" fill="${C.ink}"/>
        <circle cx="37" cy="43" r="1.7" fill="${C.ink}"/>
        <path d="M30 48c2 2.2 4 2.2 6 0" stroke="${C.purple}" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M54 36c-1 7 2 11 0 17" stroke="${C.mint}" stroke-width="1.6" stroke-linecap="round"/>
        <ellipse cx="54" cy="25" rx="10" ry="12" fill="${C.purple}"/>
        <text x="54" y="29" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="13">Ş</text>
      </g>
    `)
  },
  // 2. Harf Yozib Kör — Calligraphic trace curve + pen nib
  2: {
    motion: 'book-open',
    accent: C.green,
    ringTone: C.skyLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <rect x="17" y="20" width="46" height="40" rx="10" fill="${C.white}" stroke="${C.mintLight}" stroke-width="2"/>
        <line x1="23" y1="34" x2="57" y2="34" stroke="${C.blueSoft}" stroke-width="1.5" stroke-dasharray="3 3"/>
        <line x1="23" y1="47" x2="57" y2="47" stroke="${C.blueSoft}" stroke-width="1.5" stroke-dasharray="3 3"/>
      </g>
      <g class="vo-layer-mid">
        <path d="M25 50c4-14 9-20 13-20s7 6 10 20M28 43h14" stroke="${C.green}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M51 21l7 7-13 13-8 2 2-8 12-14Z" fill="${C.blue}" stroke="${C.white}" stroke-width="1.5"/>
        <circle cx="57" cy="22" r="3.5" fill="${C.mintLight}"/>
      </g>
    `)
  },
  // 3. Ördak va Öt — Pond ripple + origami duck + Ö
  3: {
    motion: 'ripple-hop',
    accent: C.blue,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <ellipse cx="40" cy="54" rx="24" ry="8" fill="${C.blueSoft}"/>
        <ellipse cx="40" cy="54" rx="16" ry="5" stroke="${C.sky}" stroke-width="1.8"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M24 44c0-7 7-10 15-8l6-12c2-4 8-3 8 2 0 3-2 5-4 6l8 3-7 3c-2 8-8 12-16 12-6 0-10-3-10-6Z" fill="${C.white}" stroke="${C.blue}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="48" cy="27" r="1.8" fill="${C.ink}"/>
      </g>
      <g class="vo-layer-spark">
        <circle cx="25" cy="24" r="9" fill="${C.mint}"/>
        <text x="25" y="28" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">Ö</text>
      </g>
    `)
  },
  // 4. Ğoz va Toğ — Flashlight beam illuminating mountain & Ğ
  4: {
    motion: 'pendulum-tilt',
    accent: C.violet,
    ringTone: C.sky,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <circle cx="40" cy="40" r="29" fill="${C.ink}" fill-opacity="0.08"/>
        <polygon points="18,57 34,29 50,57" fill="${C.purple}" fill-opacity="0.82"/>
        <polygon points="36,57 50,35 64,57" fill="${C.blue}" fill-opacity="0.72"/>
        <polygon points="34,29 29,38 39,38" fill="${C.white}"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M18 22l32 10-8 14-24-24Z" fill="${C.sky}" fill-opacity="0.24"/>
        <circle cx="52" cy="25" r="9.5" fill="${C.white}" stroke="${C.violet}" stroke-width="2.2"/>
        <text x="52" y="29" text-anchor="middle" fill="${C.violet}" font-family="Fredoka,sans-serif" font-weight="700" font-size="12">Ğ</text>
      </g>
    `)
  },
  // 5. Alifbo — Circular 28+1 orbital letter dial
  5: {
    motion: 'orbit-ring',
    accent: C.purple,
    ringTone: C.blue,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <circle cx="40" cy="40" r="26" stroke="${C.lav}" stroke-width="2" stroke-dasharray="6 4"/>
      </g>
      <g class="vo-layer-mid">
        <circle cx="40" cy="14" r="6" fill="${C.blue}"/>
        <circle cx="66" cy="40" r="6" fill="${C.mint}"/>
        <circle cx="40" cy="66" r="6" fill="${C.purple}"/>
        <circle cx="14" cy="40" r="6" fill="${C.sky}"/>
      </g>
      <g class="vo-layer-hero">
        <circle cx="40" cy="40" r="15" fill="${C.white}" stroke="${C.purple}" stroke-width="2.4"/>
        <text x="40" y="45" text-anchor="middle" fill="${C.ink}" font-family="Fredoka,sans-serif" font-weight="700" font-size="14">A·ʼ</text>
      </g>
    `)
  },
  // 6. Unli Ksilofon — 5 stepped musical xylophone bars + note
  6: {
    motion: 'ripple-hop',
    accent: '#0284c7',
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <rect x="17" y="26" width="8" height="32" rx="4" fill="${C.purple}"/>
        <rect x="27" y="29" width="8" height="29" rx="4" fill="${C.blue}"/>
        <rect x="37" y="32" width="8" height="26" rx="4" fill="${C.sky}"/>
        <rect x="47" y="35" width="8" height="23" rx="4" fill="${C.mint}"/>
        <rect x="57" y="38" width="8" height="20" rx="4" fill="${C.mintLight}"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M46 25V14l11-2v11" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="43" cy="25" r="3.5" fill="${C.purple}"/>
        <circle cx="54" cy="23" r="3.5" fill="${C.green}"/>
      </g>
    `)
  },
  // 7. Harf Ovçisi — Trio of floating Ş Ç Ö balloons
  7: {
    motion: 'float-letter',
    accent: C.mint,
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <path d="M26 42v17M54 44v15" stroke="${C.lav}" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="26" cy="31" rx="9" ry="11" fill="${C.blue}"/>
        <text x="26" y="35" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">Ç</text>
        <ellipse cx="54" cy="33" rx="9" ry="11" fill="${C.purple}"/>
        <text x="54" y="37" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">Ö</text>
      </g>
      <g class="vo-layer-hero">
        <path d="M40 42v20" stroke="${C.green}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="40" cy="28" rx="11" ry="13.5" fill="${C.mint}"/>
        <text x="40" y="33" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="13">Ş</text>
      </g>
    `)
  },
  // 8. Rasmli Sözlar — Letter tiles snapping onto word strip
  8: {
    motion: 'math-assemble',
    accent: C.blue,
    ringTone: C.mint,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <rect x="14" y="45" width="52" height="12" rx="6" fill="${C.blueSoft}"/>
      </g>
      <g class="vo-layer-mid">
        <rect x="17" y="23" width="14" height="16" rx="4" fill="${C.white}" stroke="${C.purple}" stroke-width="2"/>
        <text x="24" y="35" text-anchor="middle" fill="${C.purple}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">Ş</text>
        <rect x="49" y="23" width="14" height="16" rx="4" fill="${C.white}" stroke="${C.mint}" stroke-width="2"/>
        <text x="56" y="35" text-anchor="middle" fill="${C.green}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">R</text>
      </g>
      <g class="vo-layer-hero">
        <rect x="33" y="18" width="14" height="18" rx="4" fill="${C.blue}"/>
        <text x="40" y="31" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="12">A</text>
        <path d="M40 38v6" stroke="${C.blue}" stroke-width="2" stroke-linecap="round"/>
      </g>
    `)
  },
  // 9. Söz Ustasi — Crystal word cube pyramid + book glow
  9: {
    motion: 'book-open',
    accent: C.violet,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <path d="M16 52c8-5 16-5 24 0 8-5 16-5 24 0v8c-8-4-16-4-24 0-8-4-16-4-24 0v-8Z" fill="${C.white}" stroke="${C.purple}" stroke-width="2"/>
      </g>
      <g class="vo-layer-hero">
        <rect x="19" y="29" width="13" height="13" rx="3.5" fill="${C.blue}"/>
        <rect x="33.5" y="29" width="13" height="13" rx="3.5" fill="${C.mint}"/>
        <rect x="48" y="29" width="13" height="13" rx="3.5" fill="${C.purple}"/>
        <rect x="33.5" y="14" width="13" height="13" rx="3.5" fill="${C.white}" stroke="${C.violet}" stroke-width="2"/>
        <text x="25.5" y="39" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">S</text>
        <text x="40" y="39" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">Ö</text>
        <text x="54.5" y="39" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">Z</text>
        <text x="40" y="24" text-anchor="middle" fill="${C.violet}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">★</text>
      </g>
    `)
  },
  // 10. Olma Sanaş — Fresh green & mint apples inside woven arc basket
  10: {
    motion: 'math-assemble',
    accent: C.green,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <circle cx="31" cy="33" r="10" fill="${C.mint}"/>
        <circle cx="49" cy="33" r="10" fill="${C.green}"/>
        <circle cx="40" cy="27" r="10" fill="${C.mintLight}"/>
        <ellipse cx="43" cy="15" rx="4.5" ry="2.2" transform="rotate(-28 43 15)" fill="${C.green}"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M18 39h44l-5 20H23l-5-20Z" fill="${C.white}" stroke="${C.purple}" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="25" y1="47" x2="55" y2="47" stroke="${C.lav}" stroke-width="2"/>
        <text x="40" y="56" text-anchor="middle" fill="${C.ink}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">1..10</text>
      </g>
    `)
  },
  // 11. Yulduzlar 11–20 — Ten-frame grid + star constellation
  11: {
    motion: 'orbit-ring',
    accent: C.purple,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <rect x="17" y="24" width="46" height="32" rx="8" fill="${C.white}" stroke="${C.lav}" stroke-width="2"/>
        <circle cx="26" cy="34" r="3.2" fill="${C.blue}"/>
        <circle cx="35" cy="34" r="3.2" fill="${C.blue}"/>
        <circle cx="44" cy="34" r="3.2" fill="${C.blue}"/>
        <circle cx="26" cy="45" r="3.2" fill="${C.mint}"/>
        <circle cx="35" cy="45" r="3.2" fill="${C.mint}"/>
        <circle cx="44" cy="45" r="3.2" fill="${C.mint}"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M55 24l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8 2.4-5Z" fill="${C.purple}" stroke="${C.white}" stroke-width="1.5"/>
        <text x="40" y="67" text-anchor="middle" fill="${C.purple}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">11–20</text>
      </g>
    `)
  },
  // 12. Qurbaqa Yöli — Lily pads + leaping geometric frog
  12: {
    motion: 'ripple-hop',
    accent: C.mint,
    ringTone: C.blue,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <ellipse cx="24" cy="54" rx="10" ry="4.5" fill="${C.green}"/>
        <ellipse cx="56" cy="54" rx="10" ry="4.5" fill="${C.mint}"/>
        <path d="M24 44c5-14 27-14 32 0" stroke="${C.sky}" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>
      </g>
      <g class="vo-layer-hero">
        <ellipse cx="40" cy="32" rx="11" ry="8.5" fill="${C.mintLight}" stroke="${C.green}" stroke-width="2"/>
        <circle cx="35" cy="24" r="3.2" fill="${C.white}" stroke="${C.green}" stroke-width="1.6"/>
        <circle cx="45" cy="24" r="3.2" fill="${C.white}" stroke="${C.green}" stroke-width="1.6"/>
        <circle cx="35" cy="24" r="1.3" fill="${C.ink}"/>
        <circle cx="45" cy="24" r="1.3" fill="${C.ink}"/>
      </g>
    `)
  },
  // 13. Sakraş Poyezdi — Train locomotive + cargo block 2·4·6
  13: {
    motion: 'math-assemble',
    accent: C.blue,
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <line x1="14" y1="54" x2="66" y2="54" stroke="${C.lav}" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <g class="vo-layer-mid">
        <rect x="16" y="34" width="18" height="14" rx="3" fill="${C.mint}"/>
        <text x="25" y="44" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">2·4</text>
      </g>
      <g class="vo-layer-hero">
        <rect x="37" y="28" width="24" height="20" rx="4" fill="${C.blue}"/>
        <rect x="49" y="20" width="7" height="8" rx="2" fill="${C.purple}"/>
        <circle cx="22" cy="51" r="4" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>
        <circle cx="43" cy="51" r="4" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>
        <circle cx="55" cy="51" r="4" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>
        <text x="48" y="41" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">6</text>
      </g>
    `)
  },
  // 14. Katta va Kiçik — Tilting comparison balance scale (<)
  14: {
    motion: 'pendulum-tilt',
    accent: '#0284c7',
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <rect x="38" y="26" width="4" height="31" rx="2" fill="${C.purple}"/>
        <rect x="26" y="55" width="28" height="5" rx="2.5" fill="${C.purple}"/>
      </g>
      <g class="vo-layer-hero">
        <line x1="18" y1="30" x2="62" y2="24" stroke="${C.blue}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="21" cy="40" r="6" fill="${C.mint}"/>
        <circle cx="59" cy="35" r="8.5" fill="${C.blue}"/>
        <text x="40" y="21" text-anchor="middle" fill="${C.ink}" font-family="Fredoka,sans-serif" font-weight="700" font-size="12">&lt; = &gt;</text>
      </g>
    `)
  },
  // 15. Şer Ziyofati — Cub emblem + 3 + 4 geometric fruit spheres
  15: {
    motion: 'math-assemble',
    accent: C.green,
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <circle cx="26" cy="36" r="10" fill="${C.white}" stroke="${C.purple}" stroke-width="2.2"/>
        <circle cx="23" cy="35" r="1.5" fill="${C.ink}"/>
        <circle cx="29" cy="35" r="1.5" fill="${C.ink}"/>
        <path d="M23 39c2 1.8 4 1.8 6 0" stroke="${C.purple}" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <g class="vo-layer-hero">
        <circle cx="48" cy="29" r="6.5" fill="${C.mint}"/>
        <circle cx="58" cy="38" r="6.5" fill="${C.green}"/>
        <circle cx="46" cy="45" r="6.5" fill="${C.blue}"/>
        <rect x="23" y="51" width="34" height="12" rx="6" fill="${C.mintSoft}"/>
        <text x="40" y="60" text-anchor="middle" fill="${C.green}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">3 + 4</text>
      </g>
    `)
  },
  // 16. Önlikdan Ötiş — Floating glass calculation bubbles 7 + 6
  16: {
    motion: 'float-letter',
    accent: C.blue,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <circle cx="27" cy="34" r="12" fill="${C.blue}" fill-opacity="0.9"/>
        <text x="27" y="38" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="13">7</text>
        <circle cx="53" cy="34" r="12" fill="${C.mint}" fill-opacity="0.92"/>
        <text x="53" y="38" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="13">6</text>
      </g>
      <g class="vo-layer-hero">
        <circle cx="40" cy="53" r="10.5" fill="${C.white}" stroke="${C.purple}" stroke-width="2.4"/>
        <text x="40" y="57" text-anchor="middle" fill="${C.purple}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">13</text>
      </g>
    `)
  },
  // 17. Raketa Qöşiş — Ascending white & purple rocket + target ring
  17: {
    motion: 'rocket-thrust',
    accent: C.purple,
    ringTone: C.sky,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <circle cx="56" cy="24" r="9" fill="${C.blueSoft}" stroke="${C.blue}" stroke-width="1.8"/>
        <text x="56" y="28" text-anchor="middle" fill="${C.blue}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">14+</text>
      </g>
      <g class="vo-layer-hero">
        <path d="M26 54l6-12 6 6-12 6Z" fill="${C.skyLight}"/>
        <path d="M31 49l13-22c4-6 10-7 10-7s-1 6-7 10L25 43l6 6Z" fill="${C.white}" stroke="${C.purple}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="43" cy="34" r="3.4" fill="${C.blue}"/>
      </g>
    `)
  },
  // 18. Önlik Tarozisi — Balanced = 10 dual beam
  18: {
    motion: 'pendulum-tilt',
    accent: C.violet,
    ringTone: C.mint,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <rect x="38" y="25" width="4" height="32" rx="2" fill="${C.ink}"/>
        <rect x="27" y="55" width="26" height="5" rx="2.5" fill="${C.purple}"/>
      </g>
      <g class="vo-layer-hero">
        <line x1="17" y1="29" x2="63" y2="29" stroke="${C.purple}" stroke-width="3" stroke-linecap="round"/>
        <path d="M16 42h14c0 5-3 8-7 8s-7-3-7-8Z" fill="${C.blue}"/>
        <path d="M50 42h14c0 5-3 8-7 8s-7-3-7-8Z" fill="${C.mint}"/>
        <circle cx="40" cy="22" r="8" fill="${C.white}" stroke="${C.violet}" stroke-width="2"/>
        <text x="40" y="26" text-anchor="middle" fill="${C.violet}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">10</text>
      </g>
    `)
  },
  // 19. Yorib Ayiriş — Bursting mint subtraction orbs 9 − 4
  19: {
    motion: 'ripple-hop',
    accent: C.mint,
    ringTone: C.blue,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <circle cx="29" cy="40" r="10" fill="${C.mint}"/>
        <circle cx="49" cy="44" r="9" fill="${C.blue}"/>
        <circle cx="45" cy="25" r="7" fill="${C.purple}"/>
      </g>
      <g class="vo-layer-hero">
        <circle cx="53" cy="25" r="11" fill="none" stroke="${C.mintLight}" stroke-width="2" stroke-dasharray="3 3"/>
        <rect x="25" y="50" width="30" height="12" rx="6" fill="${C.white}" stroke="${C.mint}" stroke-width="1.8"/>
        <text x="40" y="59" text-anchor="middle" fill="${C.green}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">9 − 4</text>
      </g>
    `)
  },
  // 20. Katta Ayiriş — 20-orb ring cluster subtraction 15 − 7
  20: {
    motion: 'math-assemble',
    accent: '#0284c7',
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <circle cx="40" cy="40" r="24" fill="${C.blueSoft}" fill-opacity="0.5"/>
      </g>
      <g class="vo-layer-mid">
        <circle cx="26" cy="30" r="4" fill="${C.blue}"/>
        <circle cx="36" cy="26" r="4" fill="${C.blue}"/>
        <circle cx="46" cy="26" r="4" fill="${C.blue}"/>
        <circle cx="54" cy="34" r="4" fill="${C.mint}"/>
        <circle cx="26" cy="42" r="4" fill="${C.purple}"/>
        <circle cx="36" cy="48" r="4" fill="${C.mint}"/>
      </g>
      <g class="vo-layer-hero">
        <rect x="27" y="34" width="28" height="15" rx="7.5" fill="${C.white}" stroke="${C.blue}" stroke-width="2"/>
        <text x="41" y="45" text-anchor="middle" fill="${C.blue}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">15−7</text>
      </g>
    `)
  },
  // 21. Hisob Raketasi — Twin-fin rocket with + / − reticle
  21: {
    motion: 'rocket-thrust',
    accent: C.purple,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <circle cx="40" cy="40" r="25" stroke="${C.lav}" stroke-width="1.6" stroke-dasharray="4 4"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M40 16c6 8 8 18 8 28H32c0-10 2-20 8-28Z" fill="${C.white}" stroke="${C.purple}" stroke-width="2.2"/>
        <path d="M32 38l-6 10h6v-10ZM48 38l6 10h-6v-10Z" fill="${C.purple}"/>
        <path d="M36 46l4 13 4-13h-8Z" fill="${C.sky}"/>
        <text x="40" y="36" text-anchor="middle" fill="${C.blue}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">+/−</text>
      </g>
    `)
  },
  // 22. Arqon Tortiş — PvP multiplication duel rope 3 × 4
  22: {
    motion: 'pendulum-tilt',
    accent: C.green,
    ringTone: C.blue,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <line x1="14" y1="44" x2="66" y2="44" stroke="${C.purple}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="20" cy="34" r="6.5" fill="${C.blue}"/>
        <circle cx="60" cy="34" r="6.5" fill="${C.mint}"/>
      </g>
      <g class="vo-layer-hero">
        <rect x="27" y="22" width="26" height="16" rx="8" fill="${C.white}" stroke="${C.green}" stroke-width="2.2"/>
        <text x="40" y="34" text-anchor="middle" fill="${C.ink}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">3 × 4</text>
        <path d="M40 44l-4 9h8l-4-9Z" fill="${C.purple}"/>
      </g>
    `)
  },
  // 23. Juftini Top — Twin overlapping flipping memory cards ★ ↔ ★
  23: {
    motion: 'logic-morph',
    accent: C.mint,
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <rect x="17" y="24" width="24" height="32" rx="6" transform="rotate(-8 29 40)" fill="${C.blueSoft}" stroke="${C.blue}" stroke-width="2"/>
      </g>
      <g class="vo-layer-hero">
        <rect x="37" y="22" width="25" height="34" rx="6" transform="rotate(6 49 39)" fill="${C.white}" stroke="${C.mint}" stroke-width="2.2"/>
        <path d="M49 30l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7 2.2-4.5Z" fill="${C.purple}"/>
      </g>
    `)
  },
  // 24. Katta Bellaşuv — Grand Olympiad trophy cup
  24: {
    motion: 'orbit-ring',
    accent: C.violet,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <circle cx="22" cy="24" r="3" fill="${C.mintLight}"/>
        <circle cx="58" cy="24" r="3" fill="${C.sky}"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M27 22h26v12c0 8-5.8 14-13 14s-13-6-13-14V22Z" fill="${C.purple}"/>
        <path d="M27 26h-6c0 6 3 9 6 9M53 26h6c0 6-3 9-6 9" stroke="${C.blue}" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="37" y="48" width="6" height="8" fill="${C.purple}"/>
        <rect x="30" y="56" width="20" height="5" rx="2.5" fill="${C.mint}"/>
        <text x="40" y="38" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">100</text>
      </g>
    `)
  },
  // 25. Şakllar Dunyosi — Layered triangle, circle, square & shadow
  25: {
    motion: 'logic-morph',
    accent: C.blue,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <rect x="21" y="34" width="22" height="22" rx="5" fill="${C.lavSoft}" stroke="${C.purple}" stroke-width="2"/>
      </g>
      <g class="vo-layer-mid">
        <circle cx="51" cy="46" r="12" fill="${C.mint}" fill-opacity="0.9"/>
      </g>
      <g class="vo-layer-hero">
        <polygon points="40,17 53,39 27,39" fill="${C.blue}" stroke="${C.white}" stroke-width="2" stroke-linejoin="round"/>
      </g>
    `)
  },
  // 26. Mantiqiy Zanjir — Logical pattern sequence ◆ ● ▲ ?
  26: {
    motion: 'logic-morph',
    accent: C.purple,
    ringTone: C.sky,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <line x1="16" y1="40" x2="64" y2="40" stroke="${C.lav}" stroke-width="2" stroke-dasharray="4 4"/>
      </g>
      <g class="vo-layer-hero">
        <polygon points="22,31 29,40 22,49 15,40" fill="${C.purple}"/>
        <circle cx="40" cy="40" r="7.5" fill="${C.mint}"/>
        <circle cx="58" cy="40" r="8" fill="${C.white}" stroke="${C.blue}" stroke-width="2.2"/>
        <text x="58" y="44" text-anchor="middle" fill="${C.blue}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">?</text>
      </g>
    `)
  },
  // 27. Ranglar Sehrgarligi — Overlapping Venn color lenses
  27: {
    motion: 'orbit-ring',
    accent: '#0284c7',
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-hero">
        <circle cx="33" cy="34" r="14" fill="${C.blue}" fill-opacity="0.72"/>
        <circle cx="47" cy="34" r="14" fill="${C.mint}" fill-opacity="0.72"/>
        <circle cx="40" cy="47" r="14" fill="${C.purple}" fill-opacity="0.72"/>
        <circle cx="40" cy="39" r="4.5" fill="${C.white}"/>
      </g>
    `)
  },
  // 28. Böğin Çapagi — Concentric syllable wave rings 1·2·3
  28: {
    motion: 'ripple-hop',
    accent: C.green,
    ringTone: C.sky,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <circle cx="40" cy="40" r="27" stroke="${C.mintLight}" stroke-width="1.8" stroke-dasharray="5 4"/>
        <circle cx="40" cy="40" r="19" stroke="${C.blue}" stroke-width="1.8"/>
      </g>
      <g class="vo-layer-hero">
        <circle cx="40" cy="40" r="11.5" fill="${C.green}"/>
        <text x="40" y="44" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">1·2·3</text>
      </g>
    `)
  },
  // 29. Tovuş Ajratiş — Twin vowel & consonant sorting portals
  29: {
    motion: 'math-assemble',
    accent: C.violet,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <path d="M16 42h20l-3 15H19l-3-15Z" fill="${C.blueSoft}" stroke="${C.blue}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M44 42h20l-3 15H47l-3-15Z" fill="${C.mintSoft}" stroke="${C.green}" stroke-width="2" stroke-linejoin="round"/>
      </g>
      <g class="vo-layer-hero">
        <circle cx="26" cy="27" r="8" fill="${C.blue}"/>
        <text x="26" y="31" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">A</text>
        <circle cx="54" cy="27" r="8" fill="${C.purple}"/>
        <text x="54" y="31" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">Ş</text>
      </g>
    `)
  },
  // 30. Zid Sözlar — Mirrored dual opposite arrows ↔
  30: {
    motion: 'pendulum-tilt',
    accent: C.blue,
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <circle cx="27" cy="40" r="11" fill="${C.blue}"/>
        <circle cx="53" cy="40" r="11" fill="${C.mint}"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M22 40h36M28 34l-6 6 6 6M52 34l6 6-6 6" stroke="${C.white}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `)
  },
  // 31. Soat Vaqti — Precision clock face with moving hands
  31: {
    motion: 'pendulum-tilt',
    accent: '#0284c7',
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <circle cx="40" cy="40" r="24" fill="${C.white}" stroke="${C.blue}" stroke-width="2.8"/>
        <circle cx="40" cy="21" r="1.8" fill="${C.purple}"/>
        <circle cx="59" cy="40" r="1.8" fill="${C.purple}"/>
        <circle cx="40" cy="59" r="1.8" fill="${C.purple}"/>
        <circle cx="21" cy="40" r="1.8" fill="${C.purple}"/>
      </g>
      <g class="vo-layer-hero">
        <line x1="40" y1="40" x2="40" y2="25" stroke="${C.purple}" stroke-width="2.8" stroke-linecap="round"/>
        <line x1="40" y1="40" x2="51" y2="44" stroke="${C.mint}" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="40" cy="40" r="3" fill="${C.ink}"/>
      </g>
    `)
  },
  // 32. Çoynak va Çana — Steaming porcelain teapot + Ç emblem
  32: {
    motion: 'book-open',
    accent: C.mint,
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <path d="M35 22c0-4 4-4 4-8M44 22c0-4 4-4 4-8" stroke="${C.sky}" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M23 40c-5 0-5 10 0 10" stroke="${C.mint}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M53 45c5-2 7-7 7-11" stroke="${C.mint}" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="38" cy="45" rx="15" ry="12" fill="${C.white}" stroke="${C.green}" stroke-width="2.4"/>
        <ellipse cx="38" cy="32" rx="8" ry="3" fill="${C.mint}"/>
        <text x="38" y="49" text-anchor="middle" fill="${C.purple}" font-family="Fredoka,sans-serif" font-weight="700" font-size="12">Ç</text>
      </g>
    `)
  },
  // 33. Örmon Fonari — Woodland lantern spotlight + Ö crest
  33: {
    motion: 'float-letter',
    accent: C.blue,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <polygon points="18,56 29,34 40,56" fill="${C.mint}" fill-opacity="0.78"/>
        <polygon points="40,56 51,32 62,56" fill="${C.green}" fill-opacity="0.75"/>
      </g>
      <g class="vo-layer-hero">
        <rect x="33" y="21" width="14" height="18" rx="4" fill="${C.white}" stroke="${C.blue}" stroke-width="2.2"/>
        <path d="M36 21c0-3 8-3 8 0" stroke="${C.purple}" stroke-width="2"/>
        <text x="40" y="34" text-anchor="middle" fill="${C.blue}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">Ö</text>
      </g>
    `)
  },
  // 34. Beşlik Sakraş — 5·10·15 orbital stepping stones
  34: {
    motion: 'ripple-hop',
    accent: C.green,
    ringTone: C.sky,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <path d="M22 48c5-12 13-12 18 0 5-12 13-12 18 0" stroke="${C.sky}" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>
      </g>
      <g class="vo-layer-hero">
        <circle cx="22" cy="49" r="8" fill="${C.blue}"/>
        <circle cx="40" cy="39" r="8.5" fill="${C.mint}"/>
        <circle cx="58" cy="49" r="8" fill="${C.purple}"/>
        <text x="22" y="53" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">5</text>
        <text x="40" y="43" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">10</text>
        <text x="58" y="53" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="9">15</text>
      </g>
    `)
  },
  // 35. Tutuq ʼ Ustasi — Crystalline prism highlighting ʼ
  35: {
    motion: 'float-letter',
    accent: C.purple,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <polygon points="40,14 62,40 40,66 18,40" fill="${C.lavSoft}" stroke="${C.purple}" stroke-width="2"/>
      </g>
      <g class="vo-layer-hero">
        <circle cx="40" cy="40" r="14" fill="${C.white}" stroke="${C.mint}" stroke-width="2.2"/>
        <text x="40" y="48" text-anchor="middle" fill="${C.purple}" font-family="Fredoka,sans-serif" font-weight="700" font-size="24">ʼ</text>
      </g>
    `)
  },
  // 36. Maktab Sumkasi — Crisp school satchel + ruler & pencil
  36: {
    motion: 'book-open',
    accent: C.violet,
    ringTone: C.blue,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <rect x="46" y="16" width="8" height="24" rx="2" transform="rotate(14 50 28)" fill="${C.sky}"/>
      </g>
      <g class="vo-layer-hero">
        <path d="M33 25c0-5 14-5 14 0" stroke="${C.purple}" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="21" y="25" width="38" height="32" rx="9" fill="${C.white}" stroke="${C.purple}" stroke-width="2.4"/>
        <path d="M21 37c12 5 26 5 38 0" stroke="${C.mint}" stroke-width="2.2"/>
        <rect x="37" y="38" width="6" height="8" rx="2" fill="${C.blue}"/>
      </g>
    `)
  },
  // 37. Tez Hisob 10 — Swift streamlined comet + 4+3
  37: {
    motion: 'rocket-thrust',
    accent: C.blue,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <path d="M16 54l16-14M20 60l14-12" stroke="${C.sky}" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <g class="vo-layer-hero">
        <circle cx="48" cy="32" r="15" fill="${C.blue}"/>
        <circle cx="48" cy="32" r="11" fill="${C.white}"/>
        <text x="48" y="36" text-anchor="middle" fill="${C.purple}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">4+3</text>
      </g>
    `)
  },
  // 38. Alifbo Xotira — Paired open A ↔ Ş memory tiles
  38: {
    motion: 'logic-morph',
    accent: C.green,
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <rect x="16" y="24" width="21" height="28" rx="5" fill="${C.purple}"/>
        <text x="26.5" y="43" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="13">A</text>
      </g>
      <g class="vo-layer-hero">
        <rect x="43" y="28" width="21" height="28" rx="5" fill="${C.white}" stroke="${C.green}" stroke-width="2.2"/>
        <text x="53.5" y="47" text-anchor="middle" fill="${C.green}" font-family="Fredoka,sans-serif" font-weight="700" font-size="13">Ş</text>
      </g>
    `)
  },
  // 39. Boş Harfni Top — Spotlight scanning missing _IT slot
  39: {
    motion: 'float-letter',
    accent: C.mint,
    ringTone: C.blue,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <rect x="16" y="34" width="48" height="18" rx="7" fill="${C.white}" stroke="${C.mint}" stroke-width="2"/>
        <text x="45" y="47" text-anchor="middle" fill="${C.ink}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">I T</text>
      </g>
      <g class="vo-layer-hero">
        <circle cx="27" cy="40" r="9.5" fill="${C.purple}" fill-opacity="0.18" stroke="${C.purple}" stroke-width="2.2"/>
        <line x1="20" y1="47" x2="14" y2="54" stroke="${C.purple}" stroke-width="2.6" stroke-linecap="round"/>
        <text x="27" y="44" text-anchor="middle" fill="${C.purple}" font-family="Fredoka,sans-serif" font-weight="700" font-size="12">?</text>
      </g>
    `)
  },
  // 40. Katta Sayohat — Starry celestial compass 42
  40: {
    motion: 'orbit-ring',
    accent: C.purple,
    ringTone: C.mintLight,
    svg: wrapSvg(`
      <g class="vo-layer-bg">
        <circle cx="40" cy="40" r="24" stroke="${C.lav}" stroke-width="2" stroke-dasharray="4 3"/>
      </g>
      <g class="vo-layer-hero">
        <polygon points="40,14 46,34 66,40 46,46 40,66 34,46 14,40 34,34" fill="${C.blue}" fill-opacity="0.22" stroke="${C.purple}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="40" cy="40" r="10" fill="${C.white}" stroke="${C.mint}" stroke-width="2"/>
        <text x="40" y="44" text-anchor="middle" fill="${C.ink}" font-family="Fredoka,sans-serif" font-weight="700" font-size="10">42</text>
      </g>
    `)
  },
  // 41. Gildirak Tanlovi — 6-segment spinning wheel + pointer
  41: {
    motion: 'orbit-ring',
    accent: '#0284c7',
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-hero">
        <circle cx="40" cy="42" r="22" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>
        <path d="M40 42L40 20A22 22 0 0 1 59 31Z" fill="${C.purple}"/>
        <path d="M40 42L59 31A22 22 0 0 1 59 53Z" fill="${C.blue}"/>
        <path d="M40 42L59 53A22 22 0 0 1 40 64Z" fill="${C.mint}"/>
        <path d="M40 42L40 64A22 22 0 0 1 21 53Z" fill="${C.sky}"/>
        <path d="M40 42L21 53A22 22 0 0 1 21 31Z" fill="${C.lav}"/>
        <path d="M40 42L21 31A22 22 0 0 1 40 20Z" fill="${C.mintLight}"/>
        <circle cx="40" cy="42" r="5" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>
      </g>
      <g class="vo-layer-spark">
        <polygon points="40,22 35,13 45,13" fill="${C.purple}"/>
      </g>
    `)
  },
  // 42. Ona Tili Arqoni — Dual banner tug-of-war A vs Ş
  42: {
    motion: 'pendulum-tilt',
    accent: C.green,
    ringTone: C.purple,
    svg: wrapSvg(`
      <g class="vo-layer-mid">
        <line x1="15" y1="48" x2="65" y2="48" stroke="${C.blue}" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g class="vo-layer-hero">
        <circle cx="24" cy="31" r="9.5" fill="${C.purple}"/>
        <text x="24" y="35" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">A</text>
        <circle cx="56" cy="31" r="9.5" fill="${C.green}"/>
        <text x="56" y="35" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="11">Ş</text>
        <polygon points="40,42 36,53 44,53" fill="${C.mintLight}"/>
      </g>
    `)
  }
};

export function getGameVisual(id: number): GameVisualSpec {
  const spec = UNIQUE_GAME_SPECS[id] || UNIQUE_GAME_SPECS[5];
  return { id, ...spec };
}

export function renderCircularOrbHtml(id: number, variant: 'card' | 'orbit' | 'mini' = 'card'): string {
  const vis = getGameVisual(id);
  return `
    <div class="v-orb-frame is-${variant}" data-motion="${vis.motion}" style="--orb-accent:${vis.accent};--orb-ring:${vis.ringTone};">
      <span class="v-orb-halo" aria-hidden="true"></span>
      <span class="v-orb-track" aria-hidden="true"></span>
      <span class="v-orb-core">${vis.svg}</span>
    </div>
  `;
}

// ── Math Studio 7 Topic Unique Circular Visuals ──────────────────────────────
export function getMathTopicVisual(topicId: string): { motion: MotionKind; svg: string } {
  switch (topicId) {
    case 'raqam':
      return {
        motion: 'math-assemble',
        svg: wrapSvg(`
          <rect x="16" y="25" width="20" height="28" rx="6" fill="${C.blue}"/>
          <rect x="42" y="27" width="22" height="26" rx="6" fill="${C.white}" stroke="${C.purple}" stroke-width="2.2"/>
          <text x="26" y="44" text-anchor="middle" fill="${C.white}" font-family="Fredoka,sans-serif" font-weight="700" font-size="14">1</text>
          <text x="53" y="45" text-anchor="middle" fill="${C.purple}" font-family="Fredoka,sans-serif" font-weight="700" font-size="14">2</text>
        `)
      };
    case 'qoshish':
      return {
        motion: 'float-letter',
        svg: wrapSvg(`
          <circle cx="28" cy="40" r="11" fill="${C.mint}"/>
          <circle cx="52" cy="40" r="11" fill="${C.blue}"/>
          <path d="M40 28v24M28 40h24" stroke="${C.white}" stroke-width="3" stroke-linecap="round"/>
        `)
      };
    case 'ayirish':
      return {
        motion: 'ripple-hop',
        svg: wrapSvg(`
          <circle cx="40" cy="40" r="19" fill="${C.blueSoft}" stroke="${C.mint}" stroke-width="2.2"/>
          <line x1="28" y1="40" x2="52" y2="40" stroke="${C.green}" stroke-width="3.6" stroke-linecap="round"/>
        `)
      };
    case 'mantiq':
      return {
        motion: 'logic-morph',
        svg: wrapSvg(`
          <polygon points="40,18 56,46 24,46" fill="${C.purple}"/>
          <circle cx="49" cy="48" r="10" fill="${C.mintLight}" fill-opacity="0.9"/>
        `)
      };
    case 'olcham':
      return {
        motion: 'pendulum-tilt',
        svg: wrapSvg(`
          <rect x="18" y="31" width="44" height="18" rx="4" fill="${C.white}" stroke="${C.blue}" stroke-width="2.2"/>
          <path d="M26 31v8M35 31v5M45 31v8M54 31v5" stroke="${C.purple}" stroke-width="2" stroke-linecap="round"/>
        `)
      };
    case 'karra':
      return {
        motion: 'orbit-ring',
        svg: wrapSvg(`
          <circle cx="40" cy="40" r="20" stroke="${C.violet}" stroke-width="2" stroke-dasharray="4 3"/>
          <path d="M31 31l18 18M49 31L31 49" stroke="${C.violet}" stroke-width="3.4" stroke-linecap="round"/>
        `)
      };
    default:
      return {
        motion: 'rocket-thrust',
        svg: wrapSvg(`
          <path d="M40 18l11 26H29l11-26Z" fill="${C.mint}"/>
          <circle cx="40" cy="49" r="8" fill="${C.blue}"/>
        `)
      };
  }
}

export function getAlphaMotionKind(type: string): MotionKind {
  if (type === 'yangi') return 'orbit-ring';
  if (type === 'unli') return 'float-letter';
  if (type === 'belgi') return 'logic-morph';
  return 'book-open';
}
