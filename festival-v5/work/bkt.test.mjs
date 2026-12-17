import test from 'node:test';
import assert from 'node:assert/strict';
import { PARAMS, posterior, observeStep, create, observationFromEvent, percent } from './bkt.js';

// Hand-computed values for the source idea (pInit 0.1, pTransit 0.15, pSlip 0.1, pGuess 0.25).
const src = PARAMS.source;

test('posterior follows Bayes rule by hand for a right and a wrong answer', () => {
  // right: (0.1 * 0.9) / (0.1 * 0.9 + 0.9 * 0.25) = 0.09 / 0.315
  assert.ok(Math.abs(posterior(0.1, true, src) - 0.09 / 0.315) < 1e-12);
  // wrong: (0.1 * 0.1) / (0.1 * 0.1 + 0.9 * 0.75) = 0.01 / 0.685
  assert.ok(Math.abs(posterior(0.1, false, src) - 0.01 / 0.685) < 1e-12);
});

test('a full BKT step adds the learning probability on top of the update', () => {
  const post = posterior(0.1, true, src);
  const stepped = post + (1 - post) * src.pTransit;
  assert.ok(Math.abs(observeStep(0.1, true, src) - stepped) < 1e-12);
  assert.ok(observeStep(0.1, true, src) > posterior(0.1, true, src));
});

test('right answers raise the estimate, wrong answers lower it', () => {
  const p = 0.5;
  assert.ok(observeStep(p, true, src) > p);
  assert.ok(observeStep(p, false, src) < p);
});

test('many right answers approach certainty; misses never raise the estimate, which settles low but never at zero', () => {
  let up = 0.1, down = 0.1, neverRose = true;
  for (let i = 0; i < 60; i++) {
    const next = observeStep(down, false, src);
    if (next > down + 1e-12) neverRose = false; // a miss may never raise it
    down = next;
    up = observeStep(up, true, src);
  }
  assert.ok(up > 0.98);
  assert.ok(neverRose);
  // repeated misses settle at the model fixed point (~0.09), not at zero:
  // learning between answers stays possible, so a miss is never final
  assert.ok(down < 0.1 && down > 0.085);
});

test('only checked answers count: passive and exploratory events never become observations', () => {
  const passive = [
    { action: 'collect', item: 'jar' },
    { action: 'pickup', item: 'torch' },
    { action: 'stand.test', object: 'jar', screen: 86 },
    { action: 'stand.combine', pair: 'candle+jar', screen: 86 },
    { action: 'stand.aside', on: true, object: 'jar' },
    { action: 'stand.cover', on: true, object: null },
    { action: 'festival.generator' },
    { action: 'festival.pipe', setting: 2 },
    { action: 'festival.candle', cover: 0 },
    { action: 'festival.hold' },
    { action: 'festival.valley', key: 'solveig', value: true },
    { action: 'challenge.arrive', place: 'generator' },
    { action: 'challenge.hint', for: 'source', level: 2, auto: false },
    { action: 'compare', site: 'return' },
    { action: 'revise', site: 'split' },
    { action: 'predict', site: 'split', choice: 1 }, // station prediction without a checked result
    { action: 'move' },
    { action: 'conversation', local: 0 },
    { action: 'evidence.export' },
    {},
    null,
  ];
  const saved = {};
  const tr = create(saved);
  for (const row of passive) {
    const obs = observationFromEvent(row);
    assert.equal(obs, null, JSON.stringify(row));
    if (obs) tr.observe(obs.id, obs.correct);
  }
  assert.deepEqual(tr.snapshot(), { source: { p: 0.1, n: 0 }, straight: { p: 0.1, n: 0 }, material: { p: 0.1, n: 0 }, inquiry: { p: 0.15, n: 0 } });
});

test('the tracker feeds evidence to the right competency and counts it', () => {
  const tr = create();
  tr.observe('material', true);
  tr.observe('material', false);
  tr.observe('material', true);
  assert.equal(tr.observations('material'), 3);
  assert.equal(tr.observations('source'), 0);
  assert.equal(tr.pKnown('source'), PARAMS.source.pInit);
  assert.ok(tr.pKnown('material') > 0.1 && tr.pKnown('material') < 1);
  // the same answers replayed give the same estimate: no hidden randomness
  const tr2 = create();
  for (const c of [true, false, true]) tr2.observe('material', c);
  assert.equal(tr.pKnown('material'), tr2.pKnown('material'));
});

test('observations come from checked predictions, Thor explanations, revisions and mirror tries', () => {
  assert.deepEqual(observationFromEvent({ action: 'festival.predict', idea: 'straight', right: true }), { id: 'straight', correct: true });
  assert.deepEqual(observationFromEvent({ action: 'festival.predict', idea: 'material', right: false, site: 'shell' }), { id: 'material', correct: false });
  assert.deepEqual(observationFromEvent({ action: 'stand.predict', object: 'jar', kind: 'tag', idea: 'material', choice: 'solid', right: false }), { id: 'material', correct: false });
  assert.deepEqual(observationFromEvent({ action: 'challenge.idea', id: 'source', grade: 'first' }), { id: 'source', correct: true });
  assert.deepEqual(observationFromEvent({ action: 'challenge.idea', id: 'source', grade: 'later' }), { id: 'source', correct: true });
  assert.deepEqual(observationFromEvent({ action: 'challenge.miss', id: 'source', choice: 2 }), { id: 'source', correct: false });
  assert.deepEqual(observationFromEvent({ action: 'evidence.improved', idea: 'straight' }), { id: 'inquiry', correct: true });
  assert.deepEqual(observationFromEvent({ action: 'evidence.mirrors', grade: 'converged', misses: 2 }), { id: 'inquiry', correct: true });
  assert.deepEqual(observationFromEvent({ action: 'evidence.mirrors', grade: 'wandered', misses: 9 }), { id: 'inquiry', correct: false });
  // unknown competencies and missing outcomes are not observations
  assert.equal(observationFromEvent({ action: 'stand.predict', idea: 'no-such-idea', right: true }), null);
  assert.equal(observationFromEvent({ action: 'festival.predict', idea: 'straight' }), null); // no checked result
  assert.equal(observationFromEvent({ action: 'challenge.idea', id: 'unknown' }), null);
});

test('a wrong guess then a right one shows up as rising inquiry evidence, not passivity', () => {
  const tr = create();
  tr.observe('inquiry', false);
  const low = tr.pKnown('inquiry');
  tr.observe('inquiry', true);
  assert.ok(tr.pKnown('inquiry') > low);
  assert.equal(tr.observations('inquiry'), 2);
});

test('saves stay compatible: no bkt object, junk entries and old probabilities all hydrate', () => {
  const fresh = create(); // a save from before the model existed
  assert.equal(fresh.observations('source'), 0);
  assert.equal(fresh.pKnown('source'), PARAMS.source.pInit);
  const junk = create({ source: 'corrupt', straight: { p: 'x' }, material: { p: 0.4 }, inquiry: { p: 0.5, n: -3 } });
  assert.equal(junk.observations('straight'), 0);
  assert.ok(Math.abs(junk.pKnown('straight') - PARAMS.straight.pInit) < 1e-12);
  assert.equal(junk.observations('material'), 0); // a count that is not a whole number cannot be trusted
  const kept = create({ source: { p: 0.62, n: 4 } });
  assert.equal(kept.pKnown('source'), 0.62);
  assert.equal(kept.observations('source'), 4);
});

test('the tracker writes into the saved object in place, so the usual save keeps it', () => {
  const saved = {};
  const tr = create(saved);
  tr.observe('source', true);
  assert.ok(saved.source.n === 1 && Math.abs(saved.source.p - observeStep(PARAMS.source.pInit, true, PARAMS.source)) < 1e-12);
  // reload from that saved object and continue where the last session ended
  const reloaded = create(saved);
  assert.equal(reloaded.observations('source'), 1);
  reloaded.observe('source', true);
  assert.equal(saved.source.n, 2);
});

test('the export snapshot is rounded and reads back identically', () => {
  const tr = create();
  tr.observe('source', true); tr.observe('source', true); tr.observe('inquiry', false);
  const snap = tr.snapshot();
  assert.equal(snap.source.n, 2);
  assert.ok(Number.isFinite(snap.source.p) && snap.source.p === +snap.source.p.toFixed(4));
  const again = create(structuredClone(snap));
  assert.deepEqual(again.snapshot(), snap);
});

test('percent rounds a probability to a whole number', () => {
  assert.equal(percent(0.623), 62);
  assert.equal(percent(1.2), 100); // out-of-range input stays readable
  assert.equal(percent(-0.5), 0);
});
