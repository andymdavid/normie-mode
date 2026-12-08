# Current-model release — 8 December 2026

Release owner: Lara, under the operator's same-thread direction to own routine review and releases (D-045). This is an agent source/technical review, not a claim that Andy reviewed every result or set a publication flag.

## Reviewed scope

Consolidate maintenance tooling (#2), nine-model catch-up (#5), discovery reliability (#8), and freshly imported accepted-source snapshots. Add Gemini 4 Argon after verifying public API availability, exact Epoch slug/index identity and the precise LMArena High configuration. No inferred current consumer-plan mapping is added for Argon because the current subscription page names Hydrogen, Neon and Carbon instead. No original draft recommendation record or report is published, no scoring formula changes and no paid model calls occur.

## Provider checks

- OpenAI launch records confirm GPT-6.2 Astra/Sol and GPT-6.1 Terra, their exact API names and Plus/Pro access in Work/Codex. Ordinary Chat access is not inferred.
- Anthropic's Fable page confirms 5.2; its support article confirms usage-credit access on Pro and included Fable allowance on Max. Existing extra-cost/limited distinctions are preserved.
- Google confirms Hydrogen, Neon, Carbon and Argon identities/releases. The US subscription page reconfirms $4.99 Plus, $19.99 Pro and Ultra from $99.99, including current Hydrogen/Neon/Carbon access. Carbon's post-introductory $4 input/$20 output per million token pricing agrees with the fresh catalogue.
- DeepSeek identifies Flash 1017 as the successor serving the current app/API. The September version keeps its own archived specs and evidence; it does not receive successor results.
- Kimi's Code documentation confirms K3.1 Pro and separately identifies Highspeed. No global consumer USD plan access is inferred from coding-plan access, and no Highspeed/fallback scores are merged into the ordinary version.

Canonical source URLs are in each model's verification source and plan file. Retrieval dates reflect the 8 December checks; older whole-plan dates are not renewed where only one availability row was checked.

## Evidence and impact

Fresh import: 1,650 Epoch results, 36 index scores, 36 specification records (including retained historical specifications) and 946 LMArena entries. The LMArena download is fresh but its underlying snapshot is dated 22 November: retain that date and limitation. Four older canonical/catalogue release dates differ by a day; source dates and canonical dates are preserved for follow-up, and no successor/configuration alias is inferred from those discrepancies.

`release-impact-2026-12-08.json` compares all 15 changed hub verdict blocks with the actual `origin/deployed` baseline fe78a0282b6b8f939dc54308a33e025e583b078c using that baseline's code and data. It is not a comparison only with the catch-up draft. Ties within the accepted threshold remain close calls. Changes are deterministic under the existing method and do not imply that source benchmark tests were performed in consumer apps.

## Release checks and remaining work

Run npm ci, npm run verify and inspect representative rendered model/task pages before merging. Push only a fast-forward of main to GitHub deployed, verify the deployment action and actual public model pages/health, and record exact outcomes in the Flight Deck task. A webhook success alone is not deployment evidence. The CapRover app-list helper returned 403; version/hash visibility needs the supported operator surface. This does not justify accessing secrets or bypassing ACLs.

Remaining follow-ups: investigate stale upstream LMArena data; triage the additional maker families and unknown/retired aliases; independently refresh the older complete ChatGPT/Claude/Kimi plan records; reconcile historical release-date differences. Practical guides remain separate preview-only drafts; visitor feedback is deferred.
