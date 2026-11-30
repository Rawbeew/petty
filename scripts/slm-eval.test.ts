/* P0 frozen-eval gate — parses the eval set, counts coverage, checks sha256 freeze.
 * A lenient pass here means a lazy agent edited the exam. Fails the build, not the user. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

interface Case {
  id: string;
  lang: string;
  text: string;
  expect: Record<string, unknown>;
  trap?: boolean;
}
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const parseCase = (raw: unknown, i: number): Case => {
  if (!isObj(raw)) throw new Error(`case ${i}: not an object`);
  const id = raw.id, lang = raw.lang, text = raw.text, exp = raw.expect;
  if (typeof id !== 'string') throw new Error(`case ${i}: id must be a string`);
  if (typeof lang !== 'string') throw new Error(`${id}: lang must be a string`);
  if (typeof text !== 'string') throw new Error(`${id}: text must be a string`);
  if (!isObj(exp)) throw new Error(`${id}: expect must be an object`);
  return { id, lang, text, expect: exp, trap: raw.trap === true };
};

const KNOWN = new Set(['mode', 'carrier', 'route_from', 'route_to', 'delay_min', 'cancelled', 'ref']);
const lines = readFileSync('scripts/slm-eval/eval_set.jsonl', 'utf8').trim().split('\n');
const cases = lines.map((l, i) => parseCase(JSON.parse(l) as unknown, i));

assert.ok(cases.length >= 80, `eval set shrank to ${cases.length} (<80) — someone edited the exam`);
const ids = new Set(cases.map((c) => c.id));
assert.equal(ids.size, cases.length, 'duplicate eval ids');
const byLang: Record<string, number> = {};
for (const c of cases) byLang[c.lang] = (byLang[c.lang] ?? 0) + 1;
for (const lang of ['en', 'fr', 'es', 'it']) assert.ok((byLang[lang] ?? 0) >= 18, `lang ${lang} coverage below 18`);
const traps = cases.filter((c) => c.trap).length;
assert.ok(traps >= 6, `trap coverage below 6 (numeric-noise cases guard against slot hallucination)`);
for (const c of cases) {
  assert.ok(c.text.length > 10, `${c.id}: text too short`);
  for (const [k, v] of Object.entries(c.expect)) {
    assert.ok(KNOWN.has(k), `${c.id}: unknown expected key '${k}'`);
    if (k === 'mode') assert.ok(v === 'plane' || v === 'train', `${c.id}: mode must be plane|train`);
    if (k === 'delay_min') assert.ok(typeof v === 'number' && Number.isInteger(v) && v >= 0, `${c.id}: delay_min must be a non-negative int`);
    if (k === 'cancelled') assert.equal(typeof v, 'boolean', `${c.id}: cancelled must be boolean`);
    if (k === 'ref') assert.match(String(v), /^[A-Za-z0-9]{4,10}$/, `${c.id}: ref must be 4–10 alnum chars`);
    if (k === 'carrier' || k === 'route_from' || k === 'route_to') assert.ok(String(v).trim().length > 0, `${c.id}: ${k} empty`);
  }
}

const expected = readFileSync('scripts/slm-eval/eval_set.sha256', 'utf8').trim().split(/\s+/)[0];
const actual = createHash('sha256').update(readFileSync('scripts/slm-eval/eval_set.jsonl')).digest('hex');
assert.equal(actual, expected, 'eval_set.jsonl does not match eval_set.sha256 — the frozen set changed without the freeze protocol');
console.log(`slm-eval freeze OK — ${cases.length} cases (${Object.entries(byLang).map(([k, v]) => `${k}:${v}`).join(' ')}, traps:${traps})`);
