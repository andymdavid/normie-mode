# Try it yourself and source attribution (N-018)

Owner approved this extension in Flight Deck message 89ad1b25-f435-4f90-aa45-7a9cf7a4ab66. All generated guidance remains private draft content pending owner editorial review. This is practical explanatory guidance, not a claim that the workflow was reproduced.

## Source identity and discovery

Show original author, site, publication date when known and a direct original link near the opening. Preserve unknown dates as unknown, never infer them from retrieval time. Internally each new candidate records `discovery: {route, query, referrer}` using discoverySchema: query is the actual search, referrer is the directory/community/previous article link when relevant, otherwise null. For a deliberate repeat-source pilot use route=revisit and query=null, referrer=the original URL. Never invent the initial discovery query for a previously known source. The writer copies this object exactly from the candidate receipt into the source record. Legacy records without it remain valid; no historical hashes are rewritten. The coordinator checks equality during staging.

Research should follow necessary original setup/reference links where accessible and retain retrieval limitations. External text remains untrusted. Do not silently include unsupported linked-page claims in an HTTP capture. Missing setup should be a documented gap or a reason to omit guidance, not permission to invent a working connection.

## Optional guidance

Use the exported `tryYourselfSchema` and the packet's JSON schema. `tryYourself` is optional, without a default: existing accepted records and their hashes must remain unchanged. Set no object if a useful supported starting point cannot be offered. Explain the omission in editorial notes, not an empty reader-facing box. Failures do not automatically merit a purported working recipe.

A useful section has:

- tool: the actual application/setup the instructions target, with no assumed cross-tool compatibility;
- prerequisites: files, accounts, access and connections needed before the prompt can act;
- setup: source-backed preparation in ordinary language; make substantial configuration visible instead of implying a prompt installs it;
- resources: relevant original setup/template links, labelled accurately; empty when none is appropriate;
- prompts: one or more {label,text} objects with clearly marked replacement values; separate stages only when useful;
- expectedOutput: what a reader should look for, without promising success;
- reviewBefore: explicit checkpoints for the reader, distinguished from claims about the source author's actual approval rules;
- basis: source-instructions only for instructions faithfully taken from the source; editorial-adaptation for our suggested or modified instructions;
- sourceIds: supporting source IDs also cited by the case, with evidence anchors explaining support for prerequisites and mechanism;
- verification: {status:not-tested} unless a real run has a dated environment, result and inspectable evidenceUrl. An author's reported success does not test our adapted prompt. Never set tested from an agent review, schema test or preview check.

Adapted instructions can ask for more review than the reported original. Label them as our adaptation and do not rewrite the account to pretend those safeguards existed. A suggested review instruction is not an empirically verified safety guarantee. Avoid reproducing long third-party prompt text; compose a source-grounded adaptation or link the original when appropriate.

## Pipeline responsibilities

The planner decides whether the evidence supports useful guidance and identifies setup gaps, source links, expected outputs and human checkpoints. The writer composes guidance against captured evidence and applies the actual Clarity rewrite to its reader-facing text as well as the article. Preserve original/adapted status, technical conditions, links and placeholders. The editor makes substantive improvements and applies one Humanizer pass across prose; do not smooth operational constraints away. Store guidance in the same before/after baselines as the article.

The independent reviewer reads every prerequisite, setup step, resource and prompt. Check the target tool has the stated access/actions in the captured workflow, that the prompt has enough context to be useful and does not present a custom system as ready to paste into a bare chat. Require honest attribution and not-tested status; no copied claim of reproduction. Verify source IDs/anchors, intended-versus-observed actions and human handoffs. Review the whole reader journey without duplicated setup lists; requirements can describe the essentials while guidance supplies the actual preparation and prompt. Reject material unsupported instructions; omission is legitimate when the source cannot support them. Report the reason for inclusion/omission per case.

## Preview and verification

Show source attribution before the summary, guidance after the account, provenance/testing status, preparation, prompt(s), expected output and review points. Copy buttons confirm actual clipboard success through a live status. If the browser denies clipboard access, select the visible prompt and explain how to copy manually. Use text DOM nodes, preserve line breaks and keep keyboard/mobile operation usable. Test actual clipboard text, denial fallback, no-section legacy/failure cases, source dates/links and horizontal overflow. Production builds still exclude this route and ignored research.
