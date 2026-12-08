# Normie Mode Agent Guide

## Purpose

Build Normie Mode into a trustworthy, task-first reference for what AI can actually do. Preserve the product chain:

`Evidence -> Capability -> Work`

Read these files before making changes (the vision predates the D-018 direction reset; where they conflict, the plan's decisions win):

1. `Normie Mode Product Vision.md`
2. `docs/IMPLEMENTATION_PLAN.md`
3. `CHANGELOG.md`

Also read, when relevant: `docs/evals/README.md` before designing, running or publishing our own tests (anything under `evals/`), and `docs/norm-voice.md` before writing anything Norm says.

## Product guardrails

- Normie Mode is model comparison translated for non-experts (D-018). Use the reference sites in `docs/IMPLEMENTATION_PLAN.md` for structure; make every label, metric and chart readable by someone whose job isn't AI.
- Distil, don't describe (D-021): lead with data and visuals, keep words short, and never publish generated editorial prose without product-owner review.
- Only use data sources accepted in D-019, and keep each value's source, retrieval date and licence.
- The canonical comparison unit is the model, identified by exact model version. Apps and plans are mapped to models (D-026) so pages can say where to get a model, but they are never tested or ranked as separate entities.
- Keep measured facts, sourced claims, editorial assessments, and recommendations distinguishable.
- Preserve source, model or product version, evaluation date, and methodology for important evidence.
- Do not present a recommendation that cannot explain why it exists and what still needs checking.
- Do not invent unresolved product decisions. Record them in the decision section of `docs/IMPLEMENTATION_PLAN.md` and continue only where the decision does not materially affect the work.
- Prefer a complete, credible vertical slice over broad but shallow coverage.
- D-045 delegates routine source-backed model/data releases and deterministic pick updates under the accepted methodology to Lara after independent review and live verification. Human editorial review remains required for new generated advice/reports and material methodology changes.

## Plan discipline

- Work against a task ID in `docs/IMPLEMENTATION_PLAN.md`.
- Before starting, confirm the task's dependencies and acceptance criteria.
- Use these task states: `proposed`, `ready`, `in_progress`, `blocked`, `done`.
- Only mark a task `done` when its acceptance criteria and listed verification have been satisfied.
- If implementation reveals a missing product decision, add or update a `D-###` entry in `docs/IMPLEMENTATION_PLAN.md`.
- Do not change an accepted decision without recording the superseding decision and its consequences.

## Required handoff updates

After meaningful work:

1. Update the task state in `docs/IMPLEMENTATION_PLAN.md`.
2. Add a short progress note to the implementation plan only when it helps the next agent resume work.
3. Add a user-visible product or documentation change to `CHANGELOG.md` under `Unreleased`.
4. Keep code comments and progress notes factual; do not use them as a substitute for acceptance criteria.

## Change safety

- Preserve unrelated user changes.
- Keep schema changes reversible while the product model is still being validated.
- Treat evidence and recommendation history as append-oriented records; do not silently overwrite provenance.
- Follow D-045 for independently reviewed routine releases. Never publish generated editorial content, change methodology or approve paid runs without their separate human authorisation.

## Our own tests

Our tests ("Tested by us") follow `docs/evals/README.md`. In short: one right answer per question, scored automatically; fixed synthetic cases; the same prompt and default settings for every model; ask the product owner before any paid run; a committed run is a published run, so review it first; bump `SUITE_VERSION` whenever the prompt, cases or scoring change.

## Verification

- `npm run validate`: content integrity, provenance, confidence ceilings and review flags. Must pass with no errors.
- `npm test`: rule and intent-search tests.
- `npm run check`: type-check.
- `npm run build`: runs the validator, then builds the public site (drafts hidden). Use `NORMIE_PREVIEW=1` or `npm run dev` to see drafts.

Content rules for agents: write new recommendations with `status: draft` and `reviewer: unreviewed`. Never set `status: published`. Add results as new records, and use `supersedes` for corrections. Cite the original benchmark owner, paper or provider, never an aggregator site.

Documentation work should also be checked for internal links, task-ID consistency, decision references, and contradictions with the vision.

## Active session queue handling

For Autopilot work, read the installed `wingman-sessions` skill; for Flight Deck tasks or supervised dispatch also read `flight-deck-workflow` and its dispatch reference before updates/briefs. Local entrypoints: `/Users/mini/.codex/skills/wingman-sessions/SKILL.md` and `/Users/mini/.codex/skills/flight-deck-workflow/SKILL.md`; use the harness’s installed equivalents when available.

Check your own queue before starting, at milestones/decisions, validation and handoff: `bun /Users/mini/code/wm/autopilot/clis/wingman.ts session queue list`. Read complete items and referenced authoritative records. Immediately consume only exact revisions incorporated into context/plan with `session queue consume <id> --revision <read-revision> --reason <incorporation-reason>`. Consumption is not completion: retain unfinished obligations on the task/plan; leave unrelated/unincorporated/newer items pending. If consume is denied, use the skill’s verified alias-compatible acknowledge fallback and report the gap. Preserve conflict and uncertain-delivery safeguards; never clear blindly or consume merely to suppress turns.

Every worker brief includes manager session ID, Autopilot location/connection, exact supported communication command and task/report destination. Workers ask questions; managers retain worker IDs, check their own queue and worker progress, and answer the exact worker. Use authorized `bun <autopilot-checkout>/clis/sessions.ts send <target-session-id> "<worker session/task; decision; recommendation; blocking status>" --bot-crypto --json`; queue-add only when specifically authorized. Sending may queue while busy; no immediate interrupt guarantee. Continue independent work while awaiting answers and pause dependent decisions.

Own queue management never authorizes consuming another session’s queue. Callback inboxes remain separate: review evidence and follow up, then acknowledge/close only reviewed callbacks. No runtime injection, scope bypass or background polling is implied; recheck before handoff.
