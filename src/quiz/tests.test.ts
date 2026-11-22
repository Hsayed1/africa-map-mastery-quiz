import { describe, expect, it } from "vitest";
import { TEST_KINDS, TEST_LOCATE_CODES, TRANSFER_QUESTIONS, completeTest, restoreTests, shuffleOptions } from "./tests";
import { emptyProgress, loadProgress, saveProgress, STORAGE_KEY } from "./progress";
import { completePreTest, PRE_TEST_CODES } from "./preTest";

describe("three assessments", () => {
  it("uses the exact pre-test countries in three different fixed orders", () => {
    expect(TEST_LOCATE_CODES.pre).toEqual(["EGY", "ZAF", "KEN", "MDG", "NGA", "NER", "GIN", "GNB", "COG", "COD", "GMB", "LSO", "RWA", "DJI", "SYC"]);
    for (const kind of TEST_KINDS) {
      expect(TEST_LOCATE_CODES[kind]).toHaveLength(15);
      expect([...TEST_LOCATE_CODES[kind]].sort()).toEqual([...PRE_TEST_CODES].sort());
    }
    expect(TEST_LOCATE_CODES.post).not.toEqual(TEST_LOCATE_CODES.pre);
    expect(TEST_LOCATE_CODES.delayed).not.toEqual(TEST_LOCATE_CODES.post);
    expect(TEST_LOCATE_CODES.delayed).not.toEqual(TEST_LOCATE_CODES.pre);
  });

  const expected = {
    pre: [
      ["Which country borders Kenya?", "Ethiopia", "Nigeria", "Namibia", "Senegal"],
      ["Which country borders Chad?", "Libya", "Ghana", "Angola", "Tunisia"],
      ["Which country borders Zambia?", "Zimbabwe", "Kenya", "Morocco", "Egypt"],
      ["Which country borders Senegal?", "Mali", "Ghana", "Niger", "Togo"],
      ["Which of these countries is landlocked?", "Ethiopia", "Ghana", "Kenya", "Tanzania"],
      ["Which of these is an island country?", "Mauritius", "Mauritania", "Mozambique", "Morocco"],
    ],
    post: [
      ["Which country borders Tanzania?", "Malawi", "Angola", "Gabon", "Togo"],
      ["Which country borders Algeria?", "Mali", "Nigeria", "Egypt", "Sudan"],
      ["Which country borders Ghana?", "Togo", "Benin", "Nigeria", "Guinea"],
      ["Which country borders Namibia?", "Angola", "Malawi", "Tanzania", "Lesotho"],
      ["Which of these countries is landlocked?", "Uganda", "Kenya", "Somalia", "Tanzania"],
      ["Which of these is an island country?", "Seychelles", "Senegal", "Sudan", "Somalia"],
    ],
    delayed: [
      ["Which country borders Mozambique?", "Malawi", "Kenya", "Angola", "Botswana"],
      ["Which country borders Niger?", "Benin", "Ghana", "Togo", "Senegal"],
      ["Which country borders Egypt?", "Libya", "Chad", "Ethiopia", "Algeria"],
      ["Which country borders Cameroon?", "Gabon", "Angola", "Niger", "Benin"],
      ["Which of these countries is landlocked?", "Zambia", "Angola", "Gabon", "Namibia"],
      ["Which of these is an island country?", "Comoros", "Cameroon", "Chad", "Congo"],
    ],
  };
  for (const kind of TEST_KINDS) {
    it(`${kind} uses its exact six questions, options, and correct answers in order`, () => {
      expect(TRANSFER_QUESTIONS[kind].map((q) => [q.prompt, ...q.options])).toEqual(expected[kind]);
      expect(TRANSFER_QUESTIONS[kind].map((q) => q.correctAnswer)).toEqual(expected[kind].map((row) => row[1]));
    });
    it(`${kind} separately scores 15 Locate and six transfer answers, and saves missed countries`, () => {
      const answers = TEST_LOCATE_CODES[kind].map((code, i) => ({ countryCode: code, chosen: i < 9 ? code : "MAR", correct: true }));
      const transfer = TRANSFER_QUESTIONS[kind].map((q, i) => i < 4 ? q.correctAnswer : q.options[1] ?? "");
      const result = completeTest(kind, answers, transfer, "2026-11-22T04:27:00Z");
      expect(result.locateScore).toBe(9);
      expect(result.transferScore).toBe(4);
      expect(result.missedCountries).toEqual(TEST_LOCATE_CODES[kind].slice(9));
      const progress = emptyProgress();
      progress.tests[kind] = result;
      saveProgress(localStorage, progress);
      const saved = loadProgress(localStorage);
      expect(saved.tests[kind]).toEqual(result);
      expect(saved.history).toEqual([]);
      expect(saved.scores).toEqual(emptyProgress().scores);
      expect(saved.seed).toBe(1);
    });
  }
  it("shuffles options without losing the tracked correct answer", () => {
    const q = TRANSFER_QUESTIONS.pre[0];
    if (!q) throw new Error("Missing first question");
    const shuffled = shuffleOptions(q.options, () => 0);
    expect(shuffled).not.toEqual(q.options);
    expect([...shuffled].sort()).toEqual([...q.options].sort());
    expect(shuffled.indexOf(q.correctAnswer)).toBe(3);
    expect(completeTest("pre", PRE_TEST_CODES.map((code) => ({ countryCode: code, chosen: code, correct: true })), TRANSFER_QUESTIONS.pre.map((q) => shuffleOptions(q.options, () => 0).find((option) => option === q.correctAnswer) ?? ""), "2026-11-22").transferScore).toBe(6);
  });
  it("keeps legacy pre-test baselines and mastery without inventing a transfer score", () => {
    const progress = emptyProgress();
    progress.preTest = completePreTest(PRE_TEST_CODES.map((code) => ({ countryCode: code, chosen: code, correct: true })), "2026-11-22");
    progress.scores['NGA'] = 0.8;
    const { tests, ...legacy } = progress;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
    const saved = loadProgress(localStorage);
    expect(saved.preTest?.score).toBe(15);
    expect(saved.tests).toEqual({});
    expect(saved.scores['NGA']).toBe(0.8);
  });
  it("rejects incomplete sections and invalid answers", () => {
    const answers = PRE_TEST_CODES.map((code) => ({ countryCode: code, chosen: code, correct: true }));
    expect(() => completeTest("pre", answers, [], "2026-11-22")).toThrow();
    expect(() => completeTest("pre", answers.slice(1), TRANSFER_QUESTIONS.pre.map((q) => q.correctAnswer), "2026-11-22")).toThrow();
    expect(() => completeTest("pre", answers, Array(6).fill("invalid"), "2026-11-22")).toThrow();
    expect(restoreTests({ pre: { answers: Array(15).fill(null), transferAnswers: Array(6).fill(null), completedAt: "2026-11-22" } })).toEqual({});
  });
});