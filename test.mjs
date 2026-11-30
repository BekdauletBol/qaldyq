// Run: node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CLASS_MAP, FRACTIONS, baseName, decide, knn, cosine, compact } from './sorting.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };
const P = (className, probability) => ({ className, probability });

test('every mapped key is a real ImageNet class name', () => {
  const path = process.argv[2];
  if (!path) { console.log('   (skipped: pass path to imagenet_classes.js)'); return; }
  const src = readFileSync(path, 'utf8');
  const names = new Set([...src.matchAll(/:\s*'([^']+)'/g)].map((m) => baseName(m[1])));
  for (const key of Object.keys(CLASS_MAP)) assert.ok(names.has(key), `not an ImageNet class: ${key}`);
});

test('every entry has a valid fraction and both languages', () => {
  for (const [k, v] of Object.entries(CLASS_MAP)) {
    assert.ok(FRACTIONS[v.fraction], k);
    assert.ok(v.tip.en && v.tip.ru, k);
  }
});

test('baseName takes the first synonym', () => {
  assert.equal(baseName('pop bottle, soda bottle'), 'pop bottle');
});

test('a clear plastic bottle goes to dry', () => {
  const r = decide([P('water bottle', 0.7), P('pop bottle', 0.15), P('lotion', 0.05)]);
  assert.equal(r.status, 'ok');
  assert.equal(r.fraction, 'dry');
  assert.equal(r.best.label, 'water bottle');
});

test('a banana goes to wet', () => {
  const r = decide([P('banana', 0.9), P('lemon', 0.03)]);
  assert.equal(r.fraction, 'wet');
});

test('a phone goes to hazardous', () => {
  const r = decide([P('cellular telephone, cellular phone', 0.6), P('iPod', 0.2), P('remote control, remote', 0.1)]);
  assert.equal(r.fraction, 'hazardous');
});

test('unknown objects give an honest "unsure"', () => {
  const r = decide([P('tabby, tabby cat', 0.8), P('Egyptian cat', 0.1)]);
  assert.equal(r.status, 'unsure');
});

test('low coverage gives "unsure" even if the top mapped item is clear', () => {
  const r = decide([P('tabby', 0.5), P('tiger cat', 0.3), P('carton', 0.1)]);
  assert.equal(r.status, 'unsure');
});

test('a near tie between dry and wet gives "unsure"', () => {
  const r = decide([P('carton', 0.4), P('pizza, pizza pie', 0.38)]);
  assert.equal(r.status, 'unsure');
});

test('a plausible hazard is never silently sent to a yard bin', () => {
  // 70% looks like a plastic bottle, but 25% looks like a lighter: ask the user.
  const r = decide([P('water bottle', 0.7), P('lighter, light, igniter, ignitor', 0.25)]);
  assert.equal(r.status, 'unsure');
  assert.ok(r.hazardShare >= 0.2);
});

test('the shown tip matches the winning bin', () => {
  // Single strongest item is food, but dry mass wins overall.
  const r = decide([P('orange', 0.3), P('carton', 0.25), P('envelope', 0.25), P('packet', 0.2)], { minMargin: 0.1 });
  assert.equal(r.fraction, 'dry');
  assert.equal(CLASS_MAP[r.best.label].fraction, 'dry');
});

test('cosine similarity basics', () => {
  assert.equal(cosine([1, 0], [1, 0]), 1);
  assert.equal(cosine([1, 0], [0, 1]), 0);
  assert.equal(cosine([0, 0], [1, 1]), 0);
});

test('knn returns null when nothing is close', () => {
  assert.equal(knn([1, 0, 0], [{ vec: [0, 1, 0], fraction: 'dry', label: 'x' }]), null);
});

test('knn votes by similarity among close examples', () => {
  const ex = [
    { vec: [1, 0.1, 0], fraction: 'dry', label: 'kefir bottle' },
    { vec: [1, 0.12, 0], fraction: 'dry', label: 'kefir bottle' },
    { vec: [1, 0, 0.1], fraction: 'wet', label: 'oily tray' },
  ];
  const r = knn([1, 0.1, 0.02], ex);
  assert.equal(r.fraction, 'dry');
  assert.equal(r.label, 'kefir bottle');
});

test('compact rounds to 4 decimals', () => {
  assert.deepEqual(compact(new Float32Array([0.123456, -1.00004])), [0.1235, -1]);
});

console.log(`\n${passed} tests passed`);
