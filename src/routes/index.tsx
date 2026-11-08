import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AfricaMap } from "@/components/AfricaMap";
import { countryName } from "@/quiz/countries";
import { buildSession, SESSION_LENGTH } from "@/quiz/questions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Map Quiz — Learn the 54 countries of Africa" },
      { name: "description", content: "An interactive map quiz to learn and locate all 54 countries of Africa." },
      { property: "og:title", content: "Map Quiz — Africa" },
      { property: "og:description", content: "Click the map, name the countries, learn Africa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Answer = { chosen: string; correct: boolean };

function Index() {
  const questions = useMemo(() => buildSession(), []);
  const [stage, setStage] = useState<"intro" | "quiz" | "done">("intro");
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const q = questions[i]!;
  const answer = answers[i];

  const start = () => { setI(0); setAnswers([]); setStage("quiz"); };
  const choose = (code: string) => {
    if (answer) return;
    setAnswers((a) => [...a, { chosen: code, correct: code === q.country.code }]);
  };
  const next = () => (i + 1 >= questions.length ? setStage("done") : setI(i + 1));

  if (stage === "intro") {
    return (
      <main className="shell center">
        <div className="panel intro">
          <p className="eyebrow">Map Quiz</p>
          <h1>Learn the 54 countries of Africa</h1>
          <p className="muted">Find countries on the map and name highlighted ones. {SESSION_LENGTH} questions per round. Zoom in with the buttons or your scroll wheel for small countries.</p>
          <button className="btn" onClick={start}>Start</button>
        </div>
      </main>
    );
  }

  if (stage === "done") {
    const missed = questions.filter((_, k) => !answers[k]?.correct);
    return (
      <main className="shell center">
        <div className="panel intro">
          <p className="eyebrow">Round complete</p>
          <h1>{SESSION_LENGTH - missed.length} / {SESSION_LENGTH}</h1>
          {missed.length ? (
            <>
              <p className="muted">Countries to review:</p>
              <ul className="missed">{missed.map((m) => <li key={m.country.code}>{m.country.name}</li>)}</ul>
            </>
          ) : <p className="muted">Perfect score!</p>}
          <button className="btn" onClick={start}>Start again</button>
        </div>
      </main>
    );
  }

  const highlight: Record<string, "target" | "correct" | "wrong"> = {};
  if (answer) {
    if (!answer.correct) highlight[answer.chosen] = "wrong";
    highlight[q.country.code] = "correct";
  } else if (q.type === "name") highlight[q.country.code] = "target";

  return (
    <main className="shell quiz">
      <section className="side">
        <p className="eyebrow">Question {i + 1} of {questions.length}</p>
        <div className="progress"><span style={{ width: `${((i + (answer ? 1 : 0)) / questions.length) * 100}%` }} /></div>
        {q.type === "locate" ? (
          <>
            <p className="muted">Click this country on the map</p>
            <h2>{q.country.name}</h2>
          </>
        ) : (
          <>
            <p className="muted">Which country is highlighted?</p>
            <div className="choices">
              {q.choices.map((c) => {
                const state = answer ? (c.code === q.country.code ? "correct" : c.code === answer.chosen ? "wrong" : "") : "";
                return <button key={c.code} className={`choice ${state}`} disabled={!!answer} onClick={() => choose(c.code)}>{c.name}</button>;
              })}
            </div>
          </>
        )}
        {answer && (
          <div className={`feedback ${answer.correct ? "ok" : "bad"}`}>
            {answer.correct ? `Correct! That's ${q.country.name}.` : `You chose ${countryName(answer.chosen)}. The correct answer is ${q.country.name}.`}
            <button className="btn" onClick={next}>{i + 1 >= questions.length ? "See results" : "Next question"}</button>
          </div>
        )}
      </section>
      <AfricaMap highlight={highlight} onSelect={q.type === "locate" ? choose : undefined} disabled={!!answer} />
    </main>
  );
}
