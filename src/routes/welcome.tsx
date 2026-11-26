import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AfricaMap } from "@/components/AfricaMap";
import { loadProgress, saveProgress } from "@/quiz/progress";
import { DebugPanel } from "@/components/DebugPanel";
import { useProgress } from "@/hooks/use-progress";

export const Route = createFileRoute("/welcome")({
  validateSearch: (search: Record<string, unknown>) => ({ mode: search['mode'] === "fixed" ? "fixed" as const : "adaptive" as const, debug: search['debug'] === true || search['debug'] === "true" }),
  head: () => ({ meta: [
    { title: "Welcome — Map Quiz Africa" },
    { name: "description", content: "Learn the locations and names of Africa’s 54 countries with a short pre-test and focused practice." },
    { property: "og:title", content: "Welcome — Map Quiz Africa" },
    { property: "og:description", content: "Begin with a short pre-test, then build confidence with African geography practice." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Welcome,
});

function Welcome() {
  const search = Route.useSearch();
  const { progress, ready } = useProgress();
  const [returning, setReturning] = useState(false);
  useEffect(() => {
    try { const progress = loadProgress(localStorage); setReturning(!!progress.preTest || !!progress.tests.pre); saveProgress(localStorage, { ...progress, course: { ...progress.course, welcomeDone: true } }); } catch { /* Welcome remains usable without storage. */ }
  }, []);
  return <div className="app-wrap">
    <header className="app-header"><p className="eyebrow">Map Quiz <span className="mode-label">Welcome</span></p><Button asChild variant="link"><Link to="/" search={search}>Course home</Link></Button></header>
    {search.debug && ready && <DebugPanel progress={progress} fixed={search.mode === "fixed"} />}
    <main className="shell welcome-layout">
      <section className="welcome-copy">
        <p className="eyebrow">Africa · 54 countries</p>
        <h1>Learn the countries of Africa</h1>
        <p>Learn the location and name of every one of Africa’s 54 countries.</p>
        <h2>Your plan</h2>
        <p>Begin with a short pre-test, then build your knowledge with practice sessions of about 10 minutes each. Take the post test after practice and return later for the delayed test.</p>
        <h2>How the quiz works</h2>
        <p>In Locate questions, click the named country on the map. In Name questions, choose the name of the highlighted country.</p>
        <p>Before each practice answer, choose <strong>Guess</strong>, <strong>Think so</strong>, or <strong>Sure</strong>. You’ll get immediate feedback after each answer.</p>
        <p>Each test has 15 Locate questions and six multiple-choice geography questions, without confidence choices or answer feedback.</p>
        <div className="welcome-actions">
          {returning ? <Button asChild className="btn"><Link to="/" search={search}>Return to course home</Link></Button> : <Button asChild className="btn"><Link to="/pre-test" search={search}>Take the pre test</Link></Button>}
        </div>
      </section>
      <AfricaMap disabled />
    </main>
  </div>;
}