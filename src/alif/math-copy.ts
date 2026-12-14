import { normalizeUzCatalog } from './uz-text.ts'

export type Lang = 'uz' | 'kaa' | 'ru' | 'en'
export type MathTopicId = 'raqam' | 'qoshish' | 'ayirish' | 'mantiq' | 'olcham' | 'karra' | 'tez'

type Prompt = { q: string; options: string[]; answer: string; explain: string }
type TopicCopy = { title: string; sub: string; desc: string; prompts: Prompt[] }
type Pack = {
  head: string
  sub: string
  tag: string
  section: string
  games: string
  gamesSub: string
  numbers?: string
  numbersSub?: string
  next: string
  retry: string
  topics: TopicCopy[]
}

export const MEASUREMENT_TOPIC: Record<Lang, TopicCopy> = normalizeUzCatalog({
  uz: {
    title: "O'lchamlar",
    sub: 'uzunlik, kattalik, vaqt',
    desc: "Uzunlik, kattalik, og'irlik va vaqtni taqqoslashni o'rganing.",
    prompts: [
      { q: "Qaysi biri uzunroq: qalam yoki chizg'ich?", options: ['Qalam', "Chizg'ich", 'Ikkalasi teng', 'Bilmayman'], answer: "Chizg'ich", explain: "Chizg'ich odatda qalamdan uzunroq." },
      { q: 'Qaysi biri kattaroq: fil yoki sichqon?', options: ['Sichqon', 'Fil', 'Ikkalasi teng', 'Tovuq'], answer: 'Fil', explain: 'Fil sichqondan ancha katta.' },
      { q: '1 metr necha santimetr?', options: ['10 sm', '50 sm', '100 sm', '1000 sm'], answer: '100 sm', explain: '1 metr = 100 santimetr.' },
      { q: "Qaysi biri og'irroq: 1 kg paxta yoki 1 kg temir?", options: ['Paxta', 'Temir', 'Ikkalasi teng', 'Bilmayman'], answer: 'Ikkalasi teng', explain: 'Ikkalasi ham 1 kilogramm.' }
    ]
  },
  kaa: {
    title: 'Ólshemler',
    sub: 'uzınlıq, úlkenlik, waqıt',
    desc: 'Uzınlıqtı, úlkenlikti, awırlıqtı hám waqıttı salıstırıwdı úyreniń.',
    prompts: [
      { q: 'Qaysısı uzınraq: qálem yamasa sızǵısh?', options: ['Qálem', 'Sızǵısh', 'Ekewi teń', 'Bilmiymen'], answer: 'Sızǵısh', explain: 'Sızǵısh ádette qálemnen uzınraq.' },
      { q: 'Qaysısı úlkenirek: pil yamasa tıshqan?', options: ['Tıshqan', 'Pil', 'Ekewi teń', 'Tawıq'], answer: 'Pil', explain: 'Pil tıshqannan anaǵurlım úlken.' },
      { q: '1 metr neshe santimetr?', options: ['10 sm', '50 sm', '100 sm', '1000 sm'], answer: '100 sm', explain: '1 metr = 100 santimetr.' },
      { q: 'Qaysısı awırraq: 1 kg paxta yamasa 1 kg temir?', options: ['Paxta', 'Temir', 'Ekewi teń', 'Bilmiymen'], answer: 'Ekewi teń', explain: 'Ekewi de 1 kilogramm.' }
    ]
  },
  ru: {
    title: 'Измерения',
    sub: 'длина, размер, время',
    desc: 'Учитесь сравнивать длину, размер, вес и время.',
    prompts: [
      { q: 'Что длиннее: карандаш или линейка?', options: ['Карандаш', 'Линейка', 'Одинаково', 'Не знаю'], answer: 'Линейка', explain: 'Линейка обычно длиннее карандаша.' },
      { q: 'Кто больше: слон или мышка?', options: ['Мышка', 'Слон', 'Одинаково', 'Курица'], answer: 'Слон', explain: 'Слон намного больше мышки.' },
      { q: 'Сколько сантиметров в 1 метре?', options: ['10 см', '50 см', '100 см', '1000 см'], answer: '100 см', explain: '1 метр = 100 сантиметров.' },
      { q: 'Что тяжелее: 1 кг ваты или 1 кг железа?', options: ['Вата', 'Железо', 'Одинаково', 'Не знаю'], answer: 'Одинаково', explain: 'Оба весят 1 килограмм.' }
    ]
  },
  en: {
    title: 'Measurements',
    sub: 'length, size, time',
    desc: 'Learn to compare length, size, weight and time.',
    prompts: [
      { q: 'Which is longer: a pencil or a ruler?', options: ['Pencil', 'Ruler', 'Same', 'Not sure'], answer: 'Ruler', explain: 'A ruler is usually longer than a pencil.' },
      { q: 'Which is bigger: an elephant or a mouse?', options: ['Mouse', 'Elephant', 'Same', 'Chicken'], answer: 'Elephant', explain: 'An elephant is much bigger than a mouse.' },
      { q: 'How many centimetres are in 1 metre?', options: ['10 cm', '50 cm', '100 cm', '1000 cm'], answer: '100 cm', explain: '1 metre = 100 centimetres.' },
      { q: 'Which is heavier: 1 kg of cotton or 1 kg of iron?', options: ['Cotton', 'Iron', 'Same', 'Not sure'], answer: 'Same', explain: 'Both weigh 1 kilogram.' }
    ]
  }
})

export const NUMBER_WORDS = normalizeUzCatalog({
  uz: ['bir', 'ikki', 'uch', "to'rt", 'besh', 'olti', 'yetti', 'sakkiz', "to'qqiz", "o'n", "o'n bir", "o'n ikki", "o'n uch", "o'n to'rt", "o'n besh", "o'n olti", "o'n yetti", "o'n sakkiz", "o'n to'qqiz", 'yigirma'],
  kaa: ['bir', 'eki', 'úsh', 'tórt', 'bes', 'altı', 'jeti', 'segiz', 'toǵız', 'on', 'on bir', 'on eki', 'on úsh', 'on tórt', 'on bes', 'on altı', 'on jeti', 'on segiz', 'on toǵız', 'jigirma'],
  ru: ['один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать', 'двадцать'],
  en: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
}) as Record<Lang, string[]>

export const TOPIC_I18N: Record<Lang, Pack> = normalizeUzCatalog({
  uz: {
    head: 'Matematika studiyasi',
    sub: 'Sanaş, qöşiş, ayiriş va mantiqni öyin orqali örganing.',
    tag: 'bölim',
    section: 'Matematika bölimi',
    games: 'Matematika öyinlari',
    gamesSub: 'bölimga mos maşqlar',
    numbers: 'Raqam va uning nomi',
    numbersSub: "Raqamni ko'rib, ona tilidagi nomini o'qing.",
    next: 'Keyingisi...',
    retry: 'Yana urinib köring.',
    topics: [
      {
        title: 'Raqamlar va sanaş',
        sub: '1–20, tartib, taqqoslaş',
        desc: 'Raqamlarni taniş, sanaş, tartiblaş va kattalikni soliştirişni örganing.',
        prompts: [
          { q: 'Qaysi son 6 dan katta?', options: ['4', '5', '9', '3'], answer: '9', explain: '9 soni 6 dan katta.' },
          { q: '1 dan keyin qaysi son keladi?', options: ['0', '2', '3', '5'], answer: '2', explain: 'Sanaş tartibi: 1, 2, 3...' },
          { q: '10 va 12 orasida qaysi son bor?', options: ['9', '11', '13', '8'], answer: '11', explain: '10 dan keyin 11, keyin 12 keladi.' },
          { q: '1 sonining nomi qanday?', options: ['bir', 'ikki', 'uch', "to'rt"], answer: 'bir', explain: '1 — bir.' },
          { q: '2 sonining nomi qanday?', options: ['bir', 'ikki', 'uch', 'besh'], answer: 'ikki', explain: '2 — ikki.' }
        ]
      },
      {
        title: 'Qöşiş',
        sub: 'birlaştiriş va yiğindi',
        desc: 'Narsalarni birlaştirib qöşişni, 10 ga töldirişni va tez hisoblaşni maşq qilamiz.',
        prompts: [
          { q: '3 + 4 neçaga teng?', options: ['6', '7', '8', '5'], answer: '7', explain: '3 ga 4 ni qöşsak 7 bölad.' },
          { q: '10 ga töldiriş uçun 7 ga neçani qöşamiz?', options: ['2', '3', '4', '5'], answer: '3', explain: '7 + 3 = 10.' },
          { q: '5 + 5 neçaga teng?', options: ['9', '10', '11', '8'], answer: '10', explain: '5 + 5 = 10.' }
        ]
      },
      {
        title: 'Ayiriş',
        sub: 'qolganini topiş',
        desc: 'Narsalarni ayirib, neçtasi qolganini topişni örganing.',
        prompts: [
          { q: '9 − 4 neçaga teng?', options: ['3', '4', '5', '6'], answer: '5', explain: '9 dan 4 ni olsak 5 qoladi.' },
          { q: '8 − 2 neçaga teng?', options: ['5', '6', '7', '4'], answer: '6', explain: '8 dan 2 ni olsak 6 qoladi.' },
          { q: '10 − 3 neçaga teng?', options: ['6', '7', '8', '5'], answer: '7', explain: '10 dan 3 ni olsak 7 qoladi.' }
        ]
      },
      {
        title: 'Şakl va mantiq',
        sub: 'naqş, soat, juftlik',
        desc: 'Şakllar, ketma-ketlik, juftlik va vaqt orqali mantiqiy fikrlaşni küçaytiramiz.',
        prompts: [
          { q: 'Qaysi biri uçburçak?', options: ['▲', '●', '■', '★'], answer: '▲', explain: '▲ uçburçak şakli.' },
          { q: '2, 4, 6, ... keyingi son?', options: ['7', '8', '9', '10'], answer: '8', explain: 'Har safar 2 qöşiladi: 6 + 2 = 8.' },
          { q: 'Qaysi biri juft son?', options: ['1', '3', '4', '5'], answer: '4', explain: '4 juft son.' }
        ]
      },
      {
        title: 'Karra',
        sub: '2, 5, 10 va jadval',
        desc: 'Karra jadvalini naqş, sakrab sanaş va almaştiriş orqali tez yodlaymiz.',
        prompts: [
          { q: '2 × 4 neçaga teng?', options: ['6', '8', '10', '4'], answer: '8', explain: '2, 4, 6, 8 — 2 dan sakrab sanadik.' },
          { q: '5 × 3 neçaga teng?', options: ['10', '15', '20', '8'], answer: '15', explain: '5, 10, 15.' },
          { q: '3 × 4 va 4 × 3 haqida nima töğri?', options: ['Bir xil', 'Har xil', 'Faqat 3 × 4 katta', 'Ikkalasi 10'], answer: 'Bir xil', explain: 'Almaştiriş xossasi: 3 × 4 = 4 × 3 = 12.' },
          { q: '2 × 6 neçaga teng?', options: ['10', '12', '14', '8'], answer: '12', explain: '2 × 6 = 12.' },
          { q: '3 × 5 neçaga teng?', options: ['12', '15', '18', '10'], answer: '15', explain: '3 × 5 = 15.' },
          { q: '4 × 7 neçaga teng?', options: ['24', '28', '32', '21'], answer: '28', explain: '4 × 7 = 28.' },
          { q: '6 × 6 neçaga teng?', options: ['30', '36', '42', '32'], answer: '36', explain: '6 × 6 = 36.' },
          { q: '7 × 8 neçaga teng?', options: ['48', '56', '64', '54'], answer: '56', explain: '7 × 8 = 56.' },
          { q: '8 × 9 neçaga teng?', options: ['64', '72', '81', '70'], answer: '72', explain: '8 × 9 = 72.' },
          { q: '9 × 4 neçaga teng?', options: ['32', '36', '40', '27'], answer: '36', explain: '9 × 4 = 36.' },
          { q: '10 × 7 neçaga teng?', options: ['60', '70', '80', '17'], answer: '70', explain: '10 × 7 = 70.' },
          { q: '5 × 8 neçaga teng?', options: ['35', '40', '45', '30'], answer: '40', explain: '5 × 8 = 40.' }
        ]
      },
      {
        title: 'Tez hisob',
        sub: 'tezkor maşq va sinov',
        desc: 'Qöşiş va ayirişni tez va aniq yeçiş uçun qisqa maşqlar.',
        prompts: [
          { q: '6 + 3 neçaga teng?', options: ['8', '9', '10', '7'], answer: '9', explain: '6 + 3 = 9.' },
          { q: '10 − 5 neçaga teng?', options: ['4', '5', '6', '3'], answer: '5', explain: '10 − 5 = 5.' },
          { q: '4 + 4 neçaga teng?', options: ['6', '7', '8', '9'], answer: '8', explain: '4 + 4 = 8.' }
        ]
      }
    ]
  },
  kaa: {
    head: 'Matematika studiyası',
    sub: 'Sanaw, qosıw, alıw hám mantiqtı oyın arqalı úyreniń.',
    tag: 'bólim',
    section: 'Matematika bólimi',
    games: 'Matematika oyınları',
    gamesSub: 'bólimge sáykes mashqlar',
    numbers: 'San hám onıń atı',
    numbersSub: 'Sandı kórip, ana tilindegi atın oqıń.',
    next: 'Keyingisi...',
    retry: 'Jáne urınıp kóriń.',
    topics: [
      {
        title: 'Sanlar hám sanaw',
        sub: '1–20, tártip, salıstırıw',
        desc: 'Sanlardı tanıw, sanaw, tártiplew hám salıstırıwdı úyreniń.',
        prompts: [
          { q: 'Qaysı san 6 dan úlken?', options: ['4', '5', '9', '3'], answer: '9', explain: '9 sanı 6 dan úlken.' },
          { q: '1 den keyin qaysı san keledi?', options: ['0', '2', '3', '5'], answer: '2', explain: 'Sanaw tártibi: 1, 2, 3...' },
          { q: '10 hám 12 arasında qaysı san bar?', options: ['9', '11', '13', '8'], answer: '11', explain: '10 nan keyin 11, keyin 12 keledi.' },
          { q: '1 sanınıń atı qanday?', options: ['bir', 'eki', 'úsh', 'tórt'], answer: 'bir', explain: '1 — bir.' },
          { q: '2 sanınıń atı qanday?', options: ['bir', 'eki', 'úsh', 'bes'], answer: 'eki', explain: '2 — eki.' }
        ]
      },
      {
        title: 'Qosıw',
        sub: 'biriktiriw hám jıyındı',
        desc: 'Zatlardı biriktirip qosıwdı, 10 ǵa toltırıwdı hám tez esaplawdı mashq qılamız.',
        prompts: [
          { q: '3 + 4 neshege teń?', options: ['6', '7', '8', '5'], answer: '7', explain: '3 ke 4 ti qossaq 7 boladı.' },
          { q: '10 ǵa toltırıw ushın 7 ge nesheni qosamız?', options: ['2', '3', '4', '5'], answer: '3', explain: '7 + 3 = 10.' },
          { q: '5 + 5 neshege teń?', options: ['9', '10', '11', '8'], answer: '10', explain: '5 + 5 = 10.' }
        ]
      },
      {
        title: 'Alıw',
        sub: 'qalǵanın tabıw',
        desc: 'Zatlardı alıp, neshe qalǵanın tabıwdı úyreniń.',
        prompts: [
          { q: '9 − 4 neshege teń?', options: ['3', '4', '5', '6'], answer: '5', explain: '9 dan 4 ti alsaq 5 qaladı.' },
          { q: '8 − 2 neshege teń?', options: ['5', '6', '7', '4'], answer: '6', explain: '8 den 2 ni alsaq 6 qaladı.' },
          { q: '10 − 3 neshege teń?', options: ['6', '7', '8', '5'], answer: '7', explain: '10 nan 3 ti alsaq 7 qaladı.' }
        ]
      },
      {
        title: 'Forma hám mantiq',
        sub: 'naqısh, saat, jupılıq',
        desc: 'Formalar, izbe-izlik, jupılıq hám waqıt arqalı mantiqtı kúsheytiremiz.',
        prompts: [
          { q: 'Qaysısı úshmúyeshlik?', options: ['▲', '●', '■', '★'], answer: '▲', explain: '▲ úshmúyeshlik.' },
          { q: '2, 4, 6, ... keyingi san?', options: ['7', '8', '9', '10'], answer: '8', explain: 'Hár sapar 2 qosıladı: 6 + 2 = 8.' },
          { q: 'Qaysısı jup san?', options: ['1', '3', '4', '5'], answer: '4', explain: '4 jup san.' }
        ]
      },
      {
        title: 'Kóbeytiw',
        sub: '2, 5, 10 hám keste',
        desc: 'Kóbeytiw kestesin naqısh, sekirip sanaw hám almastırıw arqalı tez úyrenemiz.',
        prompts: [
          { q: '2 × 4 neshege teń?', options: ['6', '8', '10', '4'], answer: '8', explain: '2, 4, 6, 8 — 2 den sekirip sanadıq.' },
          { q: '5 × 3 neshege teń?', options: ['10', '15', '20', '8'], answer: '15', explain: '5, 10, 15.' },
          { q: '3 × 4 hám 4 × 3 haqqında ne durıs?', options: ['Birdey', 'Hár qıylı', 'Tek 3 × 4 úlken', 'Ekewi 10'], answer: 'Birdey', explain: 'Almastırıw qásiyeti: 3 × 4 = 4 × 3 = 12.' },
          { q: '2 × 6 neshege teń?', options: ['10', '12', '14', '8'], answer: '12', explain: '2 × 6 = 12.' },
          { q: '3 × 5 neshege teń?', options: ['12', '15', '18', '10'], answer: '15', explain: '3 × 5 = 15.' },
          { q: '4 × 7 neshege teń?', options: ['24', '28', '32', '21'], answer: '28', explain: '4 × 7 = 28.' },
          { q: '6 × 6 neshege teń?', options: ['30', '36', '42', '32'], answer: '36', explain: '6 × 6 = 36.' },
          { q: '7 × 8 neshege teń?', options: ['48', '56', '64', '54'], answer: '56', explain: '7 × 8 = 56.' },
          { q: '8 × 9 neshege teń?', options: ['64', '72', '81', '70'], answer: '72', explain: '8 × 9 = 72.' },
          { q: '9 × 4 neshege teń?', options: ['32', '36', '40', '27'], answer: '36', explain: '9 × 4 = 36.' },
          { q: '10 × 7 neshege teń?', options: ['60', '70', '80', '17'], answer: '70', explain: '10 × 7 = 70.' },
          { q: '5 × 8 neshege teń?', options: ['35', '40', '45', '30'], answer: '40', explain: '5 × 8 = 40.' }
        ]
      },
      {
        title: 'Tez esap',
        sub: 'tez mashq hám sınaq',
        desc: 'Qosıw-alıwdı tez hám anıq sheshiw ushın qısqa mashqlar.',
        prompts: [
          { q: '6 + 3 neshege teń?', options: ['8', '9', '10', '7'], answer: '9', explain: '6 + 3 = 9.' },
          { q: '10 − 5 neshege teń?', options: ['4', '5', '6', '3'], answer: '5', explain: '10 − 5 = 5.' },
          { q: '4 + 4 neshege teń?', options: ['6', '7', '8', '9'], answer: '8', explain: '4 + 4 = 8.' }
        ]
      }
    ]
  },
  ru: {
    head: 'Математическая студия',
    sub: 'Счёт, сложение, вычитание и логику через игру.',
    tag: 'раздел',
    section: 'Математический раздел',
    games: 'Математические игры',
    gamesSub: 'упражнения по разделу',
    next: 'Дальше...',
    retry: 'Попробуйте ещё раз.',
    topics: [
      {
        title: 'Числа и счёт',
        sub: '1–20, порядок, сравнение',
        desc: 'Учитесь распознавать числа, считать, упорядочивать и сравнивать.',
        prompts: [
          { q: 'Какое число больше 6?', options: ['4', '5', '9', '3'], answer: '9', explain: '9 больше 6.' },
          { q: 'Какое число идёт после 1?', options: ['0', '2', '3', '5'], answer: '2', explain: 'Порядок счёта: 1, 2, 3...' },
          { q: 'Какое число между 10 и 12?', options: ['9', '11', '13', '8'], answer: '11', explain: 'После 10 идёт 11, затем 12.' }
        ]
      },
      {
        title: 'Сложение',
        sub: 'объединение и сумма',
        desc: 'Учимся объединять предметы, заполнять до 10 и считать быстро.',
        prompts: [
          { q: 'Чему равно 3 + 4?', options: ['6', '7', '8', '5'], answer: '7', explain: '3 + 4 = 7.' },
          { q: 'Сколько нужно прибавить к 7, чтобы получить 10?', options: ['2', '3', '4', '5'], answer: '3', explain: '7 + 3 = 10.' },
          { q: 'Чему равно 5 + 5?', options: ['9', '10', '11', '8'], answer: '10', explain: '5 + 5 = 10.' }
        ]
      },
      {
        title: 'Вычитание',
        sub: 'найти остаток',
        desc: 'Учитесь вычитать и находить, сколько осталось.',
        prompts: [
          { q: 'Чему равно 9 − 4?', options: ['3', '4', '5', '6'], answer: '5', explain: '9 − 4 = 5.' },
          { q: 'Чему равно 8 − 2?', options: ['5', '6', '7', '4'], answer: '6', explain: '8 − 2 = 6.' },
          { q: 'Чему равно 10 − 3?', options: ['6', '7', '8', '5'], answer: '7', explain: '10 − 3 = 7.' }
        ]
      },
      {
        title: 'Формы и логика',
        sub: 'узоры, время, пары',
        desc: 'Развиваем логическое мышление через формы, последовательности, пары и время.',
        prompts: [
          { q: 'Какая фигура треугольник?', options: ['▲', '●', '■', '★'], answer: '▲', explain: '▲ — треугольник.' },
          { q: '2, 4, 6, ... какое число дальше?', options: ['7', '8', '9', '10'], answer: '8', explain: 'Каждый раз добавляется 2: 6 + 2 = 8.' },
          { q: 'Какое число чётное?', options: ['1', '3', '4', '5'], answer: '4', explain: '4 — чётное число.' }
        ]
      },
      {
        title: 'Таблица умножения',
        sub: '2, 5, 10 и таблица',
        desc: 'Быстро запоминаем таблицу умножения через узоры, счёт прыжками и переместительное свойство.',
        prompts: [
          { q: 'Чему равно 2 × 4?', options: ['6', '8', '10', '4'], answer: '8', explain: '2, 4, 6, 8 — считаем прыжками по 2.' },
          { q: 'Чему равно 5 × 3?', options: ['10', '15', '20', '8'], answer: '15', explain: '5, 10, 15.' },
          { q: 'Что верно про 3 × 4 и 4 × 3?', options: ['Одинаково', 'Различно', 'Только 3 × 4 больше', 'Оба равны 10'], answer: 'Одинаково', explain: 'Переместительное свойство: 3 × 4 = 4 × 3 = 12.' },
          { q: 'Чему равно 2 × 6?', options: ['10', '12', '14', '8'], answer: '12', explain: '2 × 6 = 12.' },
          { q: 'Чему равно 3 × 5?', options: ['12', '15', '18', '10'], answer: '15', explain: '3 × 5 = 15.' },
          { q: 'Чему равно 4 × 7?', options: ['24', '28', '32', '21'], answer: '28', explain: '4 × 7 = 28.' },
          { q: 'Чему равно 6 × 6?', options: ['30', '36', '42', '32'], answer: '36', explain: '6 × 6 = 36.' },
          { q: 'Чему равно 7 × 8?', options: ['48', '56', '64', '54'], answer: '56', explain: '7 × 8 = 56.' },
          { q: 'Чему равно 8 × 9?', options: ['64', '72', '81', '70'], answer: '72', explain: '8 × 9 = 72.' },
          { q: 'Чему равно 9 × 4?', options: ['32', '36', '40', '27'], answer: '36', explain: '9 × 4 = 36.' },
          { q: 'Чему равно 10 × 7?', options: ['60', '70', '80', '17'], answer: '70', explain: '10 × 7 = 70.' },
          { q: 'Чему равно 5 × 8?', options: ['35', '40', '45', '30'], answer: '40', explain: '5 × 8 = 40.' }
        ]
      },
      {
        title: 'Быстрый счёт',
        sub: 'короткие упражнения',
        desc: 'Короткие упражнения для быстрого и точного сложения и вычитания.',
        prompts: [
          { q: 'Чему равно 6 + 3?', options: ['8', '9', '10', '7'], answer: '9', explain: '6 + 3 = 9.' },
          { q: 'Чему равно 10 − 5?', options: ['4', '5', '6', '3'], answer: '5', explain: '10 − 5 = 5.' },
          { q: 'Чему равно 4 + 4?', options: ['6', '7', '8', '9'], answer: '8', explain: '4 + 4 = 8.' }
        ]
      }
    ]
  },
  en: {
    head: 'Math Studio',
    sub: 'Learn counting, addition, subtraction and logic through play.',
    tag: 'section',
    section: 'Math section',
    games: 'Math games',
    gamesSub: 'practice for this section',
    next: 'Next...',
    retry: 'Try again.',
    topics: [
      {
        title: 'Numbers and counting',
        sub: '1–20, order, comparison',
        desc: 'Learn to recognize numbers, count, order them and compare values.',
        prompts: [
          { q: 'Which number is greater than 6?', options: ['4', '5', '9', '3'], answer: '9', explain: '9 is greater than 6.' },
          { q: 'What comes after 1?', options: ['0', '2', '3', '5'], answer: '2', explain: 'Counting order: 1, 2, 3...' },
          { q: 'Which number is between 10 and 12?', options: ['9', '11', '13', '8'], answer: '11', explain: 'After 10 comes 11, then 12.' }
        ]
      },
      {
        title: 'Addition',
        sub: 'combining and total',
        desc: 'Practice combining objects, making 10 and quick calculation.',
        prompts: [
          { q: 'What is 3 + 4?', options: ['6', '7', '8', '5'], answer: '7', explain: '3 + 4 = 7.' },
          { q: 'How much do you add to 7 to make 10?', options: ['2', '3', '4', '5'], answer: '3', explain: '7 + 3 = 10.' },
          { q: 'What is 5 + 5?', options: ['9', '10', '11', '8'], answer: '10', explain: '5 + 5 = 10.' }
        ]
      },
      {
        title: 'Subtraction',
        sub: 'find what remains',
        desc: 'Learn to take away and find how many are left.',
        prompts: [
          { q: 'What is 9 − 4?', options: ['3', '4', '5', '6'], answer: '5', explain: '9 − 4 = 5.' },
          { q: 'What is 8 − 2?', options: ['5', '6', '7', '4'], answer: '6', explain: '8 − 2 = 6.' },
          { q: 'What is 10 − 3?', options: ['6', '7', '8', '5'], answer: '7', explain: '10 − 3 = 7.' }
        ]
      },
      {
        title: 'Shapes and logic',
        sub: 'patterns, time, pairs',
        desc: 'Build logic through shapes, sequences, pairs and time.',
        prompts: [
          { q: 'Which one is a triangle?', options: ['▲', '●', '■', '★'], answer: '▲', explain: '▲ is a triangle.' },
          { q: '2, 4, 6, ... what comes next?', options: ['7', '8', '9', '10'], answer: '8', explain: 'Add 2 each time: 6 + 2 = 8.' },
          { q: 'Which number is even?', options: ['1', '3', '4', '5'], answer: '4', explain: '4 is even.' }
        ]
      },
      {
        title: 'Multiplication',
        sub: '2, 5, 10 and tables',
        desc: 'Learn times tables with patterns, skip counting and the commutative property.',
        prompts: [
          { q: 'What is 2 × 4?', options: ['6', '8', '10', '4'], answer: '8', explain: '2, 4, 6, 8 — skip count by 2.' },
          { q: 'What is 5 × 3?', options: ['10', '15', '20', '8'], answer: '15', explain: '5, 10, 15.' },
          { q: 'What is true about 3 × 4 and 4 × 3?', options: ['Same', 'Different', 'Only 3 × 4 is bigger', 'Both are 10'], answer: 'Same', explain: 'Commutative property: 3 × 4 = 4 × 3 = 12.' },
          { q: 'What is 2 × 6?', options: ['10', '12', '14', '8'], answer: '12', explain: '2 × 6 = 12.' },
          { q: 'What is 3 × 5?', options: ['12', '15', '18', '10'], answer: '15', explain: '3 × 5 = 15.' },
          { q: 'What is 4 × 7?', options: ['24', '28', '32', '21'], answer: '28', explain: '4 × 7 = 28.' },
          { q: 'What is 6 × 6?', options: ['30', '36', '42', '32'], answer: '36', explain: '6 × 6 = 36.' },
          { q: 'What is 7 × 8?', options: ['48', '56', '64', '54'], answer: '56', explain: '7 × 8 = 56.' },
          { q: 'What is 8 × 9?', options: ['64', '72', '81', '70'], answer: '72', explain: '8 × 9 = 72.' },
          { q: 'What is 9 × 4?', options: ['32', '36', '40', '27'], answer: '36', explain: '9 × 4 = 36.' },
          { q: 'What is 10 × 7?', options: ['60', '70', '80', '17'], answer: '70', explain: '10 × 7 = 70.' },
          { q: 'What is 5 × 8?', options: ['35', '40', '45', '30'], answer: '40', explain: '5 × 8 = 40.' }
        ]
      },
      {
        title: 'Quick math',
        sub: 'fast practice',
        desc: 'Short drills for fast and accurate addition and subtraction.',
        prompts: [
          { q: 'What is 6 + 3?', options: ['8', '9', '10', '7'], answer: '9', explain: '6 + 3 = 9.' },
          { q: 'What is 10 − 5?', options: ['4', '5', '6', '3'], answer: '5', explain: '10 − 5 = 5.' },
          { q: 'What is 4 + 4?', options: ['6', '7', '8', '9'], answer: '8', explain: '4 + 4 = 8.' }
        ]
      }
    ]
  }
})

export const TOPIC_META: Array<{ id: MathTopicId; art: string; accent: string; itemIds: number[] }> = [
  { id: 'raqam', art: 'olma', accent: '#2563eb', itemIds: [10, 11, 12, 13, 14, 34] },
  { id: 'qoshish', art: 'yulduz', accent: '#059669', itemIds: [15, 16, 17, 18] },
  { id: 'ayirish', art: 'sar', accent: '#10b981', itemIds: [19, 20] },
  { id: 'mantiq', art: 'gul', accent: '#6d5ce7', itemIds: [23, 25, 26, 31] },
  { id: 'olcham', art: 'tarozi', accent: '#0284c7', itemIds: [14, 30, 31, 25] },
  { id: 'karra', art: 'yulduz2', accent: '#7c3aed', itemIds: [18, 21, 22, 37] },
  { id: 'tez', art: 'raketa', accent: '#34d399', itemIds: [21, 37, 24, 40] }
]
