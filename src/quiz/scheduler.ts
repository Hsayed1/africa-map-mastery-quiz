import { COUNTRIES, type Country } from "./countries";
import { INITIAL_MASTERY, type MasteryScores } from "./masteryModel";

export type ScheduledAnswer = { countryCode: string; correct: boolean };
// Scores within 0.05 of the lowest eligible score count as similar.
export const SIMILAR_SCORE_RANGE = 0.05;

export function scheduleNext(scores: MasteryScores, history: ScheduledAnswer[], random = Math.random): Country {
  const recent = new Set(history.slice(-3).map((a) => a.countryCode));
  const eligible = COUNTRIES.filter((c) => !recent.has(c.code));
  // A mistake is due on the fourth following question: three intervening
  // countries satisfy the no-repeat rule. Oldest deadlines always win.
  const due = history.find((a, index) => !a.correct && history.length - index >= 4
    && !history.slice(index + 1).some((later) => later.countryCode === a.countryCode)
    && !recent.has(a.countryCode));
  const repeat = due && eligible.find((c) => c.code === due.countryCode);
  if (repeat) return repeat;
  const lowest = Math.min(...eligible.map((c) => scores[c.code] ?? INITIAL_MASTERY));
  const similar = eligible.filter((c) => (scores[c.code] ?? INITIAL_MASTERY) <= lowest + SIMILAR_SCORE_RANGE + Number.EPSILON);
  const selected = similar[Math.min(similar.length - 1, Math.max(0, Math.floor(random() * similar.length)))];
  return selected ?? COUNTRIES[0] ?? { code: "NGA", name: "Nigeria" };
}

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}

// Forecast assumes no new mistakes; each actual answer recalculates the plan.
export function planNext(scores: MasteryScores, history: ScheduledAnswer[], seed: number, count = 5): Country[] {
  const simulated = [...history];
  return Array.from({ length: count }, () => {
    const country = scheduleNext(scores, simulated, seededRandom(seed + simulated.length));
    simulated.push({ countryCode: country.code, correct: true });
    return country;
  });
}