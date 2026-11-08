export type ConfusablePair = { id: string; codes: readonly [string, string]; label: string; hint: string };

export const CONFUSABLE_PAIRS: ConfusablePair[] = [
  { id: "NER-NGA", codes: ["NER", "NGA"], label: "Niger and Nigeria", hint: "Niger is landlocked north of Nigeria, while Nigeria has an Atlantic coast." },
  { id: "GIN-GNB", codes: ["GIN", "GNB"], label: "Guinea and Guinea-Bissau", hint: "Guinea-Bissau is the smaller coastal country northwest of Guinea." },
  { id: "GIN-GNQ", codes: ["GIN", "GNQ"], label: "Guinea and Equatorial Guinea", hint: "Guinea is on West Africa’s coast, while Equatorial Guinea’s mainland lies farther southeast between Cameroon and Gabon." },
  { id: "COG-COD", codes: ["COG", "COD"], label: "Congo and Democratic Republic of the Congo", hint: "The Republic of the Congo lies west of the much larger Democratic Republic of the Congo, across the Congo River near their capitals." },
  { id: "SDN-SSD", codes: ["SDN", "SSD"], label: "Sudan and South Sudan", hint: "Sudan lies north of landlocked South Sudan and has a Red Sea coast." },
  { id: "MLI-MRT", codes: ["MLI", "MRT"], label: "Mali and Mauritania", hint: "Mauritania lies northwest of landlocked Mali and reaches the Atlantic Ocean." },
  { id: "SLE-LBR", codes: ["SLE", "LBR"], label: "Sierra Leone and Liberia", hint: "Sierra Leone lies northwest of Liberia along West Africa’s Atlantic coast." },
  { id: "TGO-BEN", codes: ["TGO", "BEN"], label: "Togo and Benin", hint: "Togo is the narrow country immediately west of Benin, and both reach the Gulf of Guinea." },
  { id: "GHA-CIV", codes: ["GHA", "CIV"], label: "Ghana and Côte d'Ivoire", hint: "Ghana lies immediately east of Côte d’Ivoire along the Gulf of Guinea." },
  { id: "RWA-BDI", codes: ["RWA", "BDI"], label: "Rwanda and Burundi", hint: "Rwanda lies north of Burundi, while Burundi borders Lake Tanganyika." },
  { id: "MWI-ZMB", codes: ["MWI", "ZMB"], label: "Malawi and Zambia", hint: "Malawi is the narrow country along Lake Malawi east of the much larger Zambia." },
  { id: "ZMB-ZWE", codes: ["ZMB", "ZWE"], label: "Zambia and Zimbabwe", hint: "Zambia lies north of Zimbabwe, with the Zambezi River marking much of their border." },
  { id: "ERI-ETH", codes: ["ERI", "ETH"], label: "Eritrea and Ethiopia", hint: "Eritrea lies north of landlocked Ethiopia and stretches along the Red Sea coast." },
  { id: "GAB-GMB", codes: ["GAB", "GMB"], label: "Gabon and Gambia", hint: "Gabon lies on Central Africa’s Atlantic coast, while Gambia is the narrow river country almost surrounded by Senegal." },
  { id: "TCD-NER", codes: ["TCD", "NER"], label: "Chad and Niger", hint: "Chad lies east of Niger, and both are landlocked countries bordering Lake Chad." },
];

export function pairsForCountry(code: string): ConfusablePair[] {
  return CONFUSABLE_PAIRS.filter((pair) => pair.codes.includes(code));
}

export function confusedPair(countryCode: string, chosen: string): ConfusablePair | undefined {
  if (countryCode === chosen) return undefined;
  return pairsForCountry(countryCode).find((pair) => pair.codes.includes(chosen));
}

// Counts are reconstructed from persisted answers, keeping one source of truth
// and preserving compatibility with existing version-1 browser progress.
export function pairConfusionCounts(history: readonly { countryCode: string; chosen: string; correct: boolean; mode: string }[]): Record<string, number> {
  const counts: Record<string, number> = Object.fromEntries(CONFUSABLE_PAIRS.map((pair) => [pair.id, 0]));
  for (const answer of history) {
    if (answer.mode !== "adaptive" || answer.correct) continue;
    const pair = confusedPair(answer.countryCode, answer.chosen);
    if (pair) counts[pair.id] = (counts[pair.id] ?? 0) + 1;
  }
  return counts;
}