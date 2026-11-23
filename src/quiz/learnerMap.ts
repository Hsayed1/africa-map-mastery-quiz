import { COUNTRIES } from "./countries";
import type { MasteryScores } from "./masteryModel";
import type { AnswerRecord } from "./progress";

export const MASTERY_BANDS = [
  { id: "unseen", label: "Not yet seen" },
  { id: "learning", label: "Still learning" },
  { id: "getting-there", label: "Getting there" },
  { id: "good", label: "Good" },
  { id: "strong", label: "Strong" },
] as const;
export type MasteryBand = (typeof MASTERY_BANDS)[number]["id"];

export function masteryBand(score: number, seen: boolean): MasteryBand {
  if (!seen) return "unseen";
  if (score < 0.3) return "learning";
  if (score <= 0.5) return "getting-there";
  if (score <= 0.7) return "good";
  return "strong";
}

export function learnerMapBands(scores: MasteryScores, history: AnswerRecord[]): Record<string, MasteryBand> {
  const seen = new Set(history.filter((answer) => answer.mode === "adaptive").map((answer) => answer.countryCode));
  return Object.fromEntries(COUNTRIES.map(({ code }) => [code, masteryBand(scores[code] ?? 0.2, seen.has(code))]));
}