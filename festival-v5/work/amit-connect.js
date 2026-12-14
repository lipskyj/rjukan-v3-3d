/*DEVKIT:START*/
window.RV_BUILD = "b4"; window.RV_TITLE = "Rjukan · Winter Festival"; window.RV_LINK = ""; window.RV_FIXED = {};
(function () {
  var G = function () { return window.RJ_API };
  var SCREENS = { "": "1", festival: "2", map: "10", experiment: "11", field: "11", lift: "12", dialogue: "3", handbook: "4", tools: "4", board: "5", display: "5", work: "6", repair: "7", patrol: "8" };
  var LETTER = function (el) { var t = el.tagName; return t === "IMG" || t === "VIDEO" || t === "AUDIO" ? "M" : t === "A" ? "Z" : "B" };
  // Codes for generated controls: screen number + letter + position, recomputed as panels change.
  function code() {
    var hud = document.getElementById("hud"), panel = document.getElementById("panel");
    if (!hud || !panel) return;
    hud.setAttribute("data-rv-screen", "1"); hud.setAttribute("data-rv-title", "Town (HUD)");
    var m = (G() && G().modal) || "", n = m ? SCREENS[m] || "9" : "0";
    panel.setAttribute("data-rv-screen", n); panel.setAttribute("data-rv-title", m || "panel");
    var count = {};
    panel.querySelectorAll("button,a[href],input,select,textarea,img,video,audio,[role=button]").forEach(function (el) {
      var L = LETTER(el); count[L] = (count[L] || 0) + 1; el.setAttribute("data-rv", n + L + count[L]);
    });
    var h = {};
    hud.querySelectorAll("button,a[href],input,select,textarea,img,video,audio,[role=button]").forEach(function (el) {
      if (panel.contains(el)) return;
      var L = LETTER(el); h[L] = (h[L] || 0) + 1; el.setAttribute("data-rv", "1" + L + h[L]);
    });
    // The light bench (#work) and anything else outside the HUD: screen 6.
    var w = document.getElementById("work"); if (w) { w.setAttribute("data-rv-screen", "6"); w.setAttribute("data-rv-title", "Light bench") }
    var o = {};
    document.querySelectorAll("button,a[href],input,select,textarea,img,video,audio,[role=button]").forEach(function (el) {
      if (hud.contains(el) || el.closest("#amit-dev") || el.id === "amit-dev-entry") return;
      var L = LETTER(el); o[L] = (o[L] || 0) + 1; el.setAttribute("data-rv", "6" + L + o[L]);
    });
  }
  var busy = false;
  new MutationObserver(function () { if (busy) return; busy = true; requestAnimationFrame(function () { code(); busy = false }) })
    .observe(document.documentElement, { childList: true, subtree: true });
  code();

  var frames = function (k) { return new Promise(function (r) { var i = 0; (function f() { ++i >= (k || 4) ? r() : requestAnimationFrame(f) })() }) };
  var api = function () { return new Promise(function (r) { (function w() { window.RJ_API ? r(G()) : setTimeout(w, 50) })() }) };
  function base(a) { var f = a.state.festival; f.started = true; f.idea = f.idea || "Could we send sunshine through a pipe?"; return f }
  function torch(a) { var k = a.state.kit; if (k.bag.indexOf("torch") < 0) k.bag.push("torch"); k.torch = true }
  function clamp(a) { var k = a.state.kit; if (k.bag.indexOf("clamp") < 0) k.bag.push("clamp") }
  function ideas(a) { var c = a.state.challenge; c.started = true; for (var k in c.ideas) { c.ideas[k].ready = true; c.ideas[k].passed = true } }
  function bring(a, more) { ['candle', 'stone', 'cloudy'].concat(more || []).forEach(function (id) { a.world.give(id) }) }
  function aligned(a) { for (var i = 0; i < 3; i++) a.levels[i] = a.correct[i] }
  function at(a, u, v, turn, tilt) { a.close(); a.go(u, v, turn, tilt); return frames(6) }

  DEV.scenes([
    { code: "1", title: "Opening · town square", prepare: api, go: function () { var a = G(); return at(a, 0, 10, 0, -.05) } },
    { code: "2", title: "Thor's question", prepare: api, go: function () { var a = G(); return at(a, 0, 10, 0, -.05).then(function () { a.press("KeyI"); return frames(3) }) } },
    { code: "3", title: "Grocer's pipe (torch lit)", prepare: function () { return api().then(function (a) { base(a); torch(a) }) },
      go: function () { var a = G(); return at(a, -4.8, -1.8, -.06, -.4) } },
    { code: "4", title: "Lantern bench (ice saved)", prepare: function () { return api().then(function (a) { var f = base(a); torch(a); clamp(a); bring(a); f.pipe = 2; f.ice = true }) },
      go: function () { var a = G(); return at(a, 3.95, 7.55, 0, -.31) } },
    { code: "5", title: "Ridge mirrors (3 ideas known)", prepare: function () { return api().then(function (a) { base(a); ideas(a) }) },
      go: function () { var a = G(); return at(a, 0, -64, Math.PI, .2) } },
    { code: "6", title: "Square · sunlight photo", prepare: function () { return api().then(function (a) { base(a); ideas(a); aligned(a); if (!a.litUp) { a.go(0, -64); a.press("KeyC"); var b = [].find.call(document.querySelectorAll("#panel button"), function (b) { return /motors follow/.test(b.innerText) }); b && b.click() } a.close() }) },
      go: function () { var a = G(); return at(a, 0, 6.5, 0, -.1) } },
    { code: "8", title: "Valley map", prepare: api, go: function () { var a = G(); return at(a, 0, 10, 0, -.05).then(function () { a.press("KeyO"); return frames(3) }) } },
    { code: "9", title: "Krossobanen · base station", prepare: function () { return api().then(function (a) { base(a) }) }, go: function () { var a = G(); return at(a, -10, -19.3, 0, 0) } },
    { code: "10", title: "Solveig · shadow clock (south ridge)", prepare: function () { return api().then(function (a) { base(a) }) }, go: function () { var a = G(); return at(a, -1.5, 39.6, Math.PI, -.2) } },
    { code: "11", title: "Lars · ice lantern (east bank)", prepare: function () { return api().then(function (a) { base(a) }) }, go: function () { var a = G(); return at(a, 11, -20.2, 0, -.2) } },
    { code: "12", title: "Vemork overlook", prepare: function () { return api().then(function (a) { base(a) }) }, go: function () { var a = G(); return at(a, -14, -19.4, -1.2, .1) } },
    { code: "13", title: "Tell Thor an idea (generator tested)", prepare: function () { return api().then(function (a) { base(a); a.close(); a.go(-4.2, 4.15); if (!a.state.challenge.ideas.source.ready) a.press("KeyC"); a.close() }) }, go: function () { var a = G(); return at(a, 0, 10, 0, -.05).then(function () { a.press("KeyI"); return frames(3) }) } },
    { code: "14", title: "Light test stand (things brought)", prepare: function () { return api().then(function (a) { base(a); bring(a, ['jar', 'reflector']) }) }, go: function () { var a = G(); return at(a, 3.9, 2.4, Math.PI, -.3) } },
    { code: "15", title: "What have I shown (evidence page)", prepare: function () { return api().then(function (a) { base(a) }) }, go: function () { var a = G(); return at(a, 0, 10, 0, -.05).then(function () { a.mastery.view(); return frames(3) }) } },
    { code: "7", title: "Reflection with Thor", prepare: function () { return DEV.jump("6").then(function () { var a = G(); if (!a.done) { a.go(0, 5); a.press("KeyE") } return frames(3) }) },
      go: function () { var a = G(); return frames(2).then(function () { if (a.modal !== "festival") a.press("KeyI") }) } }
  ]);

  var tap = function (re) { var b = [].find.call(document.querySelectorAll("#panel button"), function (b) { return re.test(b.innerText) && b.offsetWidth }); if (b) b.click(); return !!b };
  // Each fill acts only where its task is, through the same keys and buttons a player uses.
  var d = function (a, u, v) { return Math.hypot(a.pos[0] - u, a.pos[1] - v) };
  DEV.fill("2Q1", function () { var a = G(), f = a.state.festival; if (f.idea) return; if (a.modal !== "festival") a.press("KeyI"); tap(/I have an idea/); tap(/through a pipe/) }, "Thor: give an idea");
  DEV.fill("3Q1", function () { var a = G(), f = a.state.festival; if (d(a, -4.8, -1.8) > 3 || f.pipe >= 2) return; for (var n = 0; n < 4 && f.pipe < 2; n++) { if (a.modal !== "festival") a.press("KeyC"); tap(/All of it/) || tap(/Some light/) } }, "Pipe: predict + test twice");
  DEV.fill("4Q1", function () {
    var a = G(), f = a.state.festival; if (d(a, 3.95, 5.55) > 3.05) return;
    if (!f.guess || f.guess.shell == null) { a.press("KeyC"); tap(/^Clear ice$/); a.close() }
    [["steps", 2, /bakery steps/], ["faces", 1, /portrait bench/]].forEach(function (t) {
      if (f[t[0]]) return; for (var n = 0; n < 3 && f.cover !== t[1]; n++) a.press("KeyZ");
      a.press("KeyC"); tap(t[2]); a.close() }) }, "Lanterns: guess, steps + faces");
  DEV.fill("5Q1", function () { var a = G(); if (a.litUp || a.pos[1] > -55) return; for (var i = 0; i < 3; i++) { a.go((i - 1) * 6, -66); for (var n = 0; n < 3 && a.levels[i] !== a.correct[i]; n++) a.press("KeyE"); a.close() } a.go(0, -64); a.press("KeyC"); tap(/motors follow/) }, "Mirrors aligned + tracking on");
  DEV.fill("6Q1", function () { var a = G(); if (!a.litUp || a.done || d(a, 0, 5) > 4) return; a.go(0, 5); a.press("KeyE") }, "Stand in the sun (photo)");
  var trial = function (id, u, v, word) { return function () {
    var a = G(), e = a.state.valley.experiments[id]; if (d(a, u, v) > 3 || (e && e.won)) return;
    if (a.modal !== "experiment" && a.modal !== "field") a.press("KeyE"); tap(word);
    var sl = document.getElementById("fieldSlider"); if (!sl) return;
    for (var n = 0; n <= 100 && !a.state.valley.experiments[id].won; n++) { sl.value = n; sl.oninput(); tap(/Test with/) } } };
  DEV.fill("10Q1", trial("solveig", -1.5, 41, /farther/), "Solveig: shadow reaches the peg");
  DEV.fill("11Q1", trial("lars", 11, -21.5, /thicker/), "Lars: light reaches the peg");
  DEV.fill("9Q1", function () { var a = G(); if (d(a, -10, -20.5) > 3 || a.modal) return; a.press("KeyE") }, "Board Krossobanen (press Space in the sun)");
  DEV.fill("12Q1", function () { var a = G(); if (d(a, -14, -19) > 3 || a.state.valley.found.power) return; a.press("KeyE") }, "Read the Vemork overlook");
  DEV.fill("13Q1", function () {
    var a = G(), c = a.state.challenge, right = { source: /The candle makes light/, straight: /Light travels straight, and/, material: /It blocks the light/ };
    for (var k in right) { if (!c.ideas[k].ready || c.ideas[k].passed) continue; a.close(); a.press("KeyI"); tap(/I can explain idea/); tap(right.source) || tap(right.straight) || tap(right.material); a.close() } }, "Tell Thor every idea that is ready");
  DEV.fill("14Q1", function () { var a = G(); if (d(a, 3.9, 3.6) > 2.3 || a.state.pack.tested.jar) return; if (a.modal !== "festival") a.press("KeyC"); tap(/Test the glass jar/); tap(/nearly all the light through/) }, "Light stand: guess and test the jar");
  DEV.fill("7Q1", function () { var a = G(), f = a.state.festival; if (!a.done || f.reflection) return; if (a.modal !== "festival") a.press("KeyI"); tap(/What happened to my first idea|What do you remember/); tap(/follow the sun|need to turn/) }, "Reflection answer");
  DEV.state(function () { var a = G(); if (!a) return {}; var f = a.state.festival; return { pos: a.pos.map(function (n) { return +n.toFixed(1) }), modal: a.modal, idea: f.idea, pipe: f.pipe, ice: f.ice, steps: f.steps, faces: f.faces, guess: f.guess, valley: a.state.valley && a.state.valley.found, challenge: (function (c) { return { left: Math.round(c.left), ideas: c.ideas, hints: c.hints, extensions: c.extensions, bonus: c.bonus, won: c.won } })(a.state.challenge), levels: a.levels.slice(), litUp: a.litUp, done: a.done, reflection: f.reflection, mastery: a.state.mastery && a.state.mastery.score, pack: (function (p) { return { held: p.held, square: p.square, stand: p.stand, tested: p.tested } })(a.state.pack) } });
})();
/*DEVKIT:END*/
