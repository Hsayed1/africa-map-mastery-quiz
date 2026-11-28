<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep mastery arithmetic in `src/quiz/masteryModel.ts`, scheduling in `scheduler.ts`, and versioned browser persistence in `progress.ts` so each learning rule is independently testable without a server.
- Forecast adaptive questions using the saved seed and adaptive answer history; forecasts assume no new mistakes and recalculate after answers so debugging does not consume randomness or change the quiz.
- Restore localStorage only after hydration; fixed mode records confidence/history but never updates mastery or influences adaptive scheduling.
- Keep confusable-pair definitions and comparisons in `src/quiz/confusablePairs.ts`; derive cumulative adaptive-only confusion counts from persisted answer history to avoid duplicate state and preserve existing saves.
- Welcome and each assessment use separate content routes with a shared assessment screen; keep all three forms and scoring in `src/quiz/tests.ts`, retaining `preTest.ts` as a legacy compatibility adapter so old baselines remain usable.
- Store assessments separately from practice history/mastery in version-1 browser progress; preserve old Locate-only baselines and display an unavailable transfer score rather than inventing one.
- Shuffle transfer choices only when a question is shown after hydration, independently of the adaptive seed, so tests never influence practice scheduling.
- Derive learner-map bands and seen status from mastery and adaptive target history in `src/quiz/learnerMap.ts`; reuse `AfricaMap` geometry and controls without mutating learning or scheduling state.
- Use `/` for course home, `/practice` for sessions, and `/results` for final feedback; carry validated mode/debug search on every course link to preserve group assignment.
- Keep course completion and survey under the existing version-1 progress object; store session completions explicitly rather than inferring completed rounds from partial answer history.
- Keep next-step decisions, survey validation, and result-text formatting in `src/quiz/course.ts` and share the developer panel across course pages so progress logic stays independently testable.
- Derive copied group assignment from the first saved practice answer, not URL mode, and omit it from on-screen fallback text so switching views cannot relabel a learner or expose the code.
- Keep fixed practice order, history-based offsets, and previews in `src/quiz/fixedOrder.ts`; derive offsets only from saved fixed answers so sessions continue without affecting adaptive state.
