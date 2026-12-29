# End-of-day handoff

Either model closes the session with a summary. The other one can start from it tomorrow.

## When to use this handoff

- You are stopping for the day and do not know which model you will open next.
- The session covered several things, and some are half finished.
- You want tomorrow to begin with a next step, not with rereading a chat.

It works in both directions. Fill in the From and To lines, or write "To: whichever model opens this".

## Prompt for the first model

For the model you worked with today, GPT-6.3 Astra or Claude Opus 5.6.

```text
We are stopping for today. Write a handoff file so that a different model can start tomorrow without this conversation.

1. Go through the whole session, not only the last few messages.
2. Separate finished and verified, finished but not verified, and started but not finished.
3. Record decisions with their reasons. Include things I rejected and preferences I mentioned in passing.
4. Pick one first task for tomorrow and explain why it comes first. Make it small enough to finish in one sitting.
5. List anything left in a temporary state: running processes, debug code, test data, uncommitted files, feature flags.
6. Remove secrets. Name where a key is stored, never its value.
7. Keep it under one page. Leave out how we got there, unless it stops someone from repeating a dead end.

Use the template below. Save it as HANDOFF.md and replace yesterday's version.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: [project], end of [YYYY-MM-DD]

From: [GPT-6.3 Astra or Claude Opus 5.6]
To: [the other model, or whichever opens this]
Today in one sentence: [what moved forward]

## Done
- Verified: [item, and how it was checked]
- Not verified: [item]
- Started, not finished: [item, and where it stops]

## Decisions
- [Choice]: [reason]
- Rejected today: [option]: [reason]
- User preferences: [list]

## Open items
- [ ] **First tomorrow:** [task]. Why first: [reason]
- [ ] Next: [task]
- [ ] Waiting on someone: [who, what, since when]
- [ ] Temporary state to clean up: [debug code, processes, test data]

## Must-pass checks
- [ ] `[command]`: result at the end of today: [passed, failed, not run]
- [ ] [What must still be true after tomorrow's first task]

## Files touched
- `[path]`: [committed, uncommitted, or draft]
````

## Prompt for the second model

For the model you open tomorrow. The prompt is the same for both.

```text
Start by reading HANDOFF.md in full. It was written at the end of yesterday's session by another model. You have no other history.

Then:
1. Check that the project still matches the file. Look for changes made since the date at the top.
2. Run the must-pass checks and compare them with the recorded results.
3. Give me a short morning brief: where we are, what comes first, and what is blocked. Five lines at most.
4. Ask me only what you cannot find in the file or the project. If nothing is missing, start on "First tomorrow".
5. Handle the items under "Not verified" before building on them.
6. Keep yesterday's decisions unless I say otherwise.
7. When we stop today, write a new HANDOFF.md in the same format.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: Larder recipe app, end of 2026-11-12

From: Claude Opus 5.6
To: whichever model opens this
Today in one sentence: recipe import works for pasted text, and import from a link is half built

## Done
- Verified: importing pasted text, checked with six recipes by hand and unit tests
- Not verified: the ingredient parser on fractions such as "1½"
- Started, not finished: link import fetches the page, but does not read the recipe yet

## Decisions
- Read the page's structured recipe data first, fall back to plain text: cleaner results
- Rejected today: a browser extension: too much for the first version
- User preferences: metric units by default, no pop-ups

## Open items
- [ ] **First tomorrow:** read structured recipe data in `importLink()`. Why first: the review screen depends on it
- [ ] Next: a review screen before saving
- [ ] Waiting on someone: Mira, final app icon, since Monday
- [ ] Temporary state to clean up: `console.log` calls in `importLink.ts`

## Must-pass checks
- [ ] `npm test`: result at the end of today: passed
- [ ] Importing pasted text still works after link import is added

## Files touched
- `src/import/importText.ts`: committed
- `src/import/importLink.ts`: uncommitted, incomplete
- `src/import/parseIngredient.ts`: committed
````
