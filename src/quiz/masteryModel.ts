import { COUNTRIES } from "./countries";

export type Confidence = "Guess" | "Think so" | "Sure";
export type MasteryScores = Record<string, number>;
export const CONFIDENCES: Confidence[] = ["Guess", "Think so", "Sure"];
export const INITIAL_MASTERY = 0.2;
const gains: Record<Confidence, number> = { Guess: 0.1, "Think so": 0.2, Sure: 0.25 };
const losses: Record<Confidence, number> = { Guess: 0.1, "Think so": 0.2, Sure: 0.35 };

export function initialMastery(): MasteryScores {
  return Object.fromEntries(COUNTRIES.map(({ code }) => [code, INITIAL_MASTERY]));
}

export function updateMastery(score: number, correct: boolean, confidence: Confidence): number {
  const delta = correct ? gains[confidence] : -losses[confidence];
  return Math.round(Math.max(0, Math.min(1, score + delta)) * 1000) / 1000;
}