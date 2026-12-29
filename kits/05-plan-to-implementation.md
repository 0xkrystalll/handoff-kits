# Plan to implementation

GPT-6.3 Astra writes the plan. Claude Opus 5.6 turns it into working code, one step at a time.

## When to use this handoff

- The feature is big enough that you want to agree on the approach first.
- You planned in a chat and are ready to move into the codebase.
- You want the implementer to flag problems with the plan, not work around them silently.

## Prompt for the first model

For GPT-6.3 Astra, at the end of the planning conversation.

```text
We have agreed on an approach. Turn it into a handoff file for the model that will write the code. It has access to the repository but not to this conversation.

1. State the goal as something a user can do afterwards.
2. Break the work into steps that can each be finished and checked separately. Order them so the project still runs after every step.
3. For each step give the outcome and how to verify it. Leave exact code to the implementer.
4. Record each decision with its reason and the option we turned down.
5. List what is explicitly out of scope.
6. Mark every assumption about the codebase you could not confirm. Do not present it as fact.

Fill in the template below and return it as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: implement [feature]

From: GPT-6.3 Astra (plan)
To: Claude Opus 5.6 (implementation)
Date: [YYYY-MM-DD]
Goal: [what a user can do when this is finished]

## Done
- Plan agreed with the user on [date]
- Material reviewed: [docs, files, or screenshots the plan is based on]

## Decisions
- [Choice] over [alternative]: [reason]
- Out of scope: [list]

## Open items
- [ ] Step 1: [outcome]. Verify: [how]
- [ ] Step 2: [outcome]. Verify: [how]
- [ ] Step 3: [outcome]. Verify: [how]
- [ ] Assumption to confirm first: [statement about the codebase]

## Must-pass checks
- [ ] Existing tests still pass: `[command]`
- [ ] [Acceptance criterion a user would notice]
- [ ] [Failure case and what should happen]

## Files touched
- None yet. Expected: `[path or area]`
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder.

```text
Start by reading HANDOFF.md in full. It contains a plan that was agreed with me. Your job is to implement it.

Then:
1. Check each "Assumption to confirm first" against the real code. If one is false and it changes the plan, stop and show me the smallest change to the plan that fixes it.
2. Work through the steps in order. After each one, run its "Verify" check, tick it off in HANDOFF.md, and give me one line on the result.
3. Stay inside the scope. Write other ideas under "Later" at the bottom of the file and leave them alone.
4. Follow the conventions already used in this repository.
5. When all steps are finished, run every must-pass check and report real output, including failures.
6. List any place where the code differs from the plan, and why.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: implement saved searches

From: GPT-6.3 Astra (plan)
To: Claude Opus 5.6 (implementation)
Date: 2026-02-17
Goal: a signed-in user can save the current job search and open it again from the sidebar

## Done
- Plan agreed with the user on 2026-02-17
- Material reviewed: a screenshot of the search page and the `jobs` table schema

## Decisions
- Store the URL query string over separate filter columns: filters change often
- Limit of 20 per user, checked on the server: keeps the sidebar readable
- Out of scope: email alerts, sharing a saved search

## Open items
- [ ] Assumption to confirm first: every filter on the search page is kept in the URL
- [ ] Step 1: table and API to create, list, and delete. Verify: API tests
- [ ] Step 2: "Save search" button with a name field. Verify: saved item is there after reload
- [ ] Step 3: sidebar list that opens a search. Verify: filters and results match

## Must-pass checks
- [ ] Existing tests still pass: `pnpm test`
- [ ] Reopening a search restores every filter
- [ ] Saving a 21st search shows a clear message and saves nothing
- [ ] One user cannot read another user's searches

## Files touched
- None yet. Expected: `api/searches`, `app/jobs`, one migration
````
