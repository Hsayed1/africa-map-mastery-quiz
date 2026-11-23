import { COUNTRIES } from "./countries";
import { CONFIDENCES, initialMastery, type Confidence, type MasteryScores } from "./masteryModel";
import { restorePreTest, type PreTestResult } from "./preTest";
import { restoreTests, type TestResults } from "./tests";
import { emptyCourse, restoreCourse, type CourseProgress } from "./course";

export const STORAGE_KEY = "africa-map-quiz-progress-v1";
export type AnswerRecord = {
  countryCode: string; chosen: string; correct: boolean; confidence: Confidence;
  type: "locate" | "name"; mode: "adaptive" | "fixed"; answeredAt: string;
};
export type Progress = { version: 1; scores: MasteryScores; history: AnswerRecord[]; seed: number; preTest: PreTestResult | null; tests: TestResults; course: CourseProgress };
export function emptyProgress(): Progress {
  return { version: 1, scores: initialMastery(), history: [], seed: 1, preTest: null, tests: {}, course: emptyCourse() };
}

export function loadProgress(storage: Pick<Storage, "getItem">): Progress {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { ...emptyProgress(), seed: Date.now() >>> 0 };
    const parsed = JSON.parse(raw);
    if (parsed.version !== 1 || !parsed.scores || !Array.isArray(parsed.history)) return emptyProgress();
    const scores = initialMastery();
    for (const { code } of COUNTRIES) {
      const value = parsed.scores[code];
      if (typeof value === "number" && Number.isFinite(value)) scores[code] = Math.max(0, Math.min(1, value));
    }
    const codes = new Set(COUNTRIES.map((c) => c.code));
    const history = parsed.history.filter((a: AnswerRecord | null) => a && codes.has(a.countryCode)
      && codes.has(a.chosen) && typeof a.correct === "boolean" && CONFIDENCES.includes(a.confidence)
      && ["locate", "name"].includes(a.type) && ["adaptive", "fixed"].includes(a.mode) && typeof a.answeredAt === "string");
    const preTest = restorePreTest(parsed.preTest), tests = restoreTests(parsed.tests);
    return { version: 1, scores, history, seed: Number.isFinite(parsed.seed) ? parsed.seed : 1, preTest, tests,
      course: restoreCourse(parsed.course, !!preTest || Object.keys(tests).length > 0 || history.length > 0) };
  } catch { return emptyProgress(); }
}

export function saveProgress(storage: Pick<Storage, "setItem">, progress: Progress): boolean {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(progress)); return true; }
  catch { return false; }
}