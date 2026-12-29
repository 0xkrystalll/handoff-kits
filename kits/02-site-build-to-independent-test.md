# Site build to independent test

GPT-6.3 Astra builds the site. Claude Opus 5.6 tests it as someone who did not write it.

## When to use this handoff

- Astra has a working build and you want a second opinion before it ships.
- You want findings you can act on, not a rewrite.
- The brief is clear enough that a tester can tell "wrong" from "not my taste".

## Prompt for the first model

For GPT-6.3 Astra, once the build runs.

```text
You built this site. A different model will now test it independently. Write the handoff file it will work from.

Rules
1. Describe what the site is supposed to do, taken from the original brief, not from what the code happens to do.
2. Give exact commands to install, run, and build it, and list the pages with their URLs.
3. List deliberate choices so the tester does not report them as bugs.
4. List everything you know is unfinished, untested, or fragile. Be specific. A hidden weak spot costs more than an admitted one.
5. Do not tell the tester that anything works unless you ran it. Say how you checked.

Fill in the template below and save it as HANDOFF.md in the project root.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: independent test of [site name]

From: GPT-6.3 Astra (builder)
To: Claude Opus 5.6 (tester)
Date: [YYYY-MM-DD]

## Done
- Purpose of the site: [one sentence from the brief]
- Install: `[command]`
- Run: `[command]`, opens at [URL]
- Pages and flows:
  - [URL]: [what a visitor can do here]
- Already checked by the builder: [what, and how]

## Decisions
- [Deliberate choice]: [reason]
- Out of scope: [things that should not be reported]

## Open items
- [ ] Known gap: [description]
- [ ] Not tested: [browser, device, input, or state]

## Must-pass checks
- [ ] [Main flow] works from start to finish
- [ ] Every page works at 375 px wide with no sideways scrolling
- [ ] Every control is reachable and usable by keyboard
- [ ] Forms handle empty, long, and invalid input
- [ ] No errors in the browser console

## Files touched
- `[path]`: [what it holds]
````

## Prompt for the second model

For Claude Opus 5.6. Start a fresh session so it has no attachment to the build.

```text
Start by reading HANDOFF.md in full. You are an independent tester. You did not build this site, and you should not take the builder's claims as proof.

Then:
1. Run the site with the commands in the file. If they fail, that is finding number one.
2. Go through every must-pass check yourself and record pass or fail with evidence.
3. Explore beyond the list for a while: odd input, back button, slow connection, reload in the middle of a flow.
4. Do not edit the site's code. Report only.
5. Do not report anything listed under Decisions as a bug. If you think a decision is a mistake, put it in a separate section called "Questions for the owner".

Write your findings to REVIEW.md, worst first. For each one give: steps to reproduce, what happened, what should happen, and where in the code it probably lives. If you found nothing in an area, say what you tried there.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: independent test of Fernway Pottery

From: GPT-6.3 Astra (builder)
To: Claude Opus 5.6 (tester)
Date: 2026-04-11

## Done
- Purpose of the site: let people book a seat in a weekend pottery class
- Install: `npm install`
- Run: `npm run dev`, opens at http://localhost:5173
- Pages and flows:
  - /: class list with the next open dates
  - /book: pick a date, enter name and email, see a confirmation
- Already checked by the builder: one full booking in desktop Chrome

## Decisions
- No online payment: guests pay at the studio
- Dates are shown in the studio's time zone on purpose
- Out of scope: the blog link in the footer is a placeholder

## Open items
- [ ] Known gap: a full class is still selectable
- [ ] Not tested: Safari, screen readers, double-clicking "Book"

## Must-pass checks
- [ ] A booking works from class list to confirmation
- [ ] /book works at 375 px wide
- [ ] The date picker works by keyboard
- [ ] An invalid email shows a message next to the field

## Files touched
- `src/pages/Book.jsx`: booking flow
- `src/lib/classes.js`: dates and seat counts
````
