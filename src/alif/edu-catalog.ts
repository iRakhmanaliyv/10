import { normalizeUzDeep } from './uz-text.ts';
import { getContentLang } from './senior-content.js';
import { localizeGameItems } from './content-i18n.js';

const KIDS_PROGRESS_KEY = 'alif-kids-progress-v1';

export function getKidsProgress() {
  try {
    const raw = localStorage.getItem(KIDS_PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        stars: Number(parsed.stars) || 0,
        games: Number(parsed.games) || 0,
        best: Number(parsed.best) || 0
      };
    }
  } catch {}
  return { stars: 0, games: 0, best: 0 };
}

export function isEduGameOpen(): boolean {
  const modal = document.getElementById('edu-modal');
  return Boolean(modal && modal.classList.contains('is-open'));
}

export const EDU_ITEMS_UZ = normalizeUzDeep([
  { id: 1, glyph: 'Ş ş', subGlyph: 'Rasm ovi · Ş harfi', title: 'Şer va Şar', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Vodiy boğida tarkibida Ş harfi bor rasmlarni (Şer, Şar, Quyoş) toping!', accent: '#6d5ce7', art: 'sir', bg: 'valley', gameType: 'picture-hunt', config: { letter: 'Ş' } },
  { id: 2, glyph: 'A – ʼ', subGlyph: '28 harf + ʼ yoziş', title: 'Harf Yozib Kör', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Barça 28 harfni va ʼ tutuq belgisini suyuq şişa taxtasida barmoq bilan çizing.', accent: '#059669', art: 'coy', bg: 'prism', gameType: 'letter-trace', config: {} },
  { id: 3, glyph: 'Ö ö', subGlyph: 'Köl öyini · Ö harfi', title: 'Ördak va Öt', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Köldagi Ö harfli ördakçalarni tutib uyasiga kuzating!', accent: '#2563eb', art: 'ordak', bg: 'valley', gameType: 'duck-pond', config: { letter: 'Ö' } },
  { id: 4, glyph: 'Ğ ğ', subGlyph: 'Fonar · Ğ harfi', title: 'Ğoz va Toğ', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Tungi vodiyda fonarni yurgizib Ğ harfli rasmlarni yoritib toping!', accent: '#7c3aed', art: 'tog', bg: 'valley', gameType: 'flashlight-hunt', config: { letter: 'Ğ' } },
  { id: 5, glyph: '28+1', subGlyph: 'Alifbo · A – ʼ', title: 'Alifbo', category: 'Alifbo', year: 'Tayyorlov', desc: '28 harf (Ç, Ğ, Ö, Ş) va ʼ tutuq belgisi bilan tez topiş PvP maşqi!', accent: '#6d5ce7', art: 'kitob', bg: 'prism', gameType: 'alphabet-board', config: {} },
  { id: 6, glyph: 'A E Ö', subGlyph: 'Musiqiy tovuş', title: 'Unli Ksilofon', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Rasm va sözdagi tuşib qolgan unli harfni şişa klavişda bosing!', accent: '#0284c7', art: 'sar', bg: 'aurora', gameType: 'xylophone-notes', config: { mode: 'vowels' } },
  { id: 7, glyph: '_AR', subGlyph: 'Şar yoriş · Ş Ç Ö Ğ', title: 'Harf Ovçisi', category: 'Alifbo', year: 'Tayyorlov', desc: 'Kosmik osmonga kötarilayotgan Ş, Ç, Ö, Ğ şarlaridan töğrisini yoring.', accent: '#10b981', art: 'sar', bg: 'space', gameType: 'balloon-pop', config: { mode: 'reformed' } },
  { id: 8, glyph: 'ŞA+R', subGlyph: 'Qisqa sözlar', title: 'Rasmli Sözlar', category: 'Öqiş', year: 'İlk qadam', desc: 'Rasmga qarab harflarni ketma-ket tering va ilk qisqa sözlarni yiğing.', accent: '#2563eb', art: 'quyos', bg: 'prism', gameType: 'word-builder', config: { level: 1 } },
  { id: 9, glyph: 'QUYOŞ', subGlyph: 'Söz tuziş', title: 'Söz Ustasi', category: 'Öqiş', year: 'Tayyorlov', desc: 'Ş, Ç, Ö, Ğ va ʼ belgilari qatnaşgan sözlarni şişa bloklarda tuzing.', accent: '#7c3aed', art: 'qozi', bg: 'aurora', gameType: 'word-builder', config: { level: 2 } },
  { id: 10, glyph: '1 — 10', subGlyph: 'Olma savati', title: 'Olma Sanaş', category: 'Raqamlar', year: 'İlk qadam', desc: 'Boğdan kerakli miqdordagi olmalarni savatga sanab soling!', accent: '#059669', art: 'olma', bg: 'valley', gameType: 'apple-basket', config: { max: 10 } },
  { id: 11, glyph: '11 — 20', subGlyph: 'Yulduz yiğiş', title: 'Yulduzlar 11–20', category: 'Raqamlar', year: 'Tayyorlov', desc: '10 talik qutiga qöşimça yulduzlarni yiğib 11 dan 20 gaça sonlarni tuzing.', accent: '#6d5ce7', art: 'yulduz', bg: 'space', gameType: 'apple-basket', config: { max: 20 } },
  { id: 12, glyph: '1 → 10', subGlyph: 'Qurbaqa sakraşi', title: 'Qurbaqa Yöli', category: 'Raqamlar', year: 'İlk qadam', desc: 'Qurbaqa nilufar yaproqlaridan tartib bilan (1 → 2 → 3...) sakrab ötsin!', accent: '#10b981', art: 'qurbaqa', bg: 'valley', gameType: 'frog-hops', config: { step: 1 } },
  { id: 13, glyph: '2 · 4 · 6', subGlyph: 'Poyezd vagoni', title: 'Sakraş Poyezdi', category: 'Raqamlar', year: 'Tayyorlov', desc: 'Poyezd vagonlarida yetişmayotgan sonli yuklarni yuklab yölga çiqaring!', accent: '#2563eb', art: 'poyezd', bg: 'valley', gameType: 'train-builder', config: {} },
  { id: 14, glyph: '6 < 9', subGlyph: 'Şişa tarozi', title: 'Katta va Kiçik', category: 'Raqamlar', year: 'Boşlanğiç', desc: 'Tarozi pallalaridagi olmalarni soliştirib (<, =, >) belgisini bosing.', accent: '#0284c7', art: 'tarozi', bg: 'prism', gameType: 'balance-scale', config: { mode: 'compare' } },
  { id: 15, glyph: '3 + 4', subGlyph: 'Şerga olma ber', title: 'Şer Ziyofati', category: 'Qöşiş', year: 'İlk qadam', desc: 'Quvnoq şerga olmalarni sanab bering va jami sonini hisoblang!', accent: '#059669', art: 'sir', bg: 'valley', gameType: 'lion-feeder', config: {} },
  { id: 16, glyph: '7 + 6', subGlyph: 'Pufak qöşiş', title: 'Önlikdan Ötiş', category: 'Qöşiş', year: 'Tayyorlov', desc: 'Suyuq şişa pufaklarini sanab qöşiş javobini toping!', accent: '#2563eb', art: 'yulduz', bg: 'aurora', gameType: 'bubble-math', config: { mode: 'add', maxSum: 20 } },
  { id: 17, glyph: '14 + 12', subGlyph: 'Kosmik raketa', title: 'Raketa Qöşiş', category: 'Qöşiş', year: 'Boşlanğiç', desc: 'Töğri javobli meteoritni lazer bilan urib raketani yulduzlarga uçiring!', accent: '#6d5ce7', art: 'raketa', bg: 'space', gameType: 'rocket-shooter', config: { mode: 'add' } },
  { id: 18, glyph: '? + ? = 10', subGlyph: 'Tarozi 10', title: 'Önlik Tarozisi', category: 'Qöşiş', year: 'İlk qadam', desc: 'Tarozini 10 ga tenglaş uçun yetmayotgan olma toşini pallasiga qöying!', accent: '#7c3aed', art: 'tarozi', bg: 'prism', gameType: 'balance-scale', config: { mode: 'maketen' } },
  { id: 19, glyph: '9 − 4', subGlyph: 'Şar yorib ayir', title: 'Yorib Ayiriş', category: 'Ayiriş', year: 'İlk qadam', desc: 'Avval şarçalarni yoring, söng neçtasi qolganini sanab javobni toping!', accent: '#10b981', art: 'sar', bg: 'aurora', gameType: 'bubble-math', config: { mode: 'sub', maxVal: 10 } },
  { id: 20, glyph: '15 − 7', subGlyph: '20 içida ayir', title: 'Katta Ayiriş', category: 'Ayiriş', year: 'Tayyorlov', desc: 'Pufakçalarni birma-bir yorib 20 içida ayirişni öz közlaringiz bilan köring!', accent: '#0284c7', art: 'olma', bg: 'space', gameType: 'bubble-math', config: { mode: 'sub', maxVal: 20 } },
  { id: 21, glyph: '+ / −', subGlyph: 'Kosmik sinov', title: 'Hisob Raketasi', category: 'Matematika', year: 'Boşlanğiç', desc: 'Qöşiş va ayiriş misollarini tezkor lazer zarbalari bilan yeçing!', accent: '#6d5ce7', art: 'raketa', bg: 'space', gameType: 'rocket-shooter', config: { mode: 'mixed' } },
  { id: 22, glyph: '3 × 4', subGlyph: 'Arqon tortiş · karra', title: 'Arqon Tortiş', category: 'Matematika', year: 'Tayyorlov', desc: '2 öyinçi karra misollarini tez yeçib arqonni öz tarafiga tortadi!', accent: '#059669', art: 'yulduz', bg: 'aurora', gameType: 'tug-of-war', config: {} },
  { id: 23, glyph: '★ ↔ ★', subGlyph: 'Rasmli xotira', title: 'Juftini Top', category: 'Mantiq', year: 'İlk qadam', desc: 'Suyuq şişa kartalarni oçib rasm va söz juftliklarini toping.', accent: '#10b981', art: 'gul', bg: 'aurora', gameType: 'memory-art', config: { mode: 'art' } },
  { id: 24, glyph: '100 ★', subGlyph: 'Olimpiada', title: 'Katta Bellaşuv', category: 'Sinov', year: 'Tayyorlov', desc: 'Barça öyinlardan tasodifiy tanlanadigan katta bellaşuv!', accent: '#7c3aed', art: 'raketa', bg: 'space', gameType: 'final-mix', config: {} },
  { id: 25, glyph: '▲ ● ★', subGlyph: 'Geometriya', title: 'Şakllar Dunyosi', category: 'Mantiq', year: 'İlk qadam', desc: 'Doira, kvadrat, uçburçak, yulduz va yurak şakllarini soyasidan tanib oling!', accent: '#2563eb', art: 'yulduz', bg: 'prism', gameType: 'shadow-match', config: {} },
  { id: 26, glyph: '◆ ● ?', subGlyph: 'Ketma-ketlik', title: 'Mantiqiy Zanjir', category: 'Mantiq', year: 'Tayyorlov', desc: 'Rang, şakl va sonlar ketma-ketligini davom ettiring!', accent: '#6d5ce7', art: 'gul', bg: 'aurora', gameType: 'pattern-next', config: {} },
  { id: 27, glyph: '◆ ◇', subGlyph: 'Rang aralaşuvi', title: 'Ranglar Sehrgarligi', category: 'Ijod', year: 'İlk qadam', desc: 'Ikki rangni aralaştirib qaysi yangi rang hosil bölişini toping!', accent: '#0284c7', art: 'sar', bg: 'valley', gameType: 'color-mixer', config: {} },
  { id: 28, glyph: '👏 1·2·3', subGlyph: 'Böğin sanaş', title: 'Böğin Çapagi', category: 'Öqiş', year: 'Tayyorlov', desc: 'Rasm va sözdagi böğinlar sonini qarsak bilan sanab toping!', accent: '#059669', art: 'ordak', bg: 'valley', gameType: 'syllable-clap', config: {} },
  { id: 29, glyph: 'Unli/Und', subGlyph: '28 ta harf', title: 'Tovuş Ajratiş', category: 'Alifbo', year: 'Tayyorlov', desc: 'Harflarni Unli (A E I O U Ö) va Undoş savatlariga ajrating!', accent: '#7c3aed', art: 'kitob', bg: 'prism', gameType: 'vowel-sort', config: {} },
  { id: 30, glyph: '↔ Zid', subGlyph: 'Maʼno juftlari', title: 'Zid Sözlar', category: 'Öqiş', year: 'Tayyorlov', desc: 'Katta↔Kiçik, Issiq↔Sovuq kabi qarama-qarşi maʼnoli sözlarni toping!', accent: '#2563eb', art: 'tarozi', bg: 'aurora', gameType: 'opposite-words', config: {} },
  { id: 31, glyph: '🕒 Soat', subGlyph: 'Vaqt örganiş', title: 'Soat Vaqti', category: 'Mantiq', year: 'Tayyorlov', desc: 'Şişa soat strelkalariga qarab aniq soat va yarim soatni toping!', accent: '#0284c7', art: 'quyos', bg: 'prism', gameType: 'clock-time', config: {} },
  { id: 32, glyph: 'Ç ç', subGlyph: 'Rasm ovi · Ç harfi', title: 'Çoynak va Çana', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Tarkibida Ç ç harfi qatnaşgan rasmli kartalarni ovlang!', accent: '#10b981', art: 'coy', bg: 'valley', gameType: 'picture-hunt', config: { letter: 'Ç' } },
  { id: 33, glyph: 'Ö ö', subGlyph: 'Tungi fonar · Ö harfi', title: 'Örmon Fonari', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Tungi ördak va qözi vodiysida Ö ö harfli rasmlarni fonar bilan toping!', accent: '#2563eb', art: 'qozi', bg: 'valley', gameType: 'flashlight-hunt', config: { letter: 'Ö' } },
  { id: 34, glyph: '5 · 10 · 15', subGlyph: 'Tez sakraş', title: 'Beşlik Sakraş', category: 'Raqamlar', year: 'Tayyorlov', desc: 'Qurbaqani 5 qadamlik nilufar yaproqlaridan marra tomon sakrating!', accent: '#059669', art: 'qurbaqa', bg: 'valley', gameType: 'frog-hops', config: { step: 5 } },
  { id: 35, glyph: 'Maʼno', subGlyph: 'Tutuq belgisi · ʼ', title: 'Tutuq ʼ Ustasi', category: 'Alifbo', year: 'Tayyorlov', desc: 'Maʼno, Aʼlo, Sanʼat kabi sözlardagi tutuq belgisi va harf şarlarini yoring!', accent: '#6d5ce7', art: 'kitob', bg: 'space', gameType: 'balloon-pop', config: { mode: 'tutuq' } },
  { id: 36, glyph: 'QALAM', subGlyph: 'Maktab anjomi', title: 'Maktab Sumkasi', category: 'Öqiş', year: 'Tayyorlov', desc: 'Qalam, Kitob, Sumka, Maktab kabi asosiy maktab sözlarini harflardan yiğing!', accent: '#7c3aed', art: 'kitob', bg: 'prism', gameType: 'word-builder', config: { level: 3 } },
  { id: 37, glyph: '4 + 3', subGlyph: '10 içida tez', title: 'Tez Hisob 10', category: 'Matematika', year: 'İlk qadam', desc: 'Maktabga tayyorlov uçun 10 içidagi eng oson qöşiş va ayiriş meteorlari!', accent: '#2563eb', art: 'raketa', bg: 'space', gameType: 'rocket-shooter', config: { mode: 'easy10' } },
  { id: 38, glyph: 'A ↔ Ş', subGlyph: '28 harf xotira', title: 'Alifbo Xotira', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Harf va unga mos rasm-söz juftliklarini xotirada saqlab toping!', accent: '#059669', art: 'sir', bg: 'aurora', gameType: 'memory-art', config: { mode: 'alpha' } },
  { id: 39, glyph: '_ITOB', subGlyph: 'Boş harf ovi', title: 'Boş Harfni Top', category: 'Öqiş', year: 'İlk qadam', desc: 'Rasmga qarab sözning birinçi tuşib qolgan harfini 28 harf içidan tanlang!', accent: '#10b981', art: 'gul', bg: 'valley', gameType: 'first-letter', config: {} },
  { id: 40, glyph: '🏆 42', subGlyph: 'Super sayohat', title: 'Katta Sayohat', category: 'Sinov', year: 'Tayyorlov', desc: 'Barça öyinlardan tasodifiy marafon — PvP musobaqa uçun eng zör sinov!', accent: '#6d5ce7', art: 'yulduz', bg: 'space', gameType: 'final-mix', config: {} },
  { id: 41, glyph: '🎡', subGlyph: 'Isim Gildiragi', title: 'Gildirak Tanlovi', category: 'Tanlov', year: 'Tayyorlov', desc: 'Ismlaringizni yozing, çiroyli gildirakni aylantiring va kim tanlanişini köring!', accent: '#0284c7', art: 'yulduz', bg: 'prism', gameType: 'name-wheel', config: {} },
  { id: 42, glyph: 'A Ş', subGlyph: 'Ona tili · arqon', title: 'Ona Tili Arqoni', category: 'Alifbo', year: 'Tayyorlov', desc: '2 öyinçi ona tili savollariga tez javob berib arqonni öz tarafiga tortadi!', accent: '#059669', art: 'kitob', bg: 'aurora', gameType: 'tug-of-war', config: { mode: 'lang' } }
]);

export const EDU_ITEMS = localizeGameItems(EDU_ITEMS_UZ, getContentLang());

let _enginePromise: Promise<typeof import('./edu-engine.js')> | null = null;

export function loadEduEngine() {
  if (!_enginePromise) {
    _enginePromise = import('./edu-engine.js');
  }
  return _enginePromise;
}

export async function openEduGameLazy(item: any, onClose?: () => void) {
  const mod = await loadEduEngine();
  return mod.openEduGame(item, onClose);
}

export async function closeEduGameLazy() {
  if (!_enginePromise) return;
  const mod = await _enginePromise;
  return mod.closeEduGame();
}
