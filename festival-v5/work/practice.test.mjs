import test from 'node:test';
import assert from 'node:assert/strict';
import { practiceBonus } from './practice.mjs';

test('distinct trials, not clicks, can earn daylight; award cap survives saves', () => {
  const c = {};
  const run = (value, roll = 0) => practiceBonus(c, {action:'test', site:'lars', value}, () => roll);
  assert.equal(run(10, .5), 0);
  assert.equal(run(11), 0);
  assert.equal(run(20), 15);
  assert.equal(run(30), 15);
  assert.equal(run(40), 15);
  assert.equal(practiceBonus(structuredClone(c), {action:'compare',site:'cover'}, () => 0), 0);
});
test('a pair earns at most one draw and the finale ends rewards', () => {
  const c = {};
  const run = row => practiceBonus(c, row, () => 0);
  assert.equal(run({action:'stand.test',object:'jar',behind:'ice'}), 0);
  assert.equal(run({action:'stand.combine',pair:'ice+jar'}), 15);
  assert.equal(run({action:'challenge.hint'}), 0);
  c.won = 0;
  assert.equal(run({action:'festival.pipe',setting:0}), 0);
});
