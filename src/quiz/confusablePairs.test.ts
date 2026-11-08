import { describe, expect, it } from "vitest";
import { CONFUSABLE_PAIRS, confusedPair, pairConfusionCounts, pairsForCountry } from "./confusablePairs";
import { emptyProgress, loadProgress, saveProgress } from "./progress";

describe("confusable pairs", () => {
  it("contains exactly the 15 requested pairs", () => {
    expect(CONFUSABLE_PAIRS.map((pair) => pair.codes)).toEqual([
      ["NER", "NGA"], ["GIN", "GNB"], ["GIN", "GNQ"], ["COG", "COD"], ["SDN", "SSD"],
      ["MLI", "MRT"], ["SLE", "LBR"], ["TGO", "BEN"], ["GHA", "CIV"], ["RWA", "BDI"],
      ["MWI", "ZMB"], ["ZMB", "ZWE"], ["ERI", "ETH"], ["GAB", "GMB"], ["TCD", "NER"],
    ]);
  });
  it("finds all partners and identifies actual confusion in either direction", () => {
    expect(pairsForCountry("GIN").map((pair) => pair.id)).toEqual(["GIN-GNB", "GIN-GNQ"]);
    expect(confusedPair("NGA", "NER")?.id).toBe("NER-NGA");
    expect(confusedPair("NER", "NGA")?.id).toBe("NER-NGA");
    expect(confusedPair("NER", "NER")).toBeUndefined();
    expect(confusedPair("NGA", "EGY")).toBeUndefined();
  });
  it("counts only wrong adaptive answers confused with their partner", () => {
    const counts = pairConfusionCounts([
      { countryCode: "NGA", chosen: "NER", correct: false, mode: "adaptive" },
      { countryCode: "NER", chosen: "NGA", correct: false, mode: "adaptive" },
      { countryCode: "NGA", chosen: "NER", correct: false, mode: "fixed" },
      { countryCode: "NGA", chosen: "NGA", correct: true, mode: "adaptive" },
      { countryCode: "NGA", chosen: "EGY", correct: false, mode: "adaptive" },
    ]);
    expect(counts["NER-NGA"]).toBe(2);
    expect(Object.values(counts).reduce((sum, count) => sum + count, 0)).toBe(2);
  });
  it("restores pair counts from existing browser history and clears them on reset", () => {
    const progress = emptyProgress();
    progress.history.push({ countryCode: "NGA", chosen: "NER", correct: false, confidence: "Sure", type: "locate", mode: "adaptive", answeredAt: "2026-11-08T00:29:00Z" });
    saveProgress(localStorage, progress);
    expect(pairConfusionCounts(loadProgress(localStorage).history)["NER-NGA"]).toBe(1);
    saveProgress(localStorage, emptyProgress());
    expect(pairConfusionCounts(loadProgress(localStorage).history)["NER-NGA"]).toBe(0);
  });
});