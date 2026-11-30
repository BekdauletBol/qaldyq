// Qaldyq — sorting logic (pure functions, no browser APIs, unit-tested in test.mjs).
//
// Fractions follow Kazakhstan's separate-collection requirements
// (Ministry of Ecology order, amended 9 Nov 2026):
//   dry       — paper, cardboard, metal, plastic, glass
//   wet       — food waste, organics and everything else
//   hazardous — electronics, mercury-containing waste, medical waste, batteries

export const FRACTIONS = {
  dry: {
    color: '#2f6fdf',
    en: { name: 'Dry', bin: 'Dry-waste container (paper, cardboard, metal, plastic, glass)' },
    ru: { name: 'Сухие', bin: 'Контейнер для сухих отходов (бумага, картон, металл, пластик, стекло)' },
  },
  wet: {
    color: '#3f9d4a',
    en: { name: 'Wet', bin: 'Wet-waste container (food, organics, everything else)' },
    ru: { name: 'Мокрые', bin: 'Контейнер для мокрых отходов (пищевые, органика и прочее)' },
  },
  hazardous: {
    color: '#d1452f',
    en: { name: 'Hazardous', bin: 'Never in the yard bins: take to a hazardous-waste or e-waste drop-off' },
    ru: { name: 'Опасные', bin: 'Не в дворовые баки: сдать в пункт приёма опасных отходов или электроники' },
  },
};

// Key = first synonym of the ImageNet class name (what MobileNet returns before the first comma).
// tip = what to do before throwing it away. Kept short so it fits on a phone screen.
const T = (fraction, material, en, ru) => ({ fraction, material, tip: { en, ru } });

export const CLASS_MAP = {
  // Dry: plastic
  'water bottle': T('dry', 'plastic', 'Empty it, squash it, keep the cap on.', 'Опустошите, сплющите, крышку оставьте.'),
  'pop bottle': T('dry', 'plastic', 'Empty it, squash it, keep the cap on.', 'Опустошите, сплющите, крышку оставьте.'),
  'water jug': T('dry', 'plastic', 'Empty and rinse.', 'Опустошите и ополосните.'),
  'plastic bag': T('dry', 'plastic', 'Only clean and dry bags. Stuff bags into one bag.', 'Только чистые и сухие. Сложите пакеты в один пакет.'),
  'packet': T('dry', 'plastic', 'Shake out crumbs. Greasy packets go to wet waste.', 'Вытряхните крошки. Жирная упаковка — в мокрые.'),
  'bottlecap': T('dry', 'plastic', 'Screw it back onto the bottle.', 'Закрутите обратно на бутылку.'),
  'bucket': T('dry', 'plastic', 'Empty and clean. Large items may need a bulky-waste pickup.', 'Опустошите и очистите. Крупное — через вывоз крупногабарита.'),
  // Dry: glass
  'beer bottle': T('dry', 'glass', 'Empty it. Do not break it.', 'Опустошите. Не разбивайте.'),
  'wine bottle': T('dry', 'glass', 'Empty it, remove the cork.', 'Опустошите, уберите пробку.'),
  'whiskey jug': T('dry', 'glass', 'Empty and rinse.', 'Опустошите и ополосните.'),
  'red wine': T('dry', 'glass', 'Bottles yes. Drinking glasses and dishes are a different glass: wet waste.', 'Бутылки — да. Бокалы и посуда — другое стекло: в мокрые.'),
  'beer glass': T('wet', 'glass (tableware)', 'Drinking glasses melt differently from bottles. Wrap shards and put in wet waste.', 'Бокалы плавятся иначе, чем бутылки. Осколки заверните и в мокрые.'),
  'goblet': T('wet', 'glass (tableware)', 'Tableware glass is not bottle glass. Wrap shards, wet waste.', 'Посудное стекло — не тарное. Осколки заверните, в мокрые.'),
  // Dry: metal
  'milk can': T('dry', 'metal', 'Empty and rinse.', 'Опустошите и ополосните.'),
  'can opener': T('dry', 'metal', 'Small metal goes to dry waste.', 'Мелкий металл — в сухие.'),
  'frying pan': T('dry', 'metal', 'Large metal items are worth more at a scrap-metal point.', 'Крупный металл выгоднее сдать в пункт приёма металлолома.'),
  'wok': T('dry', 'metal', 'Large metal items are worth more at a scrap-metal point.', 'Крупный металл выгоднее сдать в пункт приёма металлолома.'),
  'caldron': T('dry', 'metal', 'Large metal items are worth more at a scrap-metal point.', 'Крупный металл выгоднее сдать в пункт приёма металлолома.'),
  'ladle': T('dry', 'metal', 'Small metal goes to dry waste.', 'Мелкий металл — в сухие.'),
  // Dry: paper and cardboard
  'carton': T('dry', 'paper', 'Flatten boxes. Remove food leftovers.', 'Сложите коробки. Уберите остатки еды.'),
  'envelope': T('dry', 'paper', 'Plastic windows are fine.', 'Пластиковые окошки не мешают.'),
  'comic book': T('dry', 'paper', 'Consider giving it away first.', 'Сначала подумайте, кому отдать.'),
  'book jacket': T('dry', 'paper', 'Consider giving the book away first.', 'Сначала подумайте, кому отдать книгу.'),
  'menu': T('dry', 'paper', 'Laminated menus go to wet waste.', 'Ламинированное — в мокрые.'),
  // Wet: food and organics
  ...Object.fromEntries([
    'French loaf', 'bagel', 'mashed potato', 'head cabbage', 'broccoli', 'cauliflower', 'zucchini',
    'spaghetti squash', 'acorn squash', 'butternut squash', 'cucumber', 'bell pepper', 'mushroom',
    'strawberry', 'orange', 'lemon', 'fig', 'pineapple', 'banana', 'custard apple', 'pomegranate',
    'meat loaf', 'pizza', 'potpie', 'hot pot', 'corn', 'acorn', 'ice lolly', 'eggnog',
  ].map((k) => [k, T('wet', 'food', 'Food goes to wet waste. Keep it out of the dry bin: it ruins paper.', 'Еда — в мокрые. Не в сухие: она портит бумагу.')])),
  // Wet: "everything else"
  'paper towel': T('wet', 'soiled paper', 'Used paper towels cannot be recycled.', 'Использованные полотенца не перерабатываются.'),
  'toilet tissue': T('wet', 'soiled paper', 'The cardboard tube alone can go to dry waste.', 'Картонная втулка отдельно — в сухие.'),
  'diaper': T('wet', 'hygiene', 'Roll it up and close it.', 'Сверните и закройте.'),
  'Band Aid': T('wet', 'hygiene', 'Small hygiene items go to wet waste.', 'Мелкие гигиенические — в мокрые.'),
  'candle': T('wet', 'other', 'Metal cup can go to dry waste.', 'Металлическую гильзу — в сухие.'),
  'cassette': T('wet', 'other', 'Mixed plastic and tape cannot be recycled.', 'Смесь пластика и плёнки не перерабатывается.'),
  'pot': T('wet', 'ceramic', 'Ceramic flowerpots are not glass. Wet waste.', 'Керамика — не стекло. В мокрые.'),
  'coffee mug': T('wet', 'ceramic', 'Ceramic is not glass. Wet waste, or give it away.', 'Керамика — не стекло. В мокрые или отдайте.'),
  'cup': T('wet', 'other', 'Paper cups have a plastic lining: wet waste.', 'Бумажные стаканы с плёнкой внутри — в мокрые.'),
  'plate': T('wet', 'ceramic', 'Broken plates: wrap and put in wet waste.', 'Разбитые тарелки заверните и в мокрые.'),
  ...Object.fromEntries(['jersey', 'sweatshirt', 'sock', 'running shoe', 'Loafer', 'pillow', 'sleeping bag'].map((k) => [
    k, T('wet', 'textile', 'Wearable? Donate it. Worn out: wet waste.', 'Можно носить — отдайте. Изношено — в мокрые.'),
  ])),
  // Hazardous: electronics, batteries, medical, pressurized
  ...Object.fromEntries([
    'cellular telephone', 'laptop', 'notebook', 'desktop computer', 'hand-held computer', 'iPod',
    'remote control', 'mouse', 'computer keyboard', 'typewriter keyboard', 'monitor', 'screen',
    'television', 'modem', 'printer', 'hard disc', 'CD player', 'cassette player', 'joystick',
    'toaster', 'hand blower', 'iron', 'waffle iron', 'table lamp', 'spotlight', 'switch',
    'microphone', 'dial telephone', 'refrigerator',
  ].map((k) => [k, T('hazardous', 'electronics', 'Electronics contain batteries and metals. Take to an e-waste drop-off; wipe your data first.', 'Внутри батареи и металлы. Сдайте в пункт приёма техники; сначала сотрите данные.')])),
  'lighter': T('hazardous', 'pressurized', 'Gas lighters can explode in the garbage truck.', 'Газовые зажигалки могут взорваться в мусоровозе.'),
  'syringe': T('hazardous', 'medical', 'Cap the needle. Take to a pharmacy or clinic collection point.', 'Закройте иглу колпачком. Сдайте в аптеку или поликлинику.'),
  'pill bottle': T('hazardous', 'medical', 'Medicines are hazardous. An empty clean bottle can go to dry waste.', 'Лекарства — опасные отходы. Пустой чистый флакон — в сухие.'),
  'sunscreen': T('hazardous', 'chemicals', 'Leftover chemicals: hazardous. An empty tube: wet waste.', 'Остатки химии — опасные. Пустой тюбик — в мокрые.'),
};

/** First synonym of an ImageNet class name: "pop bottle, soda bottle" -> "pop bottle". */
export function baseName(className) {
  return String(className).split(',')[0].trim();
}

/**
 * Combine MobileNet's top predictions into a sorting decision.
 * predictions: [{ className, probability }] sorted by probability (as MobileNet returns them).
 * Returns { status: 'ok' | 'unsure', fraction, confidence, best, scores, coverage }.
 *  - scores: probability mass per fraction among mapped classes
 *  - coverage: share of the top-k probability that we could map at all
 * We refuse to guess (status 'unsure') when too little of the model's belief maps to a
 * known item, or when two fractions are nearly tied. A wrong confident answer
 * contaminates the dry fraction; an honest "not sure" costs the user one tap.
 */
export function decide(predictions, { minCoverage = 0.25, minMargin = 0.15 } = {}) {
  const scores = { dry: 0, wet: 0, hazardous: 0 };
  let total = 0;
  let mapped = 0;
  let best = null;
  for (const p of predictions) {
    total += p.probability;
    const item = CLASS_MAP[baseName(p.className)];
    if (!item) continue;
    mapped += p.probability;
    scores[item.fraction] += p.probability;
    if (!best || p.probability > best.probability) best = { ...item, label: baseName(p.className), probability: p.probability };
  }
  const coverage = total > 0 ? mapped / total : 0;
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [topFraction, topScore] = ranked[0];
  const secondScore = ranked[1][1];
  const confidence = mapped > 0 ? topScore / mapped : 0;
  const margin = mapped > 0 ? (topScore - secondScore) / mapped : 0;
  // Safety rule: if hazardous is plausible at all, never silently send it to a yard bin.
  const hazardShare = mapped > 0 ? scores.hazardous / mapped : 0;
  if (mapped === 0 || coverage < minCoverage || margin < minMargin) {
    return { status: 'unsure', fraction: null, confidence, best, scores, coverage, hazardShare };
  }
  if (topFraction !== 'hazardous' && hazardShare >= 0.2) {
    return { status: 'unsure', fraction: null, confidence, best, scores, coverage, hazardShare };
  }
  // The best single item may belong to a different fraction than the winning mass;
  // report the strongest item inside the winning fraction so the tip matches the bin.
  const inFraction = predictions
    .map((p) => ({ p, item: CLASS_MAP[baseName(p.className)] }))
    .filter((x) => x.item && x.item.fraction === topFraction)
    .sort((a, b) => b.p.probability - a.p.probability)[0];
  const shown = { ...inFraction.item, label: baseName(inFraction.p.className), probability: inFraction.p.probability };
  return { status: 'ok', fraction: topFraction, confidence, best: shown, scores, coverage, hazardShare };
}

// ---- Few-shot personalisation: k-nearest neighbours on MobileNet embeddings ----
// When the user corrects an answer, we store the image embedding with the right fraction.
// Next time, a close neighbour overrides the generic ImageNet mapping. Everything stays on the device.

export function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

/**
 * examples: [{ vec: number[], fraction, label }]
 * Returns null if there is no example close enough, otherwise { fraction, label, similarity, votes }.
 */
export function knn(vec, examples, { k = 3, minSimilarity = 0.8 } = {}) {
  const near = examples
    .map((e) => ({ e, s: cosine(vec, e.vec) }))
    .filter((x) => x.s >= minSimilarity)
    .sort((a, b) => b.s - a.s)
    .slice(0, k);
  if (near.length === 0) return null;
  const votes = {};
  for (const { e, s } of near) votes[e.fraction] = (votes[e.fraction] || 0) + s;
  const [fraction] = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
  const top = near.find((x) => x.e.fraction === fraction);
  return { fraction, label: top.e.label, similarity: top.s, votes };
}

/** Round a vector to 4 decimals for compact localStorage. 1024 floats ≈ 8 KB per example. */
export function compact(vec) {
  return Array.from(vec, (x) => Math.round(x * 1e4) / 1e4);
}
