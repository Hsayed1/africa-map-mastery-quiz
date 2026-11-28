import type { Progress } from "./progress";
import { TEST_KINDS, TEST_LABELS } from "./tests";

export const SURVEY_QUESTIONS = [
  "The tool was easy to use.",
  "The feedback after my answers helped me learn.",
  "The practice sessions kept me interested.",
  "I feel more confident about African geography than before.",
] as const;
export type Survey = { ratings: (number | null)[]; comments: string };
export type CourseProgress = { welcomeDone: boolean; sessionsDone: number; survey: Survey };
export const PRACTICE_TARGET = 4;
export function emptyCourse(): CourseProgress {
  return { welcomeDone: false, sessionsDone: 0, survey: { ratings: [null, null, null, null], comments: "" } };
}
export function restoreCourse(value: unknown, returning: boolean): CourseProgress {
  const course = emptyCourse();
  course.welcomeDone = returning;
  if (!value || typeof value !== "object") return course;
  const welcome: unknown = Reflect.get(value, "welcomeDone");
  course.welcomeDone = typeof welcome === "boolean" ? welcome : returning;
  const sessions: unknown = Reflect.get(value, "sessionsDone");
  if (typeof sessions === "number" && Number.isSafeInteger(sessions) && sessions >= 0) course.sessionsDone = sessions;
  const survey: unknown = Reflect.get(value, "survey");
  if (survey && typeof survey === "object") {
    const ratings: unknown = Reflect.get(survey, "ratings");
    if (Array.isArray(ratings)) course.survey.ratings = SURVEY_QUESTIONS.map((_, i) => {
      const rating: unknown = ratings[i];
      return typeof rating === "number" && Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : null;
    });
    const comments: unknown = Reflect.get(survey, "comments");
    if (typeof comments === "string") course.survey.comments = comments;
  }
  return course;
}
export function courseSteps(progress: Progress) {
  return [
    { label: "Welcome", to: "/welcome", done: progress.course.welcomeDone },
    { label: "Pre test", to: "/pre-test", done: !!progress.tests.pre || !!progress.preTest },
    { label: "Practice sessions", to: "/practice", done: progress.course.sessionsDone >= PRACTICE_TARGET },
    { label: "Post test", to: "/post-test", done: !!progress.tests.post },
    { label: "Delayed test", to: "/delayed-test", done: !!progress.tests.delayed },
  ] as const;
}
export function nextCourseStep(progress: Progress) {
  return courseSteps(progress).find((step) => !step.done) ?? { label: "Your results", to: "/results", done: true } as const;
}
export function resultsText(progress: Progress, includeGroupCode = true): string {
  const firstMode = progress.history[0]?.mode;
  const groupCode = firstMode === "adaptive" ? "A" : firstMode === "fixed" ? "B" : "none yet";
  const scores = TEST_KINDS.map((kind) => {
    const result = progress.tests[kind];
    const legacy = kind === "pre" ? progress.preTest : null;
    return `${TEST_LABELS[kind]}: Locate ${result ? `${result.locateScore}/15` : legacy ? `${legacy.score}/15` : "Not taken"}; Transfer ${result ? `${result.transferScore}/6` : "Unavailable"}`;
  });
  return ["Map Quiz — Africa", ...(includeGroupCode ? [`Group code: ${groupCode}`] : []), ...scores, `Practice sessions completed: ${progress.course.sessionsDone}`, "", "Feedback (1–5)",
    ...SURVEY_QUESTIONS.map((question, i) => `${question} ${progress.course.survey.ratings[i] ?? "Not answered"}`),
    `Comments: ${progress.course.survey.comments || "None"}`].join("\n");
}