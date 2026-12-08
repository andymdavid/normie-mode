# Refresh reliability — 3 December 2026

The daily pipeline succeeds with the catch-up mappings at `2d74bf4`, while scheduled V2 defaults still use the older `b49630d` tooling branch. Keep exact-version safeguards in place; correct the source dependency instead of accepting changed aliases.

Registered review-only run: `5a626336-9a95-4c4c-b357-8d89f00b1bdf`. Source branch: `maintenance/model-catchup`; `pushReviewBranch: false`. Install, health checks, imports and full `npm run verify` passed, retaining content/SEO review warnings. Imports produced 1,609 Epoch results, 35 specifications and 917 leaderboard entries (source date 22 November). Ten hub-task picks differ from the catch-up baseline, not from production. Nothing was published.

## Recommendation changes against catch-up baseline

| Task | Before: best | After: best |
|---|---|---|
| studying | gpt-6-2-astra, gemini-4-carbon | gemini-4-carbon, gemini-4-neon |
| business | gemini-4-carbon | gemini-4-neon |
| research | gemini-4-carbon | gemini-4-carbon |
| health | gemini-4-neon, gemini-4-carbon | gemini-4-neon, gemini-4-carbon |
| documents-notes | claude-opus-5-5 | gemini-4-carbon, gemini-4-neon |
| finance-accounting | gemini-4-carbon | gemini-4-carbon |
| maths-science | gemini-4-carbon, claude-fable-5-1 | gemini-4-neon, gemini-4-carbon |
| excel-spreadsheets | claude-fable-5-2, claude-opus-5-5 | gemini-4-neon, gemini-4-carbon |
| presentations | gemini-4-carbon | gemini-4-carbon |
| legal | gemini-4-carbon | gemini-4-carbon |

Some changes affect free/standard options only; the full structured report retains every option.

## V3 changes

- Review definitions select the catch-up branch until approved merges allow main.
- Calculate and retain pick changes independently of PR creation/reuse.
- Retain the substantive candidate snapshots before deleting the temporary clone.
- Launcher chooses the highest installed definition version explicitly.
- Keep V2 files for review/rollback; deployment, paid-run and editorial gates remain.

Visitor feedback is deferred by the owner. Human review of changed advice remains required before public publication.

V3 direct integration verification also completed successfully; its separate live source fetch produced 10 changed hub-task picks against the same catch-up baseline. Exact snapshots and comparisons are retained at `/workspace/lara/mycode/normie-maintenance-state/v3-check-20261203/runs/2026-12-03T11-33-37-551Z/report.json`. Separate live fetches may differ; use each report with its own retained snapshot.
