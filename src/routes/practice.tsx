import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AfricaMap } from "@/components/AfricaMap";
import { LearnerMap } from "@/components/LearnerMap";
import { DebugPanel } from "@/components/DebugPanel";
import { countryName } from "@/quiz/countries";
import { questionFor, SESSION_LENGTH, type Question } from "@/quiz/questions";
import { buildFixedSession, nextFixedCountries } from "@/quiz/fixedOrder";
import { PRACTICE_TARGET } from "@/quiz/course";
import { CONFIDENCES, updateMastery, type Confidence } from "@/quiz/masteryModel";
import { planNext } from "@/quiz/scheduler";
import { emptyProgress, loadProgress, saveProgress, type AnswerRecord } from "@/quiz/progress";
import { CONFUSABLE_PAIRS, confusedPair, pairConfusionCounts, pairsForCountry } from "@/quiz/confusablePairs";

export const Route = createFileRoute("/practice")({
  validateSearch: (search: Record<string, unknown>) => ({
    mode: search['mode'] === "fixed" ? "fixed" as const : "adaptive" as const,
    debug: search['debug'] === "true" || search['debug'] === true,
  }),
  head: () => ({ meta: [
    { title: "Map Quiz — Learn the 54 countries of Africa" },
    { name: "description", content: "Practice Africa's 54 countries with confidence ratings and adaptive map questions." },
    { property: "og:title", content: "Map Quiz — Africa" },
    { property: "og:description", content: "Locate and name countries with practice that adapts to your progress." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Practice,
});

function Practice() {
  const { mode, debug } = Route.useSearch();
  const fixed = mode === "fixed";
  const [progress, setProgress] = useState(emptyProgress);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [stage, setStage] = useState<"intro" | "quiz" | "done">("intro");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const answered = useRef(false);
  useEffect(() => {
    try { setProgress(loadProgress(window.localStorage)); }
    catch { setStorageError(true); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    setAnswers([]); setConfidence(null); setI(0); answered.current = false;
    const first = planNext(progress.scores, progress.history.filter((a) => a.mode === "adaptive"), progress.seed)[0];
    if (first) { setQuestions(fixed ? buildFixedSession(progress.history) : [questionFor(first, 0)]); setStage("quiz"); }
  }, [ready, mode, debug]);

  const adaptiveHistory = useMemo(() => progress.history.filter((a) => a.mode === "adaptive"), [progress.history]);
  const plan = useMemo(() => planNext(progress.scores, adaptiveHistory, progress.seed), [progress.scores, adaptiveHistory, progress.seed]);
  const q = questions[i];
  const answer = answers[i];
  const pairCounts = useMemo(() => pairConfusionCounts(progress.history), [progress.history]);
  const mixedPairs = CONFUSABLE_PAIRS.filter((pair) => (pairCounts[pair.id] ?? 0) >= 1);
  const actualPair = answer && !answer.correct ? confusedPair(answer.countryCode, answer.chosen) : undefined;
  const feedbackPairs = !fixed && answer && !answer.correct ? actualPair ? [actualPair] : pairsForCountry(answer.countryCode) : [];
  const persist = (next: typeof progress) => {
    setProgress(next);
    try { setStorageError(!saveProgress(window.localStorage, next)); }
    catch { setStorageError(true); }
  };
  const start = () => {
    const first = plan[0];
    if (!first) return;
    setQuestions(fixed ? buildFixedSession(progress.history) : [questionFor(first, 0)]);
    setI(0); setAnswers([]); setConfidence(null); answered.current = false; setStage("quiz");
  };
  const choose = (code: string) => {
    if (!q || !confidence || answer || answered.current) return;
    answered.current = true;
    const record: AnswerRecord = { countryCode: q.country.code, chosen: code, correct: code === q.country.code,
      confidence, type: q.type, mode, answeredAt: new Date().toISOString() };
    setAnswers((a) => [...a, record]);
    persist({ ...progress, history: [...progress.history, record], scores: fixed ? progress.scores : {
      ...progress.scores, [q.country.code]: updateMastery(progress.scores[q.country.code] ?? 0.2, record.correct, confidence),
    } });
  };
  const next = () => {
    if (i + 1 >= SESSION_LENGTH) {
      persist({ ...progress, course: { ...progress.course, sessionsDone: progress.course.sessionsDone + 1 } });
      setStage("done"); return;
    }
    const country = plan[0];
    if (!fixed && country) setQuestions((old) => [...old, questionFor(country, i + 1)]);
    setI(i + 1); setConfidence(null); answered.current = false;
  };
  const reset = () => {
    if (!window.confirm("Reset all mastery scores and answer history?")) return;
    persist({ ...emptyProgress(), seed: Date.now() >>> 0, preTest: progress.preTest, tests: progress.tests, course: { ...progress.course, sessionsDone: 0 } });
    setStage("intro"); setQuestions([]); setAnswers([]); setI(0); setConfidence(null); answered.current = false;
  };
  const highlight: Record<string, "target" | "correct" | "wrong"> = {};
  if (q && answer) {
    if (!answer.correct) highlight[answer.chosen] = "wrong";
    highlight[q.country.code] = "correct";
  } else if (q?.type === "name") highlight[q.country.code] = "target";
  const missed = answers.filter((a) => !a.correct);
  const debugPlan = fixed ? nextFixedCountries(progress.history)
    : stage === "quiz" && !answer && q ? [q.country, ...plan.slice(1)] : plan;

  return (
    <div className="app-wrap">
      <header className="app-header">
        <p className="eyebrow">Map Quiz <span className="mode-label">Practice</span></p>
        <div className="header-actions">
          <Button asChild variant="link" size="sm"><Link to="/" search={{ mode, debug }}>Course home</Link></Button>
          {debug && <Button asChild variant="link" size="sm"><Link to="/post-test" search={{ mode, debug }}>Post test</Link></Button>}
          {debug && <Button asChild variant="link" size="sm"><Link to="/delayed-test" search={{ mode, debug }}>Delayed test</Link></Button>}
          <Button asChild variant="link" size="sm"><Link to="/welcome" search={{ mode, debug }}>Review the welcome page</Link></Button>
          {debug && <Button variant="ghost" size="sm" onClick={reset} disabled={!ready}><RotateCcw />Reset progress</Button>}
        </div>
      </header>
      {storageError && <p role="alert" className="storage-warning">Progress could not be saved in this browser. Your current round still works.</p>}
      {debug && ready && <DebugPanel progress={progress} fixed={fixed} countries={debugPlan} />}
      {stage === "intro" && (
        <main className="shell center">
          <div className="intro">
            <p className="eyebrow">Africa</p>
            <h1>Learn the 54 countries of Africa</h1>
            <p className="muted">{SESSION_LENGTH} questions per round</p>
            <Button className="btn" onClick={start} disabled={!ready}>Start practice</Button>
          </div>
        </main>
      )}
      {stage === "done" && (
        <main className="shell center">
          <div className={`intro ${!fixed ? "adaptive-summary" : ""}`}>
            <p className="eyebrow">Round complete</p>
            <h1>{answers.filter((a) => a.correct).length} / {SESSION_LENGTH}</h1>
            {!fixed && <LearnerMap scores={progress.scores} history={progress.history} />}
            {missed.length ? <><p className="muted">Countries to review:</p><ul className="missed">{Array.from(new Set(missed.map((a) => a.countryCode))).map((code) => <li key={code}>{countryName(code)}</li>)}</ul></> : <p className="muted">Perfect score!</p>}
            {!fixed && <section aria-labelledby="mixed-pairs-heading">
              <h2 id="mixed-pairs-heading">Pairs you still mix up</h2>
              {mixedPairs.length ? <ul className="missed">{mixedPairs.map((pair) => <li key={pair.id}>{pair.label} — {pairCounts[pair.id]}</li>)}</ul> : <p className="muted">No pair mix-ups recorded.</p>}
            </section>}
            {progress.course.sessionsDone < PRACTICE_TARGET && <p className="muted">Take a break before your next session. Spacing your practice helps you remember.</p>}
            <div className="test-actions">
              <Button asChild className="btn"><Link to="/" search={{ mode, debug }}>Return to course home</Link></Button>
              <Button variant="outline" onClick={start}>Start again</Button>
            </div>
          </div>
        </main>
      )}
      {stage === "quiz" && q && (
        <main className="shell quiz">
          <section className="side">
            <p className="eyebrow">Question {i + 1} of {SESSION_LENGTH}</p>
            <div className="progress" role="progressbar" aria-label="Round progress" aria-valuenow={i + (answer ? 1 : 0)} aria-valuemin={0} aria-valuemax={SESSION_LENGTH}><span style={{ width: `${((i + (answer ? 1 : 0)) / SESSION_LENGTH) * 100}%` }} /></div>
            {q.type === "locate" ? <><p className="muted">Click this country on the map</p><h2>{q.country.name}</h2></> : <p className="muted">Which country is highlighted?</p>}
            <fieldset className="confidence" disabled={!!answer}>
              <legend>How confident are you?</legend>
              <div className="confidence-options">{CONFIDENCES.map((value) => <Button key={value} variant={confidence === value ? "default" : "outline"} aria-pressed={confidence === value} onClick={() => setConfidence(value)}>{value}</Button>)}</div>
            </fieldset>
            {q.type === "name" && <div className="choices">{q.choices.map((c) => {
              const state = answer ? (c.code === q.country.code ? "correct" : c.code === answer.chosen ? "wrong" : "") : "";
              return <Button variant="outline" key={c.code} className={`choice ${state}`} disabled={!confidence || !!answer} onClick={() => choose(c.code)}>{c.name}</Button>;
            })}</div>}
            {answer && <div role="status" className={`feedback ${answer.correct ? "ok" : "bad"}`}>
              {answer.correct ? `Correct! That's ${q.country.name}.` : `You chose ${countryName(answer.chosen)}. The correct answer is ${q.country.name}.`}
              {feedbackPairs.map((pair) => <p key={pair.id}>{pair.hint}</p>)}
              <Button className="btn" onClick={next}>{i + 1 >= SESSION_LENGTH ? "See results" : "Next question"}</Button>
            </div>}
          </section>
          <AfricaMap highlight={highlight} onSelect={q.type === "locate" ? choose : undefined} disabled={!confidence || !!answer} />
        </main>
      )}
    </div>
  );
}
