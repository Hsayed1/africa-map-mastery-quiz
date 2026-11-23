import { describe, expect, it } from "vitest";
import { initialMastery } from "./masteryModel";
import { learnerMapBands, masteryBand } from "./learnerMap";
import type { AnswerRecord } from "./progress";

describe("learner map mastery bands", () => {
  it("keeps unasked countries gray regardless of their score", () => {
    expect(masteryBand(0.2, false)).toBe("unseen");
    expect(masteryBand(1, false)).toBe("unseen");
  });
  it("marks scores below 0.3 as still learning", () => {
    expect(masteryBand(0, true)).toBe("learning");
    expect(masteryBand(0.299, true)).toBe("learning");
    expect(masteryBand(0.3, true)).not.toBe("learning");
  });
  it("includes 0.3 through 0.5 in getting there", () => {
    expect(masteryBand(0.3, true)).toBe("getting-there");
    expect(masteryBand(0.5, true)).toBe("getting-there");
    expect(masteryBand(0.501, true)).not.toBe("getting-there");
  });
  it("includes scores above 0.5 through 0.7 in good", () => {
    expect(masteryBand(0.501, true)).toBe("good");
    expect(masteryBand(0.7, true)).toBe("good");
    expect(masteryBand(0.5, true)).not.toBe("good");
  });
  it("marks scores above 0.7 as strong", () => {
    expect(masteryBand(0.701, true)).toBe("strong");
    expect(masteryBand(1, true)).toBe("strong");
    expect(masteryBand(0.7, true)).not.toBe("strong");
  });
  it("counts only adaptive targets as seen, not fixed answers or chosen distractors", () => {
    const history: AnswerRecord[] = [
      { countryCode: "NER", chosen: "NGA", correct: false, confidence: "Sure", type: "locate", mode: "adaptive", answeredAt: "2026-11-23" },
      { countryCode: "GMB", chosen: "GMB", correct: true, confidence: "Sure", type: "locate", mode: "fixed", answeredAt: "2026-11-23" },
    ];
    const bands = learnerMapBands(initialMastery(), history);
    expect(Object.keys(bands)).toHaveLength(54);
    expect(bands["NER"]).toBe("learning");
    expect(bands["NGA"]).toBe("unseen");
    expect(bands["GMB"]).toBe("unseen");
    expect(learnerMapBands(initialMastery(), [])["NER"]).toBe("unseen");
  });
});