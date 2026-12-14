const PROTECTED = [
  'VESNA KIDS',
  'VESNA',
  'Chrome',
  'Safari',
  'Telegram',
  'JavaScript',
  'PvP',
  'ESC',
  '3D',
  'HTML',
  'CSS',
  'API',
  'URL'
];

const LITERARY: Record<string, string> = {
  'yani': 'yaʼni',
  "ma'no": 'maʼno',
  'ma‘no': 'maʼno',
  "a'lo": 'aʼlo',
  "san'at": 'sanʼat',
  "o'z": 'öz',
  "g'oz": 'ğoz'
};

const SKIP_KEYS = new Set([
  'id', 'code', 'key', 'slug', 'lang', 'old', 'gameType', 'url', 'href', 'src',
  'class', 'mode', 'level', 'art', 'bg', 'accent', 'email', 'expires', 'n', 'num',
  'order', 'max', 'step', 'value', 'answerKey'
]);

export function normalizeUzText<T>(value: T, lang = 'uz'): T {
  if (typeof value !== 'string' || lang !== 'uz') return value;

  const tokens: string[] = [];
  let out: string = String(value);
  PROTECTED.forEach((word, index) => {
    if (!out.includes(word)) return;
    const token = `\u0000${index}\u0000`;
    tokens[index] = word;
    out = out.split(word).join(token);
  });

  Object.entries(LITERARY).forEach(([from, to]) => {
    out = out.replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), to);
  });

  out = out
    .replace(/CH/g, 'Ç')
    .replace(/Ch/g, 'Ç')
    .replace(/ch/g, 'ç')
    .replace(/SH/g, 'Ş')
    .replace(/Sh/g, 'Ş')
    .replace(/sh/g, 'ş')
    .replace(/O['‘’ʼ`]/g, 'Ö')
    .replace(/o['‘’ʼ`]/g, 'ö')
    .replace(/G['‘’ʼ`]/g, 'Ğ')
    .replace(/g['‘’ʼ`]/g, 'ğ');

  tokens.forEach((word, index) => {
    if (word) out = out.split(`\u0000${index}\u0000`).join(word);
  });
  return out as T;
}

export function normalizeUzCatalog<T extends Record<string, unknown>>(catalog: T): T {
  return Object.fromEntries(
    Object.entries(catalog).map(([lang, value]) => [lang, normalizeUzDeep(value, lang)])
  ) as T;
}

export function normalizeUzDeep<T>(value: T, lang = 'uz'): T {
  if (typeof value === 'string') return normalizeUzText(value, lang) as T;
  if (Array.isArray(value)) return value.map((item) => normalizeUzDeep(item, lang)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [
        key,
        SKIP_KEYS.has(key) ? item : normalizeUzDeep(item, lang)
      ])
    ) as T;
  }
  return value;
}
