import { COUNTRIES, type Country } from "./countries";
import { questionFor, SESSION_LENGTH, type Question } from "./questions";
import type { AnswerRecord } from "./progress";

export const FIXED_ORDER = [
  "NGA", "EGY", "KEN", "GMB", "ZAF", "NER", "MAR", "LSO", "ETH", "DJI",
  "GHA", "SWZ", "COD", "MDG", "DZA", "AGO", "BEN", "BWA", "BFA", "BDI",
  "CPV", "CMR", "CAF", "TCD", "COM", "COG", "CIV", "GNQ", "ERI", "GAB",
  "GIN", "GNB", "LBR", "LBY", "MWI", "MLI", "MRT", "MUS", "SYC", "RWA",
  "NAM", "STP", "SEN", "MOZ", "SLE", "SOM", "SSD", "SDN", "TZA", "TGO",
  "TUN", "UGA", "ZMB", "ZWE",
] as const;

type History = readonly Pick<AnswerRecord, "mode">[];

export function fixedAnswerCount(history: History): number {
  return history.filter((answer) => answer.mode === "fixed").length;
}

export function nextFixedCountries(history: History, length = 5): Country[] {
  const start = fixedAnswerCount(history) % FIXED_ORDER.length;
  return Array.from({ length }, (_, index) => {
    const code = FIXED_ORDER[(start + index) % FIXED_ORDER.length];
    const country = COUNTRIES.find((item) => item.code === code);
    if (!country) throw new Error(`Unknown fixed-order country: ${code}`);
    return country;
  });
}

export function buildFixedSession(history: History): Question[] {
  const start = fixedAnswerCount(history) % FIXED_ORDER.length;
  return nextFixedCountries(history, SESSION_LENGTH).map((country, index) =>
    questionFor(country, (start + index) % FIXED_ORDER.length),
  );
}