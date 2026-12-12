# Discovery browsing and votes

The live review catalogue remains noindex. Accepted article text and provenance are still exported deliberately through `scripts/discovery/export-review.ts`. Browsing metadata lives separately in `data/discovery-browse.json` so adding filters does not alter accepted source/writing hashes.

## Metadata on every deliberate export

For each new case ID, add:

- `addedAt`: the first time the case is exposed in the on-site catalogue, in UTC. Preserve this across article edits and subsequent exports. The five existing cases were backfilled from the first live-review release, 11 December 2026 at 12:18 UTC. This is not the source's publication date.
- `agents`: canonical IDs in `AGENTS` in `src/lib/discovery-browse.ts`. Record the actual agent product/framework used, supported by the source. Keep model providers, APIs, integrations and browser tools in `tools`; they do not prove an agent platform. Do not equate Claude API with Claude Desktop or OpenRouter with an agent. If the platform cannot be established, use `unspecified` and investigate it in research. Current named custom assistants: Mira and Jacobo; Claude Desktop is evidenced for mentoring. Charlie and the flight agent have no established platform in the accepted accounts.
- `agentName`: the source's actual assistant name, where available.
- `icon`: an existing semantic job key in `JobIcon.astro`. These are original inline SVG drawings, not generated images, vendor logos or randomly assigned glyphs. Current keys: documents, messages, screen, learning, travel. Add a drawing and validation key when a different job needs one. Colour follows the job and stays fixed when cards move.
- `terms`: plain job names and likely alternative search words. These are retrieval hints, not new factual claims. Include common language, e.g. holiday/vacation for the flight attempt and tutoring for mentoring. Research/editing should supply these alongside agent identification before export.

Validation rejects exported cases without this metadata. A case must not acquire a fresh `addedAt` just because its text or artwork changed. New agents require an explicit taxonomy entry; empty agent platforms are not shown in the selector.

## Search and views

Search runs locally over the deliberately exported catalogue, including title, summary, full account, requirements, tools, author, category, agent and curated terms. It ignores common filler words and word order, normalises simple endings, supports prefixes of three or more letters and one-character typo tolerance for words of at least five letters. Every remaining query word must match somewhere. This is keyword retrieval with editorial synonyms, not semantic/vector search. No search query is sent to a model.

Categories combines topic categories, New and conditional Top rated into one menu. The separate View selector was removed by owner request on 12 December. Topic category and New/Top are alternative choices; agent and search narrow either choice. Existing `view=new` and `view=top` URLs remain supported. An old URL with both a topic category and a view prioritises the view. Selecting a category/agent link opens that view; controls can narrow it further. Filter/sort views show the matching cards together rather than pinning a featured case above the ranking. The unfiltered view retains the feature.

`view=new` means first added within 14 days; it sorts newest first. Badges use the same rolling window, recalculated in the browser so they expire between deployments. `view=top` sorts global upvotes descending, then added date. Votes are reader preferences, not evidence that a workflow succeeded or an editorial quality score.

## Voting storage and deployment

Voting uses SQLite on the Bun server. Set `VOTES_DATABASE_PATH` to an absolute file path **on a persistent mounted volume**, e.g. `/data/discovery-votes.sqlite`, with `/data` mounted read/write for the application. Do not use the disposable app filesystem. The parent directory must exist. Back up the database together with its SQLite WAL state using a consistent SQLite backup or stopped-volume snapshot. A single application instance owns the volume; multiple instances require a shared database/service instead.

No database path is configured in the image. Without one, `/api/discovery/votes` returns 503, and the UI hides voting and Top rated. A direct top-view URL explains that voting is unavailable. It never substitutes browser-local or seeded counts. Configure the volume and variable through CapRover, then deploy/verify through the normal workflow. This agent's CapRover app-list access returned 403 during this release, so live storage configuration is an operator follow-up.

Anonymous voting uses an HttpOnly, SameSite cookie. Each browser can add/remove one vote per entry; refreshes and repeated requests cannot add duplicates. Global counts live in SQLite and survive process/container replacement with the same mounted database. Clearing cookies or changing browsers can permit another vote; these are not verified-person votes. Same-origin JSON mutations, issued-voter checks, database uniqueness and rate limits provide basic abuse protection. No account is created. The store retains a salted hash of the network identifier to limit newly issued anonymous sessions; raw IP addresses are not stored. There is no public voter list.

Check with `npm run test:votes` (Bun required). This exercises independent readers, duplicate/removal behavior, rejected requests, rate limits and closing/reopening the database. After live configuration, verify through separate browsers, reload, removal and a controlled redeploy: counts and the original cookie's selection must persist. Never call local persistence tests proof of a configured live volume.


## Private saves and emailed lists

Only upvotes affect Top rated; there is no separate like action/count. Bookmark Save is private and independent. Saved IDs use the existing `normie-preview-saved` browser key and survive reloads; no email address or bookmark list is stored in the voting table. If browser storage is unavailable, the UI says the save lasts for that visit. Saves open a dismissible card; the Saved list launcher reopens it. All saved, currently known case links can be copied without email configuration. The New badge itself links to `?view=new`.

The card's email form uses `/api/discovery/email-list`. Its GET capability response disables sending until the server has `VOTES_DATABASE_PATH` on a durable volume, `RESEND_API_KEY`, and `SAVED_LIST_FROM` (a sender permitted by the configured Resend account). Configure these only through deployment secrets/settings; never put credentials in the repository or browser. The image includes the accepted catalogue so the server generates titles and canonical links from trusted case IDs rather than accepting arbitrary email content/URLs from clients. See the [provider send API](https://resend.com/docs/api-reference/emails/send-email) and [idempotency contract](https://resend.com/docs/dashboard/emails/idempotency-keys).

The email request ledger shares the configured SQLite file. It retains request ID hashes, payload fingerprints, salted recipient/network hashes, timestamps and acceptance status for up to seven days, cleaned on requests. It does not retain the raw email address or list contents. The recipient address and generated list are passed to the configured email provider only when the visitor submits the form. This action does not subscribe anyone to Intelligence Snacks or another newsletter. Rate limits allow three new requests per recipient/hour, ten per network/hour and 100 total/hour; retry attempts for an unresolved request are spaced by 30 seconds. Reusing an accepted request does not send again, including after restarting the application. Provider requests also use a stable idempotency key. A provider acceptance is reported as queued, never proof of inbox delivery.

Run `npm run test:saved-email` for stubbed transport validation, idempotency/reopen, request/recipient integrity, rate limits and failure states. No email is sent by this test. Before claiming live activation, configure the sender/credentials and persistent volume, then verify a consented real delivery. Current implementation has only simulated delivery evidence; CapRover app configuration remains inaccessible to this session (403).
