# Stuck problem, fresh eyes

One model has gone in circles. It writes down the evidence, and the other one starts without its assumptions.

## When to use this handoff

- The same fix has been tried in three variations and none of them held.
- The conversation is so long that old guesses are treated as facts.
- You want a second opinion, not a continuation of the same idea.

It works in both directions. The trick is to pass on the evidence and hold back the favorite theory.

## Prompt for the first model

For the model that is stuck, GPT-6.3 Astra or Claude Opus 5.6.

```text
Stop trying to solve this. We are going to ask a different model, and it should not inherit our assumptions.

1. Describe the problem by what can be observed. Leave out the explanation we have been using.
2. Give the shortest steps that show it, and one similar case that works.
3. List facts we verified, and how. Everything else goes under "Believed, not verified".
4. List each attempt: what we changed, what we expected, what actually happened.
5. Undo leftover experiments, or list them exactly. Say which state the project is in now.
6. Put your favorite theory at the very end, under the line "Read only after forming your own view".

Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: fresh look at [observable problem]

From: [GPT-6.3 Astra or Claude Opus 5.6]
To: [the other model]
Date: [YYYY-MM-DD]
Project state: [clean, or list of leftover experiments]

## Done
- Observed: [what happens]
- Expected: [what should happen]
- Shortest steps: [steps]
- Similar case that works: [case]
- Verified facts: [fact, how it was verified]
- Attempts:

| Changed | Expected | Happened |
|---|---|---|
| [change] | [expectation] | [result] |

## Decisions
- Fixed limits: [what may not be changed]
- A workaround is acceptable: [yes or no, under which conditions]

## Open items
- [ ] Find the cause
- [ ] Believed, not verified: [assumption]
- [ ] Never looked at: [area]

## Must-pass checks
- [ ] The shortest steps give the expected result, several times in a row
- [ ] The explanation covers every row in the attempts table
- [ ] The similar case still works

## Files touched
- `[path]`: [current state]

---
Read only after forming your own view: [favorite theory]
````

## Prompt for the second model

For the model with fresh eyes. The prompt is the same for both.

```text
Start by reading HANDOFF.md down to the line "Read only after forming your own view". Stop there. Another model got stuck on this, so its assumptions may be the problem.

1. Reproduce the problem yourself with the shortest steps.
2. Check the "Verified facts" that everything else depends on. Do not take them on trust.
3. Write down three explanations that differ in kind, not three versions of one. For each, say what you would see if it were true and what speaks against it.
4. Run the cheapest test that separates them. Look for the difference between the failing case and the similar case that works.
5. Now read the theory at the end. Say whether your evidence supports it.
6. Fix the cause once you can switch the problem on and off. Until then, change nothing permanently.
7. Run the must-pass checks. Record the cause, and why the earlier attempts could not work.

If you are not closer after a handful of tests, stop and tell me which piece of information is missing.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: fresh look at reminder emails arriving twice

From: Claude Opus 5.6
To: GPT-6.3 Astra
Date: 2026-12-01
Project state: clean, all experiments undone

## Done
- Observed: some users get the 9:00 reminder twice, a few seconds apart
- Expected: one email
- Shortest steps: create a reminder on staging for the next minute, wait
- Similar case that works: the weekly summary, always sent once
- Verified facts: the database holds one reminder per user, checked by query
- Attempts:

| Changed | Expected | Happened |
|---|---|---|
| unique key on reminders | second one rejected | still two emails |
| longer timeout for the mail service | no resending | still two emails |
| run on a laptop | two emails | only one |

## Decisions
- Fixed limits: the mail provider stays
- A workaround is acceptable: yes, for a week, if it is logged

## Open items
- [ ] Find the cause
- [ ] Believed, not verified: only one scheduler is running
- [ ] Never looked at: how staging starts its processes

## Must-pass checks
- [ ] The shortest steps give the expected result, several times in a row
- [ ] The explanation covers every row in the attempts table
- [ ] The similar case still works

## Files touched
- `jobs/reminders.py`: unchanged

---
Read only after forming your own view: the mail service resends when it is slow
````
