// Bayesian knowledge tracing for the Rjukan Festival mastery model.
//
// What this is
//   A small, standard BKT (Corbett and Anderson style) that runs next to the
//   transparent points in game.js. Each competency carries four assumptions:
//     pInit    probability the student already knew it before the first answer
//     pTransit probability a student who does not know it comes to know it
//              between two answers
//     pSlip    probability a student who knows it gives a wrong answer
//     pGuess   probability a student who does not know it gives a right answer
//   Each checked answer updates P(knows it) with Bayes' rule and then applies
//   the learning step:
//     P(L|answer) = P(answer|L) * P(L) / P(answer)
//     L' = P(L|answer) + (1 - P(L|answer)) * pTransit
//
// What counts as an answer
//   Only actions whose outcome the game can check:
//     - a prediction at a station or at the light stand, checked against the result
//     - an explanation to Thor (challenge.idea is only logged when Thor accepts it,
//       challenge.miss when he does not)
//     - a revision milestone: a wrong guess followed by a right one on the same idea
//     - the mirror tries closing in on the target, or not
//   Walking somewhere, picking an object up, running a test without a prediction,
//   opening a menu, or asking for a hint carry no outcome. observationFromEvent
//   returns null for them, so they can never move this estimate.
//
// Honest limits
//   With few answers the probability mostly reflects the starting assumptions,
//   so the game always shows it with the number of answers behind it, separate
//   from the point scores, and never as a grade. An explanation given right
//   after a full-answer hint is counted like any other accepted explanation;
//   the model has no way to weigh that, which is one more reason to read the
//   points alongside it.

// The three light ideas are three-way multiple choice, so pGuess sits below
// one in three; the inquiry skill carries softer evidence, so a wrong answer
// says less (higher slip, higher guess). pTransit is deliberately small:
// these values keep every wrong answer lowering the estimate, so the number
// can never grow from a miss. All four values are assumptions, not
// measurements, which is why the game reports the observation count too.
export const PARAMS = {
  source: { pInit: 0.1, pTransit: 0.08, pSlip: 0.1, pGuess: 0.25 },
  straight: { pInit: 0.1, pTransit: 0.08, pSlip: 0.1, pGuess: 0.25 },
  material: { pInit: 0.1, pTransit: 0.08, pSlip: 0.1, pGuess: 0.25 },
  inquiry: { pInit: 0.15, pTransit: 0.1, pSlip: 0.15, pGuess: 0.3 },
};

const clamp = (p) => Math.min(0.999, Math.max(0.001, p));

// One Bayesian update, before the learning step is applied.
export function posterior(p, correct, prm = PARAMS.source) {
  p = clamp(p);
  const like = correct ? p * (1 - prm.pSlip) : p * prm.pSlip;
  const total = correct
    ? like + (1 - p) * prm.pGuess
    : like + (1 - p) * (1 - prm.pGuess);
  return total > 0 ? like / total : p;
}

// Full BKT step: Bayesian update, then the chance of learning in between.
export function observeStep(p, correct, prm = PARAMS.source) {
  const post = posterior(p, correct, prm);
  return clamp(post + (1 - post) * prm.pTransit);
}

// Map one logged game event onto a BKT observation, or null when the event
// carries no checkable outcome. Passive actions never become observations.
export function observationFromEvent(row) {
  if (!row || typeof row.action !== "string") return null;
  switch (row.action) {
    case "festival.predict":
    case "stand.predict":
      // A prediction whose result the game checked. row.idea names the competency.
      return PARAMS[row.idea] && row.right != null
        ? { id: row.idea, correct: row.right === true }
        : null;
    case "challenge.idea":
      // The student explained the idea to Thor; this is logged only when accepted.
      return PARAMS[row.id] ? { id: row.id, correct: true } : null;
    case "challenge.miss":
      // An explanation attempt Thor did not accept.
      return PARAMS[row.id] ? { id: row.id, correct: false } : null;
    case "evidence.improved":
      // A wrong guess followed by a right one on the same idea: the inquiry cycle.
      return { id: "inquiry", correct: true };
    case "evidence.mirrors":
      // The mirror tries closed in on the target, or wandered.
      return { id: "inquiry", correct: row.grade === "converged" };
    default:
      return null;
  }
}

// A per-student tracker. Hand it the saved object (state.mastery.bkt) and it
// writes into that same object, so the usual save() keeps it without any
// extra plumbing. A save that predates the model simply has no bkt object;
// the tracker seeds it from the priors.
export function create(saved = {}, params = PARAMS) {
  const s = saved;
  for (const id of Object.keys(params)) {
    const old = s[id];
    if (
      !old ||
      typeof old.p !== "number" ||
      !Number.isFinite(old.p) ||
      !Number.isInteger(old.n) ||
      old.n < 0
    )
      s[id] = { p: clamp(params[id].pInit), n: 0 };
  }
  return {
    ids: Object.keys(params),
    params,
    observe(id, correct) {
      const st = s[id];
      if (!st) return null;
      st.p = observeStep(st.p, correct === true, params[id]);
      st.n += 1;
      return { id, correct: correct === true, p: st.p, n: st.n };
    },
    pKnown: (id) => (s[id] ? s[id].p : 0),
    observations: (id) => (s[id] ? s[id].n : 0),
    // For the export: rounded so the JSON stays small and stable.
    snapshot() {
      const out = {};
      for (const id of Object.keys(params))
        out[id] = { p: +s[id].p.toFixed(4), n: s[id].n };
      return out;
    },
  };
}

export const percent = (p) => Math.round(clamp(p) * 100);
