// Picks the questions for a session. Deterministic: same questions every time.
import { COUNTRIES, type Country } from "./countries";

export const SESSION_LENGTH = 10;
export type Question =
  | { type: "locate"; country: Country }
  | { type: "name"; country: Country; choices: Country[] };

// Deterministic distractors: the next countries in the list, with choices rotated by index.
function choicesFor(index: number, list: Country[]): Country[] {
  const target = list[index];
  if (!target) return [];
  const others = [1, 2, 3].flatMap((o) => {
    const country = COUNTRIES[(COUNTRIES.indexOf(target) + o * 7) % COUNTRIES.length];
    return country ? [country] : [];
  });
  const all = [target, ...others];
  const shift = index % 4;
  return [...all.slice(shift), ...all.slice(0, shift)];
}

export function questionFor(country: Country, index: number): Question {
  return index % 2 === 0 ? { type: "locate", country }
    : { type: "name", country, choices: choicesFor(0, [country]).slice(index % 4).concat(choicesFor(0, [country]).slice(0, index % 4)) };
}

export function buildSession(list: Country[] = COUNTRIES, length = SESSION_LENGTH): Question[] {
  return list.slice(0, length).map((country, i) =>
    i % 2 === 0 ? { type: "locate", country } : { type: "name", country, choices: choicesFor(i, list) },
  );
}
