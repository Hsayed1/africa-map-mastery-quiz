import { createFileRoute } from "@tanstack/react-router";
import { Assessment } from "@/components/Assessment";

export const Route = createFileRoute("/post-test")({
  validateSearch: (search: Record<string, unknown>) => ({ mode: search['mode'] === "fixed" ? "fixed" as const : "adaptive" as const, debug: search['debug'] === true || search['debug'] === "true" }),
  head: () => ({ meta: [
    { title: "Post test — Map Quiz Africa" },
    { name: "description", content: "Measure your African geography knowledge immediately after practice." },
    { property: "og:title", content: "Post test — Map Quiz Africa" },
    { property: "og:description", content: "Compare 15 map location and six transfer scores with your earlier tests." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PostTest,
});

function PostTest() { return <Assessment kind="post" search={Route.useSearch()} />; }
