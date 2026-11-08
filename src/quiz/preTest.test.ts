import { describe, expect, it } from "vitest";
import { PRE_TEST_CODES, PRE_TEST_COUNTRIES, completePreTest, restorePreTest } from "./preTest";
import { emptyProgress, loadProgress, saveProgress, STORAGE_KEY } from "./progress";

describe("learner pre-test", () => {
  it("uses exactly 15 countries in the same mixed order every time", () => {
    expect(PRE_TEST_CODES).toEqual(["EGY", "ZAF", "KEN", "MDG", "NGA", "NER", "GIN", "GNB", "COG", "COD", "GMB", "LSO", "RWA", "DJI", "SYC"]);
    expect(PRE_TEST_COUNTRIES.map((country) => country.code)).toEqual(PRE_TEST_CODES);
    expect(new Set(PRE_TEST_CODES).size).toBe(15);
  });
  it("scores actual selected countries and records country correctness", () => {
    const result = completePreTest(PRE_TEST_CODES.map((code, i) => ({ countryCode: code, chosen: i < 10 ? code : "EGY", correct: true })), "2026-11-08T00:38:00Z");
    expect(result.score).toBe(10);
    expect(result.answers.map((answer) => answer.correct)).toEqual([...Array(10).fill(true), ...Array(5).fill(false)]);
  });
  it("saves the baseline separately without changing mastery or practice history", () => {
    const progress = emptyProgress();
    const baseline = completePreTest(PRE_TEST_CODES.map((code) => ({ countryCode: code, chosen: code, correct: true })), "2026-11-08T00:38:00Z");
    saveProgress(localStorage, { ...progress, preTest: baseline });
    const restored = loadProgress(localStorage);
    expect(restored.preTest).toEqual(baseline);
    expect(restored.preTest?.score).toBe(15);
    expect(restored.history).toEqual([]);
    expect(Object.values(restored.scores)).toEqual(Array(54).fill(0.2));
  });
  it("restores older saves without discarding existing learning", () => {
    const progress = emptyProgress(); progress.scores['NGA'] = 0.8;
    const { preTest, ...legacy } = progress;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
    expect(loadProgress(localStorage).scores['NGA']).toBe(0.8);
    expect(loadProgress(localStorage).preTest).toBeNull();
  });
  it("rejects incomplete or reordered assessments", () => {
    expect(restorePreTest({ answers: [], completedAt: "2026-11-08" })).toBeNull();
    expect(() => completePreTest([...PRE_TEST_CODES].reverse().map((code) => ({ countryCode: code, chosen: code, correct: true })), "2026-11-08")).toThrow();
  });
});