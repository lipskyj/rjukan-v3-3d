import test from 'node:test';
import assert from 'node:assert/strict';
import { chargeAnswers, revealAnswer } from './assessment.mjs';

test('right answers cost nothing and each wrong answer costs ten seconds', () => {
  const clock = { left: 60, misses: 0, won: null };
  assert.equal(chargeAnswers(clock, [true]), 0);
  assert.equal(chargeAnswers(clock, [true, false]), 10);
  assert.equal(chargeAnswers(clock, [false, false]), 20);
  assert.deepEqual(clock, { left: 30, misses: 3, won: null });
});

test('loss stops at zero and the finished clock stays fixed', () => {
  const clock = { left: 2.5, misses: 0, won: null };
  assert.equal(chargeAnswers(clock, [false]), 3);
  assert.equal(clock.left, 0);
  clock.won = 0;
  assert.equal(chargeAnswers(clock, [false]), 0);
  assert.equal(clock.left, 0);
});

test('corrective feedback names the chosen and correct answers', () => {
  const text = revealAnswer('Clear.', 'Cloudy.', false, 10);
  assert.match(text, /You chose: Clear\. Correct answer: Cloudy\./);
  assert.match(text, /−10 seconds/);
  assert.doesNotMatch(revealAnswer('Cloudy.', 'Cloudy.', true, 0), /seconds/);
});
