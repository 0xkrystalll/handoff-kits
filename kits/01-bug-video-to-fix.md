# Bug video to code fix

GPT-6.3 Astra watches the recording and writes down what happens. Claude Opus 5.6 fixes the code from that file.

## When to use this handoff

- You have a video of the bug and the code lives somewhere Claude can edit it.
- The bug is about timing, animation, or order of events, so one screenshot does not explain it.
- You want the observation written down before anyone guesses at a cause.

If your Astra session does not accept video, export frames around the moment of the bug and attach them in order with their timestamps.

## Prompt for the first model

For GPT-6.3 Astra. Attach the video.

```text
Watch the attached recording of a bug and write a handoff file for the engineer who will fix it. They will not see the video, so the file has to stand on its own.

Context
- Product: [what the app is]
- What should happen: [expected behavior]
- Build and environment, if known: [version, browser, device]

How to work
1. Go through the video from start to finish and build a timeline with timestamps. Include every user action and every visible change.
2. Mark the exact moment the behavior goes wrong.
3. Keep what you can see separate from what you suspect. Observations go under Done. Suspicions go under Open items and start with "Hypothesis:".
4. Quote on-screen text, error messages, and URLs exactly. If something is unreadable, write "unreadable" and do not guess.
5. Do not propose a code change. You have not seen the code.

Fill in the template below and return it as one Markdown file named HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: [bug in one line]

From: GPT-6.3 Astra
To: Claude Opus 5.6
Date: [YYYY-MM-DD]
Source: [video file name, length]

## Done
- Environment visible in the video: [browser, OS, screen size, app version]
- Timeline:
  - [00:00] [action or visible change]
  - [00:00] **Goes wrong here:** [what appears]
- Expected at that moment: [behavior]
- Exact text on screen: "[quote]"

## Decisions
- [What counts as the bug, and what in the video is unrelated]

## Open items
- [ ] Hypothesis: [possible cause, and the timestamp that suggests it]
- [ ] Not visible in the video: [console, network, account state]

## Must-pass checks
- [ ] The steps in the timeline no longer produce the bug
- [ ] [Neighboring behavior that must still work]
- [ ] A test fails without the fix and passes with it

## Files touched
- None yet. Likely area: [screen, route, or component name as shown in the UI]
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder.

```text
Start by reading HANDOFF.md in full. It describes a bug observed in a video that you cannot see. Treat the timeline as evidence and the lines marked "Hypothesis:" as guesses.

Then:
1. Restate the bug in two sentences and name the code path you think is involved.
2. Reproduce it, ideally with a failing test. If you cannot reproduce it, stop and tell me which detail is missing from the handoff.
3. Find the cause before changing anything. Tell me if it differs from the hypotheses.
4. Make the smallest fix that addresses the cause.
5. Run every item under Must-pass checks and report the actual result of each one.
6. Update HANDOFF.md: move finished work to Done, record the cause under Decisions, and list the files you changed.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: Cart total flickers back to the old value after removing an item

From: GPT-6.3 Astra
To: Claude Opus 5.6
Date: 2026-03-04
Source: cart-bug.mp4, 0:21

## Done
- Environment visible in the video: desktop Chrome, narrow window, build label "v2.8.1"
- Timeline:
  - 00:06 Cart shows 3 items, total "$84.00"
  - 00:09 User clicks "Remove" on "Canvas tote"
  - 00:09 Row disappears, total changes to "$60.00"
  - 00:10 **Goes wrong here:** total returns to "$84.00", row stays gone
  - 00:17 User reloads, total shows "$60.00"
- Expected at 00:10: total stays at "$60.00"

## Decisions
- The bug is the total reverting. The slow image at 00:03 is unrelated.

## Open items
- [ ] Hypothesis: an older cart response arrives after the removal and overwrites the total (gap between 00:09 and 00:10)
- [ ] Not visible in the video: network requests

## Must-pass checks
- [ ] Removing an item updates the total once and it stays
- [ ] Removing two items quickly ends on the correct total
- [ ] A test covers a late cart response

## Files touched
- None yet. Likely area: cart drawer, total row
````
