import { createFileRoute } from "@tanstack/react-router";
import { Assessment } from "@/components/Assessment";

export const Route = createFileRoute("/delayed-test")({
  validateSearch: (search: Record<string, unknown>) => ({ mode: search['mode'] === "fixed" ? "fixed" as const : "adaptive" as const, debug: search['debug'] === true || search['debug'] === "true" }),
  head: () => ({ meta: [
    { title: "Delayed test — Map Quiz Africa" },
    { name: "description", content: "Check how much African geography knowledge you retain when you return later." },
    { property: "og:title", content: "Delayed test — Map Quiz Africa" },
    { property: "og:description", content: "Compare 15 map location and six transfer scores with your earlier tests." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DelayedTest,
});

function DelayedTest() { return <Assessment kind="delayed" search={Route.useSearch()} />; }
