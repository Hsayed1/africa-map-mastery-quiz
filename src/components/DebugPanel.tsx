import { COUNTRIES, type Country } from "@/quiz/countries";
import { CONFUSABLE_PAIRS, pairConfusionCounts } from "@/quiz/confusablePairs";
import { planNext } from "@/quiz/scheduler";
import { buildSession } from "@/quiz/questions";
import type { Progress } from "@/quiz/progress";

export function DebugPanel({ progress, fixed, countries }: { progress: Progress; fixed: boolean; countries?: Country[] }) {
  const plan = countries ?? (fixed ? buildSession().slice(0, 5).map((q) => q.country)
    : planNext(progress.scores, progress.history.filter((a) => a.mode === "adaptive"), progress.seed));
  const counts = pairConfusionCounts(progress.history);
  return <aside className="debug-panel">
    <h2>Developer panel</h2>
    <h3>Next 5 countries</h3>
    <ol className="next-countries">{plan.map((c, index) => <li key={`${index}-${c.code}`}>{c.name}</li>)}</ol>
    <div className="debug-tables">
      {!fixed && <div className="debug-table"><table><caption>Pair confusion counts</caption><thead><tr><th>Pair</th><th>Confusions</th></tr></thead><tbody>{CONFUSABLE_PAIRS.map((pair) => <tr key={pair.id}><td>{pair.label}</td><td>{counts[pair.id]}</td></tr>)}</tbody></table></div>}
      <div className="debug-table"><table><caption>Mastery scores</caption><thead><tr><th>Country</th><th>Mastery</th></tr></thead><tbody>{[...COUNTRIES].sort((a, b) => (progress.scores[a.code] ?? 0.2) - (progress.scores[b.code] ?? 0.2) || a.name.localeCompare(b.name)).map((c) => <tr key={c.code}><td>{c.name}</td><td>{(progress.scores[c.code] ?? 0.2).toFixed(2)}</td></tr>)}</tbody></table></div>
    </div>
  </aside>;
}