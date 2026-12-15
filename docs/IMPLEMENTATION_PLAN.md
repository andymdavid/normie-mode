# Implementation Plan

Status: Product-clarity pass (D-026 to D-028)  
Last updated: 2026-09-26  
Current phase: Product-clarity stages N-008 to N-013 (see "Current work")

## Objective

Deliver a trustworthy first vertical slice that answers a recognisable work question, explains the recommendation, exposes its evidence and limitations, and can be kept current through structured dependencies.

The full engineering backlog will be expanded after the blocking decisions are accepted. Tasks below the current phase are intentionally outcome-level until the product model and technology stack are settled.

## Accepted product decisions

### D-001 — First audience

Partly superseded by D-018 (2026-09-24): the primary audience is now the vision's general audience. The text below still applies to work-lens content.

SME operators and finance-adjacent knowledge workers who own recurring spreadsheet analysis, reporting, cleanup, reconciliation, or planning work. They use spreadsheets competently but do not evaluate AI models professionally. They need to know which model can help, how reliable it is, and what still requires checking.

### D-002 — First task family

Partly superseded by D-018 (2026-09-24): spreadsheet work is the first candidate work lens, not the first product slice.

Business spreadsheet work. The pilot will cover major general-purpose models and exact model versions applied to XLSX and CSV tasks. Product, plugin, wrapper, and spreadsheet-application comparisons are excluded.

### D-004 — Comparison unit

Models, identified by exact model version. Evaluation configuration and enabled tools are methodology metadata, not separate comparison entities.

Extended by D-026 (2026-09-26): models stay the comparison unit, and a "where you get it" layer maps each model to the apps and plans that offer it.

### D-013 — Technology stack (accepted 2026-09-23)

Astro with TypeScript, generating a static site. Canonical content lives in the repository as YAML files under `content/`, loaded by a small graph loader (`src/lib/graph.ts`) and validated by Zod schemas (`src/lib/schema.ts`). The site and validator share that loader rather than using Astro content collections, so the same rules run in tests, the build gate and page rendering. A build-time validator (`src/lib/rules.ts`) enforces graph integrity, provenance rules, confidence ceilings, and freshness. Postgres is deferred until the freshness loop or intelligence layer needs a running service. Hosting was deferred at this decision; D-033 and N-014 cover the later deployment request.

### D-012 — Initial data workflow (accepted 2026-09-23, follows from D-013)

Content is edited as files and reviewed through git pull requests. Git history is the audit trail. Evidence results are append-only: a corrected result is a new record that names the record it `supersedes`. Recommendations carry an editorial `status` (`draft`, `published`, `withdrawn`); only `published` recommendations render publicly.

### D-016 — Compressed Phase 0 (accepted 2026-09-23)

Phases 0–2 run together. The agent drafts the remaining blocking decisions as proposals, the product owner accepts or amends them, and the Phase 1 content prototype is built as the real codebase rather than a throwaway mock. Consequence: schema changes must stay cheap while the model is validated (file-based content makes this easier), and user comprehension sessions (P1-003) still happen before the public slice is considered done.

### D-017 — Editorial approver (accepted 2026-09-23)

Andy David, the product owner, is the named human reviewer for publishing and recommendation changes until another reviewer is added. Agents draft; only Andy sets `status: published` and his name as `reviewer`.

### D-018 — Product direction: model comparison, translated (accepted 2026-09-24)

Normie Mode is a model comparison reference like [Artificial Analysis](https://artificialanalysis.ai/models), [BenchLM](https://benchlm.ai) and [OpenRouter compare](https://openrouter.ai/compare), but it translates everything for people whose job isn't AI. The structure and visual approach of those sites are the reference. The difference is the language: every metric, chart and benchmark gets a plain-English label and meaning.

Core public surfaces, in build order:

1. **Overview**: the models we track, compared on a few translated dimensions (how capable, what it costs, how new the evidence is, what it's good at).
2. **Model pages**: one model's scores, price, specs and evidence status.
3. **Head-to-head comparison**: two or three models side by side.
4. **Benchmark explainers**: what a test checks, a real example, and who's winning.

Consequences:

- This supersedes the task-page-first approach of the first prototype. Work-based browsing ("best AI for spreadsheets") becomes a lens built on the comparison data once there's enough evidence to support it. Spreadsheet work (D-002) stays the first candidate lens but is no longer the first product slice.
- D-001 widens. The primary audience is the vision's general audience (people for whom AI isn't their job). SME and finance-adjacent users stay the first audience for work-lens content.
- The spreadsheet task pages and draft recommendations remain in the repository but are parked (see P1-001/P1-002).

### D-019 — Data sources (accepted 2026-09-24)

Only free sources whose licence allows public display. Each result keeps its source, retrieval date and licence.

| Source | Provides | Licence | How |
| --- | --- | --- | --- |
| [Epoch AI benchmarking hub](https://epoch.ai/benchmarks/use-this-data) | Independent results on about 85 benchmarks, and the Epoch Capabilities Index (ECI) with confidence intervals | CC BY 4.0 | Scripted import of the CSV bundle |
| [models.dev](https://github.com/anomalyco/models.dev) | Price, context window, modalities, release date; same-day coverage of new models | MIT | Scripted import of `api.json` |
| [LMArena leaderboard dataset](https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset) | Human-preference rankings (text, code, documents, search, agents), updated daily | CC BY 4.0 | Scripted import of parquet snapshots |
| Model makers' announcements and system cards | Launch-day scores | Published facts, cited | Hand-entered, labelled "the maker says" |
| [BenchLM](https://benchlm.ai/data) | Blended category scores | Licence unconfirmed | Cross-check only, not displayed, until confirmed |

Excluded: Artificial Analysis (the free API is internal-use only; public display needs the paid Commercial API, which is declined for now) and OpenRouter (its terms prohibit scraping or copying site data). Aggregators are never cited as the source of a result when the benchmark owner or Epoch is available.

### D-020 — Evidence freshness is shown, not hidden (accepted 2026-09-24)

Independent testing lags launches by one to three weeks. Every model shows where its evidence stands: **the maker says** (provider-reported only), **early results** (some independent results), or **independently tested** (independent results across the main areas). New models show launch claims clearly labelled, with independent coverage visible as it arrives (for example "2 of ~30 tests done").

### D-021 — Distil, don't describe (accepted 2026-09-24)

Product-owner feedback on the first prototype: it read like an AI-written summary of benchmarks loosely applied to tasks. Rules from here:

- Lead with data and visuals. Words label and explain; they don't pad.
- Benchmark explanations are one plain sentence plus a real example, not paragraphs.
- No generated editorial prose on public pages without product-owner review. Prefer showing the actual test item, score or chart.
- A translation is judged by whether a non-expert can read the chart correctly, not by how much it explains.

### D-003 — Recommendation and confidence methodology (accepted 2026-09-23)

Recommendations are editorial, scoped to a task, and bounded by evidence. The system does not compute a winner; it computes a **confidence ceiling** an editor cannot exceed:

- **Evidence relevance** to a task: `direct` (the benchmark or test measures this task), `proxy` (it measures a core capability of the task), `indirect` (supporting capability or general ability).
- **Confidence labels**: `strong`, `moderate`, `limited`, `insufficient`.
- **Ceiling rules** (enforced at build):
  - `strong` requires direct evidence on the exact version from at least two sources, at least one of which is independent or first-party.
  - `moderate` requires direct evidence on the exact version, or proxy evidence from at least two sources.
  - `limited` requires at least one relevant result on the exact version.
  - Evidence on a predecessor version can support at most `limited` and must be stated in the rationale.
  - Otherwise the page says `insufficient` and names the evidence gap.
- Every recommendation has scope (`best-overall` by default; other scopes only when evidence differentiates), rationale, confidence, limitations, human checks, supporting evidence, review date, and reviewer.

### D-006 — Canonical task rule and initial task set (accepted 2026-09-23)

A task is canonical when it has a distinct user goal **and** either distinct success criteria or a distinct evidence/checking profile. Keyword variants (e.g. "AI for Excel formulas", "can ChatGPT write VLOOKUP") are aliases of a task, never separate tasks. Initial set of 10:

`analyse-a-spreadsheet`, `clean-up-messy-data`, `reconcile-two-lists`, `write-a-formula`, `fix-a-broken-workbook`, `build-a-monthly-report`, `compare-budget-to-actuals`, `build-a-financial-model`, `create-charts`, `spot-unusual-transactions`.

Each task records its user goal, inclusion boundary, success concept, required capabilities (`core` or `supporting`), aliases, and related tasks. Canonical data lives in `content/tasks/`.

### D-022 — Design system (accepted 2026-09-24, revised the same day)

Revision after product-owner review ("very AI coding" look): structure still follows [Artificial Analysis](https://artificialanalysis.ai/models) (summary band, one chart per panel, sticky contents list, picks backed by charts), while type, colour and detailing now follow [State of AI Design](https://stateofaidesign.com/):

- **Type:** Geist for everything (a free stand-in for State of AI Design's commercial Beausite Classic), large and tightly tracked headings, and Geist Mono for labels, numbers and metadata. No serif.
- **Colour:** white page and black text, warm off-white (`#f7f6f4`) bands, orange (`#fe7141`) as the brand block, lavender for data and highlights, sage and navy in reserve. Bars use a deeper lavender (`#9b6cf5`) that passes the contrast and lightness checks; the lighter `#cdabfe` is for backgrounds only.
- **Detailing:** square corners; no card borders, shadows or left-edge stripes; numbered sections under full-width rules; each chart title sits above a 2px rule, with the label above each thin bar, the value at the bar's end and hairlines between rows; mono uppercase labels; a quiet contents list that marks the current section with a dash.
- **Single light look:** both references are light-only, so dark mode was removed to get one deliberate look right. It can be added back later.
- Bars stay one colour rather than one per maker (a five-maker palette fails the colour-vision checks).

Conventions added 2026-09-26 to 2026-09-27 after product-owner reviews. They live in shared components, so they apply to every page that uses them; new pages should reuse those components rather than restyle:

- **Tags:** mono uppercase on a solid block. Black: "Keep in mind", "Too close to call", "Podcast". Navy: "Tested by us" only. Orange: "The maker says". Lavender: drafts, early results, the preview badge and the "Updated" date. Sage: independently tested. A tag leads the line it belongs to (a chart's grey subtitle, a pick's label line); it never wraps under a title.
- **Picks** (`Verdict.astro`): three equal blocks with small gaps, best overall marked by colour only. Each block reads label, model, "Get it with *plan, price*" (plan notes in brackets, not bold), and a one-line reason pinned to the bottom ("Top of 8 models for this task"). Label lines share a height so model names align.
- **Norm** (`NormSays.astro`): at most three appearances on a task page, each with its own job (opener, guide, how-to-read note above the evidence). More space below a bubble than above it, since he introduces what follows. No bubbles inside grid charts; a tie and its price gap go in the chart's summary line.
- **Charts** (`BarChart.astro`): bars end in positions or plain values; ties at the top are named as ties; tests with fewer than three of our models get no chart.
- **Task page order:** title and scope line, Norm's opener, picks with the main caveat beneath, Norm's guide, how the models compare, the evidence, if you build with it (D-032).
- **Phones:** one header row with a menu button; grids use `minmax(min(…, 100%), 1fr)` so nothing is pushed off screen; check at 390px with device emulation, not a narrow headless window (it has a 500px minimum).

### D-023 — "Best AI for…" jobs as the way into everyday tasks (accepted 2026-09-24, replaces the overview heatmap)

People reach comparisons through everyday jobs (writing code, office work, pulling data out of documents, writing, getting facts right, expert questions, maths, legal, health). Each job page is a stack of charts, one per test that measures the job, plus cost. The only words are a one-line plain description per test (`content/tests/`) and templated summary sentences generated from the data. Jobs live in `content/jobs/`. A job with thin evidence says so (for example "based only on people's votes"). The job list and its test mapping are editorial and open to revision.

Job score (added 2026-09-24): on each test with at least three models, each model is placed from 0 (lowest) to 100 (highest); a model's job score is the average across the tests it has results for, and only models covering at least half the usable tests are scored. It is relative to the models we track, so it shows who leads, not absolute ability. Home cards show the top five; each job page shows the full job-score chart above the per-test charts.

### D-024 — Demand from search autocomplete (accepted 2026-09-24)

What people search for decides which jobs we cover and which tests we build first. The first source is Google autocomplete: `npm run demand` collects suggestions for "best AI for…", "which AI is best for…", "best AI model for…" and "ChatGPT vs Claude for…", A to Z, for the UK and US, and saves `data/demand.json`. Searches are grouped into search intents (`content/intents/`), each linked to the job or page that answers it, with its coverage (covered, partial or gap) and scope.

- **Demand score:** each suggestion scores 10 at the top of the list down to 1 at the bottom, summed per intent. It is relative interest, not search volume, and is always labelled that way.
- **Scope:** images, video and design (the largest single cluster), investing and trading, and personal uses such as astrology and roleplay are counted but marked out of scope, each with a reason. Images and video are pending a product-owner decision.
- **Next sources:** Bing Webmaster Tools (exact Bing volumes) and Google Keyword Planner (Google volume ranges) need accounts; Search Console once the site is live.
- **Findings from the first sweep (2026-09-24):** the largest uncovered needs are studying and homework, CVs and job applications, accounting and finance, and presentations. Job page names should follow search language (e.g. "Best AI for Excel" rather than "Professional office work").

The internal `/demand` page (preview only) ranks intents by demand against coverage.

### D-025 — Task pages from search demand, with Norm as guide (accepted 2026-09-25)

Every in-scope search intent (D-024) gets its own public page at `/best-ai-for/<task>`, named the way people search ("Best AI for Excel and spreadsheets", "Best AI for CVs, job applications and interviews"). These replace the nine "Best AI for…" job pages. Each page shows:

- **Evidence labelled by closeness:** each test is marked "Tests this task", "Tests a related skill" or "General ability". The task score uses only direct and related tests (general ones only when nothing closer exists), so a page never overstates how well a task has been measured. Gap tasks say plainly that nothing tests them directly yet.
- **Norm as tutor:** the warm-tutor voice defined in `docs/norm-voice.md`. Norm appears as inline chat bubbles (an opening line on each page, chart-reading tips, gap notes) and writes a short three-part guide (what AI is good at, where it trips up, how to get a good result). His words are plain text in the page, so they're indexed and work without JavaScript. They're editorial drafts (`status: draft`) that show only in preview until the product owner approves them. One-line summaries generated from the data ("X comes out on top") are not editorial and can show publicly.
- **SEO:** page titles and descriptions follow the search wording and include the month.

**Specific tasks (added 2026-09-25):** hubs also get specific task pages for distinct needs with strong search signal (31 so far, e.g. "Best AI for vibe coding", "Best AI for job hunting", "Best AI for travel planning"), because specific searches bring different audiences even when the evidence is shared. A specific task sets `parent` to its hub and matches its searches before the hub does; the hub's demand includes them. Specific tasks use their own tests where they exist, or inherit the hub's. Inherited tests are labelled "tests a related skill" at most, never "tests this task", and the page says the evidence comes from the hub.

**Accuracy:** every line Norm says is checked against the data on its page before approval (sweep 2026-09-25). Norm's face varies by what he's saying (happy, wise, smug, default), and hovering enlarges the avatar and swaps to a random face.

Five more LMArena categories were added to the test catalogue (other languages, long requests, science, conversations, overall) to give translation, documents and planning pages real evidence.

### D-026 — Where you get it: models mapped to apps and plans (accepted 2026-09-26, extends D-004)

Product review (2026-09-26): people choose an app and a plan (ChatGPT, Claude, Gemini; free or paid), not a model version. 191 of 1,115 collected searches are "ChatGPT vs Claude for…" and 42 ask for "free"; none name a model version. Cost per 1,000 API requests means nothing to someone paying a monthly subscription.

- Models remain the comparison unit. Nothing is tested at the app level.
- A new content type, `content/plans/`, records each consumer plan: app, maker, plan name, monthly price (USD, and GBP where published), which tracked model versions it includes and whether usage is limited, the source URL and the date checked. Plans are hand-entered from the maker's own pricing or help pages and cited, like maker claims.
- Pages show which plans include a model, and the verdict (D-027) names the app and plan as well as the model.
- API cost stays, relabelled as "if you build with it" information, below the consumer view.
- A plan is flagged for review after 30 days, because plans change more often than models.
- Consequence (2026-09-26): free and cheaper plans often run an older version than the current one (e.g. ChatGPT Free on GPT-5.6 Luna). An older version that a shown plan still uses is compared alongside current versions, and its model page says why.

### D-027 — The verdict on each task page, chosen by a published rule (accepted 2026-09-26)

Each task page leads with a verdict computed from the same data as its charts, so it can't contradict them. Like the data-driven one-line summaries (D-025), it isn't editorial prose. The rule is public on the methodology page:

- **Best:** the model with the highest task score, and the cheapest plan that includes it.
- **Best on a standard plan:** the highest-scoring model included in a plan costing $25 a month or less.
- **Best free:** the highest-scoring model included in a free plan.
- **Too close to call:** if the runner-up is within 5 task-score points, the verdict names both, and the cheaper plan first.
- **Already paying?** For each app, the best model on its standard plan and where it ranks for this task.
- Picks that collapse into one (e.g. the best model is also on a free plan) are shown once.
- When the evidence is only general ability or votes, the verdict says so in its label, and a gap task shows no picks.

Amended 2026-09-27: two picks that are too close to call are listed in rank order (cheaper-first read as if ranks were out of order), each with its plan and price. Each pick reads as what to get, where to get it, and why ("Top of the 8 models we could score for this task"); the task score number no longer appears in the picks.

"Can AI do this well yet?" needs an absolute measure (our own tests or direct benchmarks) and is deferred until N-007 results are published.

### D-028 — Retire the pages left from the spreadsheet-first prototype (accepted 2026-09-26)

`/tasks`, `/capabilities` and `/sources` leave the public build; their content stays in the repository. `/models` and "Tests explained" are rebuilt from the data the task pages use (`content/tests/`, imported snapshots, claims). `/methodology` is rewritten to describe how task pages actually work (closeness labels, task score, evidence status, the verdict rule). The legacy recommendation and confidence system (D-003) stays in the validator but isn't shown until recommendations are reintroduced.

### D-029 — People's votes alone can't put a model on a task chart (accepted 2026-09-26)

The task score (D-023) scores a model with results on at least half of a task's tests. After the 2026-09-26 refresh, Claude Opus 5.5 led 9 of 15 hub tasks on people's votes alone, on tasks that also had tests of real work its rivals were scored on. Rule from here: when a task has tests of real work, a model needs at least one of them to get a task score. Votes-only tasks (e.g. writing) are unchanged, and their picks say "Based only on people's votes". A new model reaches those charts once independent testers publish a result, usually within one to three weeks.

### D-030 — Site chrome: podcast strip and footer (accepted 2026-09-26)

The strip above the header promotes Intelligence Snacks, the product owner's podcast, as a feeder; the preview notice moves to a small corner badge. Revised the same day after Artificial Analysis's footer: a lilac block with a flat top edge, a large Norm cycling through his faces, the Intelligence Snacks newsletter signup, link columns, an Other Stuff producer credit, and the "Normie Mode" wordmark full width underneath everything. An exit-intent signup uses the same lilac design and form: on desktop it appears once per session after five seconds when the pointer leaves through the top of the page, and stays suppressed after a successful signup. Podcast and newsletter details live in `src/lib/site.ts`.

The signup posts to Normie Mode's same-origin `/api/subscribe`, which passes the request server-side to `https://intelligencesnacks.com/api/subscribe`. The podcast endpoint remains the single Beehiiv integration and account; the proxy avoids browser CORS restrictions and preserves source attribution, validation, bot protection, rate limiting and upstream errors. Beehiiv's embedded forms weren't used: the workspace plan doesn't allow creating forms through the API, and the embed is an iframe that can't match the site's design.

### D-031 — Our own tests are published, scored and tagged "Tested by us" (accepted 2026-09-27)

Our test results are published and feed the task score and verdict like any other test, as direct evidence on the tasks they measure (first: "Answering business questions from a spreadsheet" on the Excel and data analysis pages). They're told apart everywhere by a navy "Tested by us" tag, a colour used for nothing else (orange means "the maker says", lavender means draft or early, sage means independently tested). The verdict stays the only pick: the results page shows how each model did and which task pages the test feeds, not a separate "best overall". In the task score, models with the same number right score the same. This settles D-009's publication and scoring questions; the test protocol (how many runs, which models) is still to be written down.

### D-032 — Task page order: picks, then context, then charts (accepted 2026-09-27)

Product-owner review: newcomers met charts before any context. Task pages now run: title and one plain line; Norm's opener (advice first, then what the evidence is); the picks, with the page's main caveat ("Keep in mind") right beneath them; Norm's guide (good at, trips up, how to get a good result); "How the models compare" (the task score chart, renamed from "The short answer"); the evidence; and "If you build with it". Norm's guides are approved on all 15 main task pages.

### D-033 — CapRover A hosting from `deployed` (accepted 2026-09-29)

Pete asked to host the existing site on CapRover A, with each update to the original `andymdavid/normie-mode` repository's `deployed` branch building the live app. The original GitHub source is `origin`; the temporary `humansinstitute` fork is not the intended deployment source. This supersedes only D-013's hosting deferral and does not change the content or editorial review rules.

### D-034 — Permit answer-engine search crawlers, not training crawlers (accepted 2026-10-10)

Normie Mode permits `OAI-SearchBot` and `Claude-SearchBot` to crawl public content for search discovery, and disallows `GPTBot` and `ClaudeBot` from using it for model development. User-triggered retrieval remains permitted under the general public-crawler rule. OpenAI documents that GPTBot controls potential model-training use independently from OAI-SearchBot's search inclusion, and Anthropic exposes separate search and training crawler controls; neither provider documents a search-visibility benefit from permitting its training crawler. This policy can be reconsidered only if credible published evidence establishes a product benefit that justifies model-development use.

### D-035 — Temporarily exclude undifferentiated child tasks and thin historical models (accepted 2026-10-11)

Keep all 31 child-task pages and the nine thin historical model pages public and internally linked, but apply `noindex,follow` and remove them from the sitemap until they provide distinct search value. Parent task pages and substantive model pages remain indexable. This is an editorial indexability decision, not a crawl-budget tactic or a claim of a sitewide thin-content penalty. It gives up long-tail visibility for those 40 URLs while active. Before N-015 closes, each of the nine model pages must be enriched and restored to the sitemap or receive an explicit retained-exclusion/redirect decision; child tasks return only after meeting SEO-009's differentiation criteria.

### D-036 — Publish first-party test data under scoped CC BY 4.0 (accepted 2026-10-12)

Publish Normie Mode-authored synthetic cases, prompts, questions, answer keys, scores, annotations and compiled dataset structure under Creative Commons Attribution 4.0 International. Reusers may copy, adapt and use that material commercially when they credit Normie Mode, link the licence and identify changes. Raw model-generated responses remain available for auditability but are expressly outside Normie Mode's licence grant because Normie Mode does not claim rights it may not hold in provider output. Each dataset must state this scope beside its downloads and in its machine-readable record.

### D-037 — Enrich and retain newly superseded model pages (accepted 2026-10-12)

The October evidence refresh makes Claude Sonnet 5, Claude Haiku 4.5 and GPT-6 Sol historical versions. Enrich those pages immediately and retain them in the index rather than extending D-035 automatically. Each page must identify its successor, cite the provider launch record, preserve exact-version Epoch and LMArena evidence where available, show archived API price and limits, and explain that historical rankings are not current recommendations. D-035 remains unchanged for the nine pages it specifically approved; restoring those pages requires their own review.

### D-038 — Publish October evidence-derived verdict refresh (accepted 2026-10-12)

Publish the 2026-10-12 source refresh and its deterministic changes to all 15 hub-task verdict blocks. The candidate uses the existing accepted D-023/D-027/D-029 scoring and plan rules without changing methodology: models need results on at least half the usable tests and at least one real-work test when such evidence exists; picks within five points remain a close call. The product owner approved the complete evidence, exact-model mapping, plan and verdict update after reviewing its task-by-task impact.

### D-039 — Restore the nine enriched historical model pages (accepted 2026-10-13)

Restore the nine model pages temporarily excluded by D-035 to `index,follow` and sitemap membership. All nine now retain exact-version evidence and successor context; the final gap, DeepSeek V3.2, exposes its five published SpreadsheetBench 2 records. The reproducible review classifies every page as a substantive historical destination. D-035 remains active for the 31 undifferentiated child-task pages. The product owner approved restoration on 2026-10-13.

### D-040 — Supervised evidence and ranking reports (accepted 2026-10-13)

Publish one dated evidence and ranking-change report each month, plus release notes when a major model version or Normie Mode test materially changes the evidence. Reports summarise verified changes and link to the canonical task, model, benchmark and test pages; those canonical pages remain authoritative if wording or recommendations differ. Every report starts as a draft and requires Andy David's editorial review before publication. The programme does not authorise an automated pipeline or agent to publish a report, change a recommendation or override the accepted evidence and recommendation rules.

### D-041 — Privacy-minimal citation and crawler monitoring (accepted 2026-10-13)

Measure aggregate referral and crawler activity without fingerprinting visitors or building individual profiles. Record only the fields needed to identify a referring service, requested path, response status and coarse time period; do not retain full query strings or use the data for advertising. Where raw operational logs are necessary for security or troubleshooting, restrict access and delete them within 90 days. Publish only aggregate findings. Claimed crawler user agents remain unverified until checked against the crawler operator's published network information where available.

### D-042 — Publish trust, identity and corrections pages (accepted 2026-10-13)

Publish the reviewed About, Contact, Editorial Policy and Corrections Policy pages. Normie Mode is described as produced by Other Stuff; Intelligence Snacks is a related podcast and newsletter from the same team. Andy David may be named as product owner and current human editorial reviewer with the approved short profile. `info@otherstuff.studio` is the monitored contact and corrections route. The editorial policy states that relevant commercial relationships are disclosed and payment cannot buy a ranking or recommendation. The approved facts may support truthful `Organization`, `Person`, publisher and reviewer structured data.

## Reference sites

Reviewed 2026-09-24 as models for structure and presentation:

- [Artificial Analysis — models](https://artificialanalysis.ai/models): an overview built on scatter plots (intelligence against cost and speed), per-metric bar charts, capability indexes by kind of work (finance, legal, and so on), and filters (open or closed weights, reasoning, provider).
- [BenchLM](https://benchlm.ai): a ranked table with category scores, uncertainty intervals, "evidence status" labels, and decision-ready picks (best value, fastest, best open-weight).
- [OpenRouter compare](https://openrouter.ai/compare): side-by-side model cards (context, price, modalities, provider) with curated comparison sets (flagships, best for code, most affordable); URL pattern `/compare/<provider>/<model>/<provider>/<model>`.

## Current work (D-018 onwards)

These tasks follow the direction reset and take priority over the Phase 1–3 backlog below.

### N-014 — Deploy the public site on CapRover A

- Status: `done` (2026-09-29)
- Dependencies: D-033
- Work: package the site for CapRover, publish the deployment changes and `deployed` branch to the original GitHub repository, and configure automatic builds for `refs/heads/deployed`.
- Acceptance criteria: a pushed `deployed` commit builds the live `normie-mode` app; the CapRover Git hash matches the branch; public HTTPS homepage and `/healthz` succeed.
- Verification: local validation, tests, check and build; GitHub Actions run and CapRover version; public HTTP checks.

Progress note (2026-09-29): The original GitHub repository `andymdavid/normie-mode` holds `deployed` and a review branch at `1a09810`; PR #1 proposes the same changes for `main`. The original repository's `deployed` push triggered GitHub Actions run 36537956674, and CapRover A built version 4 from the same Git hash. Public HTTPS homepage and `/healthz` both returned 200 with valid TLS. The temporary `humansinstitute` fork is no longer the deployment source. The CapRover GitHub clone credential expires on 2027-03-30; rotate it before then.

Progress note (2026-09-30): Production search-discovery files are now generated and live for `https://normiemode.com`: the build emits a sitemap index and page sitemap, `robots.txt` points crawlers to the index, and public pages declare their canonical URL. Preview-only `/demand` and `/review` routes are excluded. The deployment from the original repository's `deployed` branch was verified through the public sitemap, homepage and `/healthz`.

Progress note (2026-10-09): Search Console reported 25 duplicate URLs last crawled during the 29–30 September canonical rollout. The public server now permanently redirects HTTP, `www` and generated `.html` variants to the HTTPS non-`www`, extensionless URL in one hop, while canonical tags and the sitemap continue to use that same form. Regression tests cover direct and CapRover-forwarded requests.

### N-015 — SEO and answer-engine visibility

- Status: `in_progress` (implementation record and baseline created 2026-10-10)
- Dependencies: N-014 for production crawl behaviour; D-017, D-019 and D-021 for identity, evidence and editorial controls.
- Work: make public pages technically discoverable, distinctly useful, machine-understandable and citable; publish stronger first-party evidence; measure conventional search and answer-engine discovery without creating thin keyword pages or unreviewed editorial copy.
- Acceptance criteria: crawler and indexability checks are repeatable; intended pages expose accurate canonical, publisher, date and provenance signals; weak pages are improved or deliberately excluded; approved first-party tests have reproducible public data; Search Console and a fixed answer-engine citation test show measurable progress.
- Verification: the checks listed per work item in `docs/SEO_IMPLEMENTATION.md`, plus `npm run validate`, `npm test`, `npm run check`, `npm run build`, production header/link/schema checks and product-owner review where required.

Progress note (2026-10-10): The living implementation record is `docs/SEO_IMPLEMENTATION.md`. It contains the 102-page baseline, Search Console context, official crawler guidance, prioritized `SEO-001` to `SEO-018` work items, decision gates, measurements, risks and an append-only session log. Start with SEO-001; do not add more indexable task pages while SEO-007 is unresolved.

Progress note (2026-10-10): SEO-003 is blocked on product-owner-approved public identity, relationship and monitored contact/corrections details. SEO-004 is in progress with shared social metadata and deterministic coverage; publisher/person schema remains gated on SEO-003.

Progress note (2026-10-10): SEO-006 now derives sitemap freshness from recorded evidence, release, retrieval, review and plan-check dates rather than deployment time. All 102 routes have locally verified ISO `lastmod` values, and task-page title months use the same evidence date; production verification remains.

Progress note (2026-10-10): SEO-006 is done. Commit `ff7390a` is live with 102/102 sitemap entries dated; representative route families were verified, and an unchanged rebuild produced a byte-identical sitemap, confirming build time does not alter freshness.

Progress note (2026-10-10): SEO-007 has a reproducible 102-URL disposition register at `docs/seo/indexability-review.csv`. It proposes indexing 62 routes and temporarily applying `noindex,follow` to 31 undifferentiated child-task pages and nine thin historical model pages. No public coverage change has been made; product-owner approval is required.

Progress note (2026-10-11): The nine thin historical model pages are a mandatory end-of-N-015 revisit, not an indefinite exclusion. Each must ultimately be enriched and re-indexed or receive an explicit retained-exclusion/redirect decision. The proposed 40-page treatment is about an honest indexable inventory and avoiding near-identical search results, not a claimed sitewide penalty or crawl-budget saving.

Progress note (2026-10-11): D-035 was accepted. The 40 weak pages now have a deterministic temporary `noindex,follow` policy and are omitted from the sitemap; automated checks guard the intended 62/40 split. SEO-008 and SEO-009 remain active improvement work, and production verification is recorded in the living SEO document.

Progress note (2026-10-11): SEO-013 is in progress. The repository server now negotiates gzip, gives `HEAD` the same representation metadata as `GET`, and applies cache policies by resource mutability; automated and real local Bun checks pass. Production headers, local font assets and performance measurements remain.

Progress note (2026-10-11): SEO-013 response changes are live and production-verified, including matching compressed `GET`/`HEAD` lengths through nginx. The application-controlled canonical variants remain permanent `308` redirects; CapRover's outer plain-HTTP redirect is still `302` and requires infrastructure access. Self-hosted fonts and performance measurements also remain.

Progress note (2026-10-12): SEO-014 has locally verified metadata templates for indexed tasks, models and benchmarks. All 62 indexed titles/descriptions remain unique and long-title review candidates fall from 40 to one. The templates are not deployed pending product-owner review of representative snippets.

Progress note (2026-10-12): The SEO-014 metadata templates were approved and deployed in `0bec41d`. Representative live pages match the approved HTML, Open Graph and Twitter metadata. Visible breadcrumb semantics remain.

Progress note (2026-10-12): SEO-014 is done. Shared visible breadcrumbs and canonical `BreadcrumbList` data are live across task, model, benchmark and first-party-test detail pages (`37079ff`, `9edc5b7`); representative production hierarchies parse correctly.

Progress note (2026-10-12): SEO-010 has locally built deterministic answer-first blocks for benchmark and current model pages, plus explicit classification of task recommendations and first-party measured results. The draft is not deployed pending product-owner comprehension review; citation comparison follows deployment.

Progress note (2026-10-12): The product owner approved SEO-010 wording and commit `1cf73ad` was deployed. Production checks passed across benchmark, current-model, task-recommendation and first-party-test pages; the fixed citation-test comparison remains before completion.

Progress note (2026-10-12): SEO-010 citation preflight confirmed `200` responses for both search crawlers, but this workspace has no authenticated ChatGPT or Claude product surface. The absent pre-deployment run cannot be reconstructed; `docs/seo/citation-results-v1.yaml` now holds pending append-only runs for the first honest post-deployment baseline.

Progress note (2026-10-12): The first post-deployment citation prompt produced no Normie Mode citation in either ChatGPT or Claude (0/2 observations). The exact prompt is recorded; answers and competing source URLs were not supplied. Prioritise reusable first-party spreadsheet evidence before expanding the citation sample.

Progress note (2026-10-12): SEO-011 has a preview-only draft dataset package for the approved spreadsheet run: complete JSON, 180-row question-level CSV, download presentation and `Dataset` JSON-LD. Automated tests recompute every exported score. Production remains unchanged pending explicit licence scope and publication approval.

Progress note (2026-10-12): D-036 approves publication of the spreadsheet dataset under scoped CC BY 4.0. Normie Mode-authored material and the compiled structure are licensed; raw model responses are included for audit but excluded from the grant. Public activation and production verification are in progress.

Progress note (2026-10-12): SEO-011 is done. The spreadsheet results page now links complete JSON and 180-observation CSV downloads with scoped CC BY 4.0 terms and `Dataset` JSON-LD. Live files return `200` with correct types and complete counts; commits `7c287ef` and `677d3f0` are deployed.

Progress note (2026-10-13): D-039 was accepted. SEO-008 is complete locally: all nine enriched historical pages return to default indexing and sitemap membership, while the 31 child-task exclusions remain active. Production deployment and verification remain.

Progress note (2026-10-13): The SEO-009 audit records all 31 child tasks in `docs/seo/child-task-review.csv`: eight have direct evidence and merit editorial enrichment; 23 remain evidence-limited. No child page is ready for index restoration because all task-specific guidance remains draft.

Progress note (2026-10-13): SEO-005 now has the non-identity structured-data layer locally: canonical site/page entities, benchmark/test articles, exact visible ranked lists and factual `about` relationships. Publisher/reviewer entities remain blocked on SEO-003 facts. SEO-012's first comparison now has a working noindex preview, inbound preview links, dependency freshness and visibility tests; publication still requires owner review.

Progress note (2026-10-13): SEO-003 now has preview-only drafts for About, Contact, Editorial Policy and Corrections Policy based on public Other Stuff and Intelligence Snacks sources. Production still omits the routes and identity schema. Product-owner approval remains required for the relationship wording, Andy David profile, shared corrections inbox and commercial-independence statement.

Progress note (2026-10-13): D-042 was accepted. The four trust pages, footer links and matching Other Stuff/Andy David publisher-reviewer structured data are ready for production verification. Search Console supplied the first overall performance snapshot: 269 impressions, 4 clicks, 1.5% CTR and average position 56; the 9 October indexing snapshot reports 76 indexed and 62 not indexed.

Progress note (2026-10-13): D-040 approves SEO-015's supervised reports programme: one monthly evidence/ranking-change report and major model/test release notes, all draft until Andy reviews them and always subordinate to canonical pages. Report templates and public routes remain implementation work.

Progress note (2026-10-13): The published trust-page copy remains unchanged, but About and Editorial Policy now use the established D-022 visual system: full-width summary bands, numbered rule-led sections, mono labels and structured identity/review blocks. Contact and Corrections use the same spacing rhythm and navigation treatment. Local validation, 728 tests, type checks and the production build pass; deployment verification remains.

### N-001 — Import free data sources

- Status: `in_progress`
- Dependencies: D-019
- Work: importers for Epoch AI, models.dev and LMArena that write dated, normalised snapshots into the repository; a mapping from each source's model identifiers to our canonical model versions; hand-entered maker claims using the existing results schema.
- Acceptance criteria:
  - One command refreshes all sources and reports new, changed and unmapped models.
  - Every imported value keeps its source, retrieval date, licence and original model identifier (including reasoning effort as configuration).
  - A model released this week appears with its specs from models.dev, even with no independent results yet.
- Verification: run the import, confirm coverage for every tracked current model, and confirm the validator passes.

Progress note (2026-09-24): `npm run import` (or `-- --offline` to reuse `.cache/`) writes `data/epoch.json`, `data/modelsdev.json` and `data/lmarena.json`. Model mappings live in `source_ids` on each `content/models/*.yaml`. Maker claims live in `content/claims/`. Known gaps: 19 Epoch benchmarks (including SWE-bench Pro and WebDev Arena) have no score file in Epoch's metadata and are skipped; only LMArena's text leaderboard is imported so far; the OpenAI claim wording needs checking by hand because their page blocks automated fetching.

Progress note (2026-10-12): a user-scoped Wingman pipeline now runs the accepted-source import weekly in an isolated clone, executes the complete verification suite, pushes only a timestamped review branch and asks an agent to identify mapping and product-surface impacts. It never merges, deploys or publishes recommendation changes. The dry run and first supervised run passed; branch `evidence-refresh/20261012-090126Z` (`b12cb9e`) contains the refreshed snapshots. Several new unmapped models and a Flight Deck review destination remain outstanding.

Progress note (2026-10-12): the first mapping review adds provider-verified Claude Sonnet 5.5, Claude Haiku 5.5 and GPT-6.1 Sol; exact Epoch index IDs for Opus 5.5, GPT-6 Sol and GPT-6 Luna; and exact LMArena aliases for GPT-5.5 and DeepSeek V4 Pro. A fresh import now maps 1,209 Epoch results, 26 index scores, 26 models.dev records and 734 LMArena entries. Gemini 4 Argon remains deliberately unmapped because Google's launch page says broad developer and consumer availability is still pending. All 15 hub verdict blocks differ from production, so the refresh requires product-owner review before merge or deployment.

Progress note (2026-10-12): D-037 is accepted. Claude Sonnet 5, Claude Haiku 4.5 and GPT-6 Sol now render 305–318 substantive words with verified launch context, successor links, archived specifications and exact-version evidence, and remain indexable. The reusable historical-evidence section also lifts eight of the original nine D-035 model pages above 200 words, but their existing `noindex,follow` treatment remains until a separate restoration review; DeepSeek V3.2 remains below the threshold.

### N-002 — Overview page mockup

- Status: `in_progress`
- Dependencies: N-001, D-021
- Work: one page in the style of the Artificial Analysis overview, using live imported data and plain-English labels.
- Acceptance criteria: the product owner can judge the direction from it; every number links to its source; evidence status (D-020) is visible for every model.
- Verification: product-owner review.

Progress note (2026-09-24): Built as the homepage (`src/pages/index.astro`, data in `src/lib/overview.ts`). It has quick picks, a "too new to judge" strip, a capability-against-cost scatter, a model table and a "good at" heatmap. Translation constants (typical request size, words per page, the $5 best-value budget, the 8-test threshold) and the eight plain-English areas are proposals that need product-owner review.

### N-006 — Jobs lens and design-system rewrite

- Status: `done`
- Dependencies: D-022, D-023
- Delivered: new tokens and layout, a reusable bar chart component, the redesigned homepage (summary band, highlights, job grid, one chart per metric, contents list), `/jobs` and nine job pages.
- Verification: `npm test` checks every test points at real imported data and every job has results; builds and type-checks cleanly; screenshots reviewed in light and dark mode.

### N-007 — First Normie Mode test

- Status: `in_progress` (first run complete 2026-09-24; results under product-owner review, not shown on the site)
- Dependencies: D-009 (this is its first, narrow application)
- Decision (2026-09-24): the first test is "Answer business questions from a spreadsheet" (`evals/spreadsheet-questions/`, write-up in `docs/evals/spreadsheet-questions.md`). The product owner judged "Spot unusual transactions" too close to classification work, where specialist decision models such as Typesafe AI's Jev and simple spreadsheet filters would dominate, and less representative of office work. That suite is kept for a later "checking and reviewing" job.
- Delivered: both suites, a shared test interface (`evals/types.ts`), `npm run eval:generate`, and the budget-capped runner (`npm run eval -- --suite <id>`).
- Acceptance criteria: all six pilot models run on all five cases within budget; every answer, cost and score is saved; results are reviewed before being shown on the site.
- Progress note (2026-09-24, run `2026-09-24-09-11`, total $2.93): Claude Opus 5.5, Claude Sonnet 5, GPT-6 Sol and Gemini 3.8 Flash scored 30/30; DeepSeek V4 Pro 29/30; GPT-6 Luna 26/30. Mistakes were right names with wrong amounts (e.g. an average order value or a customer total). The test separates cheap models but not the top tier, so a harder version 2 is needed before publishing a ranking. Cost was about 3× the estimate because of hidden thinking (Claude Sonnet 5 used ~19k thinking tokens per case); the estimator now uses measured figures.
- Best overall for a Normie Mode test (2026-09-24, draft rule for product-owner review): rank by answers right, then lower cost, then faster time; shown with a one-line reason per model (`rankRun` in `src/lib/normie-tests.ts`). It's scoped to the one test, and a single run means a one-answer gap may be luck.
- Version 2 built (2026-09-24): `messy-spreadsheet-questions` (write-up in `docs/evals/messy-spreadsheet-questions.md`), with untidy data that changes the answers and eight harder questions. The runner now runs the cheapest models first so the budget cap only cuts expensive ones.
- Next, after results: show them on the office-work job page as the first Normie Mode test, with each question, the right answer and each model's answer.

### N-008 — Make the site consistent (stage 1)

- Status: `done` (2026-09-26)
- Dependencies: D-028
- Work: rebuild `/models` and the model pages (task-score positions, test results from `content/tests/`, specs, maker claims, evidence status); rebuild "Tests explained" from `content/tests/` with the tasks each test feeds; drop `/tasks`, `/capabilities` and `/sources` from the build; rewrite `/methodology`; remove the "Compare models" nav item until N-003 exists; fix the homepage overflowing at phone width.
- Acceptance criteria: no public page contradicts another (e.g. a model shown with "0 results" that leads a chart); every test used on a task page has an explainer; nothing in the public build links to a removed page; pages fit at 400px.
- Verification: `npm test`, `npm run check`, `npm run build`, a link check over `dist/`, and screenshots at 1400px and 400px.
- Progress note (2026-09-26): model and test views live in `src/lib/models.ts` and reuse `taskScores`/`testRows`, so positions always match the task charts. Tests with no results for current models are left out of "Tests explained". The phone "overflow" in the review was an artefact of headless Chrome's 500px minimum window (check phone widths inside a 390px iframe instead); the real phone bug was grids sized by their content, which pushed the homepage's votes chart off screen, fixed with `minmax(0, 1fr)`. Search-demand grouping is now memoised, which cut the build from 16s to under 1s. `Search.astro` and `search-index.ts` still index the retired pages; they're unused until N-012 reuses search for tasks.

### N-009 — Apps and plans data (stage 2)

- Status: `done` (plans approved by the product owner 2026-09-26)
- Dependencies: D-026
- Work: `plans` schema, loader and validator rules (every model referenced exists; source and date required; 30-day review flag); hand-entered plans for ChatGPT, Claude, Gemini, DeepSeek and Kimi, checked against each maker's pricing page; "Where you can use it" on model pages.
- Acceptance criteria: every current tracked model is either in at least one plan or marked API-only; every plan cites its source and date checked.
- Verification: validator passes; spot-check each plan against its source.
- Progress note (2026-09-26): `content/plans/` holds ChatGPT, Claude, Gemini and Kimi as `status: draft`, so they show only in preview. Each model on a plan records its `basis`: the maker names the exact version (`maker`), the maker names the tier and we mapped it to the current version (`maker-tier`), or only press coverage says so (`press`). OpenAI's pages block automated reading, so every ChatGPT entry is `press`. Kimi's own page has yuan prices and no model mapping. DeepSeek is left out: its pages don't say which model the free app uses. Free plans mostly run older models (ChatGPT Free and Go use GPT-5.6 Luna; Gemini Free uses 3.6 Flash; ChatGPT Plus chat uses GPT-5.6 Sol), so the compared set is now current versions plus any model a visible plan uses (`comparedModels` in `src/lib/plans.ts`), which adds three models to every chart once the plans are approved. GPT-5.6 Luna and Gemini 3.6 Flash were added as models. The importer now stamps each snapshot with the cached file's download time, so `--offline` runs keep the true retrieval date.
- To approve: check each plan against the maker's page, fix anything wrong, and set `status: approved` in its file.
- Data refresh (2026-09-26): LMArena as of 25 Sept adds Claude Opus 5.5 (1st overall) and DeepSeek V4.1 Flash, now mapped; Epoch added one Opus 5.5 result on a test we don't use; models.dev had no changes. DeepSeek V4.1 Flash now reads models.dev's `deepseek/deepseek-flash` entry (same price as the retired V4 Flash entry it used before). Epoch's "Pro" runs (`gpt-6-astra_promax`, `gpt-5.6-sol_pro*`) stay unmapped: they're ChatGPT Pro's extra-compute mode, and taking the best across efforts would credit ordinary users with Pro results.

### N-010 — Verdict block on task pages (stage 3)

- Status: `done` (2026-09-26)
- Dependencies: D-027, N-009
- Work: `verdict(task)` in `src/lib/`, tests that the picks match the task-score chart and plan data, and the verdict block at the top of every task page; the rule on `/methodology`; API cost moved below the verdict as "If you build with it".
- Acceptance criteria: every in-scope task page shows a verdict or says why it can't; the picks are consistent with the chart on the same page.
- Verification: `npm test` renders every task page's verdict and checks it against the data; product-owner review of five pages.
- Progress note (2026-09-26): `verdict()` in `src/lib/verdict.ts`, shown by `src/components/Verdict.astro` and published as a rule on `/methodology#verdict`. It shows only when at least one app's plans are visible, so public pages keep "Top of the tests" until plans are approved. A plan counts only models that aren't extra-cost; `where` notes (e.g. "ChatGPT Work and Codex, not ordinary chat") appear under the pick. The per-request cost section is now "If you build with it". `src/lib/verdict.test.ts` checks every task page's picks against its task score.

### N-011 — Readable numbers (stage 4)

- Status: `in_progress` (first pass 2026-09-26; comprehension check outstanding)
- Dependencies: N-008
- Work: replace raw Epoch index and LMArena ratings in headline positions with plain ranks or bands; stop a relative score of 0 reading as "useless" (e.g. show position "10th of 10" alongside the score); flag close calls beyond the top two; hide single-test charts with fewer than three models from task summaries.
- Acceptance criteria: a non-expert can read every headline chart without knowing what the underlying index is.
- Verification: product-owner review; a comprehension check with at least three people outside AI (P1-003).
- Progress note (2026-09-26): task-score charts, people's-votes charts and the homepage capability charts now label bars with position ("1st", "10th") via `withPositions` in `src/lib/tasks.ts`; raw scores and ratings stay in tooltips and in model-page tables. Tests with fewer than three of our models get no chart or "leads" line on task pages; they're listed as "too few of our models tested to compare yet". Not done: flagging close calls beyond the top two.

### N-012 — Work-first homepage (stage 5)

- Status: `done` (2026-09-26; the H1 stays "Which AI is best right now?" at the product owner's request)
- Dependencies: N-010
- Work: open the homepage with "What do you want to do?" (task search and the top tasks with their verdicts), then "Already paying for one?", with the model charts moved below.
- Acceptance criteria: a first-time visitor reaches a verdict for their task in one click or search.
- Verification: product-owner review.
- Progress note (2026-09-26): the homepage opens with the task search (`Search.astro`, now indexing task pages and compared models; a task's own search phrases count as exact matches, and a phrase shared with a more specific task belongs to that task), then the task cards, which show the up-to-$25 and free picks, then "Already paying for one?" (`planSummaries` in `src/lib/verdict.ts`: how many everyday tasks each plan's best model is top three for, noting when a plan's main model is too new to score), then the model comparison. Picks and the plans table need visible plans, so the public homepage shows search, cards and comparison until plans are approved.

### N-013 — First public editorial and own-test evidence (stage 6)

- Status: `in_progress` (Norm's notes approved for coding, writing, studying, CVs and jobs, and business on 2026-09-26; the first spreadsheet test run published and scored on 2026-09-27 under D-031. It covers six models; Claude Fable 5.1, GPT-6 Astra and the older models on free plans haven't taken it, and the harder messy-spreadsheet version hasn't been run)
- Dependencies: product-owner review time; N-007
- Work: product owner approves Norm's guide ("what to check") for the five hubs with the most demand; run the messy-spreadsheet test and publish it on the Excel page as the first direct evidence.
- Acceptance criteria: at least five task pages show an approved "what to check" publicly; the Excel page shows our own test with every question and answer.
- Verification: product-owner approval recorded in content (`status: approved`).

### N-003 — Head-to-head comparison page

- Status: `in_progress` (first curated exact-version comparison drafted 2026-10-12)
- Dependencies: N-002 reviewed
- Progress note (2026-10-12): Built a local, allowlisted comparison for Claude Opus 5.5 and Gemini 3.8 Flash from canonical task, test, cost, plan and evidence data. Claude Opus 5.5 vs GPT-6 Sol was considered first because it appears in the citation fixture, but rejected: GPT-6 Sol currently has only one shared first-party result and no canonical task positions. The draft is not public pending product-owner comprehension review.

### N-004 — Model page redesign

- Status: `proposed`
- Dependencies: N-002 reviewed

### N-005 — Benchmark explainer redesign

- Status: `proposed`
- Dependencies: N-002 reviewed. Needs a way to show a real example item per benchmark within licence terms.

## Proposed decisions (awaiting product-owner acceptance)

These are drafted so the build can proceed. The prototype implements them, which makes changing them cheap. Each needs explicit acceptance.

### D-005 — Capability taxonomy granularity (proposed)

Capabilities are the reusable skills that evidence measures and tasks require. They are coarser than benchmark subskills and finer than "spreadsheet work". A capability is only separate if some evidence can distinguish it and at least two tasks depend on it differently. Initial spreadsheet-slice set:

| ID | Name | Plain-English meaning |
| --- | --- | --- |
| `workbook-comprehension` | Understanding a workbook | Reading messy real-world layouts, multiple sheets, headers, and how the pieces relate |
| `careful-inspection` | Checking before acting | Inspecting enough of the file to find the right cells and notice what matters before changing anything |
| `formula-work` | Formulas | Writing, explaining, and repairing spreadsheet formulas and dependencies |
| `numerical-reasoning` | Business number work | Doing arithmetic and financial logic correctly, applying the right method and caveats |
| `data-transformation` | Reshaping and cleaning data | Cleaning, standardising, matching, merging, and reshaping tables |
| `charts-and-presentation` | Charts and presentation | Turning numbers into charts and readable reports |
| `multi-step-execution` | Seeing a long job through | Completing many coordinated edits across a workbook without losing track |

`careful-inspection` is a deliberate inclusion: SpreadsheetBench 2 identifies insufficient inspection and wrong-target selection as the dominant failure modes, and it is exactly what a user needs to know to check.

### D-007 — Initial model set (proposed)

Update 2026-09-24: under D-018 the tracked set also includes the cheaper current tiers in each family (for example Claude Sonnet 5 and Haiku 4.5, GPT-6 Luna, Gemini 3.5 Flash-Lite, DeepSeek V4.1 Flash), because cost is one of the main things people compare. Whether to add further families (xAI Grok, Alibaba Qwen, Z.ai GLM) is open.

Five families, tracked at exact version: Anthropic Claude, OpenAI GPT, Google Gemini, Moonshot Kimi, DeepSeek. Current versions in scope as of 2026-09-23: Claude Fable 5.1, Claude Opus 5.5, GPT-6 Astra, GPT-6 Sol, Gemini 3.8 Flash, Gemini 3.1 Pro, Kimi K3, DeepSeek V4 Pro. All confirmed against provider pages on 2026-09-23; Opus 5.5 (released 2026-09-23) and GPT-6 Sol (2026-09-22) replace Opus 5 and GPT-5.6 Sol. Gemini 3.7 Flash is recorded as superseded by 3.8 Flash but holds the top AA-AnalystAgent result. Predecessor versions (e.g. Claude Opus 4.6, GPT-5.2) are recorded with `lifecycle: superseded` when they carry evidence, so that evidence stays attributable to the version actually tested and is never silently inherited by a successor. Evaluation configuration (reasoning effort, tools, scaffold) is stored on each result, not on the model version. Version names are verified against a provider source before a recommendation may cite them.

### D-008 — Benchmark selection criteria (proposed)

Include a benchmark when it (1) directly measures a slice task or a core capability, (2) publishes methodology, and (3) has results on at least one in-scope model version. Aggregator sites are never the cited source for a result; cite the benchmark owner, paper, or provider report, and label provider-reported results. Initial set: SpreadsheetBench (v1), SpreadsheetBench 2, AA-AnalystAgent.

### D-010 — Task page and report boundary (resolved by D-040)

Task pages are the canonical, evergreen answer for an intent cluster and own the recommendation. Reports are dated, editorial pieces (comparisons, "what changed") that must link to and never restate a different recommendation from the canonical task page. Canonical URLs: `/tasks/<task>`, `/capabilities/<capability>`, `/models/<model-version>`, `/benchmarks/<benchmark>`, `/sources/<source>`. D-040 accepts the boundary and introduces a supervised reports programme.

### D-011 — Freshness policy (proposed)

A published recommendation is flagged for review when: a newer version appears in the same model family as a pick; a new result is added for a benchmark linked to any of the task's core capabilities; a cited result is superseded or its source withdrawn; or its review date is older than 90 days. Flags are generated by the build validator as a review report; nothing changes publicly without a human edit.

## Open decisions


- D-009: First-party test protocol. Publication and scoring settled by D-031; still open: runs per model, which models each run covers, and when a harder version replaces an easier one.
- D-014: Smallest useful intelligence layer
- D-015: Pilot success gate

Watch list: Typesafe AI's Jev (launched 2026-09-15), a "decision" model that returns structured answers with confidence scores rather than text. It isn't in Epoch, LMArena, models.dev or OpenRouter yet, and our text-based tests can't run it. Revisit when independent results exist.

## Status vocabulary

- `proposed`: useful work, but scope or prerequisite decisions are incomplete
- `ready`: dependencies are satisfied and an agent can begin
- `in_progress`: active work exists
- `blocked`: a named dependency prevents useful progress
- `done`: acceptance criteria and verification are complete

## Phase gates

| Phase | Outcome | Entry condition | Exit condition |
| --- | --- | --- | --- |
| 0. Definition | Settled wedge, taxonomy, model scope, recommendation rubric, and pilot success criteria | Vision exists | D-001 through D-015 needed for the pilot are accepted; prototype brief is approved |
| 1. Content prototype | A complete, evidence-backed task page assembled from real structured data | Phase 0 complete | Representative users can understand the answer, rationale, and caveats; schema gaps are documented |
| 2. Foundation | Validated canonical schema, repository, application skeleton, content validation, and editorial workflow | Prototype learnings captured | Seed data can generate complete public pages and provenance checks pass |
| 3. Public slice | Searchable spreadsheet-work experience with task, capability, model, benchmark, and evidence surfaces | Foundation stable | Slice is deployable, accessible, observable, and meets content-quality checks |
| 4. Evaluation pilot | Reproducible first-party spreadsheet test suite with inspectable artefacts | Model scope and methodology accepted | Pilot results reproduce within defined tolerances and editorial review is complete |
| 5. Freshness loop | Change intake, dependency impact, review queue, and recommendation history work end to end | Public content and evidence graph exist | A real upstream change is detected, reviewed, and propagated with an audit trail |
| 6. Expansion decision | Evidence-based choice to deepen spreadsheets or add a new task family | Pilot measures available | Expansion scope and revised plan are accepted |

## Phase 0 — Definition and validation

### P0-001 — Establish durable project operating files

- Status: `done`
- Dependencies: none
- Deliverables: `AGENTS.md`, canonical implementation plan, changelog
- Acceptance criteria:
  - Agents have a documented read order and update protocol.
  - Open decisions have stable IDs.
  - Work can be tied to task IDs and phase gates.
- Verification: Manual cross-link and ID review.

### P0-002 — Select first audience and task family

- Status: `done`
- Dependencies: P0-001
- Decision outputs: D-001, D-002
- Work:
  - Compare 2–3 plausible audience/wedge combinations.
  - Use demand, practical value, available evidence, testability, and access as criteria.
  - Validate the leading hypothesis with current external evidence and product-owner review. Representative user sessions occur during the content prototype.
- Acceptance criteria:
  - D-001 and D-002 are accepted with evidence and consequences.
  - A named primary user and core problem are written in plain language.
  - Explicit non-goals identify adjacent audiences and task families deferred from the pilot.
- Verification: Decision review against vision and research notes.

Progress note: Accepted spreadsheet work for SME operators and finance-adjacent knowledge workers on 2026-09-17. The comparison considered spreadsheet work, research/document analysis, and small-business coding. Spreadsheet work offered the strongest combination of work-first audience fit, model-comparison evidence, inspectable artefacts, deterministic checks, and room for plain-English translation. SpreadsheetBench, SpreadsheetBench 2, and AA-AnalystAgent provide initial external evidence. Research was deferred because browsing and orchestration dominate many results; coding was deferred because it serves a more technical audience and already has dense specialist coverage.

### P0-003 — Define canonical task and capability taxonomy

- Status: `in_progress`
- Dependencies: P0-002
- Decision outputs: D-005, D-006
- Work:
  - Draft 8–12 canonical tasks for the selected family.
  - Draft 5–8 capabilities and map each task to required capabilities with simple importance levels.
  - Map common query variants to canonical tasks.
  - Test for overlap, missing goals, and distinctions without different evidence needs.
- Acceptance criteria:
  - Every pilot task has a stable ID, name, user goal, inclusion boundary, and success concept.
  - Every capability has a plain-English definition and practical relevance.
  - No two tasks differ only by keyword wording.
- Verification: Taxonomy review using at least 20 representative queries or user phrasings.

Progress note (2026-09-23): Draft taxonomy is in `content/tasks` and `content/capabilities` (D-005, D-006). `src/lib/search.test.ts` resolves 21 representative phrasings to single canonical tasks. Awaiting product-owner acceptance.

### P0-004 — Define initial model set and comparison policy

- Status: `in_progress`
- Dependencies: P0-002
- Accepted constraint: D-004
- Decision output: D-007
- Work:
  - Define canonical model and model-version metadata.
  - Select 4–6 initial model families using relevance, evidence availability, access, and current usage.
  - Define how model aliases, dated versions, retirements, and successor versions are represented.
  - Define the evaluation-configuration metadata needed to interpret results without treating products or wrappers as comparison entities.
- Acceptance criteria:
  - A reader can tell exactly which model version was evaluated, when, under which configuration, and why the comparison is fair enough to be useful.
  - Products and wrappers cannot enter the canonical comparison set.
  - Provider-specific tooling rules and exceptions are explicit methodology.
- Verification: Walk through two versions of one model family and two materially different model configurations and confirm they remain distinguishable.

Progress note (2026-09-23): 16 model versions across five families in `content/models`, with successor chains. Only Kimi K3 is verified against a provider source. The other current version names come from third-party coverage and must be confirmed before any recommendation citing them can be published (enforced by the validator).

### P0-005 — Define recommendation and confidence rubric

- Status: `in_progress`
- Dependencies: P0-003, P0-004
- Decision output: D-003
- Work:
  - Define evidence relevance, quality, independence, recency, reliability, access, cost, and speed considerations.
  - Separate measured observations from editorial judgement.
  - Define recommendation scopes such as best overall, value, or complex work only when evidence supports them.
  - Define confidence labels and minimum evidence requirements.
- Acceptance criteria:
  - Two editors applying the rubric to the same evidence can explain any disagreement.
  - Every recommendation has scope, rationale, confidence, limitations, review date, and supporting evidence.
  - The rubric can return “insufficient evidence.”
- Verification: Apply it to two pilot tasks and compare independent assessments.

### P0-006 — Define source, claim, provenance, and freshness rules

- Status: `in_progress`
- Dependencies: P0-005
- Decision outputs: D-008, D-011
- Work:
  - Define evidence classes and source requirements.
  - Define a material claim and its support relationship.
  - Define review triggers for new model versions, changed results, changed methodologies, and time-based staleness.
  - Define correction and supersession behaviour.
- Acceptance criteria:
  - Every material factual claim can point to a source and retrieval/publication date.
  - Evidence records preserve exact target and evaluation versions where available.
  - A changed or withdrawn source can identify affected assessments and recommendations.
- Verification: Run one source-change impact exercise on sample records.

### P0-007 — Write first-party evaluation pilot protocol

- Status: `proposed`
- Dependencies: P0-003, P0-004, P0-005
- Decision output: D-009
- Work:
  - Select 5–8 candidate cases.
  - Specify inputs, instructions, model versions, evaluation configurations, run count, deterministic checks, human scoring, intervention rules, cost/time capture, and artefact retention.
  - Define what the pilot will not claim.
- Acceptance criteria:
  - Another evaluator can reproduce the procedure from the protocol.
  - Subjective dimensions have anchored rubrics.
  - Nondeterminism and failed runs have explicit treatment.
- Verification: Dry-run one case on at least two targets.

### P0-008 — Define information architecture and prototype brief

- Status: `in_progress`
- Dependencies: P0-003, P0-004, P0-005
- Decision output: D-010
- Work:
  - Define canonical URLs and page responsibilities.
  - Specify one full task page and the minimum linked capability, model, benchmark, and source views.
  - Define structured search behaviour for the slice.
- Acceptance criteria:
  - Each content type answers a distinct user question.
  - Task and report responsibilities do not overlap.
  - The task-page prototype includes quick answer, capability assessment, recommendations, what AI can do, checks, evidence, and related tasks.
- Verification: Five representative user intents resolve to an unambiguous canonical destination.

### P0-009 — Define pilot measurement and expansion gate

- Status: `proposed`
- Dependencies: P0-002, P0-008
- Decision output: D-015
- Work:
  - Choose comprehension, trust, usefulness, traceability, freshness, and operating-cost measures.
  - Define collection methods and decision thresholds after establishing baselines.
- Acceptance criteria:
  - Measures can distinguish a useful product from a page that merely attracts traffic.
  - Expansion criteria and stop/rework criteria are explicit.
- Verification: Measurement review against the V1 objective and definition of done in this plan.

### P0-010 — Select implementation stack and repository conventions

- Status: `in_progress`
- Dependencies: P0-008 (unblocked early by D-016)
- Decision outputs: D-012, D-013
- Work after unblock:
  - Decide application framework, database, content workflow, search, artefact storage, hosting, analytics, and test approach.
  - Initialise version control and project tooling.
  - Expand Phases 1–5 into engineering-sized tasks with file-level scope and verification commands.
- Acceptance criteria:
  - Choices support structured generation, provenance, migrations, full-text search, preview, and a human review workflow.
  - Local setup and validation commands are documented.
  - Every engineering task is independently actionable by an agent or explicitly names its dependency.
- Verification: Fresh-environment setup and one end-to-end sample content build.

Progress note (2026-09-23): Stack in place. Commands: `npm install`, `npm run dev` (drafts visible), `npm run validate`, `npm test`, `npm run check`, `npm run build` (validator gates the build; drafts hidden unless `NORMIE_PREVIEW=1`). Hosting (part of D-013) deferred. Remaining: expand Phases 1–5 into engineering tasks once the proposed decisions are accepted.

### P0-011 — Define the smallest useful intelligence layer

- Status: `proposed`
- Dependencies: P0-006, P0-008
- Decision output: D-014
- Work:
  - Define the initial inputs for new evidence, model changes, and stale dependencies.
  - Define a human-reviewed candidate inbox and the states from discovery to dismissal or publication work.
  - Separate pilot requirements from later demand clustering and opportunity scoring.
- Acceptance criteria:
  - The first implementation can surface actionable changes without automatically publishing content.
  - Every candidate retains source, discovery time, reason, affected entities, and review outcome.
  - Demand scoring and broad trend ingestion are explicitly deferred unless required by the pilot.
- Verification: Walk one new-evidence event and one changed-target event through the proposed workflow.

## Later-phase outcome backlog

These items are not ready for implementation. Expand them after P0-010.

### Phase 1 — Content prototype

- P1-001: Assemble structured sample data for one task. (Parked by D-018; was `in_progress`: 33 sourced results from SpreadsheetBench 2, AA-AnalystAgent and the Kimi K3 report)
- P1-002: Produce the full-fidelity task-page prototype. (Parked by D-018; was `in_progress`: `/tasks/analyse-a-spreadsheet` and `/tasks/fix-a-broken-workbook` are full pages, each with a draft recommendation awaiting editorial review)
- P1-003: Conduct comprehension and trust sessions.
- P1-004: Revise taxonomy, rubric, and content model from findings.

### Phase 2 — Foundation

- P2-001: Initialise application and CI.
- P2-002: Implement canonical schema and migrations.
- P2-003: Implement structured seed/import validation.
- P2-004: Implement editorial states, preview, and audit history.
- P2-005: Implement provenance and dependency-impact queries.

### Phase 3 — Public slice

- P3-001: Build shared public shell and navigation.
- P3-002: Build task and task-family pages.
- P3-003: Build capability pages.
- P3-004: Build model and model-version pages.
- P3-005: Build benchmark and source explainers.
- P3-006: Build structured search and intent resolution.
- P3-007: Add metadata, accessibility, analytics, and performance budgets.

### Phase 4 — Evaluation pilot

- P4-001: Implement evaluation case format and validation.
- P4-002: Implement runner or documented assisted execution flow.
- P4-003: Implement deterministic graders and human-review capture.
- P4-004: Store and expose inspectable artefacts.
- P4-005: Run, review, and publish the pilot.

### Phase 5 — Freshness loop

- P5-001: Implement candidate evidence intake.
- P5-002: Implement dependency impact and stale-page queue.
- P5-003: Implement recommendation review and history.
- P5-004: Exercise the loop with a real model or evidence change.

## Definition of done for the first vertical slice

The slice is complete when:

- A user can begin with a spreadsheet-work question and reach a canonical task answer.
- The answer names the exact evaluated model version and review date.
- The recommendation explains its rationale, confidence, limitations, and required human checks.
- Material claims and assessments have inspectable provenance.
- At least one first-party result includes its input, output artefact, method, and assessment.
- A changed evidence record identifies affected public content and creates a human review action.
- The experience meets agreed accessibility, performance, and content-quality checks.
- Pilot measures support a documented decision to expand, revise, or stop.

## Maintenance programme — November 2026

### D-043 — Scheduled maintenance cadence (accepted 2026-11-20)

The product owner approved working through the evidence-maintenance investigation, with daily and post-release health checks instead of hourly alerts. Daily discovery/evidence refresh, weekly plans/quality/evaluation readiness and monthly demand review produce review candidates only. Existing human publication and paid-evaluation approval gates remain. New evaluation outputs are quarantined and require an explicit approved-run manifest before the public loader can include them. Historical D-031 approval is preserved for the September run.

### N-016 — Evidence maintenance and scheduled review loop

- Status: `in_progress`
- Dependencies: N-001, D-019, D-043; routine release authority follows D-045.
- Acceptance: exact-version/effort-safe identity matching; empty/reduced/partial imports preserve accepted snapshots; persistent discovery; before/after picks; paid runs require exact approval and cannot enter publication automatically; daily/weekly/monthly scheduler jobs with durable evidence and the originating Flight Deck task destination.
- Verification: `npm ci`, `npm run verify`, all suite mock runs, live isolated import, registered pipeline execution and scheduler readback.
- Source task: `dec13a3d-e573-431a-90c5-6f4a10cb147d`; originating Flight Deck thread `6ad00980-5d4c-4bf1-b47a-ef037dc06314`.

N-016 model catch-up candidate (2026-11-20): nine provider-verified exact versions added: Fable 5.2, GPT-6.2 Astra/Sol, GPT-6.1 Terra, Gemini 4 Carbon/Hydrogen/Neon, Kimi K3.1 Pro and DeepSeek V4.1 Flash 1017. All benchmark aliases are exact, with no Kimi highspeed/fallback consolidation. DeepSeek's September version keeps archived specs with original retrieval provenance after the mutable API alias moves to 1017. Google US plans are freshly verified; new Claude and OpenAI access is recorded without falsely renewing full-plan verification dates. Kimi global USD plan access remains unresolved. The complete candidate and changed picks require publication review.

Model-access verification note: Google's current Free plan promises automatic selection, not a fixed manually chosen default. The existing schema/validator allow zero defaults; the old test assumption that every plan must have exactly one would require inventing a fact. It now enforces at most one and explicitly checks the conditional Free access wording.


N-016 test audit (2026-11-20): user paused all paid evaluations. Audited the 735 whole-project cases: 122 authored definitions, mostly page/data expansion, with seven cases added during maintenance. Consolidated repeated message work, removed duplicate/vacuous checks, strengthened fixed-fixture/CSV checks, isolated result-loader fixtures and separated ordinary from built-site tests. Model-catch-up candidate now has 549 ordinary plus two site cases (118 definitions). `docs/maintenance/test-audit-2026-11-20.md` and the linked inventory record the rationale, remaining independent-key/runner/browser gaps and three deliberate fault checks. No model calls or production changes.

N-016 progress (2026-12-03): owner deferred visitor feedback and prioritised model/data pipelines. Refresh-reliability branch is based on the catch-up candidate, preserving existing branches. V3 definitions select that candidate mapping source; retain snapshot candidates before isolated-clone deletion and report pick changes even when PR creation is disabled or reused. Publication and paid-run gates remain. Live execution and schedule activation evidence must be recorded separately.

N-016 daily discovery (2026-12-08): V4 separates observed live IDs, prepared-unpublished canonical models and persistent unverified source observations. Sixteen first-party catalogue endpoints have explicit coverage receipts; Epoch/LMArena unmapped observations feed the durable queue across organisations. Recent/undated observations are prioritised while historical coverage remains inspectable. Source retrieval success and underlying freshness are separate. One review branch per cadence/baseline replaces per-digest PR creation, with normal pushes and baseline/path checks. See `docs/maintenance/daily-discovery-v4.md`. Runtime installation and natural scheduler validation are separate from implementation validation; publication remains gated.

### D-044 — Broaden discovery without automatic admission (accepted 2026-12-08)

The owner requested fixes to the daily check after identifying live-versus-draft blind spots and omitted maker families. Discovery may observe the 16 first-party models.dev endpoints listed in `docs/maintenance/daily-discovery-v4.md`, inventory other catalogue providers for scope review, and retain unmapped Epoch/LMArena observations across organisations. This extends investigation coverage only: public catalogue admission and comparison scope still require exact identities, provider evidence and editorial review. It does not authorise publishing new models, transferring scores across versions or using excluded data sources. Recent and undated observations receive review priority; older observations remain retained. Daily review packages are durable by default without automatic PR creation.

### D-045 — Agent owns routine verification and releases (2026-12-08)

Operator direction: “If these are just staying on branches and waiting for me to review them we'll never get these live” (Flight Deck message 66752d94-8a61-405b-9fb8-ef91c413aa2b). Lara owns the technical review, consolidation, merge, release and live verification of routine maintenance and source-backed model/data corrections. This includes deterministic score/pick changes under the existing accepted methodology after reviewing exact identities, provenance, coverage, access and the comparison with the deployed baseline. The operator need not inspect each code PR. Uncertain identities/access are withheld individually and reported with a specific unresolved decision.

This supersedes D-017's owner checkpoint for those routine releases only. New generated editorial advice/reports, material scoring/methodology changes and paid evaluations retain their separate human gates. Never set Andy as a reviewer of work he has not reviewed, publish draft recommendation records, transfer scores to a successor, or infer a subscription mapping. Collection alone is not release approval: an agent must review the candidate and verify the live result. No managed Wingman host restart is authorised.

### N-017 — Use-case discovery and editorial research

- Status: `done` (reference research only; product design and implementation remain open).
- Dependencies: D-022 for visual continuity; owner direction in Flight Deck messages 9ab88fa0-b5f9-476f-9187-410a45af1e60 and 8435befa-362c-465c-9cde-a43bb2de2127.
- Acceptance: recover the original competitor list; examine all six competitors and five broader references; distinguish observations from proposals; identify consequences for content, navigation and automation; keep all work on a separate branch.
- Verification: public source review and six desktop visual inspections; findings and access limitations recorded in local gitignored `.research/use-case-references-2026-12-08.md`. Documentation links and diff checked. No application changes or public publication.
- Branch: `research/use-case-discovery-20261208`.

### N-018 — Discovery-to-content branch experiment

- Status: `in_progress` (coded layout accepted as broadly the right direction; native pipeline implemented and two real-source cycles assessed; owner content review pending).
- Dependencies: N-017; owner instruction b3039ac0-9eaa-4865-9926-f55661463ddc. Task `cebe8459-b1e3-4ffd-bda7-56422a58d2cf` in originating thread.
- Acceptance: reproducible source intake and evidence contract; persistent source/example/use-case identity and history; repeated-run and adverse-case assessment; real source-backed agent-workflow batch calibrated to the owner-selected Alex Finn benchmark; private rows/grid, collections and detail preview; explicit editorial workload and limitations.
- Constraints: `.research/` holds research, batches, receipts and generated previews; reusable code and synthetic fixtures tracked. No public-site integration, publication, paid calls or restart.
- Validation: focused state/provenance/publication tests, existing validate/check/build and desktop/mobile preview checks.

N-018 handoff (2026-12-08): implemented under `feature/discovery-experiment-20261208`; reusable CLI, evidence contracts, synthetic tests and private renderer are tracked. Inputs, captures, assessments and rendered outputs remain in ignored `.research/`. Existing content validation, Astro checks/build, full tests and scoped discovery TypeScript checks passed; desktop/mobile review passed. Semantic extraction and writing are agent-operated, not an unattended service. No live-site, public voting or deployment changes. See [experiment operations](discovery/README.md).

N-018 owner review (2026-12-08, message 68c38e4d-1e12-456f-9e3f-92adc0ff4396): both visual treatments rejected. The supplied references were not adequately reflected in the composition, hierarchy or interactions. Draft-release delivery still returns 404 to the recipient. Previous automated checks do not establish visual acceptance or recipient access. The existing renderer is a rejected experiment, not an accepted design. Rework and accessible review remain required before N-018 can close.

N-018 coded layout (2026-12-09): preview-only `/preview/discover` introduces a compact catalogue with a featured case, category/search controls, a source-backed detail panel and illustrative vote controls. Real pilot records remain in ignored `.research/`; production builds exclude the route. Visual and content acceptance remains open.

N-018 owner direction (2026-12-09, messages b8bf02ed-7af7-412a-9e4f-bfd26173624c and 34ba9c44-1761-4ac6-a98f-9d503460a69b): owner viewed `/preview/discover` locally and accepted the broad layout direction. Prioritise functioning pipelines and repeated output assessment. Keep implementation on the existing branch and research/outputs ignored. Native runtime stages are bounded discovery, deterministic source capture, agent drafting, deterministic staging, independent source/content critique, then draft-only incorporation. No automatic public publication, schedule, deployment, paid standalone API call or managed restart.

N-018 native pipeline handoff (2026-12-09): versioned definition v4 and adapter v3 installed in the authenticated runtime user space; two fresh-source cycles completed with independent critique and manager inspection. The second pass strengthened existing use cases; native request replay retained state/history. Supervised fixes covered selector handoff, canonical root/URL equivalence, interrupted starts, evidence/critic packet integrity and exact reviewer callback attestation. Final verification: 585 tests, scoped discovery TypeScript, Astro checks/content validation/production build, and desktop/mobile preview interactions passed. Research and generated drafts remain ignored; the final private catalogue feeds the accepted Astro preview. Detailed assessment is Flight Deck document b7431481-ae45-4d03-b79d-223e2ce5884d. No recurring schedule, public publishing, deployment or managed restart. This demonstrates supervised draft processing; intervention-free unattended reliability and production review policy remain unestablished.

N-018 selection correction (2026-12-10): owner selected Alex Finn as the primary editorial benchmark and requested concrete outcomes. Added docs/discovery/EDITORIAL_BRIEF.md and definition v5 with separate scope/editorial-value judgments and an isolated default root. Earlier v4 runs establish mechanics only; old catalogue still requires reassessment. Manual source-inspected calibration is distinct from native pipeline yield. Task remains in progress pending owner selection feedback, catalogue reassessment and fresh corrected native batches.

N-018 writing requirement (2026-12-10): definition v6 requires the pinned Humanizer skill after source-backed drafting, preserves the pre-pass batch and notes, and requires independent fidelity comparison. Uniform format and concrete operational detail are protected. Native v6 execution remains unverified.

N-018 corrected native assessment (2026-12-10): v6 installed and two native cycles completed (a63a635e-5d5d-4609-b2ee-d8bc750d86ea and 12b345ff-5b7b-489e-9d26-2d0370914cc3). Four distinct private agent-workflow drafts; second cycle corrected the booking preview expiry with stable identity/revision 2 rather than duplication. Five successful HTTP captures across four originals, required Humanizer before/after evidence and independent exact-batch critique in each cycle. First native request replay retained state. Reader-facing outputs are Flight Deck document 0b8017cb-6103-4e6d-b5cd-935c48b6ff1c. Astro detail now retains context/steps and defaults to the isolated v6 catalogue; old unreassessed examples remain historical and are not the current seed. Source mix still favours practitioner self-reports; outcomes were not reproduced, blocked-source alternate capture remains unsupported, review workload is not yet a production estimate. No scheduling/publication/deployment/restart. Owner editorial review remains open.

N-018 owner correction (2026-12-11): v6 outputs rejected as technical, thin and hard to read. V7 tests an evidence-led story plan, flexible depth and a separate nontechnical comprehension review informed by the OS and Off Piste blog workflows. Private only; owner editorial review remains open.

N-018 v7 editorial pilot (2026-12-11): inspected OS and Off Piste blog workflows; added an evidence-led story planning step and explicit reader comprehension review, without fixed length requirements. Controlled repeat-source first pilot was rejected by reviewer for repetition, unexplained terms and unsupported implied log inspection; revision run accepted after a separate run and independent review. Two complete reader-facing drafts: Flight Deck document acf000bd-c738-4803-8c67-50f9a5a932cd. Humanizer before/after records and source captures remain under ignored .research/agent-discovery-v7. This tests rewriting known cases, not fresh discovery yield or public readiness; owner review, richer source follow-up and reliable revision automation remain open. No publication, schedule, deployment or restart.

N-018 opening calibration (2026-12-11): owner found v7 titles and intros abstract while the body was broadly useful. V8 adds specific job/input/output checks to planning, drafting and review, removes the conflicting “outcome-led titles” instruction and requires restrained line editing. Manual edits to the two existing pilot entries are a separate editorial revision, not a fresh native run or independent reviewer acceptance. Owner editorial review remains open.

N-018 v8 unedited-output check (2026-12-11): native run 92966d87-3ac0-4f9b-b02f-981b2301a72c completed against the two known sources with an empty isolated catalogue and no manually edited openings supplied. Independent verdict revise: resort opening abstracted concrete outputs; both drafts repeated the prose in step lists. Titles improved, but this run does not establish reliable writing quality. Nothing incorporated. Full unedited drafts, Humanizer evidence and review remain in ignored .research/agent-discovery-v8-calibration/cycles/agent-v8-output-check-20261211. Manual document edits must not be presented as native outputs.

N-018 cleanup in progress (2026-12-11): v9 adds a separate substantive editor before staging, retains original writer and editor/Humanizer histories, and makes optional steps explicit in a shared writing contract. Independent review receives all baselines. Validate native output before claiming that the writing defects are resolved; owner editorial review remains open.

N-018 v9 revision findings (2026-12-11): native e72576e5-2d83-4807-ada5-2b2522ab26ee rejected by independent review after the separate editor improved openings and removed repeated steps. Editor introduced an unsupported assertion about the person paying bills himself; reviewer also required clearer bill-story ordering and CSV explanation. V10 preserves all v9 evidence and explicitly prevents inference of human behaviour from absent agent actions, keeps setup before exceptions and requires plain technical explanations. Revision native run a4c2af30-50ff-4dbb-98b5-63f31d4681de is in progress; no acceptance claim yet.

N-018 v10 cleanup validated (2026-12-11): native a4c2af30-50ff-4dbb-98b5-63f31d4681de accepted both controlled repeat-source entries after writer, substantive editor, pinned Humanizer and independent exact-batch review. Sources and case evidence preserved; openings concrete, steps empty, unsupported payment assertion absent, bill setup ordered before exceptions and CSV explained. Manager inspected complete prose and run report. Output remains private draft, not proof of fresh discovery yield or unattended consistency. Post-review revision was supervisor-directed; no automatic loop claimed. 28 focused tests, scoped TypeScript, content validation and diff checks passed; no publication, deployment or restart.

N-018 fresh-source assessment in progress (2026-12-11): initial searches inspected 20 distinct original URLs across 12 queries; five leads selected and four originals successfully captured, with one Reddit HTTP 403 hold. Second search addressed initial browser-experiment concentration. Initial first batch was rejected because manager mutated a shared exclusion list for the concurrent second search; run-specific fixed snapshots and a preserved correction record now separate eligibility. Second batch review requested removal of unexplained product inventory. Both normal pipeline revisions are in progress. Preview paragraph rendering corrected; private review catalogue and shareable HTML package remain pending accepted output.

N-018 fresh-source result (2026-12-11): 12 initial queries, 20 distinct inspected originals, five selected leads, four successful captures and one Reddit HTTP 403 hold. Final native runs 5ed04e70-fc3c-4fac-921b-886e7d6adccb (eligibility correction with a preserved metadata-only revision repair) and a734d7bd-d746-4e3a-811c-11bbb1c13073 (repair-shop product-list revision) accepted four drafts. Three browseable entries: investment forms, repair-shop customer work and a mockup-inspection failure. Archive-search draft remains investigate because stored source-fit flags conflicting counts; independent review did not silently override it. No manually rewritten prose. Sources, reviewer hashes and run links preserved in ignored discovery-review manifest. Full entries, held draft, rejection audit and interventions: Flight Deck document c0b15174-653d-4e14-a9ae-ba6b584fbf72. Portable private HTML file d8b56e0e-9e6f-4f01-a97d-dfc56836a162 and screenshots uploaded to the originating channel. Desktop/mobile/full-text/source-link/search/overflow/JS and portable file checks passed; 29 discovery tests, scoped TypeScript, Astro checks/content validation/build passed; final production route/draft-title exclusion checked. Preview defaults to discovery-review and preserves paragraphs; optional steps/caveats no longer force a downgrade, while conflict/stale/changed/template guards remain. Initial searches plus supervisor-directed revisions took about 17 minutes before packaging. Selection remains practitioner-heavy and corrections still need supervision. No public publication, deployment, schedule or host restart; N-018 remains in progress for owner editorial assessment.

N-018 Clarity comparison in progress (2026-12-11): installed addyosmani/clarity v0.2.1 at e27ceeff60368cf6966b4ea00a5b9b36418ee9a0 and read its rewrite/reference-medium safeguards. V11 applies it to an existing source-backed draft, reserves Humanizer for one editor pass and uses Clarity review guidance in the independent critic. Skill and reference hashes verified by a deterministic helper; 31 focused tests passed, including missing/changed reference failures. A controlled repeat of the investment-form and repair-shop sources is running in an isolated root; old preview and accepted V10 outputs remain intact pending comparison. No fresh-source yield or skill-only causal claim.

N-018 Clarity comparison completed (2026-12-11): V11 native 116c8c4f-a639-49c2-978e-822fe973aefd accepted with readability notes; manager requested a focused revision rather than treating skill use as sufficient. V12 native 5fdfe6a2-e168-470b-9db7-1424b3d5dc0b accepted revision 2 of both cases with stable IDs. Final prose explains the tax-ID/date-of-birth field example, model/private-value separation, investor/signer roles and named booking/discount/order actions. Humanizer preserved these details and the editor removed an unsupported separate-transaction assertion. No manual article rewriting. The private review catalogue and portable preview now use V12 plus the unchanged previous mockup/held archive records. Full before/after comparison and complete entries: Flight Deck document d6eca887-68fe-4a02-a920-ebc99e75e112; HTML file 1c347af3-6940-4368-a6e9-dce91708bcd3. Source display links deduplicated without removing claim anchors. 32 focused tests, scoped TypeScript, Astro checks/content validation/build and desktop/mobile/portable browser checks passed. Actual skill/main/reference pins verified. This is a supervised repeat-source test, with explicit feedback and a changed Humanizer placement; no isolated skill-effect or unattended consistency claim. No public publication/deployment/schedule/host restart; task remains in progress for owner editorial assessment.


### D-046 — Attributed practical guidance for discovery entries (accepted 2026-12-11)

Owner approval: Flight Deck message 89ad1b25-f435-4f90-aa45-7a9cf7a4ab66. Show the original author, site, known publication date and source link near each entry's opening; retain actual discovery route internally. Offer optional Try it yourself guidance when source evidence can support a useful starting point. Explain prerequisites and substantial setup, label source instructions versus editorial adaptations, give expected outputs and human checkpoints, and preserve an explicit not-tested status unless an actual dated execution record exists. Do not infer cross-tool compatibility, fabricate missing setup or give failed workflows an invented working recipe. Clarity, substantive editing, one Humanizer pass and independent source/comprehension review apply to guidance too. Generated articles and guidance remain private drafts pending owner editorial review. See docs/discovery/TRY_IT_YOURSELF.md. N-018 remains in_progress while the vertical slice is validated.

N-018 practical guidance validated (2026-12-11): v13 native 71973642-1567-409c-a09b-5077f627da32 accepted revision 2 of mentoring with two untested editorial-adaptation prompts and flight with a documented guidance omission. Writer/Clarity, editor/one Humanizer and independent review processed the actual guidance; editor supplied the missing follow-up-question placeholder. Source discovery metadata binds to candidate receipts; original author/site/date/link render upfront. Legacy hashes remain stable. Full 592 tests including 35 discovery tests, TypeScript, content validation, Astro checks and desktop/mobile clipboard-success/denial/full-text/source-link/overflow checks passed; CSS scope fixed after browser testing, content unchanged. Private default review catalogue includes exact accepted histories; no public publication or execution of the adapted prompts. Owner editorial review and broader discovery remain open.


### D-047 — Live noindex discovery review page (accepted 2026-12-11)

Owner request a05a651e-ea18-4d24-a89d-0786bbfcebf6 authorises exposing the selected reviewed draft entries at /preview/discover for on-site assessment. This narrowly supersedes N-018's previous private/ignored-only restriction for a sanitized, deliberately exported snapshot. Raw captures, full source text, evidence receipts, private paths and held/excluded cases remain ignored. Snapshot source/review hashes remain in version control for traceability. The page carries noindex meta and HTTP header, stays out of the sitemap and navigation, and initially labelled content as drafts for testing. Owner follow-up a6b14d21-f940-4013-81a7-2a31a61d40b1 removes visible editorial-review chrome so the UI can be assessed; noindex and publication boundaries remain. The normal homepage, comparison publication rules and global preview flag are unchanged. Later batch exports remain deliberate; no automatic publication or recurring deployment is enabled. Live availability is not editorial sign-off for indexed publication.

N-018 live review release prepared (2026-12-11): /preview/discover builds from five exact accepted browseable entries exported through reviewed batch/hash verification; held archive and raw research excluded. Source attribution, guidance, direct case links and reloads verified in ordinary production mode. HTTP/meta noindex and sitemap/navigation exclusion checked; homepage retains ordinary indexing/draft filtering. 596 tests plus two site tests, TypeScript, content validation, Astro checks/build and SEO audit passed. Local desktop/mobile/full-text/source/clipboard/deep-link/search/overflow/JS verification passed. Deployment and remote verification pending.


N-018 article-page correction (2026-12-11, owner feedback 8f88e38d-6ba4-4e6f-ac5f-5873bb4efeb7): replace the modal/private-preview shortcut with static /preview/discover/<case-id> pages. Each has a unique title, canonical and Article structured data, full accepted prose/source links in initial HTML and semantic section spacing. Remove internal Source-reported attempt labels from cards and articles. Preserve all accepted prose and prompt provenance, noindex/meta/header and sitemap exclusion while testing; no indexed-publication approval is inferred. Directory links navigate normally, old #case-ID links forward for compatibility. Live verification pending.

N-018 article-page local verification (2026-12-11): all five pages retain exact accepted article/guidance text and original source links, with no internal source-status label. 599 tests plus two site tests, Astro checks/build/content validation and SEO audit pass. Production browser checks pass at 1440px and 390px, including full content without JavaScript, ordinary navigation/back, unique title/canonical/Article schema, source/date links, title-to-source and source-to-summary gaps >=20px, copy success/denial, legacy hash forwarding, search, no overflow/JS errors and unchanged noindex/sitemap/homepage boundaries.


N-018 page-shell revision (2026-12-12, in progress): apply verified pinned Clarity rewrite and one Humanizer pass to fixed UI copy, using actual catalogue jobs rather than generic inspiration promises. Restore shared with-toc/toc left section-menu pattern and remove redundant right sidebar, editorial strip, directory slogan, decorative process labels and disabled vote controls. Accepted article prose, sources and DIY testing disclosures remain intact. Validate production build, type/content checks, existing tests and desktop/mobile UI before live verification.

N-018 page-shell validation (2026-12-12): pinned Clarity/Humanizer hashes verified; rewrite/fidelity notes retained in ignored .research/page-copy-20261212/review.md. 599 tests + two site tests pass, Astro check has zero errors/warnings, production build/content validation passes. Playwright desktop 1440/mobile390 confirms left menu on desktop/shared mobile collapse, no review chrome/right sidebar, no overflow/JS errors, search/count/empty/category behavior and standalone article/source navigation. Desktop screenshot inspected. Live deployment verification pending.


N-018 featured-card revision (2026-12-12, owner 4a868440-02c3-48bf-9497-b8066fe6bea8): raise category-label size and spacing; enlarge summary/line height, card padding and section gaps; replace CSS paperwork placeholder with a reference-based generated Norm scene. Versioned responsive artwork joins by case ID, with text-only fallback. Exact prompt, reference/output hashes, alt and visual review recorded. docs/discovery/FEATURE_ARTWORK.md defines repeatable artwork preparation after article acceptance. The v13 research/writing pipeline remains unchanged: automatic image generation is not claimed. Validation/live verification pending.

N-018 featured-card validation (2026-12-12): 599 tests + two site tests pass, Astro check zero errors/warnings and production build/content validation pass. Artwork case association, file hashes, retained prompt and actual dimensions verified. Playwright at 1440/1024/820/768/760/390 confirms loaded responsive images, category >=12px, summary >=15px, category/headline gaps >=18px, headline/summary gaps >=22px, no horizontal overflow/JS errors, search and article/source navigation. Desktop/mobile/tablet card screenshots inspected; narrow view stacks complete scene above text. Release verification pending.


N-018 typography/spacing sweep (2026-12-12, owner 5a850141-a97b-4416-8edd-d21238556073): align listing/feature/articles/DIY with shared Geist and Geist Mono families, supported weights, semantic type scale, colour tokens, rem spacing and square surfaces. Extract existing shared sizes into CSS variables without changing established pages. Remove discovery-only heading weight 650, browser-default control fonts, 9–10px metadata, custom greys, redundant hero/article margins and rounded DIY chrome. Scope preserves source prose, feature artwork and noindex. Validation pending.

N-018 typography sweep validation (2026-12-12): shared sizes extracted without changing their values; computed listing/article H1 family/size/weight/tracking matches homepage at 1440/1024/820/390. Controls explicitly use Geist, labels/prompts Geist Mono, all inspected weights <=600; article body 16px/1.6, metadata shared small/label sizes. Listing/article screenshots inspected, square DIY styling, no overflow/JS errors, search and exact clipboard copy pass at all four widths. 599 tests + two site tests, Astro check (zero errors/warnings), content validation/production build and diff check pass. Live verification pending.


N-018 owner follow-up ab6df9ec-90cd-4bd2-8be9-49e908654bb4 (in progress): identify AI agent use cases explicitly in heading, description and metadata; use homepage search treatment for catalogue-only token matching; replace prototype tabs with a labelled category selector; remove static count; align featured title with card-heading size. Feature background already uses site --band; image contains lavender from its illustration. Retain noindex and review boundary. Validation pending.

N-018 owner follow-up validation: 599 tests + two site tests pass, Astro check zero errors/warnings and production build/content validation pass. Local browser verification at 1440/1024/820/390 checks updated H1/meta, explicit noindex, shared --band colour and card-heading type size, search with reordered terms, category intersection, empty state, case links, no overflow/JS errors; screenshots reviewed. Live verification pending.

N-018 layout reuse correction (2026-12-12, message 2f6df8fe-a57d-4e77-a103-af06ce6f6a87): share SearchField between homepage and discovery; use common page-search/page-sections rhythm and home-lede width; move search before left-menu layout; use shared numbered section-head rules and existing TOC scroll highlighting. Remove discovery-wide focus overrides. Preserve filtering, accepted entries and noindex. Verification pending.

N-018 layout reuse verified locally: shared component/styles match homepage computed intro/search widths, input typography/focus and section rules at 1440/1024/820/390. Tablet category stacks to preserve search width. Shared TOC click selection now updates immediately with aria-current, retaining scroll observation. 599 unit and two site tests pass; Astro check zero errors/warnings; production build/content validation and diff check pass. Browser filtering/category intersection/empty state/menu checks pass, desktop/mobile screenshots inspected, no overflow or JS errors. Deployment verification pending.


### D-048 — Discovery browsing and reader votes (accepted 2026-12-12)

Owner request ed3a2e1d-20d2-4cfc-9214-2ae7a51186fb adds linked category views, actual agent platform filters, New badges/view and reader upvotes/Top rated. Store explicit source-backed platform classifications separately from model/API/integration names; unknowns remain unknown. New means first exposed in this catalogue in the last 14 days; preserve that date on edits. Search includes full accepted content and editorial retrieval terms, with word/prefix/typo matching. Stable semantic SVG icons replace positional glyphs. Anonymous upvotes represent reader preference, not verified workflow quality. One vote per browser cookie and case; server stores real totals. Persistent storage must be configured and verified before enabling live voting. Preserve D-047 noindex and deliberate-export boundary. Operational details: docs/discovery/BROWSING.md.

N-018 browsing implementation (in progress): source-backed agent taxonomy and per-case metadata; validation gate, shared linked labels, URL-backed query/category/agent/new/top views, stable original job SVGs. Full account and curated synonyms search with one-edit typo tolerance. SQLite voting with issued HttpOnly cookies, idempotent on/off mutations, same-origin validation, persistent counts and rate limits. Local storage reopen and desktop/mobile browser vote/filter/navigation tests pass. Live persistent volume configuration is unavailable: CapRover app-list returns 403. Votes and Top rated remain hidden when storage is not configured; no substitute counts. Search/browse deployment verification pending.

N-018 browsing validation (2026-12-12): 604 unit and two site tests pass; Astro check zero errors/warnings; production build/content validation and diff check pass. Separate Bun voting checks pass storage reopen, duplicate/removal/multi-reader/origin/rate-limit behavior. Playwright at 1440/820/390 passes synonyms, URL reload/history, linked article/category/agent filters, New badges, stable SVG icons, no overflow/JS errors, and vote/top flows with configured local storage. A separate unconfigured server verifies 503 and hidden votes/Top rated without impairing browsing. Screenshots inspected. Live browsing release verification pending; live persistent storage remains an operator blocker (CapRover access 403).


N-018 controls/feature/save follow-up (2026-12-12, message f5541cf6-fcac-4f14-8f5f-8d4741f9ccea): one desktop line for search/category/agent/view, responsive wrap; New badges link to the New filter; move feature headline/summary down using flexible whitespace above them, remove automatic gap before its bottom rule, reduce feature-to-divider spacing to 2rem. Public preference remains upvotes only. Restore distinct private bookmark Save, browser-local saved IDs, dismissible/reopenable saved-list email card and copy-links fallback. Do not equate private saves with public votes or enrol recipients in a newsletter. Implement server-rendered trusted list email via configurable Resend transport, same-origin validation, hashed-recipient request ledger, idempotency and rate limits. Actual live email delivery remains unavailable pending persistent storage, credentials and sender configuration; API access previously returned 403. No real test emails have been sent. Local validation in progress.

N-018 controls/save validation (2026-12-12): 604 unit and two site tests pass; Astro check zero errors/warnings; production build/validation and diff check pass. Separate Bun tests pass vote persistence and mail request validation, hashed-recipient storage, idempotency/reopen, rate limits and provider-error handling with stub transport only. Playwright at 1440/1280/1024/820/390 confirms desktop control baselines, 32px feature-to-divider and summary-to-rule gaps, linked New on listing/article, save/reload/unsave, card close/reopen, clipboard contents and article save state. Simulated form success/error states pass; no actual email sent. Visual review corrected missing inherited footer colour variables in the card; phone saves use compact bookmarks. Screenshots inspected. Live UI release verification pending; storage/sender configuration still blocks real voting/email.

N-018 selector simplification (2026-12-12, message 1ee7b8be-2b62-4d76-b2c4-1d4ccf286dc5): place New and conditional Top rated alongside topic categories in a single Categories menu; remove View. Preserve ?view=new / ?view=top links and badge navigation, search/agent intersection and history. These are alternative browse choices; old combined category/view URLs choose the explicit view. Validation pending.

N-018 combined Categories verified locally: production build/content validation and diff check pass; Astro check zero errors/warnings. Browser checks at 1440/1025/820/390 pass New selection, badge/legacy links, agent/search intersection, reload/history, desktop row alignment and no overflow/JS errors. Conditional Top rated passes with simulated counts; cached the initial count response to avoid missing an early vote-ready event. No live vote activation. Deployment verification pending.

N-018 saved-links modal (2026-12-12, message 59aa51d8-fa8b-4f0f-9a3e-1cc13f036924): hide email activation UI until delivery is ready. Save toggles local bookmarks without opening a prompt; Saved list opens a native dialog containing normal article links, individual Remove controls and copy-links with manual-copy fallback. Retain the existing saved-ID storage key, listing/article state and browser persistence. Native modal focus trap/Escape, close/backdrop and focus restoration required. Email backend remains dormant; this UI makes no email capability/send requests. Validation pending.

N-018 saved-links modal validated locally (2026-12-12): Astro check zero errors/warnings; production build/content validation and diff check pass. Browser checks at 1440/820/390 pass noninterrupting save toggles, native modal/link navigation, reload persistence, keyboard controls, focus restoration, remove/empty states, clipboard output and manual-copy/browser-storage-denied fallbacks. No email requests or JS errors; screenshot review confirms shared square/white styling and underlined article links. No mail backend changes or real sends. Live release verification pending.

### N-018 seeding and quality oversight — 12 December 2026

Owner authorised initial 15–20 additional strong agent-use accounts and Lara-owned quality review in message `fb3773ba-e3e7-45fb-b080-0836592eeba5`. Status: `in_progress`. First fresh everyday-life batch runs through v13 as `7e50a08d-fa1e-4496-9027-bb2c5de2cff3`, with isolated evidence under `.research/seeding-20261212`. Inspect originals, mix and independent review before further small-business batches; never fill a quota with weak accounts. Owner follow-up requests immediate critical-mass seeding; three additional topic-specific runs are in flight now. Daily discovery is configured for 09:00 Australia/Perth after the initial seed, with a substantive quality audit on Mondays. Trigger `4b776c29-0736-424d-988d-fd0d936d3f87` is bound to the originating discovery task/thread, distinct from comparison maintenance. New prose remains private pending editorial review; no indexing or unattended publication authorised. Acceptance remains source-backed reviewed entries, deduplication and metadata quality, plus export/build/browser checks before any preview update.

N-018 scheduled inspection (2026-12-13): original six runs are terminal; later recovery produced three independently accepted private repair drafts, one business draft requiring revision, and two capture-lock failures. Manager source review and cross-root deduplication remain outstanding; repairs are not fresh additions. Exact hashes, failure details and next action are recorded in `.research/seeding-20261212/handoff-20261213.md`. No preview or publication change. Status remains `in_progress`.

N-018 scheduled inspection (2026-12-14): five previously manager-passed private fresh accounts and one held remain; three independently accepted repair drafts still require manager review. Partial Monday original-source checks and stale-lock diagnosis recorded in `.research/seeding-20261212/handoff-20261214.md`; the catalogue-wide audit and cross-root deduplication remain incomplete. No new acceptance or preview change. Status remains `in_progress`.

N-018 owner pickup (2026-12-14): full repaired-source and cross-root intent review completed. Rodemer and TOKI pass private editorial review, bringing source-checked additions to seven; Paul London remains held for inaccessible original, Jersey retained outside initial seed for repetitive travel. Immutable all-root exclusion snapshot and per-case manager verdicts retained under `.research/seeding-20261212`; five existing original links accessible and Mira/mentoring fidelity sample passed. Fresh v13 business run `27bc0409-bc1e-4cd3-b652-072c0d5203fa`, office-work run `ec3bd0ad-9472-4d6b-82f2-083028e30bb5` and focused receipt repair `b35323d9-3399-4ffb-9375-cb1deb049b89` started in isolated roots with current manager callbacks; inspect live evidence before acceptance. Review shortlist saved in originating Flight Deck document `88cb9145-36f8-4169-9f0d-e6861b9a4341`. No preview update or indexing change; target remains 15–20 additional accounts, status `in_progress`.

N-018 pickup follow-through (2026-12-14): receipt revision `a331809a-84b4-4cdb-ab93-9c732065c5fe` independently accepted and manager source-checked, bringing additions to eight. Exact batch `c27440d67e3e7cee5f8b9eb1c64e7cdb0923b13e16db442c70e79274885ba26c`, review `cfa767025697d6540383500b6be4d57f2aeb290077c15bc08955b85dc017aa7b`. The seven-case repair required metadata-only capture recovery and a resumed editor; its final review still rejected two comprehension issues. Do not count unaffected cases as batch-accepted. Six bounded single-account follow-ups now isolate final corrections; immutable IDs/status receipts are in `.research/seeding-20261212/final-single-jobs.json` and `pickup-live-status.json`. Van Brain remains held for source conflict, Nicholas White for agent-scope uncertainty. One previously discovered accounting-close account is undergoing normal v13 review as `7417436b-c01b-45a5-a34e-fe61afa26009`; no company-size inference. Added explicit ContextGate/Microsoft365Copilot/Agent-S platform labels; five browsing tests pass, Astro check has zero errors/warnings and production build/validation passes. No live snapshot change.

N-018 initial seeding completed for noindex review (2026-12-14): 15 additional unique source-backed accounts, 20 total (8 everyday-life, 12 business). Six final single-account repairs and the final accounting-close repair passed independent exact-batch review and Lara’s source/duplicate checks. Reviewed snapshots retain source links, unverified-outcome attribution, human controls and supported guidance only; the five existing articles are byte-equivalent in the selected export. Paul, Jersey, Van Brain and Nicholas White remain outside the seed for recorded evidence/value reasons. Private accepted history, final manifest, selection and manager evidence are under `.research/seeding-final-20261214` and `.research/seeding-20261212/completion-20261214.json`; raw captures remain ignored. Full tests604 + site tests2, Astrocheck0 diagnostics, production142-page build/validation, SEO integrity and all20 article pages at desktop1440/mobile390 pass. Search, platform/category/New filters, saved-link persistence, no-JS article rendering, noindex/sitemap exclusion and no overflow/JS errors verified. Updated existing daily09:00 Australia/Perth trigger to fresh discovery and Monday quality review from final manifest, preserving same workspace/thread; no automatic publishing. Initial seed deliverable ready for owner assessment; indexing and broader editorial publication remain unapproved. Release verification is recorded on the originating Flight Deck task.

### N-018 pre-launch catalogue expansion — 15 December 2026

Owner message `1f23a2e8-eb39-4a26-9a88-72c036b6c809` sets at least **100 substantive reviewed entries before launch** and requests latest-ten placement after Featured plus clearer catalogue heading. This supersedes the initial 15–20-addition milestone as launch volume. Status: `in_progress`;20 preview-exposed is not100 launch-qualified. New depth contract `docs/discovery/LAUNCH_DEPTH.md` separates fidelity from useful explanation, requires restoring meaningful supported detail and holds thin evidence rather than padding, with no arbitrary length floor. Native v14 retains v13 and all exact-review/Clarity/editor/Humanizer/draft safeguards. Six baseline entries are undergoing source-led depth revisions, two overnight drafts have a focused comprehension repair, and a fresh bounded8-candidate batch addresses everyday-life gaps. Full20 independent baseline-depth audit and per-case launch ledger are under `.research/launch-depth-20261215`; never count a revision or merely exposed preview entry as an additional qualifying account. Layout uses Featured, latest10 by catalogue added date (not original publication), and02 All use cases, with filters over the full catalogue. Validation/release evidence and future source/depth passes belong on the originating Flight Deck task. No indexing or automatic publication is authorised.
