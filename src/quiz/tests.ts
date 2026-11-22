import { COUNTRIES } from "./countries";

export const TEST_KINDS = ["pre", "post", "delayed"] as const;
export type TestKind = typeof TEST_KINDS[number];
export const TEST_LABELS: Record<TestKind, string> = { pre: "Pre test", post: "Post test", delayed: "Delayed test" };
export const TEST_LOCATE_CODES = {
  pre: ["EGY", "ZAF", "KEN", "MDG", "NGA", "NER", "GIN", "GNB", "COG", "COD", "GMB", "LSO", "RWA", "DJI", "SYC"],
  post: ["RWA", "GIN", "ZAF", "SYC", "COD", "KEN", "GMB", "NGA", "DJI", "COG", "MDG", "EGY", "LSO", "NER", "GNB"],
  delayed: ["GNB", "DJI", "NGA", "LSO", "EGY", "COG", "NER", "SYC", "KEN", "RWA", "ZAF", "GMB", "COD", "GIN", "MDG"],
} as const;

export type TransferQuestion = { prompt: string; options: readonly string[]; correctAnswer: string };
const question = (prompt: string, correctAnswer: string, ...others: string[]): TransferQuestion => ({ prompt, correctAnswer, options: [correctAnswer, ...others] });
export const TRANSFER_QUESTIONS: Record<TestKind, readonly TransferQuestion[]> = {
  pre: [
    question("Which country borders Kenya?", "Ethiopia", "Nigeria", "Namibia", "Senegal"),
    question("Which country borders Chad?", "Libya", "Ghana", "Angola", "Tunisia"),
    question("Which country borders Zambia?", "Zimbabwe", "Kenya", "Morocco", "Egypt"),
    question("Which country borders Senegal?", "Mali", "Ghana", "Niger", "Togo"),
    question("Which of these countries is landlocked?", "Ethiopia", "Ghana", "Kenya", "Tanzania"),
    question("Which of these is an island country?", "Mauritius", "Mauritania", "Mozambique", "Morocco"),
  ],
  post: [
    question("Which country borders Tanzania?", "Malawi", "Angola", "Gabon", "Togo"),
    question("Which country borders Algeria?", "Mali", "Nigeria", "Egypt", "Sudan"),
    question("Which country borders Ghana?", "Togo", "Benin", "Nigeria", "Guinea"),
    question("Which country borders Namibia?", "Angola", "Malawi", "Tanzania", "Lesotho"),
    question("Which of these countries is landlocked?", "Uganda", "Kenya", "Somalia", "Tanzania"),
    question("Which of these is an island country?", "Seychelles", "Senegal", "Sudan", "Somalia"),
  ],
  delayed: [
    question("Which country borders Mozambique?", "Malawi", "Kenya", "Angola", "Botswana"),
    question("Which country borders Niger?", "Benin", "Ghana", "Togo", "Senegal"),
    question("Which country borders Egypt?", "Libya", "Chad", "Ethiopia", "Algeria"),
    question("Which country borders Cameroon?", "Gabon", "Angola", "Niger", "Benin"),
    question("Which of these countries is landlocked?", "Zambia", "Angola", "Gabon", "Namibia"),
    question("Which of these is an island country?", "Comoros", "Cameroon", "Chad", "Congo"),
  ],
};

export type LocateAnswer = { countryCode: string; chosen: string; correct: boolean };
export type TestResult = { kind: TestKind; locateScore: number; transferScore: number; missedCountries: string[]; answers: LocateAnswer[]; transferAnswers: string[]; completedAt: string };
export type TestResults = Partial<Record<TestKind, TestResult>>;

export function shuffleOptions(options: readonly string[], random: () => number = Math.random): string[] {
  const shuffled = [...options];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = shuffled[i], b = shuffled[j];
    if (a !== undefined && b !== undefined) { shuffled[i] = b; shuffled[j] = a; }
  }
  return shuffled;
}

export function completeTest(kind: TestKind, answers: readonly LocateAnswer[], transferAnswers: readonly string[], completedAt: string): TestResult {
  const codes = new Set(COUNTRIES.map((c) => c.code));
  if (answers.length !== 15 || answers.some((a, i) => !a || a.countryCode !== TEST_LOCATE_CODES[kind][i] || !codes.has(a.chosen))
    || transferAnswers.length !== 6 || transferAnswers.some((answer, i) => !TRANSFER_QUESTIONS[kind][i]?.options.includes(answer))) {
    throw new Error("Incomplete test");
  }
  const checked = answers.map((a) => ({ ...a, correct: a.chosen === a.countryCode }));
  return { kind, locateScore: checked.filter((a) => a.correct).length,
    transferScore: transferAnswers.filter((a, i) => a === TRANSFER_QUESTIONS[kind][i]?.correctAnswer).length,
    missedCountries: checked.filter((a) => !a.correct).map((a) => a.countryCode),
    answers: checked, transferAnswers: [...transferAnswers], completedAt };
}

export function restoreTests(value: unknown): TestResults {
  const results: TestResults = {};
  if (!value || typeof value !== "object") return results;
  for (const kind of TEST_KINDS) {
    const raw: unknown = Reflect.get(value, kind);
    if (!raw || typeof raw !== "object") continue;
    const answers: unknown = Reflect.get(raw, "answers"), transfer: unknown = Reflect.get(raw, "transferAnswers"), date: unknown = Reflect.get(raw, "completedAt");
    if (!Array.isArray(answers) || !Array.isArray(transfer) || typeof date !== "string") continue;
    try { results[kind] = completeTest(kind, answers, transfer, date); } catch { /* Ignore incomplete results, not practice progress. */ }
  }
  return results;
}