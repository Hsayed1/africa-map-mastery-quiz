import { describe, it, expect } from "vitest";
import { initialMastery, updateMastery, type Confidence } from "./masteryModel";

describe("mastery rules", () => {
  it("starts all 54 countries at 0.2", () => {
    const scores = initialMastery();
    expect(Object.keys(scores)).toHaveLength(54);
    expect(Object.values(scores).every((score) => score === 0.2)).toBe(true);
  });
  it.each<[Confidence, number]>([["Guess", 0.3], ["Think so", 0.4], ["Sure", 0.45]])("correct %s applies its gain", (confidence, expected) => {
    expect(updateMastery(0.2, true, confidence)).toBe(expected);
  });
  it.each<[Confidence, number]>([["Guess", 0.4], ["Think so", 0.3], ["Sure", 0.15]])("wrong %s applies its penalty", (confidence, expected) => {
    expect(updateMastery(0.5, false, confidence)).toBe(expected);
  });
  it("never exceeds 1", () => expect(updateMastery(0.95, true, "Sure")).toBe(1));
  it("never falls below 0", () => expect(updateMastery(0.2, false, "Sure")).toBe(0));
});