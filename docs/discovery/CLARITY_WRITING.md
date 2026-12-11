# Clarity writing and Humanizer editing (N-018)

Owner suggestion: message 3399afce-4870-42fb-981d-52d28242d116. Use the actual [Clarity skill](https://github.com/addyosmani/clarity/blob/e27ceeff60368cf6966b4ea00a5b9b36418ee9a0/SKILL.md), not a claim that generic instructions are equivalent. Local files and references are pinned in writing-skills.lock.json; verify them with `node scripts/discovery/verify-writing-skills.mjs`. Missing or changed required files block the relevant stage.

## Roles

The story planner identifies the nontechnical reader, context they need, the particular job and its useful source detail. The writer first composes against captured evidence, then uses Clarity **rewrite** mode on that draft. This is an explanatory catalogue entry with a reference structure, not an opinion essay or a first-person account by the catalogue narrator. Preserve consistent sections. Do not invoke the interview/co-write mode or invent an author's answers.

The writer reads SKILL.md, references/edit.md, medium.md and longform.md. Work in Clarity's order: protect facts and scope, assess substance, explain the sequence and relationships, improve sentences, then check whether editing removed useful detail. A missing fact is a research gap, not a licence to add a plausible example. Record gaps outside reader-facing prose. Names and counts are useful when they explain the work; they are not a specificity quota.

The separate editor revises remaining comprehension problems and then applies **one Humanizer pass**. Preserve source-specific words that already work. Humanizer should not erase a concrete explanation merely to make it smoother. Its optional voice, detector and rhythm preferences never override neutral attribution, source fidelity, consistent format or evidence-led depth. Neither skill verifies outcomes.

The independent reviewer reads Clarity's review, editing, medium and longform references. Review without rewriting. Identify substantive errors and reader comprehension problems separately from preference. Reject abstraction when the source supplies a clearer action or example; do not reject a plain true sentence merely because the source lacks a dramatic detail. Return the existing exact-batch review schema, with the most material findings.

## Evidence and comparisons

Preserve `clarity-before.json`, `clarity-after.json`, `clarity-input.md`, `clarity-output.md` and `clarity-notes.json` for the writer. Preserve `editor-input.json`, `writer-editorial-notes.json`, `humanizer-before.json` and `editorial-notes.json` for the editor. The reviewer compares all meaningful changes with the captures. Sources, case identities, canonical revisions, evidence anchors and metadata are not style-edit targets.

A pilot compares the resulting articles with the accepted V10 pair from the same sources. It also examines the individual Clarity and Humanizer changes. It is not a blinded trial or an isolated causal measurement of the skill: generation varies, and removing the redundant writer Humanizer pass changes the process too. Judge concrete wording and preserved meaning, not stage success, a detector score or shorter length.

## Material clarity check

Renaming “knowledge base” to “private information store” does not by itself explain anything. When the source supplies an example of a field and the information it needs, use it to explain the action. Replace unfamiliar role labels with the person and action they denote when that keeps the meaning. Do not add a glossary for everyday words or add examples merely to satisfy a quota. Material comprehension problems require revision even when every statement is source-supported; optional taste changes can remain notes.

Keep relationships between incidents as carefully as individual facts. Two separately described passages do not prove that they concern different transactions. Where the source does not establish that relationship, retain the uncertainty rather than calling them separate cases or merging them into one event.


Practical guidance: follow [Try it yourself](TRY_IT_YOURSELF.md). Apply the same clarity, source fidelity and single Humanizer editing discipline to optional guidance, preserving tool prerequisites, placeholders, links, source/adapted status and truthful testing status. A useful omission is preferable to unsupported setup instructions.
