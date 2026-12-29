# Library research to integration

GPT-6.3 Astra compares the options and recommends one. Claude Opus 5.6 integrates it.

## When to use this handoff

- You need a library and have not picked one.
- You want the reasons for the choice written down, so nobody reopens the debate in a month.
- The integration should be easy to undo if the choice turns out wrong.

## Prompt for the first model

For GPT-6.3 Astra, with web access if your session has it.

```text
Help me choose a library for [job it has to do], then write a handoff file for the model that will integrate it.

My constraints
- Stack and versions: [language, framework, runtime]
- Must have: [features]
- Must not: [license, size, or hosting limits]

How to research
1. Shortlist three to five options. Include "write it ourselves" if the job is small.
2. Compare them on my constraints first, then on maintenance, license, and API fit.
3. Use primary sources: official docs, the repository, the package registry. Give a link and the date you looked for every claim that can change, such as version, license, or last release.
4. If you could not verify something, write "not verified". Do not fill gaps from memory.
5. Recommend one. Say what would make you change your mind.

Then fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: integrate [library] for [job]

From: GPT-6.3 Astra (research)
To: Claude Opus 5.6 (integration)
Date: [YYYY-MM-DD]

## Done

| Option | Fits the must-haves | License | Main drawback | Source |
|---|---|---|---|---|
| [name] | [yes, no, partly] | [license] | [drawback] | [link, date checked] |

## Decisions
- Chosen: [library] at version [x.y.z]: [reason tied to the constraints]
- Rejected: [library]: [reason]
- We would reconsider if: [condition]

## Open items
- [ ] Install and pin the version
- [ ] Integrate at: [place in the app]
- [ ] Not verified: [claim to test in the real project]

## Must-pass checks
- [ ] Each must-have works in our app, not only in the docs example
- [ ] The library is imported in one wrapper module only
- [ ] Build and existing tests pass: `[command]`
- [ ] License file confirms: [license]

## Files touched
- None yet. Expected: `[wrapper path]`, `[dependency file]`
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder.

```text
Start by reading HANDOFF.md in full. The library has been chosen. Do not reopen the comparison unless something in the file turns out to be false.

Then:
1. Test each "Not verified" item first, with the smallest possible experiment. If one fails and it affects a must-have, stop and tell me.
2. Read the documentation for the exact version named in the file. Do not write the API from memory.
3. Install that version and pin it. Tell me about any extra dependencies it brings in.
4. Put the library behind one small wrapper module so we can replace it later.
5. Connect the first real use case and handle loading, empty, and error states.
6. Run the must-pass checks and report the results.
7. Update HANDOFF.md, including anything the docs got wrong.
```

## Filled-in example

A fictional project with placeholder library names, shortened.

````markdown
# HANDOFF: integrate GridKit for the orders table

From: GPT-6.3 Astra (research)
To: Claude Opus 5.6 (integration)
Date: 2026-09-22

## Done

| Option | Fits the must-haves | License | Main drawback | Source |
|---|---|---|---|---|
| GridKit | yes | MIT | we style everything ourselves | official docs, 2026-09-22 |
| TableWorks | partly | commercial | column pinning is a paid feature | pricing page, 2026-09-22 |
| Write it ourselves | partly | none | keyboard navigation is a lot of work | none |

## Decisions
- Chosen: GridKit at version 4.2.0: pinning and keyboard support, and our own styles fit it
- Rejected: TableWorks: the budget is zero
- We would reconsider if: we need spreadsheet-style editing

## Open items
- [ ] Install and pin the version
- [ ] Integrate at: `/admin/orders`
- [ ] Not verified: pinned columns work inside our scrolling side panel

## Must-pass checks
- [ ] Sorting, pinning, and arrow keys work on `/admin/orders`
- [ ] GridKit is imported only in `ui/DataTable.tsx`
- [ ] Build and existing tests pass: `npm run build && npm test`
- [ ] License file confirms: MIT

## Files touched
- None yet. Expected: `ui/DataTable.tsx`, `package.json`
````
