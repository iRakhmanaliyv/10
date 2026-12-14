import { MEASUREMENT_TOPIC, TOPIC_I18N, TOPIC_META, type Lang } from '../src/alif/math-copy.ts';
import { normalizeUzDeep, normalizeUzText } from '../src/alif/uz-text.ts';

export interface LetterDto {
  num: number;
  upper: string;
  lower: string;
  example: string;
  words: string[];
  art: string;
  hint: string;
  kind: string;
  old: string;
}

export interface GameCategoryDto {
  slug: string;
  title: string;
}

export interface GameDto {
  external_id: number;
  title: string;
  category: GameCategoryDto;
  description: string;
  accent: string;
  art: string;
  bg: string;
  game_type: string;
  config: Record<string, unknown>;
  questions: Array<{ id: number; lang: string; payload: Record<string, unknown> }>;
}

export interface MathTopicDto {
  slug: string;
  order: number;
  accent: string;
  art: string;
  config: { itemIds: number[] };
  translations: Array<{ lang: string; title: string; sub: string; desc: string }>;
  prompts: Array<{ lang: string; question: string; options: string[]; answer: string; explain: string }>;
}

export interface MultiplicationRow {
  m: number;
  result: number;
}

export interface MultiplicationTableDto {
  n: number;
  rows: MultiplicationRow[];
}

export const LETTERS: LetterDto[] = [
  { num: 1, upper: 'A', lower: 'a', example: 'Anor', words: ['Anor', 'Ari', 'Asal'], art: 'olma', hint: '1-harf · Unli tovuş', kind: 'unli', old: '' },
  { num: 2, upper: 'B', lower: 'b', example: 'Bola', words: ['Bola', 'Boğ', 'Baliq'], art: 'sir', hint: '2-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 3, upper: 'D', lower: 'd', example: 'Daftar', words: ['Daftar', 'Daraxt', 'Daryo'], art: 'kitob', hint: '3-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 4, upper: 'E', lower: 'e', example: 'Eşik', words: ['Eşik', 'Erkak', 'Elak'], art: 'kitob', hint: '4-harf · Unli tovuş', kind: 'unli', old: '' },
  { num: 5, upper: 'F', lower: 'f', example: 'Fil', words: ['Fil', 'Fasl', 'Fonar'], art: 'sir', hint: '5-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 6, upper: 'G', lower: 'g', example: 'Gul', words: ['Gul', 'Gilam', 'Gilos'], art: 'gul', hint: '6-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 7, upper: 'Ğ', lower: 'ğ', example: 'Ğoz', words: ['Ğoz', 'Toğ', 'Boğ'], art: 'tog', hint: '7-harf · Ğ ğ', kind: 'yangi', old: "g'" },
  { num: 8, upper: 'H', lower: 'h', example: 'Havo', words: ['Havo', 'Hovli', 'Hikoya'], art: 'sar', hint: '8-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 9, upper: 'I', lower: 'i', example: 'Ilm', words: ['Ilm', 'Ikki', 'Issiq'], art: 'kitob', hint: '9-harf · Unli tovuş', kind: 'unli', old: '' },
  { num: 10, upper: 'J', lower: 'j', example: 'Jöja', words: ['Jöja', 'Jayron', 'Jilğa'], art: 'ordak', hint: '10-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 11, upper: 'K', lower: 'k', example: 'Kitob', words: ['Kitob', 'Kapalak', 'Kema'], art: 'kitob', hint: '11-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 12, upper: 'L', lower: 'l', example: 'Lola', words: ['Lola', 'Limon', 'Laylak'], art: 'gul', hint: '12-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 13, upper: 'M', lower: 'm', example: 'Maktab', words: ['Maktab', 'Meva', 'Muşuk'], art: 'kitob', hint: '13-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 14, upper: 'N', lower: 'n', example: 'Non', words: ['Non', 'Nur', 'Nok'], art: 'quyos', hint: '14-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 15, upper: 'O', lower: 'o', example: 'Olma', words: ['Olma', 'Osmon', 'Ota'], art: 'olma', hint: '15-harf · Unli tovuş', kind: 'unli', old: '' },
  { num: 16, upper: 'Ö', lower: 'ö', example: 'Ördak', words: ['Ördak', 'Öqiş', 'Qözi'], art: 'ordak', hint: '16-harf · Ö ö', kind: 'yangi', old: "o'" },
  { num: 17, upper: 'P', lower: 'p', example: 'Poyezd', words: ['Poyezd', 'Paxta', 'Piyola'], art: 'poyezd', hint: '17-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 18, upper: 'Q', lower: 'q', example: 'Qurbaqa', words: ['Qurbaqa', 'Qalam', 'Qor'], art: 'qurbaqa', hint: '18-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 19, upper: 'R', lower: 'r', example: 'Raketa', words: ['Raketa', 'Rasm', 'Rang'], art: 'raketa', hint: '19-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 20, upper: 'S', lower: 's', example: 'Soat', words: ['Soat', 'Suv', 'Savat'], art: 'quyos', hint: '20-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 21, upper: 'Ş', lower: 'ş', example: 'Şar', words: ['Şar', 'Şer', 'Quyoş'], art: 'sir', hint: '21-harf · Ş ş', kind: 'yangi', old: 'sh' },
  { num: 22, upper: 'Ç', lower: 'ç', example: 'Çoynak', words: ['Çoynak', 'Çana', 'Çiroq'], art: 'coy', hint: '22-harf · Ç ç', kind: 'yangi', old: 'ch' },
  { num: 23, upper: 'T', lower: 't', example: 'Tarozi', words: ['Tarozi', 'Toğ', 'Tuz'], art: 'tarozi', hint: '23-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 24, upper: 'U', lower: 'u', example: 'Uçqur', words: ['Uçqur', 'Uzum', 'Uy'], art: 'raketa', hint: '24-harf · Unli tovuş', kind: 'unli', old: '' },
  { num: 25, upper: 'V', lower: 'v', example: 'Vatan', words: ['Vatan', 'Vodiy', 'Varaqa'], art: 'tog', hint: '25-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 26, upper: 'X', lower: 'x', example: 'Xat', words: ['Xat', 'Xona', 'Xarita'], art: 'kitob', hint: '26-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 27, upper: 'Y', lower: 'y', example: 'Yulduz', words: ['Yulduz', 'Yomğir', 'Yöl'], art: 'yulduz', hint: '27-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 28, upper: 'Z', lower: 'z', example: 'Zebra', words: ['Zebra', 'Zina', 'Zafar'], art: 'sir', hint: '28-harf · Undoş tovuş', kind: 'undosh', old: '' },
  { num: 29, upper: 'ʼ', lower: 'ʼ', example: 'Maʼno', words: ['Maʼno', 'Aʼlo', 'Sanʼat'], art: 'kitob', hint: 'Tutuq belgisi · 28 harfdan keyin', kind: 'belgi', old: "'" },
].map((item) => normalizeUzDeep(item));

const CATEGORY_MAP: Record<string, string> = {
  Alifbo: 'alifbo',
  'Yangi Alifbo': 'yangi-alifbo',
  'Öqiş': 'oqish',
  Raqamlar: 'raqamlar',
  'Qöşiş': 'qoshish',
  'Ayiriş': 'ayirish',
  Matematika: 'matematika',
  Mantiq: 'mantiq',
  Ijod: 'ijod',
  Sinov: 'sinov',
  Tanlov: 'tanlov',
};

export const GAME_CATEGORIES: GameCategoryDto[] = Object.entries(CATEGORY_MAP).map(([title, slug]) => ({
  slug,
  title: normalizeUzText(title),
}));

const RAW_GAMES: Array<{
  id: number;
  title: string;
  category: string;
  glyph: string;
  subGlyph: string;
  year: string;
  desc: string;
  accent: string;
  art: string;
  bg: string;
  gameType: string;
  config: Record<string, unknown>;
}> = [
  { id: 1, glyph: 'Ş ş', subGlyph: 'Rasm ovi · Ş harfi', title: 'Şer va Şar', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Vodiy boğida tarkibida Ş harfi bor rasmlarni (Şer, Şar, Quyoş) toping!', accent: '#f97316', art: 'sir', bg: 'valley', gameType: 'picture-hunt', config: { letter: 'Ş' } },
  { id: 2, glyph: 'A – ʼ', subGlyph: '28 harf + ʼ yoziş', title: 'Harf Yozib Kör', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Barça 28 harfni va ʼ tutuq belgisini suyuq şişa taxtasida barmoq bilan çizing.', accent: '#22c55e', art: 'coy', bg: 'prism', gameType: 'letter-trace', config: {} },
  { id: 3, glyph: 'Ö ö', subGlyph: 'Köl öyini · Ö harfi', title: 'Ördak va Öt', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Köldagi Ö harfli ördakçalarni tutib uyasiga kuzating!', accent: '#eab308', art: 'ordak', bg: 'valley', gameType: 'duck-pond', config: { letter: 'Ö' } },
  { id: 4, glyph: 'Ğ ğ', subGlyph: 'Fonar · Ğ harfi', title: 'Ğoz va Toğ', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Tungi vodiyda fonarni yurgizib Ğ harfli rasmlarni yoritib toping!', accent: '#ec4899', art: 'tog', bg: 'valley', gameType: 'flashlight-hunt', config: { letter: 'Ğ' } },
  { id: 5, glyph: '28+1', subGlyph: 'Alifbo · A – ʼ', title: 'Alifbo', category: 'Alifbo', year: 'Tayyorlov', desc: '28 harf (Ç, Ğ, Ö, Ş) va ʼ tutuq belgisi bilan tez topiş PvP maşqi!', accent: '#8b5cf6', art: 'kitob', bg: 'prism', gameType: 'alphabet-board', config: {} },
  { id: 6, glyph: 'A E Ö', subGlyph: 'Musiqiy tovuş', title: 'Unli Ksilofon', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Rasm va sözdagi tuşib qolgan unli harfni şişa klavişda bosing!', accent: '#06b6d4', art: 'sar', bg: 'aurora', gameType: 'xylophone-notes', config: { mode: 'vowels' } },
  { id: 7, glyph: '_AR', subGlyph: 'Şar yoriş · Ş Ç Ö Ğ', title: 'Harf Ovçisi', category: 'Alifbo', year: 'Tayyorlov', desc: 'Kosmik osmonga kötarilayotgan Ş, Ç, Ö, Ğ şarlaridan töğrisini yoring.', accent: '#22c55e', art: 'sar', bg: 'space', gameType: 'balloon-pop', config: { mode: 'reformed' } },
  { id: 8, glyph: 'ŞA+R', subGlyph: 'Qisqa sözlar', title: 'Rasmli Sözlar', category: 'Öqiş', year: 'İlk qadam', desc: 'Rasmga qarab harflarni ketma-ket tering va ilk qisqa sözlarni yiğing.', accent: '#eab308', art: 'quyos', bg: 'prism', gameType: 'word-builder', config: { level: 1 } },
  { id: 9, glyph: 'QUYOŞ', subGlyph: 'Söz tuziş', title: 'Söz Ustasi', category: 'Öqiş', year: 'Tayyorlov', desc: 'Ş, Ç, Ö, Ğ va ʼ belgilari qatnaşgan sözlarni şişa bloklarda tuzing.', accent: '#ec4899', art: 'qozi', bg: 'aurora', gameType: 'word-builder', config: { level: 2 } },
  { id: 10, glyph: '1 — 10', subGlyph: 'Olma savati', title: 'Olma Sanaş', category: 'Raqamlar', year: 'İlk qadam', desc: 'Boğdan kerakli miqdordagi olmalarni savatga sanab soling!', accent: '#f97316', art: 'olma', bg: 'valley', gameType: 'apple-basket', config: { max: 10 } },
  { id: 11, glyph: '11 — 20', subGlyph: 'Yulduz yiğiş', title: 'Yulduzlar 11–20', category: 'Raqamlar', year: 'Tayyorlov', desc: '10 talik qutiga qöşimça yulduzlarni yiğib 11 dan 20 gaça sonlarni tuzing.', accent: '#22c55e', art: 'yulduz', bg: 'space', gameType: 'apple-basket', config: { max: 20 } },
  { id: 12, glyph: '1 → 10', subGlyph: 'Qurbaqa sakraşi', title: 'Qurbaqa Yöli', category: 'Raqamlar', year: 'İlk qadam', desc: 'Qurbaqa nilufar yaproqlaridan tartib bilan (1 → 2 → 3...) sakrab ötsin!', accent: '#eab308', art: 'qurbaqa', bg: 'valley', gameType: 'frog-hops', config: { step: 1 } },
  { id: 13, glyph: '2 · 4 · 6', subGlyph: 'Poyezd vagoni', title: 'Sakraş Poyezdi', category: 'Raqamlar', year: 'Tayyorlov', desc: 'Poyezd vagonlarida yetişmayotgan sonli yuklarni yuklab yölga çiqaring!', accent: '#ec4899', art: 'poyezd', bg: 'valley', gameType: 'train-builder', config: {} },
  { id: 14, glyph: '6 < 9', subGlyph: 'Şişa tarozi', title: 'Katta va Kiçik', category: 'Raqamlar', year: 'Boşlanğiç', desc: 'Tarozi pallalaridagi olmalarni soliştirib (<, =, >) belgisini bosing.', accent: '#f97316', art: 'tarozi', bg: 'prism', gameType: 'balance-scale', config: { mode: 'compare' } },
  { id: 15, glyph: '3 + 4', subGlyph: 'Şerga olma ber', title: 'Şer Ziyofati', category: 'Qöşiş', year: 'İlk qadam', desc: 'Quvnoq şerga olmalarni sanab bering va jami sonini hisoblang!', accent: '#22c55e', art: 'sir', bg: 'valley', gameType: 'lion-feeder', config: {} },
  { id: 16, glyph: '7 + 6', subGlyph: 'Pufak qöşiş', title: 'Önlikdan Ötiş', category: 'Qöşiş', year: 'Tayyorlov', desc: 'Suyuq şişa pufaklarini sanab qöşiş javobini toping!', accent: '#eab308', art: 'yulduz', bg: 'aurora', gameType: 'bubble-math', config: { mode: 'add', maxSum: 20 } },
  { id: 17, glyph: '14 + 12', subGlyph: 'Kosmik raketa', title: 'Raketa Qöşiş', category: 'Qöşiş', year: 'Boşlanğiç', desc: 'Töğri javobli meteoritni lazer bilan urib raketani yulduzlarga uçiring!', accent: '#ec4899', art: 'raketa', bg: 'space', gameType: 'rocket-shooter', config: { mode: 'add' } },
  { id: 18, glyph: '? + ? = 10', subGlyph: 'Tarozi 10', title: 'Önlik Tarozisi', category: 'Qöşiş', year: 'İlk qadam', desc: 'Tarozini 10 ga tenglaş uçun yetmayotgan olma toşini pallasiga qöying!', accent: '#8b5cf6', art: 'tarozi', bg: 'prism', gameType: 'balance-scale', config: { mode: 'maketen' } },
  { id: 19, glyph: '9 − 4', subGlyph: 'Şar yorib ayir', title: 'Yorib Ayiriş', category: 'Ayiriş', year: 'İlk qadam', desc: 'Avval şarçalarni yoring, söng neçtasi qolganini sanab javobni toping!', accent: '#22c55e', art: 'sar', bg: 'aurora', gameType: 'bubble-math', config: { mode: 'sub', maxVal: 10 } },
  { id: 20, glyph: '15 − 7', subGlyph: '20 içida ayir', title: 'Katta Ayiriş', category: 'Ayiriş', year: 'Tayyorlov', desc: 'Pufakçalarni birma-bir yorib 20 içida ayirişni öz közlaringiz bilan köring!', accent: '#eab308', art: 'olma', bg: 'space', gameType: 'bubble-math', config: { mode: 'sub', maxVal: 20 } },
  { id: 21, glyph: '+ / −', subGlyph: 'Kosmik sinov', title: 'Hisob Raketasi', category: 'Matematika', year: 'Boşlanğiç', desc: 'Qöşiş va ayiriş misollarini tezkor lazer zarbalari bilan yeçing!', accent: '#ec4899', art: 'raketa', bg: 'space', gameType: 'rocket-shooter', config: { mode: 'mixed' } },
  { id: 22, glyph: '3 × 4', subGlyph: 'Arqon tortiş · karra', title: 'Arqon Tortiş', category: 'Matematika', year: 'Tayyorlov', desc: '2 öyinçi karra misollarini tez yeçib arqonni öz tarafiga tortadi!', accent: '#22c55e', art: 'yulduz', bg: 'aurora', gameType: 'tug-of-war', config: {} },
  { id: 23, glyph: '★ ↔ ★', subGlyph: 'Rasmli xotira', title: 'Juftini Top', category: 'Mantiq', year: 'İlk qadam', desc: 'Suyuq şişa kartalarni oçib rasm va söz juftliklarini toping.', accent: '#22c55e', art: 'gul', bg: 'aurora', gameType: 'memory-art', config: { mode: 'art' } },
  { id: 24, glyph: '100 ★', subGlyph: 'Olimpiada', title: 'Katta Bellaşuv', category: 'Sinov', year: 'Tayyorlov', desc: 'Barça öyinlardan tasodifiy tanlanadigan katta bellaşuv!', accent: '#eab308', art: 'raketa', bg: 'space', gameType: 'final-mix', config: {} },
  { id: 25, glyph: '▲ ● ★', subGlyph: 'Geometriya', title: 'Şakllar Dunyosi', category: 'Mantiq', year: 'İlk qadam', desc: 'Doira, kvadrat, uçburçak, yulduz va yurak şakllarini soyasidan tanib oling!', accent: '#f97316', art: 'yulduz', bg: 'prism', gameType: 'shadow-match', config: {} },
  { id: 26, glyph: '🔴 🔵 ?', subGlyph: 'Ketma-ketlik', title: 'Mantiqiy Zanjir', category: 'Mantiq', year: 'Tayyorlov', desc: 'Rang, şakl va sonlar ketma-ketligini davom ettiring!', accent: '#8b5cf6', art: 'gul', bg: 'aurora', gameType: 'pattern-next', config: {} },
  { id: 27, glyph: '🎨', subGlyph: 'Rang aralaşuvi', title: 'Ranglar Sehrgarligi', category: 'Ijod', year: 'İlk qadam', desc: 'Ikki rangni aralaştirib qaysi yangi rang hosil bölişini toping!', accent: '#ec4899', art: 'sar', bg: 'valley', gameType: 'color-mixer', config: {} },
  { id: 28, glyph: '👏 1·2·3', subGlyph: 'Böğin sanaş', title: 'Böğin Çapagi', category: 'Öqiş', year: 'Tayyorlov', desc: 'Rasm va sözdagi böğinlar sonini qarsak bilan sanab toping!', accent: '#22c55e', art: 'ordak', bg: 'valley', gameType: 'syllable-clap', config: {} },
  { id: 29, glyph: 'Unli/Und', subGlyph: '28 ta harf', title: 'Tovuş Ajratiş', category: 'Alifbo', year: 'Tayyorlov', desc: 'Harflarni Unli (A E I O U Ö) va Undoş savatlariga ajrating!', accent: '#eab308', art: 'kitob', bg: 'prism', gameType: 'vowel-sort', config: {} },
  { id: 30, glyph: '↔ Zid', subGlyph: 'Maʼno juftlari', title: 'Zid Sözlar', category: 'Öqiş', year: 'Tayyorlov', desc: 'Katta↔Kiçik, Issiq↔Sovuq kabi qarama-qarşi maʼnoli sözlarni toping!', accent: '#06b6d4', art: 'tarozi', bg: 'aurora', gameType: 'opposite-words', config: {} },
  { id: 31, glyph: '🕒 Soat', subGlyph: 'Vaqt örganiş', title: 'Soat Vaqti', category: 'Mantiq', year: 'Tayyorlov', desc: 'Şişa soat strelkalariga qarab aniq soat va yarim soatni toping!', accent: '#f97316', art: 'quyos', bg: 'prism', gameType: 'clock-time', config: {} },
  { id: 32, glyph: 'Ç ç', subGlyph: 'Rasm ovi · Ç harfi', title: 'Çoynak va Çana', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Tarkibida Ç ç harfi qatnaşgan rasmli kartalarni ovlang!', accent: '#22c55e', art: 'coy', bg: 'valley', gameType: 'picture-hunt', config: { letter: 'Ç' } },
  { id: 33, glyph: 'Ö ö', subGlyph: 'Tungi fonar · Ö harfi', title: 'Örmon Fonari', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Tungi ördak va qözi vodiysida Ö ö harfli rasmlarni fonar bilan toping!', accent: '#eab308', art: 'qozi', bg: 'valley', gameType: 'flashlight-hunt', config: { letter: 'Ö' } },
  { id: 34, glyph: '5 · 10 · 15', subGlyph: 'Tez sakraş', title: 'Beşlik Sakraş', category: 'Raqamlar', year: 'Tayyorlov', desc: 'Qurbaqani 5 qadamlik nilufar yaproqlaridan marra tomon sakrating!', accent: '#22c55e', art: 'qurbaqa', bg: 'valley', gameType: 'frog-hops', config: { step: 5 } },
  { id: 35, glyph: 'Maʼno', subGlyph: 'Tutuq belgisi · ʼ', title: 'Tutuq ʼ Ustasi', category: 'Alifbo', year: 'Tayyorlov', desc: 'Maʼno, Aʼlo, Sanʼat kabi sözlardagi tutuq belgisi va harf şarlarini yoring!', accent: '#8b5cf6', art: 'kitob', bg: 'space', gameType: 'balloon-pop', config: { mode: 'tutuq' } },
  { id: 36, glyph: 'QALAM', subGlyph: 'Maktab anjomi', title: 'Maktab Sumkasi', category: 'Öqiş', year: 'Tayyorlov', desc: 'Qalam, Kitob, Sumka, Maktab kabi asosiy maktab sözlarini harflardan yiğing!', accent: '#ec4899', art: 'kitob', bg: 'prism', gameType: 'word-builder', config: { level: 3 } },
  { id: 37, glyph: '4 + 3', subGlyph: '10 içida tez', title: 'Tez Hisob 10', category: 'Matematika', year: 'İlk qadam', desc: 'Maktabga tayyorlov uçun 10 içidagi eng oson qöşiş va ayiriş meteorlari!', accent: '#f97316', art: 'raketa', bg: 'space', gameType: 'rocket-shooter', config: { mode: 'easy10' } },
  { id: 38, glyph: 'A ↔ Ş', subGlyph: '28 harf xotira', title: 'Alifbo Xotira', category: 'Alifbo', year: 'Boşlanğiç', desc: 'Harf va unga mos rasm-söz juftliklarini xotirada saqlab toping!', accent: '#eab308', art: 'sir', bg: 'aurora', gameType: 'memory-art', config: { mode: 'alpha' } },
  { id: 39, glyph: '_ITOB', subGlyph: 'Boş harf ovi', title: 'Boş Harfni Top', category: 'Öqiş', year: 'İlk qadam', desc: 'Rasmga qarab sözning birinçi tuşib qolgan harfini 28 harf içidan tanlang!', accent: '#22c55e', art: 'gul', bg: 'valley', gameType: 'first-letter', config: {} },
  { id: 40, glyph: '🏆 42', subGlyph: 'Super sayohat', title: 'Katta Sayohat', category: 'Sinov', year: 'Tayyorlov', desc: 'Barça öyinlardan tasodifiy marafon — PvP musobaqa uçun eng zör sinov!', accent: '#eab308', art: 'yulduz', bg: 'space', gameType: 'final-mix', config: {} },
  { id: 41, glyph: '🎡', subGlyph: 'Isim Gildiragi', title: 'Gildirak Tanlovi', category: 'Tanlov', year: 'Tayyorlov', desc: 'Ismlaringizni yozing, çiroyli gildirakni aylantiring va kim tanlanişini köring!', accent: '#eab308', art: 'yulduz', bg: 'prism', gameType: 'name-wheel', config: {} },
  { id: 42, glyph: 'A Ş', subGlyph: 'Ona tili · arqon', title: 'Ona Tili Arqoni', category: 'Alifbo', year: 'Tayyorlov', desc: '2 öyinçi ona tili savollariga tez javob berib arqonni öz tarafiga tortadi!', accent: '#06b6d4', art: 'kitob', bg: 'aurora', gameType: 'tug-of-war', config: { mode: 'lang' } },
];

export const GAMES: GameDto[] = RAW_GAMES.map((g) => {
  const catTitle = normalizeUzText(g.category);
  const catSlug = CATEGORY_MAP[g.category] ?? 'alifbo';
  const payload = normalizeUzDeep({
    ...g.config,
    glyph: g.glyph,
    subGlyph: g.subGlyph,
    year: g.year,
  });
  return {
    external_id: g.id,
    title: normalizeUzText(g.title),
    category: { slug: catSlug, title: catTitle },
    description: normalizeUzText(g.desc),
    accent: g.accent,
    art: g.art,
    bg: g.bg,
    game_type: g.gameType,
    config: payload,
    questions: [],
  };
});

const LANGS: Lang[] = ['uz', 'kaa', 'ru', 'en'];
const BASE_TOPIC_IDS = TOPIC_META.filter((m) => m.id !== 'olcham').map((m) => m.id);

export const MATH_TOPICS: MathTopicDto[] = TOPIC_META.map((meta, idx) => {
  const translations: MathTopicDto['translations'] = [];
  const prompts: MathTopicDto['prompts'] = [];

  for (const lang of LANGS) {
    const topicCopy =
      meta.id === 'olcham'
        ? MEASUREMENT_TOPIC[lang]
        : TOPIC_I18N[lang].topics[BASE_TOPIC_IDS.indexOf(meta.id)];
    if (!topicCopy) continue;
    translations.push({
      lang,
      title: normalizeUzText(topicCopy.title, lang),
      sub: normalizeUzText(topicCopy.sub, lang),
      desc: normalizeUzText(topicCopy.desc, lang),
    });
    for (const p of topicCopy.prompts) {
      prompts.push({
        lang,
        question: normalizeUzText(p.q, lang),
        options: p.options.map((o) => normalizeUzText(o, lang)),
        answer: normalizeUzText(p.answer, lang),
        explain: normalizeUzText(p.explain, lang),
      });
    }
  }

  return {
    slug: meta.id,
    order: idx + 1,
    accent: meta.accent,
    art: meta.art,
    config: { itemIds: meta.itemIds },
    translations,
    prompts,
  };
});

export const MULTIPLICATION_TABLES: MultiplicationTableDto[] = Array.from({ length: 9 }, (_, i) => {
  const n = i + 1;
  return {
    n,
    rows: Array.from({ length: 10 }, (__, j) => ({ m: j + 1, result: n * (j + 1) })),
  };
});
