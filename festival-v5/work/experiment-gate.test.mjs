// Experiment gates — priority 2 checks for the lantern bench and the light stand.
// game.js is a browser ES module (Three.js + DOM), so these tests extract the two
// guarded functions and the reading model straight from the bundle source and run
// them against small stubs. Run with:  node --test experiment-gate.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./game.js', import.meta.url), 'utf8');
const lightData = JSON.parse(readFileSync(new URL('./light.json', import.meta.url), 'utf8'));

// Pull a function declaration out of the bundle by brace matching, skipping string
// literals and comments so braces or apostrophes inside dialogue text cannot break
// the scan. `after` disambiguates repeated names elsewhere in the bundle.
function extract(name, after = 0) {
  const start = source.indexOf('function ' + name + '(', after);
  assert.ok(start >= 0, 'function ' + name + ' not found in game.js');
  const open = source.indexOf('{', start);
  let depth = 0, i = open, quote = null;
  while (i < source.length) {
    const c = source[i], d = source[i + 1];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
    } else if (c === '/' && d === '/') {
      while (i < source.length && source[i] !== '\n') i++;
    } else if (c === '/' && d === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i++;
    } else if (c === "'" || c === '"' || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && !--depth) return source.slice(start, i + 1);
    i++;
  }
  throw new Error('unbalanced braces while extracting ' + name);
}

// Evaluate an extracted function with the closed-over names supplied as parameters.
function bind(name, env, after = 0) {
  const names = Object.keys(env);
  return new Function(...names, extract(name, after) + '\nreturn ' + name + ';')(
    ...names.map((k) => env[k]),
  );
}

const covers = [
  { name: 'Solveig’s stone', maker: 'Solveig', reading: '0', line: 'Stone blocks the candle.' },
  { name: 'Cloudy ice', maker: 'Lars', reading: '43', line: 'Cloudy ice softens the light.' },
  { name: 'Clear ice', maker: 'Ingrid', reading: '86', line: 'Clear ice passes the light.' },
];

// --- Lantern bench: Z cannot test or log a shell reading before the prediction ---
test('Z returns to the prediction prompt and does not test before the shell guess', () => {
  const events = [];
  const f = { cover: 0, seen: [] }; // fresh bench state: no shell prediction yet
  const cycle = bind('cycle', {
    world: { need: () => [] },
    f,
    covers,
    tableAction: () => events.push(['prompt']),
    log: (...a) => events.push(['log', ...a]),
    speak: (...a) => events.push(['speak', ...a]),
  });
  cycle();
  assert.ok(events.some((e) => e[0] === 'prompt'), 'no prediction prompt was opened');
  assert.equal(f.cover, 0, 'the candle moved to a new shell before the prediction');
  assert.deepEqual(f.seen, [], 'a shell was counted as seen before the prediction');
  assert.ok(!events.some((e) => e[0] === 'log' && e[1] === 'candle'), 'a candle reading was logged before the prediction');
  assert.ok(!events.some((e) => e[0] === 'speak'), 'a reading was spoken before the prediction');
});

test('Z cycles shells, logs readings and reveals the summary only after the guess', () => {
  const events = [];
  const f = { cover: 0, seen: [], guess: { shell: 2 } };
  const cycle = bind('cycle', {
    world: { need: () => [] },
    f,
    covers,
    tableAction: () => events.push(['prompt']),
    log: (...a) => events.push(['log', ...a]),
    speak: (...a) => events.push(['speak', ...a]),
  });
  cycle();
  assert.equal(f.cover, 1);
  assert.deepEqual(f.seen, [1]);
  assert.ok(events.some((e) => e[0] === 'log' && e[1] === 'candle' && e[2].cover === 1 && e[2].reading === '43'));
  cycle(); // third shell: last unseen reading
  assert.ok(events.some((e) => e[0] === 'log' && e[1] === 'candle' && e[2].cover === 2 && e[2].reading === '86'));
  cycle(); // back to the first shell: all three readings logged, summary may fire
  assert.ok(events.some((e) => e[0] === 'log' && e[1] === 'shells'), 'the three-shells event never fired');
  assert.ok(events.some((e) => e[0] === 'speak' && String(e[2]).includes('86')), 'the comparison summary never quoted the readings');
});

// --- Light stand: covered lamp blocks contradictory transmission predictions ---
function standHarness() {
  const events = [], pages = [], placed = [];
  let replies = [];
  const w = { covered: false, guess: {}, stand: [], aside: false, pair: null };
  const worldData = {
    outcomes: lightData.outcomes,
    rules: lightData.rules,
  };
  const rule = (o) => ({ ...worldData.rules[o.tag], ...(o.rule || {}) });
  const the = (o) => 'the ' + o.name;
  const festival = {
    page: (title, body) => {
      pages.push(body);
      replies.length = 0; // keep the same array so the harness reference stays valid
    },
    reply: (label, fn) => replies.push([label, fn]),
  };
  // Anchor past the study section's own choose() to the light stand's choose().
  const standAnchor = source.indexOf('The stand: guess first, then the rule table answers.');
  assert.ok(standAnchor >= 0, 'the light stand section was not found in game.js');
  const choose = bind('choose', {
    w,
    festival,
    worldData,
    rule,
    the,
    challenge: { charge: () => 0 },
    patrol: { event: (...a) => events.push(['event', ...a]) },
    place: (o, add, note) => placed.push([o.id, add, note]),
    mark: () => '   marked',
    menu: () => events.push(['menu']),
    cover: () => events.push(['cover']),
  }, standAnchor);
  return { w, pages, replies, placed, events, choose, clickAll: () => replies.forEach(([, fn]) => fn()) };
}

test('a covered lamp does not score a transmission prediction with a dark screen', () => {
  const h = standHarness();
  h.w.covered = true;
  h.choose({ id: 'jar', tag: 'clear', name: 'glass jar' }, false);
  assert.ok(
    h.pages.some((p) => /lamp is covered/.test(p) && /Uncover/.test(p)),
    'the covered-lamp page did not ask for a lit baseline',
  );
  assert.ok(h.replies.some(([label]) => /uncover/i.test(label)), 'no uncover control was offered');
  h.clickAll(); // even if every offered control is pressed, nothing is scored or placed
  assert.ok(!h.events.some((e) => e[0] === 'event' && e[1] === 'stand.predict'), 'a stand prediction was scored while the lamp was covered');
  assert.equal(h.placed.length, 0, 'an ordinary object was placed in the beam while the lamp was covered');
});

test('a covered lamp still accepts a source prediction, which is its own lit baseline', () => {
  const h = standHarness();
  h.w.covered = true;
  h.choose({ id: 'candle', tag: 'source', name: 'candle' }, false);
  assert.ok(h.pages.some((p) => /Before it goes in the beam/.test(p)), 'the source prediction was not offered');
  h.replies[0][1](); // “It makes its own light.” is the first outcome in light.json
  const scored = h.events.filter((e) => e[0] === 'event' && e[1] === 'stand.predict');
  assert.equal(scored.length, 1);
  assert.equal(scored[0][2].object, 'candle');
  assert.equal(scored[0][2].right, true, 'the source answer should score as right even while covered');
  assert.equal(h.placed.length, 1);
});

test('an uncovered lamp keeps the ordinary transmission prediction and scoring', () => {
  const h = standHarness();
  h.choose({ id: 'jar', tag: 'clear', name: 'glass jar' }, false);
  assert.ok(h.pages.some((p) => /Before it goes in the beam/.test(p)));
  h.replies[2][1](); // “It lets nearly all the light through.” matches the clear tag
  const scored = h.events.filter((e) => e[0] === 'event' && e[1] === 'stand.predict');
  assert.equal(scored.length, 1);
  assert.equal(scored[0][2].right, true);
  assert.equal(h.placed.length, 1);
});

test('free re-tests of an already-predicted object stay available while the lamp is covered', () => {
  const h = standHarness();
  h.w.covered = true;
  h.w.guess.jar = 'clear';
  h.choose({ id: 'jar', tag: 'clear', name: 'glass jar' }, false);
  assert.deepEqual(h.placed, [['jar', false, '']], 'the covered free re-test no longer places the object');
  assert.ok(!h.events.some((e) => e[0] === 'event' && e[1] === 'stand.predict'), 'a free re-test was scored a second time');
});

// --- Science check: the screen model behind the gate, using the real light.json rules ---
test('the reading model shows why covered-lamp transmission results would be contradictory', () => {
  const w = { covered: false, aside: false, stand: ['jar'] };
  const objects = { jar: { id: 'jar', tag: 'clear', name: 'glass jar' }, candle: { id: 'candle', tag: 'source', name: 'candle' } };
  const rule = (o) => ({ ...lightData.rules[o.tag], ...(o.rule || {}) });
  const has = () => true; // a light is present at the stand; only the cover varies here
  const lampOn = () => !w.covered && (has('candle') || has('lamp'));
  const reading = bind('reading', {
    w,
    by: (id) => objects[id],
    lampOn,
    rule,
    max: Math.max,
    min: Math.min,
  });
  w.covered = true;
  assert.equal(reading().screen, 0, 'a clear object cannot pass light with the lamp covered');
  assert.equal(reading([objects.candle]).screen, 100, 'a source keeps its own screen light with the lamp covered');
  w.covered = false;
  assert.equal(reading().screen, 86, 'an uncovered lamp with clear glass should read 86');
  assert.equal(reading([objects.candle]).back, 0);
});
