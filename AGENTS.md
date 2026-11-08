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
- Welcome and pre-test use separate content routes; keep the fixed pre-test set and scoring in `src/quiz/preTest.ts`, and store its baseline result separately from practice history/mastery in version-1 progress so assessment cannot influence adaptive practice.
