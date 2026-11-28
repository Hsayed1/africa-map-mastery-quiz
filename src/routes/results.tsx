import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DebugPanel } from "@/components/DebugPanel";
import { useProgress } from "@/hooks/use-progress";
import { resultsText, SURVEY_QUESTIONS } from "@/quiz/course";
import { TEST_KINDS, TEST_LABELS } from "@/quiz/tests";

export const Route = createFileRoute("/results")({
  validateSearch: (search: Record<string, unknown>) => ({ mode: search['mode'] === "fixed" ? "fixed" as const : "adaptive" as const, debug: search['debug'] === true || search['debug'] === "true" }),
  head: () => ({ meta: [
    { title: "Your results — Map Quiz Africa" },
    { name: "description", content: "Compare your pre, post, and delayed test scores and share feedback on your African geography course." },
    { property: "og:title", content: "Your results — Map Quiz Africa" },
    { property: "og:description", content: "Your geography test scores and learning experience feedback." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Results,
});
function Results() {
  const search = Route.useSearch();
  const { progress, ready, storageError, persist } = useProgress();
  const [copyStatus, setCopyStatus] = useState("");
  const rate = (index: number, value: number) => {
    const ratings = [...progress.course.survey.ratings]; ratings[index] = value;
    persist({ ...progress, course: { ...progress.course, survey: { ...progress.course.survey, ratings } } });
    setCopyStatus("");
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(resultsText(progress)); setCopyStatus("Results copied."); }
    catch { setCopyStatus("Copy is unavailable in this browser. Select and copy the text below."); }
  };
  return <div className="app-wrap">
    <header className="app-header"><p className="eyebrow">Map Quiz</p><Button asChild variant="link"><Link to="/" search={search}>Course home</Link></Button></header>
    {search.debug && ready && <DebugPanel progress={progress} fixed={search.mode === "fixed"} />}
    <main className="shell final-layout">
      <p className="eyebrow">Your results</p><h1>{progress.tests.delayed ? "Thank you for learning with us" : "Your scores so far"}</h1>
      {progress.tests.delayed && <p>Thank you for taking part in the Map Quiz course.</p>}
      <div className="final-scores">{TEST_KINDS.map((kind) => {
        const result = progress.tests[kind], legacy = kind === "pre" ? progress.preTest : null;
        return <section key={kind}><h2>{TEST_LABELS[kind]}</h2><dl>
          <div><dt>Locate</dt><dd>{result ? `${result.locateScore} / 15` : legacy ? `${legacy.score} / 15` : "Not taken"}</dd></div>
          <div><dt>Transfer</dt><dd>{result ? `${result.transferScore} / 6` : "Unavailable"}</dd></div>
        </dl></section>;
      })}</div>
      <section className="survey" aria-labelledby="survey-heading"><h2 id="survey-heading">Your feedback</h2>
        {SURVEY_QUESTIONS.map((question, index) => <fieldset key={question} disabled={!ready}>
          <legend>{question}</legend>
          <div className="survey-ratings" role="group" aria-label={question}>{[1, 2, 3, 4, 5].map((value) => <Button key={value} variant={progress.course.survey.ratings[index] === value ? "default" : "outline"} aria-pressed={progress.course.survey.ratings[index] === value} aria-label={`${value} — ${value === 1 ? "Strongly disagree" : value === 5 ? "Strongly agree" : value === 3 ? "Neutral" : value === 2 ? "Disagree" : "Agree"}`} onClick={() => rate(index, value)}>{value}</Button>)}</div>
          <div className="rating-labels muted"><span>1 · Strongly disagree</span><span>5 · Strongly agree</span></div>
        </fieldset>)}
        <label htmlFor="survey-comments">Comments</label>
        <textarea id="survey-comments" rows={4} value={progress.course.survey.comments} disabled={!ready} onChange={(event) => { persist({ ...progress, course: { ...progress.course, survey: { ...progress.course.survey, comments: event.target.value } } }); setCopyStatus(""); }} />
      </section>
      {storageError && <p role="alert">Your answers could not be saved in this browser.</p>}
      <div className="test-actions"><Button disabled={!ready} onClick={copy}>{copyStatus === "Results copied." ? <Check /> : <Copy />}Copy my results</Button><Button asChild variant="outline"><Link to="/practice" search={search}>Practice again</Link></Button></div>
      <p role="status">{copyStatus}</p>
      {copyStatus.startsWith("Copy is unavailable") && <textarea aria-label="Results to copy" readOnly rows={12} value={resultsText(progress, false)} />}
    </main>
  </div>;
}
