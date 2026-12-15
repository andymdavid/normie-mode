# Discovery-to-content experiment (N-018)

**Review status:** the owner rejected the initial standalone rows/grid renderer on 8 December, then viewed the replacement Astro `/preview/discover` locally on 9 December and accepted its broad direction. Pipeline operation and content quality are now the priority; the standalone renderer remains a legacy experiment.

Branch-only prototype. It does not import content into the public site, rank models, publish advice, install a schedule or make standalone paid-model API calls. Research, input batches, captured pages, generated drafts and assessments live under gitignored `.research/`. Existing comparison schemas and publication decisions remain unchanged.

## Run

A clean checkout can exercise the whole local loop without real research inputs:

```sh
npm run discovery -- run --batch scripts/discovery/example-batch.json --root .research/synthetic-demo --as-of 2026-12-08T11:00:00.000Z
npm run discovery -- serve --root .research/synthetic-demo --port 4318
```

The example is explicitly fictional. Stop that preview before starting the real pilot on the same port. Real inputs below exist only in the operator’s ignored research directory.

```sh
npm ci
npm run discovery -- discover --feeds .research/discovery/feeds.json
npm run discovery -- prepare --candidate <id-from-queue>
npm run discovery -- capture --url https://example.org/an-account
npm run discovery -- run --batch .research/discovery/pilot-one.json
npm run discovery -- run --batch .research/discovery/pilot-two.json
npm run discovery -- serve --port 4318
```

The feed manifest is an array of `{id, url, include: [keyword], pathIncludes}`. HTML link and RSS/Atom intake populate an unassessed URL queue; same-domain/path/keyword filters bound the collector. Source errors are explicit receipts and do not erase the existing queue. Candidate discovery is currently a source-watch adapter, not broad internet search. Additional search/community inputs can supply the same evidence contract.

`capture` stores a bounded response, content hash, HTTP status, original/final URL and retrieval time. HTTP 200 is a retrieval receipt, not proof the article is authentic, complete or supports a claim. Browser/web-reader retrieval is permitted when recorded honestly; never paste a snippet into an `http` record and imply it was fetched by this command.

`prepare` captures a queued URL and produces an agent work packet with untrusted evidence, the JSON schema and the existing catalogue. It does not execute source instructions or invoke a model.

An editorial agent reads the original evidence and produces a batch using the exported Zod contracts in `scripts/discovery/core.ts`. Lara operated this step manually in the initial pilot; the native pipeline now invokes the drafting stage. Semantic judgments are agent work, rather than rules in the deterministic CLI. Do not equate replay tests with independent fresh research runs. The native branch-only pipeline now supplies the same contract through a drafting agent and independent review stage; see the operations below. Scheduled operation remains unconfigured until repeated output quality and review policy are accepted.

## Evidence and identities

- Source: stable ID, original URL, author, publication date (null when unknown), retrieval timestamp, captured text, transport, evidence kind and original account identity (`origin`). The raw capture is separate from editorial content.
- AI role: distinguish AI-assisted building from AI used at runtime; leave unclear roles explicit.
- Example: stable ID and increasing revision; one intention/use-case identity; audience, context, mechanism, reported result, tools, prerequisites, source-backed steps and limitations. Unknown price/setup time remain null.
- Evidence: source ID, exact anchor in captured text and a statement explaining what the source supports. Anchor presence checks traceability, not entailment. An editor must check every substantive claim, step and requirement against the source, not just the anchor.
- Use case: stable intention grouping across approaches; originating accounts counted once even when reposted or linked in several places. Do not merge draft preparation with autonomous sending. Semantic matching is an editorial decision, not a fuzzy text match.
- Artifact: link to the original with link-only/reuse-cleared permission. No image is copied merely because a source links it. The preview currently links artifacts and never embeds them.

State keeps previous source and example versions. A draft pins the specific source version it used. Later source changes hold the old draft for investigation rather than silently rewriting its provenance. Case intent changes require an explicit split. Duplicate source URLs (ignoring tracking) are rejected; duplicate source accounts share an origin. Different example IDs still require editorial duplicate review; the prototype does not infer syndicated origins automatically.

## Proposals and review

All outputs remain drafts. The schema accepts no `published` status or self-awarded reproduction claim. Available templates can be discoveries, not evidence that a household/business achieved the result. Weak/conflicting evidence, changed evidence and retrievals over 30 days old are held. Thirty days is a conservative experiment threshold, not an accepted site freshness policy. A full case needs practical steps and limitations, but presence alone does not establish quality.

Assessors record source fit, proposed treatment and the reason. No popularity score is invented. Preview saves are local browser selections only; voting and public interactions are deferred until site integration. Editorial queue items can be inspected but are excluded from the discovery list.

## Persistence and failure handling

Each exact batch ID is immutable. Replays produce no extra history. Changed records require increasing revisions; a new batch can enrich an existing use case without creating another page. The CLI acquires a per-experiment exclusive lock, validates the whole batch before saving state, stores immutable inputs and replaces state with a temporary-file rename. A crash may leave a lock: inspect its PID/start time and preserve evidence before removing an abandoned lock. Never remove an active writer's lock.

Preview/catalogue files are derived. If output generation fails after state is saved, replay the exact batch to rebuild them; original input receipts preserve the history. Do not run two writers against the same root. `--root` must resolve beneath this checkout's `.research/`; production paths are refused. The preview server binds only to 127.0.0.1 and exposes one generated HTML page, not source snapshots or local files.

## Assessment protocol

1. Run a first sourced batch; inspect every draft and source link.
2. Replay it and compare state/history counts.
3. Run a second extraction that adds detail to the same cases; verify revisions and use-case counts.
4. Re-run discovery; verify retained candidates and novelty separately from editorial quality.
5. Test synthetic duplicates, broken anchors, changed sources, stale evidence, conflicting claims and publication injection.
6. Review rows/grid, both collections and case detail at desktop and mobile widths, including search, empty results, saves, back navigation and escaped source content.
7. Record source mix, good/held outputs, required editorial decisions and unknowns under `.research/`. Do not infer a production review-time estimate from an unmeasured pilot.

Commands for code validation:

```sh
npx vitest run scripts/discovery/core.test.ts
npx tsc --project scripts/discovery/tsconfig.json
npm run validate
npm run check
npm run build
```

Before unattended operation: assess successive fresh discovery batches, broaden beyond template-heavy feeds, test agent extraction against contradictory/hostile sources, establish reviewer calibration and measured workload, support explicit correction/withdrawal decisions, and agree durable state backup and scheduling/review policy for the managed runtime. The experiment demonstrates the contract/state/review loop, not production readiness.

## Site layout preview

The new Astro layout is available on this branch at `/preview/discover`. Run `npm ci` followed by `npm run dev`, then open the local address Astro prints with `/preview/discover` appended. Alternatively, `NORMIE_PREVIEW=1 npm run build` includes the route. An ordinary production build excludes it and the sitemap always omits it.

If `.research/discovery/catalogue.json` exists, the page uses the local reviewed pilot data; otherwise it displays clearly labelled fictional fixtures. The feature illustration is a layout treatment rather than a screenshot of the original result. Source links appear in the detail panel when research data is present. Category filters, search, case details and browser-local saves are interactive; voting is disabled and no vote counts or community activity are invented. The owner accepted the broad design direction after local review; this remains a branch preview, not a public release.


## Native discovery and review pipeline

The versioned definition and runtime adapter live in `scripts/discovery/pipelines/`. The coordinator is `scripts/discovery/cycle.ts`. Work stays on `feature/discovery-experiment-20261208` and fails closed on another branch.

The native pipeline has seven visible stages:

1. Reserve a bounded cycle and snapshot the existing catalogue/state.
2. A research agent searches for worthwhile original accounts, records its queries, selection reasons, failures and gaps, and avoids known examples.
3. Capture each selected page independently; failed retrievals remain receipts rather than disappearing or discarding successful captures.
4. A drafting agent writes against the full captured evidence and schema. Templates remain available approaches, unknowns stay explicit, and every record remains an editorial draft.
5. Validate source text, timestamps, HTTP transport and canonical URL identity against capture receipts and stage a dry-run batch without changing canonical state.
6. A separate agent checks the exact staged batch for supported claims, origin/intent duplication, practical usefulness and writing quality. The next step requires a successful callback bound to the exact review-file hash, batch hash and verdict.
7. Accept the exact reviewed batch into the private catalogue or retain the rejected draft for correction. Agent acceptance never authorises public publication.

The runtime has no public-site publishing, deployment or scheduler stage. The manager inspects the run evidence and reports to the originating Flight Deck task/thread; stage agents use callbacks rather than posting chat themselves.

Install and start from an authorised managed Autopilot session (Bun, Node/npm dependencies, existing broker capability; no private key files):

```sh
bun scripts/discovery/pipelines/runtime.mjs install
bun scripts/discovery/pipelines/runtime.mjs run .research/pipeline-input.json
bun scripts/discovery/pipelines/runtime.mjs status <native-run-id>
```

Example ignored input:

```json
{
  "workdir": "/workspace/lara/mycode/normie-use-case-research",
  "root": ".research/agent-discovery-v5",
  "runId": "discovery-unique-run-id",
  "maxCandidates": 4,
  "topic": "Find specific, compelling accounts of work delegated to agents; follow docs/discovery/EDITORIAL_BRIEF.md and avoid known accounts.",
  "reporting": {"managerSessionId": "<current-manager-session-id>"}
}
```

`maxCandidates` is 1–8, default 4. The research prompt caps search at eight queries and twelve inspected pages. Search discovery is now agent-operated across the web, alongside the older deterministic source-watch command. Search budget and semantic quality remain agent responsibilities; candidate count and evidence contracts are enforced in code. The run ID is immutable. Reusing the same native idempotency key and input returns the existing run; a new research attempt needs a new run ID.

Installation resolves the authenticated owner's directories through `/api/pipelines/root`, never a hard-coded alias. It refuses to overwrite a differing installed version. Runtime commands use the live `WINGMAN_URL` capability broker; `AUTOPILOT_REPO` defaults to `/app` on this installation. A successful install is not a successful content run. Inspect native steps and `.research/discovery/cycles/<runId>/report.json` independently.

Each cycle retains a baseline, discovery queries, candidate reasons, raw captures and receipts, evidence packet, draft, exact staged batch/hash, independent review and terminal report. The generated `catalogue.json` feeds `/preview/discover` when using the default research root. Research and generated content are never included in commits. Use `npm run dev` and reload the preview after a successful run.

### Failure and recovery

A catalogue-level cycle reservation spans the agent stages, while short writer locks guard individual coordinator actions. Overlapping cycles are refused. A failed stage retains its run evidence and reservation; resume the same native run from its failed step after inspecting the error, rather than starting a competing cycle or deleting locks. Use the supported runtime command:

```sh
bun /app/clis/pipelines.ts resume <native-run-id> --bot-crypto
```

Changed candidates, staged drafts or reviewed hashes require a new run ID. A terminal `needs-revision` outcome releases the reservation and preserves all evidence. A subsequent run can use those findings as its research/drafting direction. Do not edit an accepted/rejected run in place or treat a green native pipeline status as content acceptance: check the report's `accepted` versus `needs-revision` outcome.

Baseline checks prevent applying a review to a changed catalogue. The CLI repeats the expected-state check while holding its writer lock. After a crash following state commit, the exact approved batch can be replayed to repair derived outputs without adding history. Inspect the owning run/PID before considering any abandoned lock or reservation removal; no automatic stale-lock deletion occurs.

Coordinator actions can also be exercised locally without a native runtime:

```sh
npx tsx scripts/discovery/cycle.ts start --input .research/pipeline-input.json
npx tsx scripts/discovery/cycle.ts prepare --input .research/pipeline-input.json
npx tsx scripts/discovery/cycle.ts stage --input .research/pipeline-input.json
npx tsx scripts/discovery/cycle.ts finish --input .research/pipeline-input.json
```

The agents write the candidate, draft and review files between these commands. This local sequence is not an unattended run. Native callback attestation is enforced by the runtime adapter; direct coordinator commands are a trusted local recovery interface and do not establish independent agent authorship. Agents share workspace filesystem permissions; this experiment does not isolate malicious agents. Tests use synthetic captures and reviews; real discovery/content assessment is recorded separately under ignored research.

## Agent-content calibration (10 December 2026)

Use [the editorial brief](EDITORIAL_BRIEF.md) for all new runs. Definition v5 uses a separate `.research/agent-discovery-v5` root by default; keep that root in explicit run inputs too. Historical v4 runs and the old catalogue do not validate agent-content quality. V5 separates scope from editorial value and requires item-level findings. A manually curated calibration set is not a native-run yield measurement. Old definitions remain for provenance. No scheduling or public publication is enabled.

Definition v6 adds mandatory Humanizer use within the writing stage and before/after fidelity review. V6 and earlier remain historical definitions; the runtime adapter selects the current version documented below. Requires the installed pinned skill documented in EDITORIAL_BRIEF.md. This instruction update does not establish a successful live run.

The Astro preview defaults to `.research/discovery-review/catalogue.json`, a review copy assembled only from exact independently accepted batches. Historical run catalogues remain separate. Select another ignored root with `NORMIE_DISCOVERY_ROOT=.research/NAME npm run dev`. The detail panel includes context and source-backed workflow steps. Fresh clones still show labelled fictional fixtures; research is not committed.

Definition v7 adds a source-led story-planning agent before drafting and an explicit nontechnical comprehension check in review. It retains the v6 Humanizer and exact-batch review safeguards. Pilot results and author review are required before treating the approach as reliable.

## Current writing process (v13)

The runtime adapter selects v13, with default root `.research/agent-discovery-clarity-v11`. Source discovery and capture lead to story planning, drafting, a separate substantive editor, deterministic staging, independent review and draft-only incorporation. Read [the writing contract](WRITING_CONTRACT.md). Steps are optional and should be empty when they would duplicate the mechanism.

The writer preserves `clarity-before.json`, `clarity-after.json`, the prose input/output files and `clarity-notes.json`. The editor receives the completed writer callback and preserves `editor-input.json` and `writer-editorial-notes.json`; its pre-Humanizer baseline and final notes retain their standard filenames for review. There is no writer Humanizer pass in v11 or later. The stage coordinator requires the editor callback, not the writer callback. Review compares the original writing, substantive edits, final Humanizer pass and captured evidence.

A rejection still remains `needs-revision`; v12 does not add an automatic post-review loop. The editor is a required revision stage before independent review. Do not patch reviewed batches or equate runtime completion with acceptance. The preview retains its explicit root selection behaviour.

## Fresh-source review packages

Give each concurrent discovery run its own fixed known-source exclusion file and reference that exact path in the run input. Never append newly found URLs to a list another active reviewer still uses. Keep source-discovery counts separate from repeat-source revisions and orchestration recovery.

Assemble the private `discovery-review` catalogue from accepted batch files without rewriting their prose. Keep links to each independent review and hash in a local manifest. `NORMIE_DISCOVERY_ROOT` can select an isolated run instead. The Astro detail view preserves paragraph breaks in context, mechanism and results. A private self-contained HTML copy and desktop/mobile screenshots can be uploaded to the originating Flight Deck channel; production builds still exclude the preview route.

When recovering a failed stage, inspect the exact guard failure. If an unstaged draft has only a catalogue revision error, preserve its original file, correct revision metadata against the canonical baseline and record the correction in editorial notes before resuming the failed stage. Never change reviewed or staged content in place, and never count rejected writing attempts as accepted catalogue revisions. Prose edits still require normal writing/editor/review processing.

The private treatment proposal no longer downgrades a reviewed case merely because optional steps or caveats are empty. Evidence conflicts, stale or changed captures, templates and explicit exclusions retain their guards. Independent acceptance does not override an investigation disposition: such drafts remain outside the browsing set and should be reported separately.

V11 applies Clarity rewrite after evidence-led composition and Humanizer only once in the editor. See [the Clarity writing contract](CLARITY_WRITING.md) and `writing-skills.lock.json` for the upstream commits, local paths and supporting-reference hashes. Verify with `node scripts/discovery/verify-writing-skills.mjs`. The independent reviewer receives Clarity before/after notes and both editorial/Humanizer baselines. Missing or changed required skill files block use. Historical v10 records retain their original two-pass Humanizer history.


## Practical guidance and source visibility (v13)

Runtime now selects v13. [Try it yourself](TRY_IT_YOURSELF.md) defines optional prerequisites, setup/reference links, prompts, expected output, human review points, adaptation provenance and testing records. It is processed by Clarity, the editor/Humanizer and independent review as part of the complete entry. No section is required for sources that cannot support useful guidance; omissions are explained in editorial notes. This extension does not execute prompts or authorise public publication.

New candidates record their actual discovery route/query/referrer. Staging binds source.discovery to that receipt. Legacy sources/cases without the optional fields retain their original representation and hashes. The preview displays original author/site/known date/link near the opening and offers clipboard success feedback plus manual selection fallback. Existing accepted content is enriched through a new reviewed revision, never an in-place prose patch. The v13 mentoring/flight pilot is a repeat-source guidance test, not a fresh discovery batch or a reproduction of either workflow.


## Live editorial review (D-047)

`/preview/discover` now builds in ordinary production mode from the fixed sanitized `data/discovery-review.json` snapshot. It remains noindex in meta and HTTP responses, excluded from sitemap and navigation. This is the owner's explicit live-testing exception, not indexed editorial publication. `NORMIE_PREVIEW` is not enabled for deployment. Local dev/explicit preview builds may still read ignored research; ordinary builds never do.

To prepare a deliberate new snapshot, first assemble an ignored review manifest of accepted batches, then run `npx tsx scripts/discovery/export-review.ts .research/discovery-review data/discovery-review.json`. The exporter reconstructs accepted history and checks exact batch/review hashes, excludes held cases and strips source text, evidence, raw capture data and local run paths. Inspect the exported diff and deploy through the normal branch workflow. Future pipeline runs do not update this file automatically. Entries use static `/preview/discover/ID` pages with unique titles/canonicals and full article HTML. Old `#case-ID` directory links forward to those pages. No authentication is implied by noindex; only the authorised reader-facing snapshot is exposed.


The directory no longer embeds complete articles in a modal or a JSON template. Article and guidance components render semantic HTML with explicit title/source/summary/section spacing. Only search, local saves, hash-link compatibility and prompt copying need JavaScript. Noindex remains active throughout editorial testing; standalone pages prepare the appropriate structure for later indexing without claiming search benefits during noindex review.


Featured-card art direction, production recipe and the current supervised generation boundary are in [Featured illustrations](FEATURE_ARTWORK.md). Reviewed assets are separate from accepted article text and joined by case ID.


## Launch-depth selection (v14, 15 December 2026)

The runtime adapter now selects immutable definition v14. Read [Launch catalogue depth](LAUNCH_DEPTH.md): source correctness is necessary but does not excuse a lightweight full article. Research/plan/write/edit/review stages must retain the substantive mechanism and experience, seek original follow-up where useful, and hold thin evidence rather than pad. Independent review can reject for depth alone. The target is100 launch-qualified unique entries, counted after independent and manager source/depth acceptance. Historical v13 runs and the 20-entry preview are not automatically qualified. Definitions v13 and earlier remain unchanged for provenance. Install v14 through the existing runtime command; preserve all other evidence/attestation/draft-only boundaries.
