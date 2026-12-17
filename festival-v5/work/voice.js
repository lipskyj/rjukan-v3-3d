// ---- Natural spoken dialogue for the Rjukan winter festival ----
// Hebrew story recordings are bundled; the browser reads any remaining lines.
// Every line is captioned, so audio failure never blocks the game.
import { hebrewRecording } from './hebrew-narration.js';
//
// What this module does:
//   * voice-ready handling — voice lists load late (Chrome fires no reliable
//     event), so we re-check on "voiceschanged", on a short poll, and on the
//     player's first key press or click;
//   * quality first — each browser's voices are scored, and the natural /
//     neural / Google / premium ones always beat the old robotic defaults;
//   * natural prosody — game punctuation ("·", "✓", "↺", dashes) is turned
//     into real pauses and words before speaking;
//   * pacing — long lines are split at sentence ends into short utterances,
//     which also sidesteps the Chrome bug that cuts off long utterances;
//   * graceful fallback — an English voice is preferred, then local English, then
//     no voice set at all (the browser's default), and every engine call is
//     wrapped so a broken or missing engine never breaks gameplay.

const synth =
  typeof window !== "undefined" && "speechSynthesis" in window
    ? window.speechSynthesis
    : null;
const makeUtterance =
  typeof window !== "undefined" && "SpeechSynthesisUtterance" in window
    ? window.SpeechSynthesisUtterance
    : null;

const hebrew = typeof document !== 'undefined' && document.documentElement.lang === 'he';
const language = hebrew ? 'he-IL' : 'en-GB';
const matchesLanguage = v => (hebrew ? /^(he|iw)(?:[-_]|$)/i : /^en(?:[-_]|$)/i).test(v.lang);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

// Delivery per character. Pitch and rate stay close to human range: the old
// extreme settings (0.55 / 1.8) sounded like robots or chipmunks. `pick` just
// spreads characters across the best voices when several are on offer.
const cast = {
  Thor: { pitch: 0.88, rate: 0.95, pick: 0 }, // the mountain troll: deep, unhurried
  Astrid: { pitch: 1.04, rate: 0.99, pick: 1 },
  Eirik: { pitch: 0.92, rate: 0.95, pick: 2 },
  Liv: { pitch: 1.12, rate: 1.02, pick: 3 }, // the photographer, warm and brisk
  Lars: { pitch: 1.07, rate: 1.02, pick: 4 },
  Solveig: { pitch: 1.09, rate: 1.03, pick: 5 },
  Ingrid: { pitch: 1.06, rate: 1.0, pick: 6 }, // the journal voice
  Grocer: { pitch: 0.9, rate: 0.96, pick: 2 },
  Plumber: { pitch: 0.82, rate: 0.94, pick: 1 },
};
const narrator = { pitch: 1, rate: 0.98, pick: 0 };

function castMember(who) {
  const name = String(who || "").toLowerCase();
  for (const key of Object.keys(cast))
    if (name.includes(key.toLowerCase())) return cast[key];
  return narrator;
}

// --- Voice quality ranking ------------------------------------------------
// macOS ships joke voices, old Windows ships robotic SAPI ones, Chrome and
// Edge ship genuinely natural ones. Score them so the best always wins.
const NOVELTY =
  /whisper|bells|bubbles|zarvox|trinoid|albert|bad news|organ|cello|boing|bahh|deranged|hysterical|junior|kathy|ralph|princess|rocko|shelley|superstar|grandma|grandpa|sandy|flo|eddy|reed|good news|wobble|buzzer|jester|banshee|creature|wheezy/i;

function scoreVoice(v) {
  if (!v || !v.lang) return -1000;
  const lang = String(v.lang).toLowerCase().replace("_", "-");
  let s = 0;
  if (!matchesLanguage(v)) return -1000;
  if (hebrew) s += lang === 'he-il' ? 30 : 18;
  else if (lang === "en-gb") s += 30;
  else if (lang === "en-us") s += 26;
  else if (lang === "en" || lang.indexOf("en-") === 0) s += 18;
  else return -1000; // not English: kept only as a last-resort list
  const name = String(v.name || "");
  if (/natural|neural/i.test(name)) s += 60; // Edge "Online (Natural)" voices
  if (/google/i.test(name)) s += 40; // Chrome's Google voices
  if (/premium|enhanced|siri/i.test(name)) s += 30; // macOS quality voices
  if (/microsoft/i.test(name)) s += 8;
  if (/desktop/i.test(name)) s -= 15; // old robotic SAPI defaults
  if (/compact/i.test(name)) s -= 25;
  if (NOVELTY.test(name)) s -= 80;
  if (/espeak|piper|festival/i.test(String(v.voiceURI || "") + name)) s -= 40;
  return s;
}

let pool = []; // preferred-language voices, best first
let spare = []; // other voices, including lower-ranked matches

function rankAll(list) {
  const ranked = list
    .map((v) => ({ v, s: scoreVoice(v) }))
    .sort((a, b) => b.s - a.s);
  pool = ranked.filter((r) => r.s >= 0).map((r) => r.v);
  spare = ranked.filter((r) => r.s < 0).map((r) => r.v);
  // Share only the top tier between characters, so nobody is stuck with a
  // robotic voice while a natural one is free.
  if (pool.length > 1) {
    const best = scoreVoice(pool[0]);
    const top = pool.filter((v) => scoreVoice(v) >= best - 40);
    if (top.length) pool = top;
  }
}

function refresh() {
  if (!synth) return;
  const seen = new Set(),
    all = [];
  let available;
  try { available = synth.getVoices(); } catch { return; }
  for (const v of available || []) {
    if (!v || !v.lang) continue;
    const id = v.name + "/" + v.lang;
    if (seen.has(id)) continue;
    seen.add(id);
    all.push(v);
  }
  rankAll(all);
}

function pickVoice(n) {
  const list = pool.length ? pool : spare.filter(matchesLanguage);
  return list.length ? list[((n % list.length) + list.length) % list.length] : null;
}

if (synth) {
  synth.addEventListener?.('voiceschanged', refresh);
  let tries = 0;
  function load() {
    refresh();
    if (!pool.length && ++tries < 12) setTimeout(load, 250);
  }
  load();
  for (const event of ['keydown','pointerdown'])
    window.addEventListener?.(event, refresh, {capture:true, once:true});
}

// --- Clean text for natural prosody ----------------------------------------
// The game writes "·" between sentences, "✓" and "↺" after guesses, and wide
// spaces around key letters. None of that reads well aloud.
function spokenText(line) {
  return String(line)
    .replace(/<[^>]+>/g, " ") // stray markup, if a line ever carries it
    .replace(/[·•]/g, ", ") // separator dots become breath pauses
    .replace(/[—–]/g, ", ") // dashes become pauses, not "dash"
    .replace(/…/g, ", ")
    .replace(/✓/g, hebrew ? ". נכון." : ". That's right.")
    .replace(/↺/g, hebrew ? ". לא בדיוק." : ". Not quite, try again.")
    .replace(/([.!?])\s*,\s*/g, "$1 ") // a pause after a full stop reads oddly
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?;:])/g, "$1")
    .trim();
}

// --- Pacing: speak in short sentences --------------------------------------
// Short utterances pace the telling naturally and dodge Chrome cutting long
// utterances off after ~15 seconds.
function chunk(text, limit = 170) {
  const out = [];
  let cur = "";
  for (const word of text.split(" ")) {
    if (cur && cur.length + word.length + 1 > limit) {
      out.push(cur);
      cur = "";
    }
    cur += (cur ? " " : "") + word;
    if (cur.length > 60 && /[.!?]$/.test(word)) {
      out.push(cur);
      cur = "";
    }
  }
  if (cur) out.push(cur);
  return out.length ? out : [text];
}

// --- Speaking ----------------------------------------------------------------
let token = 0; // each new line invalidates everything spoken before it
let talking;
let recording;

function stopSpeech() {
  token++;
  recording?.pause();
  recording = null;
  talking?.(false);
  talking = null;
  try { if (synth?.speaking || synth?.pending) synth.cancel(); } catch (e) {}
}

function speakLine(who, line, onTalking) {
  if (line == null) return;
  let text = "",
    part = narrator,
    parts = [];
  try {
    text = spokenText(line);
    part = castMember(who);
    parts = chunk(text);
  } catch (e) {
    return; // a line we cannot read aloud is just a line of text on screen
  }
  if (!parts[0]) return;

  const busy = !!(synth?.speaking || synth?.pending);
  stopSpeech();
  talking = onTalking;
  const id = token;
  // Long instructive passages get a touch more room to breathe.
  const rate = part.rate * (parts.length > 3 ? 0.96 : 1);

  const speakNext = (i, localOnly = false) => {
    if (id !== token) return;
    if (i >= parts.length) return;
    let done = false;
    const advance = () => {
      if (done) return;
      done = true;
      if (id !== token) return;
      onTalking?.(false);
      if (i + 1 < parts.length) setTimeout(() => speakNext(i + 1), 120);
    };
    let u;
    try {
      u = new makeUtterance(parts[i]);
      const voice = localOnly ? [...pool, ...spare].find(v => v.localService && matchesLanguage(v)) : pickVoice(part.pick);
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang || language;
      } else u.lang = language; // let the browser pick its own default
      // Neural voices already provide natural intonation. Don't pitch-shift them.
      u.pitch = /natural|neural|premium|enhanced/i.test(voice?.name) ? 1 : clamp(part.pitch, .88, 1.1);
      u.rate = clamp(rate, 0.1, 3);
      u.volume = 0.95;
    } catch (e) {
      advance();
      return;
    }
    u.onstart = () => { if (id === token) onTalking?.(true); };
    u.onend = advance;
    u.onerror = event => {
      if (id !== token || done) return;
      onTalking?.(false);
      if (!localOnly && ['network','voice-unavailable','synthesis-failed'].includes(event.error)) {
        done = true;
        speakNext(i, true);
      } else advance();
    };
    try {
      synth.speak(u);
    } catch (e) {
      advance();
      return;
    }
    // If the engine silently refuses (missing voice, dead driver), keep the
    // story moving instead of hanging on this line.
    setTimeout(() => {
      if (id === token && !done) {
        let idle = false;
        try { idle = !synth.speaking && !synth.pending; } catch (e) { idle = false; }
        if (idle) {
          try { synth.cancel(); } catch (e) {}
          advance();
        }
      }
    }, 2000);
  };

  const speakWithBrowser = () => {
    if (!synth || !makeUtterance || id !== token) return;
    // Chrome needs a short gap after cancelling an utterance.
    if (busy) setTimeout(() => speakNext(0), 70);
    else speakNext(0);
  };

  const src = hebrew && hebrewRecording(who, line);
  if (!src || typeof Audio === 'undefined') return speakWithBrowser();
  const audio = recording = new Audio(src);
  audio.volume = 0.95;
  audio.onplaying = () => { if (recording === audio) onTalking?.(true); };
  audio.onended = () => {
    if (recording !== audio) return;
    recording = null;
    onTalking?.(false);
  };
  const fallback = () => {
    if (recording !== audio) return;
    recording = null;
    audio.pause();
    onTalking?.(false);
    speakWithBrowser();
  };
  audio.onerror = fallback;
  audio.play().catch(fallback);
}

const speechAvailable = () => !!synth && !!makeUtterance;
const hasEnglishVoice = () => !hebrew && pool.length > 0;

// Internal helpers, for tests only. Not part of the game's runtime API.
const __test = {
  spokenText,
  chunk,
  scoreVoice,
  castMember,
  pickVoice,
  pool: () => pool,
  spare: () => spare,
  setVoices: (list) => {
    // No engine (Node tests): rank a plain array in-process.
    if (!synth) rankAll(list);
  },
};

export { speakLine, stopSpeech, speechAvailable, hasEnglishVoice, __test };
