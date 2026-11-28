import { describe, expect, it } from "vitest";
import { COUNTRIES } from "./countries";
import { FIXED_ORDER, buildFixedSession, nextFixedCountries } from "./fixedOrder";
import { buildSession, questionFor } from "./questions";

const fixedHistory = (length: number) => Array.from({ length }, () => ({ mode: "fixed" as const }));

describe("fixed practice order", () => {
  it("contains each of the 54 countries exactly once", () => {
    expect(FIXED_ORDER).toHaveLength(54);
    expect(new Set(FIXED_ORDER).size).toBe(54);
    expect([...FIXED_ORDER].sort()).toEqual(COUNTRIES.map((country) => country.code).sort());
  });

  it("four sessions cover 40 different countries including all 15 Locate test countries", () => {
    const codes = [0, 10, 20, 30].flatMap((count) => buildFixedSession(fixedHistory(count)).map((q) => q.country.code));
    expect(codes).toHaveLength(40);
    expect(new Set(codes).size).toBe(40);
    for (const code of ["EGY", "ZAF", "KEN", "MDG", "NGA", "NER", "GIN", "GNB", "COG", "COD", "GMB", "LSO", "RWA", "DJI", "SYC"]) {
      expect(codes).toContain(code);
    }
  });

  it("starts at the saved fixed answer count, ignoring adaptive answers", () => {
    const history = [...fixedHistory(13), { mode: "adaptive" as const }, { mode: "adaptive" as const }];
    const session = buildFixedSession(history);
    expect(session).toHaveLength(10);
    expect(session.map((q) => q.country.code)).toEqual(FIXED_ORDER.slice(13, 23));
    expect(nextFixedCountries(history).map((c) => c.code)).toEqual(FIXED_ORDER.slice(13, 18));
    expect(session.map((q) => q.type)).toEqual(["name", "locate", "name", "locate", "name", "locate", "name", "locate", "name", "locate"]);
  });

  it("wraps sessions and next-five previews after country 54", () => {
    const session = buildFixedSession(fixedHistory(50));
    expect(session.map((q) => q.country.code)).toEqual([...FIXED_ORDER.slice(50), ...FIXED_ORDER.slice(0, 6)]);
    expect(nextFixedCountries(fixedHistory(53)).map((c) => c.code)).toEqual(["ZWE", "NGA", "EGY", "KEN", "GMB"]);
    expect(buildFixedSession(fixedHistory(54))).toEqual(buildFixedSession([]));
    expect(session.map((q) => q.type)).toEqual(["locate", "name", "locate", "name", "locate", "name", "locate", "name", "locate", "name"]);
  });

  it("preserves the original first session and deterministic Name choices", () => {
    expect(buildFixedSession([])).toEqual(buildSession());
    const egypt = buildFixedSession([])[1];
    expect(egypt?.type).toBe("name");
    if (egypt?.type === "name") expect(egypt.choices.map((country) => country.code)).toEqual(["ETH", "AGO", "CAF", "EGY"]);
    const session = buildFixedSession(fixedHistory(30));
    expect(buildFixedSession(fixedHistory(30))).toEqual(session);
    session.forEach((q, index) => {
      expect(q).toEqual(questionFor(q.country, 30 + index));
      if (q.type === "name") {
        expect(new Set(q.choices.map((country) => country.code)).size).toBe(4);
        expect(q.choices).toContainEqual(q.country);
      }
    });
  });
});