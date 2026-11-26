import { describe, expect, it } from "vitest";
import { courseSteps, nextCourseStep, restoreCourse, resultsText } from "./course";
import { emptyProgress, loadProgress, saveProgress, STORAGE_KEY } from "./progress";
import { completeTest, TEST_LOCATE_CODES, TRANSFER_QUESTIONS } from "./tests";

describe("course progress", () => {
  it("guides welcome, pre, one practice session, post, delayed, and final results in order", () => {
    const progress = emptyProgress();
    expect(nextCourseStep(progress).to).toBe("/welcome");
    progress.course.welcomeDone = true;
    expect(nextCourseStep(progress).to).toBe("/pre-test");
    const result = (kind: "pre" | "post" | "delayed") => completeTest(kind,
      TEST_LOCATE_CODES[kind].map((code) => ({ countryCode: code, chosen: code, correct: true })),
      TRANSFER_QUESTIONS[kind].map((q) => q.correctAnswer), "2026-11-23");
    progress.tests.pre = result("pre");
    expect(nextCourseStep(progress).to).toBe("/practice");
    progress.course.sessionsDone = 1;
    expect(nextCourseStep(progress).to).toBe("/post-test");
    progress.tests.post = result("post");
    expect(nextCourseStep(progress).to).toBe("/delayed-test");
    progress.tests.delayed = result("delayed");
    expect(nextCourseStep(progress).to).toBe("/results");
    expect(courseSteps(progress).every((step) => step.done)).toBe(true);
  });
  it("persists repeated completed sessions and four 1–5 survey ratings with comments", () => {
    const progress = emptyProgress();
    progress.course = { welcomeDone: true, sessionsDone: 3, survey: { ratings: [1, 2, 4, 5], comments: "Useful practice" } };
    saveProgress(localStorage, progress);
    expect(loadProgress(localStorage).course).toEqual(progress.course);
    expect(restoreCourse({ survey: { ratings: [0, 6, 1.5, 5] } }, false).survey.ratings).toEqual([null, null, null, 5]);
  });
  it("preserves old progress without inventing completed sessions", () => {
    const progress = emptyProgress();
    const { course: _course, ...legacy } = progress;
    legacy.history.push({ countryCode: "NGA", chosen: "NGA", correct: true, confidence: "Sure", mode: "fixed", type: "locate", answeredAt: "2026-11-23" });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
    expect(loadProgress(localStorage).course.welcomeDone).toBe(true);
    expect(loadProgress(localStorage).course.sessionsDone).toBe(0);
  });
  it("copies actual scores and survey values without inventing unavailable scores", () => {
    const progress = emptyProgress();
    progress.tests.post = completeTest("post", TEST_LOCATE_CODES.post.map((code) => ({ countryCode: code, chosen: "NGA", correct: code === "NGA" })), TRANSFER_QUESTIONS.post.map((q) => q.correctAnswer), "2026-11-23");
    progress.course.survey = { ratings: [5, 4, 3, 2], comments: "Thank you" };
    const text = resultsText(progress);
    expect(text).toContain("Post test: Locate 1/15; Transfer 6/6");
    expect(text).toContain("Pre test: Locate Not taken; Transfer Unavailable");
    expect(text).toContain("The tool was easy to use. 5");
    expect(text).toContain("Comments: Thank you");
  });
});