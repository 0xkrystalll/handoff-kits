# Screen recording to bug report to fix

GPT-6.3 Astra turns a screen recording into a proper bug report. Claude Opus 5.6 reproduces the bug, then fixes it.

## When to use this handoff

- A user, client, or teammate sent a recording with little or no explanation.
- You need a report that can be filed, shared, and reproduced by someone else.
- You are not sure yet whether it is one bug, several, or expected behavior.

How it differs from "Bug video to code fix": here the main product is a reproducible report, and Claude must reproduce the bug before touching the code.

## Prompt for the first model

For GPT-6.3 Astra. Attach the recording and any message that came with it.

```text
Someone sent this screen recording to report a problem. Turn it into a bug report that a developer can reproduce without watching it.

What the reporter wrote: "[paste the message, or 'nothing']"

1. Decide how many separate problems the recording shows. Write one report per problem and give each an ID (B1, B2).
2. For each one, write numbered steps that start from a clean state, such as "signed out, home page". Mark any step you had to infer with "(inferred)".
3. Give expected and actual results. If the expected result is your assumption, say so.
4. Note everything that could matter for reproducing it: browser, zoom level, language, account name style, time on the clock, amount of data on screen.
5. Leave out private data. Replace names, emails, tokens, and addresses with placeholders.
6. Write down the questions the reporter should answer.

Use the template below and return it as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: bug report from [recording name]

From: GPT-6.3 Astra (report)
To: Claude Opus 5.6 (reproduce and fix)
Date: [YYYY-MM-DD]
Reporter's words: "[quote]"

## Done

### B1: [title: what breaks, where]
- Starting state: [signed in or out, page, data]
- Steps:
  1. [step]
  2. [step] (inferred)
- Expected: [result]
- Actual: [result], at [timestamp]
- Environment seen: [details]
- How often in the recording: [each time, once, unclear]

## Decisions
- [Why problems were split or merged]
- Not a bug: [behavior in the recording that looks intended]

## Open items
- [ ] B1: reproduce, then fix
- [ ] Ask the reporter: [question]

## Must-pass checks
- [ ] B1 reproduced before any code change, with the steps written down
- [ ] The same steps give the expected result after the fix
- [ ] A regression test covers B1

## Files touched
- None yet
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder.

```text
Start by reading HANDOFF.md in full. It contains bug reports written from a recording you cannot see. Steps marked "(inferred)" may be wrong.

For each bug, in order:
1. Reproduce it first. Follow the steps exactly. If that does not work, vary the inferred steps and the environment details, and write down what you tried.
2. If you still cannot reproduce it, do not write a speculative fix. Mark it "not reproduced" and draft the question I should send to the reporter.
3. Once reproduced, correct the steps in the file so they work every time.
4. Turn the steps into a failing test, find the cause, and fix it.
5. Run the must-pass checks and record the results.

Finish by updating HANDOFF.md, and write a two-sentence reply to the reporter in plain language.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: bug report from "calendar weird.mov"

From: GPT-6.3 Astra (report)
To: Claude Opus 5.6 (reproduce and fix)
Date: 2026-07-08
Reporter's words: "my meeting jumped to another day???"

## Done

### B1: Dragging an event in week view drops it one day early
- Starting state: signed in, week view, one event on Thursday
- Steps:
  1. Set the week to start on Sunday in settings (inferred from the column order)
  2. Drag the Thursday event to Friday at the same hour
  3. Release
- Expected: the event is on Friday
- Actual: the event is back on Thursday, at 00:14
- Environment seen: desktop Firefox, zoom 110%, week starts on Sunday
- How often in the recording: each of 2 attempts

## Decisions
- One bug, not two: both attempts show the same one-day shift
- Not a bug: the toast covering the event at 00:16 closes by itself

## Open items
- [ ] B1: reproduce, then fix
- [ ] Ask the reporter: does it still happen if the week starts on Monday?

## Must-pass checks
- [ ] B1 reproduced before any code change, with the steps written down
- [ ] Dragging works with the week starting on Sunday and on Monday
- [ ] A regression test covers B1

## Files touched
- None yet
````
