import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AfricaMap } from "@/components/AfricaMap";
import { DebugPanel } from "@/components/DebugPanel";
import { useProgress } from "@/hooks/use-progress";
import { courseSteps, nextCourseStep, PRACTICE_TARGET } from "@/quiz/course";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => ({ mode: search['mode'] === "fixed" ? "fixed" as const : "adaptive" as const, debug: search['debug'] === true || search['debug'] === "true" }),
  head: () => ({ meta: [
    { title: "Your course — Map Quiz Africa" },
    { name: "description", content: "Follow your African geography course from welcome and pre-test through practice and final results." },
    { property: "og:title", content: "Your course — Map Quiz Africa" },
    { property: "og:description", content: "Your progress through learning the locations and names of Africa’s 54 countries." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CourseHome,
});
function CourseHome() {
  const search = Route.useSearch();
  const { progress, ready, storageError } = useProgress();
  const next = nextCourseStep(progress);
  return <div className="app-wrap">
    <header className="app-header"><p className="eyebrow">Map Quiz</p><Button asChild variant="link"><Link to="/results" search={search}>My results</Link></Button></header>
    {search.debug && ready && <DebugPanel progress={progress} fixed={search.mode === "fixed"} />}
    <main className="shell course-layout">
      <section className="course-copy">
        <p className="eyebrow">Africa · 54 countries</p>
        <h1>Your geography course</h1>
        <ol className="course-steps">{courseSteps(progress).map((step, i) => <li key={step.label}>
          <span className={`step-status ${step.done ? "done" : ""}`} aria-label={step.done ? "Complete" : "Not complete"}>{step.done ? <Check size={18} /> : i + 1}</span>
          <Button asChild variant="link"><Link to={step.to} search={search}>{step.label}</Link></Button>
          {step.to === "/practice" && <span className="muted session-count">{progress.course.sessionsDone} of {PRACTICE_TARGET} sessions completed</span>}
        </li>)}</ol>
        <div className="test-actions"><Button asChild disabled={!ready}><Link to={next.to} search={search}>Next step <ArrowRight size={16} /></Link></Button><span className="muted">{next.label}</span></div>
        <div className="course-options">
          <Button asChild variant="outline"><Link to="/practice" search={search}><Play size={16} />Start practice</Link></Button>
          <Button asChild variant="link"><Link to="/post-test" search={search}>Post test</Link></Button>
          <Button asChild variant="link"><Link to="/delayed-test" search={search}>Delayed test</Link></Button>
        </div>
        <p className="muted delayed-note">The delayed test works best the next day. Take it when you are ready.</p>
        {storageError && <p role="alert">Your progress could not be saved in this browser.</p>}
      </section>
      <AfricaMap disabled />
    </main>
  </div>;
}
