import { COUNTRIES } from "./countries";

// Broad coverage, small states, and three commonly confused pairs.
export const PRE_TEST_CODES = ["EGY", "ZAF", "KEN", "MDG", "NGA", "NER", "GIN", "GNB", "COG", "COD", "GMB", "LSO", "RWA", "DJI", "SYC"] as const;
export const PRE_TEST_COUNTRIES = PRE_TEST_CODES.flatMap((code) => {
  const country = COUNTRIES.find((c) => c.code === code);
  return country ? [country] : [];
});
export type PreTestAnswer = { countryCode: string; chosen: string; correct: boolean };
export type PreTestResult = { score: number; answers: PreTestAnswer[]; completedAt: string };

export function completePreTest(answers: PreTestAnswer[], completedAt: string): PreTestResult {
  if (answers.length !== 15 || answers.some((answer, index) => answer.countryCode !== PRE_TEST_CODES[index]
    || !COUNTRIES.some((country) => country.code === answer.chosen))) throw new Error("Incomplete pre-test");
  const checked = answers.map((answer) => ({ ...answer, correct: answer.countryCode === answer.chosen }));
  return { score: checked.filter((answer) => answer.correct).length, answers: checked, completedAt };
}

export function restorePreTest(value: unknown): PreTestResult | null {
  if (!value || typeof value !== "object" || !("answers" in value) || !("completedAt" in value)
    || !Array.isArray(value.answers) || typeof value.completedAt !== "string") return null;
  try { return completePreTest(value.answers, value.completedAt); } catch { return null; }
}