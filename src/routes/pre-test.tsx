import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AfricaMap } from "@/components/AfricaMap";
import { Button } from "@/components/ui/button";
import { loadProgress, saveProgress } from "@/quiz/progress";
import { completePreTest, PRE_TEST_COUNTRIES, type PreTestAnswer, type PreTestResult } from "@/quiz/preTest";

export const Route = createFileRoute("/pre-test")({
  validateSearch: (search: Record<string, unknown>) => ({ mode: search['mode'] === "fixed" ? "fixed" as const : "adaptive" as const, debug: search['debug'] === true || search['debug'] === "true" }),
  head: () => ({ meta: [
    { title: "Pre-test — Map Quiz Africa" },
    { name: "description", content: "Check your starting knowledge with 15 African country location questions." },
    { property: "og:title", content: "Pre-test — Map Quiz Africa" },
    { property: "og:description", content: "A consistent, 15-question map pre-test before African geography practice." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PreTest,
});

function PreTest() {
  const search = Route.useSearch();
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<PreTestAnswer[]>([]);
  const [result, setResult] = useState<PreTestResult | null>(null);
  const [storageError, setStorageError] = useState(false);
  const locked = useRef(false);
  useEffect(() => {
    try { setResult(loadProgress(localStorage).preTest); } catch { /* Continue the test. */ }
    setReady(true);
  }, []);
  const country = PRE_TEST_COUNTRIES[answers.length];
  const choose = (chosen: string) => {
    if (!country || !ready || result || locked.current) return;
    locked.current = true;
    const next = [...answers, { countryCode: country.code, chosen, correct: chosen === country.code }];
    setAnswers(next);
    if (next.length === 15) {
      const completed = completePreTest(next, new Date().toISOString());
      setResult(completed);
      try { setStorageError(!saveProgress(localStorage, { ...loadProgress(localStorage), preTest: completed })); }
      catch { setStorageError(true); }
    }
  };
  useEffect(() => { locked.current = false; }, [answers.length]);
  if (!ready) return <main className="shell" aria-busy="true" />;
  if (result) return <main className="shell center"><div className="intro">
    <h1>Pre test complete</h1><p className="pre-test-score">{result.score} / 15</p>
    {storageError && <p role="alert" className="muted">Your result could not be saved in this browser.</p>}
    <Button asChild className="btn"><Link to="/" search={search}>Start practice</Link></Button>
  </div></main>;
  return <div className="app-wrap">
    <header className="app-header"><p className="eyebrow">Map Quiz <span className="mode-label">Pre test</span></p></header>
    {country && <main className="shell quiz"><section className="side">
      <p className="eyebrow">Question {answers.length + 1} of 15</p>
      <p className="muted">Click this country on the map</p><h2>{country.name}</h2>
    </section><AfricaMap onSelect={choose} /></main>}
  </div>;
}