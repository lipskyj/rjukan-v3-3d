export const wrongAnswerSeconds = 10;

// A shared clock; each submitted learner answer counts separately.
export function chargeAnswers(clock, answers) {
  const misses = answers.filter(right => right === false).length;
  clock.misses += misses;
  if (clock.won != null) return 0;
  const loss = Math.min(clock.left, misses * wrongAnswerSeconds);
  clock.left -= loss;
  return Math.ceil(loss);
}

export function revealAnswer(guess, correct, right, loss) {
  const daylight = !right && loss ? ` −${loss} seconds of daylight.` : '';
  return `${right ? 'Correct!' : 'Not quite.'} You chose: ${guess} Correct answer: ${correct}${daylight}`;
}
