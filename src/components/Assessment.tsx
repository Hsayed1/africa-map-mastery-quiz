import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AfricaMap } from "@/components/AfricaMap";
import { Button } from "@/components/ui/button";
import { DebugPanel } from "@/components/DebugPanel";
import { countryName } from "@/quiz/countries";
import { emptyProgress, loadProgress, saveProgress } from "@/quiz/progress";
import { completePreTest } from "@/quiz/preTest";
import { completeTest, shuffleOptions, TEST_KINDS, TEST_LABELS, TEST_LOCATE_CODES, TRANSFER_QUESTIONS, type LocateAnswer, type TestKind, type TestResult } from "@/quiz/tests";

type Props = { kind: TestKind; search: { mode: "adaptive" | "fixed"; debug: boolean } };

export function Assessment({ kind, search }: Props) {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<LocateAnswer[]>([]);
  const [transferAnswers, setTransferAnswers] = useState<string[]>([]);
  const [options, setOptions] = useState<string[]>([]);
  const [result, setResult] = useState<TestResult | null>(null);
  const [progress, setProgress] = useState(emptyProgress);
  const [storageError, setStorageError] = useState(false);
  const locked = useRef(false);
  useEffect(() => {
    if (kind === "delayed" && result) void navigate({ to: "/results", search, replace: true });
  }, [kind, result, navigate, search.mode, search.debug]);

  useEffect(() => {
    try {
      const saved = loadProgress(localStorage);
      setProgress(saved);
      setResult(saved.tests[kind] ?? null);
      // Old learners keep their original baseline and only add its transfer section.
      if (kind === "pre" && !saved.tests.pre && saved.preTest) setAnswers(saved.preTest.answers);
    } catch { /* The assessment still works when browser storage is unavailable. */ }
    setReady(true);
  }, [kind]);

  const transfer = TRANSFER_QUESTIONS[kind][transferAnswers.length];
  useEffect(() => {
    if (!ready || result) return;
    setOptions(answers.length === 15 && transfer ? shuffleOptions(transfer.options) : []);
    locked.current = false;
  }, [ready, result, answers.length, transferAnswers.length, transfer]);

  const code = TEST_LOCATE_CODES[kind][answers.length];
  const chooseCountry = (chosen: string) => {
    if (!ready || result || !code || locked.current) return;
    locked.current = true;
    setAnswers([...answers, { countryCode: code, chosen, correct: code === chosen }]);
  };
  const chooseTransfer = (chosen: string) => {
    if (!ready || result || !transfer || !options.includes(chosen) || locked.current) return;
    locked.current = true;
    const next = [...transferAnswers, chosen];
    setOptions([]);
    setTransferAnswers(next);
    if (next.length !== 6) return;
    const completed = completeTest(kind, answers, next, new Date().toISOString());
    setResult(completed);
    try {
      const saved = loadProgress(localStorage);
      const updated = { ...saved, tests: { ...saved.tests, [kind]: completed },
        preTest: kind === "pre" ? completePreTest(answers, completed.completedAt) : saved.preTest };
      setProgress(updated);
      setStorageError(!saveProgress(localStorage, updated));
    } catch { setStorageError(true); }
  };

  if (!ready) return <main className="shell" aria-busy="true" />;
  if (result) return <main className="shell center"><div className="intro test-results">
    <p className="eyebrow">{TEST_LABELS[kind]}</p>
    <h1>Test complete</h1>
    <dl className="test-scores">
      <div><dt>Locate</dt><dd>{result.locateScore} / 15</dd></div>
      <div><dt>Transfer</dt><dd>{result.transferScore} / 6</dd></div>
    </dl>
    {kind !== "pre" && <table className="test-comparison">
      <caption>Scores so far</caption>
      <thead><tr><th scope="col">Test</th><th scope="col">Locate</th><th scope="col">Transfer</th></tr></thead>
      <tbody>{TEST_KINDS.flatMap((testKind) => {
        const taken = progress.tests[testKind];
        const legacy = testKind === "pre" ? progress.preTest : null;
        return taken || legacy ? [<tr key={testKind}><th scope="row">{TEST_LABELS[testKind]}</th><td>{taken?.locateScore ?? legacy?.score} / 15</td><td>{taken ? `${taken.transferScore} / 6` : "—"}</td></tr>] : [];
      })}</tbody>
    </table>}
    {storageError && <p role="alert" className="muted">Your result could not be saved in this browser.</p>}
    <div className="test-actions">
      <Button asChild className="btn"><Link to="/" search={search}>Return to course home</Link></Button>
      {kind === "post" && <Button asChild variant="outline"><Link to="/delayed-test" search={search}>Take the delayed test</Link></Button>}
    </div>
  </div></main>;

  return <div className="app-wrap">
    <header className="app-header"><p className="eyebrow">Map Quiz <span className="mode-label">{TEST_LABELS[kind]}</span></p><Button asChild variant="link"><Link to="/" search={search}>Course home</Link></Button></header>
    {search.debug && <DebugPanel progress={progress} fixed={search.mode === "fixed"} />}
    {kind === "delayed" && <p className="delayed-assessment-note muted">The delayed test works best the next day. Take it when you are ready.</p>}
    {code ? <main className="shell quiz"><section className="side">
      <p className="eyebrow">Locate · Question {answers.length + 1} of 15</p>
      <p className="muted">Click this country on the map</p><h2>{countryName(code)}</h2>
    </section><AfricaMap onSelect={chooseCountry} /></main>
      : transfer && <main className="shell transfer-layout"><section className="side">
        <p className="eyebrow">Transfer · Question {transferAnswers.length + 1} of 6</p>
        <h2>{transfer.prompt}</h2>
        <div className="choices">{options.map((option) => <Button key={option} variant="outline" className="choice" onClick={() => chooseTransfer(option)}>{option}</Button>)}</div>
      </section></main>}
  </div>;
}