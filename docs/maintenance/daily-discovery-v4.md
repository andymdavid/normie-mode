# Daily discovery and review (N-016)

V4 addresses the gap between a successful collection run and a current public catalogue. It collects before reporting and keeps collection separate from release verification. D-045 assigns routine verification and release to Lara; new editorial advice and methodology changes retain human review.

The report distinguishes:

- **Live:** IDs observed in links on the actual `/models` page, including its older-version section. `main` and the draft branch are not deployment evidence. An unavailable or unrecognised page produces unknown coverage, never an empty live catalogue.
- **Prepared but unpublished:** exact canonical records in the source branch absent from the live page. These remain visible on every run until published or removed from the candidate branch.
- **Needs investigation:** persistent, unmapped observations from models.dev, Epoch and LMArena. These are source observations, not distinct new models. Names, configurations, aliases and regional endpoints stay separate until reviewed.

`reviewQueue` prioritises releases in the last 90 days and missing release dates. Older observations remain in `candidates` as `historical-coverage`; they do not disappear or become implicitly dismissed. First/last seen dates and unresolved age survive later runs. Missing entries remain pending with `observedThisRun: false`. A dismissal applies to the recorded name/version/status fingerprint; changed identity reopens it. To dismiss, record the reason and set `status: dismissed` against the current fingerprint in durable maintenance state. Canonical admission requires a separate exact mapping with primary-source verification.

The configured first-party models.dev scope is OpenAI, Anthropic, Google, DeepSeek, Moonshot, xAI, Mistral, Cohere, Meta, Alibaba, Z.AI, Zhipu, MiniMax, StepFun (two endpoints) and Perplexity. Every watched endpoint has a present/missing receipt. Other catalogue providers appear in a scope inventory, because many are resellers. This is broader discovery, not a guarantee of comprehensive launch coverage; source lag and provider announcements still require investigation. No excluded aggregator is queried.

Epoch retains unmapped benchmark/index observations across organisations. LMArena retains unmapped overall entries ranked 60 or better, including their exact configuration names. Source receipts, fresh retrieval timestamps and underlying snapshot dates are distinct. `coverageComplete` describes successful observation of the configured sources and live catalogue; `evidenceFresh` separately flags stale data. Neither means recommendations are approved or every current model has been found.

The runner saves discovery and import observations in each immutable run directory, including on an import rejection. Exact-version and batch-integrity checks still protect accepted evidence. Collection success is not provider verification or a publication decision.

Daily runs save review packages without opening PRs by default. PR creation/update requires explicit `pushReviewBranch: true`. When enabled, review branches use the cadence and exact source baseline commit rather than a data digest. A later run updates the same open review with a normal push. Before updating, it verifies the baseline is an ancestor and that the branch contains only expected snapshot paths. Closed/merged review branches and divergent histories stop for inspection. Data review PRs target the source branch for a focused diff and explicitly label recommendation comparisons as draft-baseline comparisons, not live-site comparisons. Existing V3 reviews are not automatically closed.

Validation: focused discovery tests cover unpublished visibility, new provider families, older/undated candidates, source loss, dismissal invalidation and exact-version drift. Runner tests cover collect-before-discovery, one review across repeated runs and durable failed-source reporting. `npm run verify` covers the site and existing import safeguards. Installation, API read-back, actual run IDs and natural scheduled execution must be recorded separately in the Flight Deck task.
