// Tests for voice.js (spoken dialogue). Run: node voicetest.cjs
// No browser needed: the module degrades to a quiet no-op without an engine,
// and its ranking, text-cleaning and pacing helpers are exercised directly.
const ok = [];
const check = (name, cond, extra) =>
  ok.push([!!cond, name + (extra ? " — " + extra : "")]);

(async () => {
  const { speakLine, stopSpeech, speechAvailable, __test } = await import(
    "./voice.js"
  );

  // 1. Without an engine nothing may throw.
  check("no engine: speechAvailable is false", speechAvailable() === false);
  let threw = false;
  try {
    speakLine("Thor", "Hello");
    stopSpeech();
    speakLine("Thor", null);
  } catch (e) {
    threw = true;
  }
  check("no engine: speak/stop never throw", !threw);

  // 2. Clean dialogue: game punctuation becomes natural speech.
  const t = __test.spokenText;
  check(
    "separator dots become pauses",
    t("Far end 81   ·   crack 18!") === "Far end 81, crack 18!",
    JSON.stringify(t("Far end 81   ·   crack 18!")),
  );
  check(
    "tick becomes praise",
    t("You guessed stone ✓").includes("That's right."),
    JSON.stringify(t("You guessed stone ✓")),
  );
  check(
    "return arrow becomes retry",
    t("You guessed stone ↺").includes("Not quite, try again."),
    JSON.stringify(t("You guessed stone ↺")),
  );
  check(
    "dashes and markup are cleaned",
    t("<b>The light—soft</b> … over the square") ===
      "The light, soft, over the square",
    JSON.stringify(t("<b>The light—soft</b> … over the square")),
  );
  check(
    "wide spacing collapses",
    !/\s{2,}/.test(t("Water’s running.   ·   Here, take the ice.")),
  );
  check("plain text passes through", t("Hello there.") === "Hello there.");
  check(
    "no pause comma after a full stop",
    !t("Crack 18!   ·   You guessed: stone ✓").includes("!,"),
    JSON.stringify(t("Crack 18!   ·   You guessed: stone ✓")),
  );

  // 3. Pacing: sentence-length utterances.
  const c = __test.chunk;
  check("short line is one utterance", c("Hello there.").length === 1);
  const long =
    "Three mirrors on the north ridge brought sunlight to the square. Their motors follow the sun across the sky. What changed your mind, or made you more sure? The valley waited all winter for this light.";
  const parts = c(long);
  check("long line is split by sentences", parts.length >= 3, parts.length);
  check(
    "every utterance is comfortably short",
    parts.every((p) => p.length <= 170),
  );
  check(
    "split points keep the punctuation",
    parts.every((p) => p === long.slice(0, 0) || !/^[a-z]/.test(p)),
  );
  check("no words are lost", parts.join(" ").replace(/\s+/g, " ") === long.replace(/\s+/g, " "));

  // 4. Voice ranking: natural English voices first, robotic and joke ones last.
  const s = __test.scoreVoice;
  const natural = { lang: "en-GB", name: "Microsoft Sonia Online (Natural) - English (United Kingdom)" };
  const google = { lang: "en-US", name: "Google UK English Female" };
  const siri = { lang: "en-GB", name: "Siri (Enhanced)" };
  const desktop = { lang: "en-US", name: "Microsoft David Desktop" };
  const novelty = { lang: "en-US", name: "Zarvox" };
  const foreign = { lang: "no-NO", name: "Norsk" };
  check("natural voice outranks Google", s(natural) > s(google));
  check("Google outranks old desktop default", s(google) > s(desktop));
  check("desktop outranks novelty voice", s(desktop) > s(novelty));
  check("every English voice outranks foreign", s(novelty) > s(foreign));
  check("non-English is last resort only", s(foreign) < 0);
  check("voice with no lang is rejected", s({ name: "x" }) <= s(foreign));

  // 5. Ranking and character spread without a live engine.
  __test.setVoices([foreign, novelty, desktop, google, natural, siri]);
  const pool = __test.pool();
  check("pool holds only English voices", pool.every((v) => /^en/i.test(v.lang)));
  check("best voice comes first", pool[0] === natural);
  check(
    "only the top tier is shared with characters",
    pool.every((v) => s(v) >= s(natural) - 40),
  );
  check("robotic and joke voices stay out of the pool", !pool.includes(desktop) && !pool.includes(novelty));
  check("foreign voices kept as fallback", __test.spare().includes(foreign));
  const picks = [0, 1, 2, 3, 4, 5, 6].map((n) => __test.pickVoice(n));
  check("characters get distinct top voices", new Set(picks).size > 1);

  // 6. Character delivery.
  const m = __test.castMember;
  check("'Thor, the mountain troll' reads as Thor", m("Thor, the mountain troll") === m("Thor"));
  check("'The plumber' has a profile", m("The plumber").pitch < 1);
  check(
    "unknown speaker falls back to the narrator",
    m("Ski lift").rate === 0.98 && m("Ski lift").pitch === 1,
  );
  check("Thor sounds deep and unhurried", m("Thor").pitch < 0.9 && m("Thor").rate < 1);
  check(
    "nobody sounds like a chipmunk anymore",
    Object.values(m("Lars")).length && m("Solveig").pitch <= 1.3 && m("Solveig").rate <= 1.1,
  );

  const failed = ok.filter(([pass]) => !pass);
  for (const [pass, name] of ok)
    console.log((pass ? "ok  " : "FAIL") + "  " + name);
  console.log(
    `\n${ok.length - failed.length}/${ok.length} voice tests passed` +
      (failed.length ? " — FAILURES: " + failed.map((f) => f[1]).join("; ") : ""),
  );
  process.exit(failed.length ? 1 : 0);
})();
