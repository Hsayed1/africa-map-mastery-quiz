import { describe, it, expect } from "vitest";
import { COUNTRIES } from "./countries";
import { initialMastery } from "./masteryModel";
import { scheduleNext, planNext, type ScheduledAnswer } from "./scheduler";
import { CONFUSABLE_PAIRS } from "./confusablePairs";

describe("adaptive scheduler", () => {
  it("selects the lowest eligible mastery", () => {
    const scores = initialMastery(); scores['ZWE'] = 0;
    expect(scheduleNext(scores, [], () => 0).code).toBe("ZWE");
  });
  it("never repeats the last three countries", () => {
    const history: ScheduledAnswer[] = [];
    for (let i = 0; i < 100; i++) {
      const next = scheduleNext(initialMastery(), history, () => 0);
      expect(history.slice(-3).map((a) => a.countryCode)).not.toContain(next.code);
      history.push({ countryCode: next.code, correct: false });
    }
  });
  it("repeats every mistake within the next 2–4 questions", () => {
    const history: ScheduledAnswer[] = [];
    for (let i = 0; i < 100; i++) {
      const country = scheduleNext(initialMastery(), history, () => 0.9);
      history.push({ countryCode: country.code, correct: i % 2 === 0 });
    }
    history.slice(0, -4).forEach((answer, i) => {
      if (!answer.correct) {
        const distance = history.slice(i + 1, i + 5).findIndex((a) => a.countryCode === answer.countryCode) + 1;
        expect(distance).toBeGreaterThanOrEqual(2); expect(distance).toBeLessThanOrEqual(4);
      }
    });
  });
  it("randomly chooses among scores within 0.05", () => {
    const scores = initialMastery(); scores['NGA'] = 0.15;
    expect(scheduleNext(scores, [], () => 0).code).toBe("NGA");
    expect(scheduleNext(scores, [], () => 0.999).code).toBe("ZWE");
  });
  it("forecasts five countries without altering progress", () => {
    const scores = initialMastery(); const history = [{ countryCode: "NGA", correct: false }];
    const snapshot = JSON.stringify({ scores, history });
    const plan = planNext(scores, history, 123);
    expect(plan).toHaveLength(5); expect(planNext(scores, history, 123)).toEqual(plan);
    expect(JSON.stringify({ scores, history })).toBe(snapshot);
    expect(plan[0]).toEqual(scheduleNext(scores, history, () => {
      return ((Math.imul(124, 1664525) + 1013904223) >>> 0) / 4294967296;
    }));
    expect(plan.every((c) => COUNTRIES.includes(c))).toBe(true);
  });
  it("asks every partner within the next three questions even at full mastery", () => {
    for (const pair of CONFUSABLE_PAIRS) {
      for (const target of pair.codes) {
        const partner = pair.codes.find((code) => code !== target);
        const scores = initialMastery();
        if (partner) scores[partner] = 1;
        const plan = planNext(scores, [{ countryCode: target, correct: false }], 42, 3);
        expect(plan.map((country) => country.code)).toContain(partner);
      }
    }
  });
  it("waits for a recent partner to become eligible without missing the three-question deadline", () => {
    const history = [{ countryCode: "NER", correct: true }, { countryCode: "NGA", correct: false }];
    const codes = planNext(initialMastery(), history, 42, 3).map((country) => country.code);
    expect(codes.slice(0, 2)).not.toContain("NER");
    expect(codes[2]).toBe("NER");
  });
  it("does not keep scheduling a partner once it has appeared after the mistake", () => {
    const scores = initialMastery(); scores['NER'] = 1;
    const history = [{ countryCode: "NGA", correct: false }, { countryCode: "NER", correct: true },
      { countryCode: "EGY", correct: true }, { countryCode: "KEN", correct: true }, { countryCode: "MAR", correct: true }];
    expect(planNext(scores, history, 42, 3).map((country) => country.code)).not.toContain("NER");
  });
});