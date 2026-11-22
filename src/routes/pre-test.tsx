import { createFileRoute } from "@tanstack/react-router";
import { Assessment } from "@/components/Assessment";

export const Route = createFileRoute("/pre-test")({
  validateSearch: (search: Record<string, unknown>) => ({ mode: search['mode'] === "fixed" ? "fixed" as const : "adaptive" as const, debug: search['debug'] === true || search['debug'] === "true" }),
  head: () => ({ meta: [
    { title: "Pre-test — Map Quiz Africa" },
    { name: "description", content: "Check your starting knowledge with 15 map locations and six African geography transfer questions." },
    { property: "og:title", content: "Pre-test — Map Quiz Africa" },
    { property: "og:description", content: "Measure your starting African geography knowledge before practice." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PreTest,
});

function PreTest() { return <Assessment kind="pre" search={Route.useSearch()} />; }
