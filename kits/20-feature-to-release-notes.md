# Finished feature to release notes

Claude Opus 5.6 lists what really changed. GPT-6.3 Astra writes the notes people will read.

## When to use this handoff

- A release is ready, and the commit list means nothing to your users.
- You need several texts from one source: changelog, email, help page, social post.
- You want no promise in the text that the code does not keep.

## Prompt for the first model

For Claude Opus 5.6, in the repository.

```text
Collect the facts for release notes covering [version, tag, or date range]. Another model will write the text and cannot see the code.

1. Go through the changes in this range. Read the diff where a commit message is vague.
2. Sort them: new, improved, fixed, removed, internal. Internal changes are listed but not announced.
3. For each user-facing change, write what a user could not do before and can do now, where to find it, and who has access.
4. Give the limits: plans, platforms, sizes, feature flags, known problems.
5. List anything users must do themselves, such as updating a setting. Give exact steps.
6. Mark anything merged but not switched on as "not live".
7. Add the source, commit or pull request, for each item.

Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: release notes for [version]

From: Claude Opus 5.6 (facts)
To: GPT-6.3 Astra (text)
Date: [YYYY-MM-DD]
Range: [from, to]

## Done

| ID | Type | Before | Now | Where | Limits | Source |
|---|---|---|---|---|---|---|
| N1 | [new, improved, fixed, removed] | [before] | [now] | [place in the product] | [limits] | [commit or PR] |

- Internal, do not announce: [list]
- Not live: [list]

## Decisions
- Main item: [ID], because [reason]
- Do not mention: [topic]: [reason]
- Names to use exactly: [feature names as shown in the product]

## Open items
- [ ] Texts needed: [changelog, email, help page, post], with [length, language]
- [ ] Users have to: [action and steps, or "nothing"]
- [ ] To confirm: [release date, availability]

## Must-pass checks
- [ ] Every claim in the text has an ID from the table
- [ ] Limits are mentioned next to the feature they apply to
- [ ] Nothing marked "not live" appears
- [ ] Names match the product exactly

## Files touched
- None. This handoff covers text only
````

## Prompt for the second model

For GPT-6.3 Astra. Attach HANDOFF.md and an older announcement that has the right tone.

```text
Start by reading HANDOFF.md in full. Write the texts listed under Open items, using only facts from the table.

1. Lead with the main item and what it lets the reader do. Leave out how it was built.
2. Put required user actions near the top, as steps.
3. Describe fixes by what the user noticed, not by the cause in the code.
4. Keep limits next to the feature. Do not hide them at the end.
5. Avoid superlatives and words such as "revolutionary" or "seamless". Do not add numbers that are not in the table.
6. Match the tone of the example, but do not copy its sentences.
7. After each text, list the IDs you used, so I can check the claims.

If a fact is missing, ask me and leave a visible gap in brackets.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: release notes for Plotline 3.4

From: Claude Opus 5.6 (facts)
To: GPT-6.3 Astra (text)
Date: 2026-09-08
Range: v3.3 to v3.4

## Done

| ID | Type | Before | Now | Where | Limits | Source |
|---|---|---|---|---|---|---|
| N1 | new | chapters could only be moved one by one | several can be selected and moved together | outline, hold Shift | desktop only | PR 512 |
| N2 | fixed | word count included comments | comments are ignored | status bar | none | PR 498 |
| N3 | removed | export to RTF | use DOCX | Export menu | none | PR 505 |

- Internal, do not announce: new build system
- Not live: shared notes, behind a flag

## Decisions
- Main item: N1, because it was asked for most often in support
- Do not mention: shared notes, not live yet
- Names to use exactly: "Outline", "Export"

## Open items
- [ ] Texts needed: changelog, and an email of up to 120 words, both in English
- [ ] Users have to: switch to DOCX if they relied on RTF
- [ ] To confirm: release on Thursday

## Must-pass checks
- [ ] Every claim in the text has an ID from the table
- [ ] Limits are mentioned next to the feature they apply to
- [ ] Nothing marked "not live" appears
- [ ] Names match the product exactly

## Files touched
- None. This handoff covers text only
````
