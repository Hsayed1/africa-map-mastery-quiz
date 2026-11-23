import { useMemo, useState } from "react";
import { AfricaMap } from "./AfricaMap";
import { COUNTRIES } from "@/quiz/countries";
import { learnerMapBands, MASTERY_BANDS } from "@/quiz/learnerMap";
import type { MasteryScores } from "@/quiz/masteryModel";
import type { AnswerRecord } from "@/quiz/progress";

export function LearnerMap({ scores, history }: { scores: MasteryScores; history: AnswerRecord[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const bands = useMemo(() => learnerMapBands(scores, history), [scores, history]);
  const labels = useMemo(() => Object.fromEntries(COUNTRIES.map(({ code, name }) => {
    const label = MASTERY_BANDS.find((band) => band.id === bands[code])?.label ?? "Not yet seen";
    return [code, `${name}: ${label.toLowerCase()}`];
  })), [bands]);

  return <section className="learner-map" aria-labelledby="learner-map-heading">
    <h2 id="learner-map-heading">Your learning map</h2>
    <ul className="mastery-legend" aria-label="Learning map legend">
      {MASTERY_BANDS.map((band) => <li key={band.id}><span className={`mastery-swatch mastery-${band.id}`} aria-hidden="true" />{band.label}</li>)}
    </ul>
    <AfricaMap masteryBands={bands} countryLabels={labels} onInspect={setSelected} />
    <p className="learner-map-label" role="status" aria-live="polite" aria-atomic="true">{selected ? labels[selected] : "\u00a0"}</p>
  </section>;
}