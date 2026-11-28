import { describe, it, expect } from "vitest";
import { buildSession } from "./questions";
import { COUNTRIES } from "./countries";
import map from "@/data/africa-map.json";

describe("quiz", () => {
  it("has 54 countries, all on the map", () => {
    expect(COUNTRIES).toHaveLength(54);
    const codes = new Set(map.countries.map((c) => c.code));
    COUNTRIES.forEach((c) => expect(codes.has(c.code)).toBe(true));
  });
  it("legacy session builder retains 10 alternating questions in the original order", () => {
    const s = buildSession();
    expect(s).toHaveLength(10);
    expect(s.map((q) => q.country.code)).toEqual(["NGA", "EGY", "KEN", "GMB", "ZAF", "NER", "MAR", "LSO", "ETH", "DJI"]);
    expect(s.map((q) => q.type).slice(0, 4)).toEqual(["locate", "name", "locate", "name"]);
    expect(buildSession()).toEqual(s);
    s.forEach((q) => { if (q.type === "name") { expect(new Set(q.choices.map((c) => c.code)).size).toBe(4); expect(q.choices).toContainEqual(q.country); } });
  });
});
