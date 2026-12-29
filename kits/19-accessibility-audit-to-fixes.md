# Accessibility audit to fixes

GPT-6.3 Astra goes through the interface and notes the barriers. Claude Opus 5.6 removes them.

## When to use this handoff

- People should be able to use your site by keyboard, with a screen reader, or zoomed in.
- An automatic checker gave you a list, and you need to know what matters.
- You want real tasks tested, not only single elements.

Tests by a model do not replace feedback from people who use assistive technology every day.

## Prompt for the first model

For GPT-6.3 Astra. Give it access to the running site, or screenshots plus the HTML.

```text
Audit [site or flow] for accessibility and prepare a handoff for the model that will fix it.

Tasks a visitor must be able to finish: [for example find a class, book it, cancel it]

1. Go through each task by keyboard only. Note where focus is lost, hidden, trapped, or in the wrong order.
2. Check names, roles, and states of controls, headings, form labels, error messages, and changes that appear without a reload.
3. Check contrast, zoom at 200 percent, 320 px width, and reduced motion.
4. Write each barrier from the visitor's side: who is stopped, and at which step.
5. Name the matching WCAG 2.2 criterion if you are sure. Otherwise write "criterion to be checked".
6. Say how each finding was tested. If you only read the code, say so.

Order the findings by how badly they block a task. Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: accessibility fixes for [site or flow]

From: GPT-6.3 Astra (audit)
To: Claude Opus 5.6 (fixes)
Date: [YYYY-MM-DD]
Tested with: [browser, keyboard, screen reader, zoom, or "code only"]

## Done
- Tasks tested: [task]: [finished, blocked at step n]
- Findings:

| ID | Barrier | Who is stopped, and where | Criterion | Tested by |
|---|---|---|---|---|
| A1 | [what] | [who, step] | [number or to be checked] | [method] |

- Already good, keep it: [list]

## Decisions
- Target: [for example WCAG 2.2 AA]
- Order: blockers first, then [order]

## Open items
- [ ] A1: [expected behavior after the fix]
- [ ] Not tested: [combination]

## Must-pass checks
- [ ] Every task can be finished by keyboard alone
- [ ] Focus is always visible and never lost
- [ ] Errors are announced and name the field
- [ ] Nothing is cut off at 200 percent zoom or 320 px

## Files touched
- None yet
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder.

```text
Start by reading HANDOFF.md in full. Fix the barriers so that each listed task can be finished.

Then:
1. Reproduce each finding before you change it. Note those you cannot reproduce.
2. Prefer native HTML elements. Add ARIA only where HTML has no answer, and then implement the full keyboard behavior.
3. Fix shared components at the source, so every page benefits.
4. Do not remove focus outlines, and do not fix contrast by hiding text.
5. After each fix, go through the whole task again, not only the changed element.
6. Run the must-pass checks and say how you tested each one.
7. Update HANDOFF.md. List what a person should still try with a real screen reader.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: accessibility fixes for library book reservations

From: GPT-6.3 Astra (audit)
To: Claude Opus 5.6 (fixes)
Date: 2026-08-04
Tested with: desktop Chrome, keyboard, 200 percent zoom. Screen reader not tested

## Done
- Tasks tested: search for a book: finished. Reserve it: blocked at step 2
- Findings:

| ID | Barrier | Who is stopped, and where | Criterion | Tested by |
|---|---|---|---|---|
| A1 | "Reserve" is a clickable div | keyboard users, step 2 | 2.1.1 | keyboard |
| A2 | Focus stays behind the open dialog | keyboard users, step 3 | 2.4.3 | keyboard |
| A3 | Error is shown by a red border only | people who do not see red, step 4 | 1.4.1 | by eye |

- Already good, keep it: headings, labels in the search form

## Decisions
- Target: WCAG 2.2 AA
- Order: blockers first, then A3

## Open items
- [ ] A1: a real button that works with Enter and Space
- [ ] A2: focus moves into the dialog and returns to "Reserve"
- [ ] A3: a text message next to the field
- [ ] Not tested: phone with a screen reader

## Must-pass checks
- [ ] Every task can be finished by keyboard alone
- [ ] Focus is always visible and never lost
- [ ] Errors are announced and name the field
- [ ] Nothing is cut off at 200 percent zoom or 320 px

## Files touched
- None yet
````
