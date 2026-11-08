import { describe, it, expect } from "vitest";
import { emptyProgress, loadProgress, saveProgress, STORAGE_KEY } from "./progress";

describe("browser progress", () => {
  it("persists mastery and confidence with answer history", () => {
    const progress = emptyProgress(); progress.scores['NGA'] = 0.45;
    progress.history.push({ countryCode: "NGA", chosen: "NGA", correct: true, confidence: "Sure", type: "locate", mode: "adaptive", answeredAt: "2026-11-08T00:21:00Z" });
    expect(saveProgress(localStorage, progress)).toBe(true);
    expect(loadProgress(localStorage)).toEqual(progress);
  });
  it("reset returns all 54 scores to 0.2 and clears history", () => {
    saveProgress(localStorage, emptyProgress());
    const loaded = loadProgress(localStorage);
    expect(loaded.history).toEqual([]); expect(Object.values(loaded.scores)).toEqual(Array(54).fill(0.2));
  });
  it("recovers from invalid storage", () => {
    localStorage.setItem(STORAGE_KEY, "not json"); expect(loadProgress(localStorage)).toEqual(emptyProgress());
  });
  it("handles storage write failures", () => expect(saveProgress({ setItem: () => { throw new Error("blocked"); } }, emptyProgress())).toBe(false));
});