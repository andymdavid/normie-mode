# Discovery-to-content experiment (N-018)

**Review status:** the owner rejected the initial visual prototype on 8 December 2026. Its rows/grid rendering is not an accepted design. Source/state processing and synthetic checks remain useful experimental work; visual quality and recipient-access acceptance remain open.

Branch-only prototype. It does not import content into the public site, rank models, publish advice, install a schedule or invoke a paid model. Research, input batches, captured pages, generated drafts and assessments live under gitignored `.research/`. Existing comparison schemas and publication decisions remain unchanged.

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

An editorial agent reads the original evidence and produces a batch using the exported Zod contracts in `scripts/discovery/core.ts`. This semantic extraction and editorial writing were performed by Lara in the pilot. They are **not** automated by the deterministic CLI. Do not equate replay tests with independent fresh research runs. The intended unattended boundary is an agent supplying the same validated contract; its scheduler/model/runtime remains unconfigured until output quality and review policy are accepted.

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

Before unattended operation: assess successive fresh discovery batches, broaden beyond template-heavy feeds, test agent extraction against contradictory/hostile sources, establish reviewer calibration and measured workload, support explicit correction/withdrawal decisions, and choose a durable managed runtime. The experiment demonstrates the contract/state/review loop, not production readiness.

## Site layout preview

The new Astro layout is available on this branch at `/preview/discover`. Run `npm ci` followed by `npm run dev`, then open the local address Astro prints with `/preview/discover` appended. Alternatively, `NORMIE_PREVIEW=1 npm run build` includes the route. An ordinary production build excludes it and the sitemap always omits it.

If `.research/discovery/catalogue.json` exists, the page uses the local reviewed pilot data; otherwise it displays clearly labelled fictional fixtures. The feature illustration is a layout treatment rather than a screenshot of the original result. Source links appear in the detail panel when research data is present. Category filters, search, case details and browser-local saves are interactive; voting is disabled and no vote counts or community activity are invented. The page is an unapproved design proposal, not a public release.
