const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const { buildSync } = require('esbuild');

function load(lang, rejectPlayback = false) {
  const played = [], spoken = [];
  class Audio {
    constructor(src) { this.src = src; }
    play() {
      played.push(this);
      if (rejectPlayback) return Promise.reject(new Error('Playback blocked'));
      this.onplaying();
      return Promise.resolve();
    }
    pause() { this.paused = true; }
  }
  const sandbox = {
    module: { exports: {} }, Audio, document: { documentElement: { lang } },
    setTimeout() {},
    window: {
      speechSynthesis: { getVoices: () => [], speak: u => spoken.push(u) },
      SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    },
  };
  const { outputFiles: [bundle] } = buildSync({
    stdin: { contents: 'export * from "./voice.js"; export {localize} from "./locale.js";', resolveDir: __dirname },
    bundle: true, format: 'cjs', write: false,
    define: { __HEBREW_NARRATION__: JSON.stringify({ opening: 'opening-audio', introduction: 'intro-audio', return: 'sign-audio' }) },
  });
  vm.runInNewContext(bundle.text, sandbox);
  return { ...sandbox.module.exports, played, spoken };
}

const tale = require('./festival.json');

test('Thor uses the recording for localized story lines and stops it when interrupted', () => {
  const { speakLine, stopSpeech, localize, played, spoken } = load('he');
  const talking = [];
  speakLine('Thor', localize(tale.opening), active => talking.push(active));
  assert.equal(played[0].src, 'opening-audio');
  assert.deepEqual(talking, [true]);
  speakLine('Thor, the mountain troll', localize(tale.introduction));
  assert.deepEqual(talking, [true, false]);
  assert.equal(played[0].paused, true);
  assert.equal(played[1].src, 'intro-audio');
  speakLine('Thor', localize(tale.ideas[0][1]));
  assert.equal(played[2].src, 'sign-audio');
  stopSpeech();
  assert.equal(played[2].paused, true);
  assert.equal(spoken.length, 0);
});

test('browser speech handles dynamic lines, blocked playback, and English', async () => {
  const he = load('he', true);
  he.speakLine('Thor', he.localize(tale.opening));
  await Promise.resolve();
  assert.equal(he.spoken[0].lang, 'he-IL');
  he.speakLine('Thor', 'הדיאלוג הבא תלוי בתשובה שלכם.');
  assert.equal(he.spoken[1].text, 'הדיאלוג הבא תלוי בתשובה שלכם.');
  const en = load('en');
  en.speakLine('Thor', en.localize(tale.opening));
  assert.equal(en.played.length, 0);
  assert.equal(en.spoken[0].lang, 'en-GB');
});
