// Qualifying observations are experiments, not arrivals, guesses, or views.
export function observationKind(row) {
  if (row.action === 'festival.generator' && row.on === false) return ['source', 'generator'];
  if (row.action === 'compare' && row.site === 'return') return ['source', 'reflector'];
  if (row.action === 'stand.cover' && row.on && row.object && row.lit !== false) return ['source', 'cover'];
  if (row.action === 'festival.pipe' && row.setting === 2) return ['straight', 'pipe'];
  if (row.action === 'festival.pipeLayout') return ['straight', 'pipeLayout'];
  if (row.action === 'compare' && row.site === 'split') return ['straight', 'corner'];
  if (row.action === 'stand.aside' && row.on && row.lit) return ['straight', 'aside'];
  if (row.action === 'festival.shells') return ['material', 'shells'];
  if (row.action === 'compare' && row.site === 'cover') return ['material', 'covers'];
  if (row.action === 'festival.valley' && row.key === 'solveig') return ['material', 'shadow'];
  if (row.action === 'festival.valley' && row.key === 'lars') return ['material', 'ice'];
  if (row.action === 'stand.test' && row.idea === 'material' && !row.behind && row.lit) return ['material', 'sample'];
  return null;
}

export function ridgeRequirements(ids, ideas, scores, transfer, threshold) {
  const explanations = ids.filter(id => {
    const idea = ideas[id];
    return !idea?.insight || !Object.values(idea.observations || {}).some(row => row.seq === idea.insight.seq);
  });
  const score = Math.min(100, ids.reduce((total, id) => total + (scores[id] || 0), 0));
  return { explanations, enoughEvidence: score >= threshold, transfer: !!transfer,
    ready: explanations.length === 0 && score >= threshold && !!transfer };
}

// The authored correct tilt centres each panel. Yaw and tilt errors move the
// landing independently; render the result even when it misses the square.
export function mirrorLanding(index, tilt, correct, yaw, drift = 0) {
  return { x: (index - 1) * .81 + yaw * 7 + drift, z: 5 + (tilt - correct) * 8 };
}
export function mirrorOnTarget({ x, z }) {
  return Math.hypot(x, z - 5) < 4;
}
