# Maintaining Normie Mode

Daily checks replace the proposed hourly monitor (D-043). Checks also run after an approved deployment. Collection prepares evidence and review packages. Under D-045, Lara owns independent verification and routine releases; collection success alone never authorises publication. New editorial advice, scoring changes and paid models retain their separate human gates.

## Commands

- `npm run verify`: check, build, ordinary tests, built-site tests and SEO. `npm test` needs no build; `npm run test:site` separately checks the built HTML/indexability register.
- `npm run impact`: machine-readable picks for all hub tasks, using the same Astro/Vite modules as public pages.
- `npm run maintenance -- daily`: health, accepted-source age, persistent model discovery and overdue plan checks.
- `npm run maintenance -- weekly`: built-site tests, SEO, provider-plan page observations and three evaluation estimates. Changed HTML requires human interpretation; HTTP 200 never counts as verified plan access.
- `npm run maintenance -- monthly`: fresh demand collection and evidence-gap review. Demand is autocomplete interest, not search volume.

Reports default to ignored `.maintenance/`; set `NORMIE_REPORT_DIR` for durable operational state. Unresolved model candidates retain first/last seen and review status without a rolling expiry. They require provider verification and exact source/plan mapping before admission. D-044 broadens discovery to 16 first-party catalogue endpoints; this does not automatically admit those models or makers to public comparisons. See [daily discovery V4](maintenance/daily-discovery-v4.md) for scope, queue priorities and report semantics. Run `npm run import` with the same report directory before standalone daily maintenance so benchmark discovery receipts are current.

## Pipeline operation

`automation/maintenance.v5.mjs` is the daily/weekly/monthly user-function source after this release; earlier versions remain historical. Install it in the owner's pipeline function directory; install the daily/weekly/monthly JSON definitions alongside it. Each uses an isolated remote clone. Daily V4 collects before reporting, checks complete imports, computes before/after task picks and validates the site. It saves review packages without opening PRs by default. Explicit PR opt-in maintains one review per cadence/exact baseline, with normal pushes and baseline/path checks. Retrieval-time-only churn does not create another PR. Reports/logs are retained outside the temporary clone, which is deleted on completion. A lock prevents overlap; inspect a stale lock and its run before manual recovery.

V5 definitions use merged `main` for all three cadences and retain candidates without creating PRs by default. Lara owns the independent source/impact review and routine merge/deploy process under D-045. Do not leave a schedule pointing at an old review branch. V4 evidence PRs target their source branch for a focused diff and explicitly label draft-baseline comparisons. Existing V3 PRs target main and include unmerged dependencies. Every candidate requires complete review, including changed picks and stale plan mappings.

Scheduler jobs use an exactly Flight Deck-bound launcher session to call the deterministic pipeline and report its receipt to the maintenance task. This is necessary because a pipeline-action cron does not attach scheduled session context to its agent steps. The reviewed launcher template is `automation/scheduled-run.bun.txt`; install it as an operational Bun script with the active Autopilot path. Cron metadata inside a pipeline input is not a scheduler registration. Check registered cron/timezone, exact binding, linked pipeline ID and terminal output. A launched scheduler session is not a successful maintenance run. An error-shaped result remains an unsuccessful business run even if the pipeline wrapper terminates normally.

Proposed/installed times are recorded in the handoff: daily 07:00, weekly Tuesday 08:00, monthly first day 09:00, Australia/Perth. No hourly job. An unchanged daily result creates no new task comment; new issues and recovery do. Weekly review packages go to the same task. Independent consumer-product citation checks remain manual fixtures with exact tier/model/date/citations and no retry for a missing citation.

## Evaluation approval and publication

**Operator hold (20 November 2026): do not perform paid runs until the user explicitly lifts the hold. Cost estimates are informational.**

1. Run `npm run eval -- --suite <suite> --models <canonical-ids> --runs 1 --budget <USD> --dry-run`.
2. Review the estimate and copy the exact printed manifest into `{ "approved_by": "<human>", "approved_on": "YYYY-MM-DD", "manifest": <printed-object> }`.
3. Run the same command with `--approval <file>` instead of `--dry-run`, only after human paid-run approval. Mock runs need no approval and make no completion calls.
4. Output lands in ignored `evals/.quarantine/<suite>/<run>/`. Inspect every technical failure, all wrong answers and completeness before copying an approved real run into `evals/<suite>/results/`.
5. Add the reviewed run ID to that suite's `results/approved.json`, with human reviewer/date, in a review PR. Never approve results merely to make a build pass. A version change needs a complete approved cohort; older versions do not mix.

The loader ignores unapproved runs, mock runs, explicit incomplete runs, errors, format failures and missing/duplicate case-repeat coverage. A later incomplete result cannot silently replace a complete accepted run. The previous September approval is grandfathered from D-031. New harder/anomaly suites still need public adapter/catalogue review before publication.

Budgets reserve estimated cost before each call and retain summaries after transport failures, with conservative cost reservations. They are not a provider-enforced hard monetary limit: hidden reasoning and provider prices may differ. Use provider-side limits for strict caps. Never retry a poor answer; technical retries must be recorded. Bump suite version whenever prompts, cases or scoring change.

## Remaining editorial work

Review newly discovered models against provider records; decide exact routing/effort aliases and consumer access; verify all four overdue plan catalogues; inspect the refreshed verdict changes; approve the new-model evaluation cohort/budget; complete consumer citation observations where access exists. None of these is implied by a successful data download. Dependency advisories require separate triage before package updates.

## Refresh reliability candidate — 3 December 2026

Visitor feedback is deferred by the owner; reliable model discovery and evidence refresh take priority. Version 3 definitions use `maintenance/model-catchup` while its exact-version mappings await editorial review. The older `maintenance/evidence-loop` branch does not contain those mappings and repeatedly rejects mutable DeepSeek specifications. This source selection is for review candidates only; after approved merges, move to `main` and verify again. Do not weaken the version guard.

Version 3 always records changed picks after validation, including no-push checks and reused PRs. It retains substantive candidate snapshots under the durable run report directory before deleting the isolated clone. `pushReviewBranch: false` validates and retains a candidate without opening or publishing a PR. Installed schedules are a separate operational configuration and must be read back and verified; committed definitions alone do not activate them.

Scheduled launcher sessions must first save and verify their durable outcome/handoff, then explicitly stop their own session using `bun /app/clis/sessions.ts stop-self --bot-crypto` (substitute the active Autopilot checkout path on another installation). Self-stop can terminate the tool call before a final response, so reporting must happen first. Setting `nextAction: stop` alone does not close a session: this installation has no configured cleanup job to consume that marker. On 4 December all four Normie job prompts were changed and read back with explicit self-stop. The prior daily and editorial sessions were already absent from the live list at investigation time. Automatic completion/error/timeout cleanup remains a runtime follow-up; this prompt-level fix is not yet a verified natural closure.

## Daily discovery V4 — 8 December 2026

See [the V4 operating contract](maintenance/daily-discovery-v4.md). The installed daily definition selects the refresh-reliability branch and disables automatic PR creation. The scheduler launcher selects the newest definition. Manual terminal execution is separate from natural scheduler/session-closure verification; current receipts belong on the Flight Deck task.
