# Prototype to production

GPT-6.3 Astra built a quick prototype that proved the idea. Claude Opus 5.6 makes it fit for real users.

## When to use this handoff

- The prototype convinced people, and now it is supposed to go live.
- It works on the happy path with sample data and shortcuts.
- You need to know which parts to keep and which to rebuild.

## Prompt for the first model

For GPT-6.3 Astra, which built the prototype.

```text
This prototype did its job. Another model will turn it into a production version. Tell it honestly what it is getting.

1. Describe what the prototype proved, and what people liked. That behavior has to survive.
2. List every shortcut: fake data, hardcoded values, missing validation, missing error handling, no login, no tests.
3. For each part, recommend keep, rework, or replace, with a reason.
4. List what real use will add: more data, several users at once, slow networks, wrong input, abuse.
5. Record feedback we heard, in the users' words, and decisions already made.
6. Do not call anything production-ready unless you can say how it was tested.

Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: take [prototype] to production

From: GPT-6.3 Astra (prototype)
To: Claude Opus 5.6 (production)
Date: [YYYY-MM-DD]
First real users: [who, how many, when]

## Done
- What it proved: [one sentence]
- Behavior to preserve: [list]
- State of each part:

| Part | Now | Recommendation | Reason |
|---|---|---|---|
| [part] | [shortcut] | [keep, rework, replace] | [reason] |

## Decisions
- Version one includes: [list]
- Version one leaves out: [list]
- Stack and hosting: [choice]: [reason]

## Open items
- [ ] First: [riskiest part]
- [ ] Needs an answer: [privacy, cost, ownership]
- [ ] Prototype data: [keep, move, or delete]

## Must-pass checks
- [ ] The behavior to preserve still works, compared side by side
- [ ] No sample data or hardcoded secrets remain
- [ ] Wrong input, no network, and two users at once are handled
- [ ] We can see errors, and go back to the previous version

## Files touched
- `[prototype path]`: reference, do not edit
````

## Prompt for the second model

For Claude Opus 5.6. Give it the prototype and the target repository.

```text
Start by reading HANDOFF.md in full. Turn the prototype into a version real people can rely on.

Then:
1. Run the prototype and go through the behavior to preserve. This is your reference.
2. Check the list of shortcuts against the code and add any that are missing.
3. Give me a short plan, riskiest part first, in steps that can each be released. Wait for my yes.
4. Follow the keep, rework, or replace column. Tell me if you disagree, with evidence.
5. For each step, add validation, error handling, and tests for what can realistically go wrong at the given number of users. Do not build for scale we do not have.
6. Leave out everything listed under "Version one leaves out".
7. Compare with the prototype after each step, run the must-pass checks, and update HANDOFF.md.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: take the shift swap board to production

From: GPT-6.3 Astra (prototype)
To: Claude Opus 5.6 (production)
Date: 2026-11-02
First real users: one café, 14 people, from December

## Done
- What it proved: staff agree on swaps faster on a shared board than in a group chat
- Behavior to preserve: swap offered in two taps, colors per role
- State of each part:

| Part | Now | Recommendation | Reason |
|---|---|---|---|
| Board layout | works well on phones | keep | people liked it |
| Storage | browser only | replace | everyone needs the same data |
| Login | pick a name from a list | replace | anyone can act as anyone |
| Swap rules | in one long function | rework | rules are right, but untested |

## Decisions
- Version one includes: board, offer, accept, manager approval
- Version one leaves out: chat, payroll export
- Stack and hosting: the café's existing web host, no new monthly cost

## Open items
- [ ] First: two people accept the same shift at the same moment
- [ ] Needs an answer: how long old schedules are kept
- [ ] Prototype data: delete, it was made up

## Must-pass checks
- [ ] The behavior to preserve still works, compared side by side
- [ ] No sample data or hardcoded secrets remain
- [ ] Wrong input, no network, and two users at once are handled
- [ ] We can see errors, and go back to the previous version

## Files touched
- `prototype/`: reference, do not edit
````
