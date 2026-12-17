// A bounded variable-ratio daylight bonus. Only new experiments count,
// never a repeated click, correct answer, or a request for help.
export function practiceBonus(challenge, row, random = Math.random) {
  if (challenge.won != null) return 0;
  let key;
  switch (row.action) {
    case 'stand.test':
      if (row.behind) return 0; // stand.combine follows this event
      key = row.object; break;
    case 'stand.combine': key = row.pair; break;
    case 'festival.pipe': key = row.setting; break;
    case 'festival.candle': key = row.cover; break;
    case 'compare': key = row.site; break;
    case 'test': // Group neighbouring slider positions into one trial.
      if (!Number.isFinite(row.value)) return 0;
      key = `${row.site}:${Math.floor(row.value / 10)}`; break;
    default: return 0;
  }
  if (key == null) return 0;
  const p = challenge.practice ??= { seen: {}, awards: 0 };
  const id = `${row.action}:${key}`;
  if (p.awards >= 3 || p.seen[id]) return 0;
  p.seen[id] = true;
  if (random() >= 0.25) return 0;
  p.awards++;
  return 15;
}
