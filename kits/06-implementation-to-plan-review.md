# Implementation to plan review

Claude Opus 5.6 implements. GPT-6.3 Astra compares the result with the plan, line by line.

## When to use this handoff

- There was a written plan or spec, and you want to know if the result matches it.
- You want missing pieces and quiet extras found before you merge.
- The reviewer may only see a diff and screenshots, not a running project.

This pairs well with "Plan to implementation", but any written plan will do.

## Prompt for the first model

For Claude Opus 5.6, when the implementation is finished.

```text
The implementation is finished. Another model will review it against the plan. Prepare the handoff file.

1. Copy the plan's requirements into the table under Done, one row each, in the plan's own words. Do not merge or rephrase them.
2. For each one, give the status (done, partial, or not done) and the evidence: file and function, test name, or command output.
3. List every deviation from the plan under Decisions, with the reason. Include small ones.
4. List anything you added that the plan did not ask for.
5. Save the full diff as REVIEW.diff next to the handoff file.
6. Run the checks now and paste the final lines of real output. If something fails, leave it in.

Use the template below and save it as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: review [feature] against the plan

From: Claude Opus 5.6 (implementation)
To: GPT-6.3 Astra (review)
Date: [YYYY-MM-DD]
Plan: [file name, or paste it at the end]
Diff: REVIEW.diff

## Done

| # | Requirement from the plan | Status | Evidence |
|---|---|---|---|
| 1 | [exact wording] | [done, partial, not done] | [file, test, output] |

## Decisions
- Deviation: [what differs] because [reason]
- Added beyond the plan: [item, or "nothing"]

## Open items
- [ ] [Partial or missing requirement and what is left]
- [ ] Reviewer, please look closely at: [riskiest part]

## Must-pass checks
- [ ] Every requirement has evidence the reviewer can confirm
- [ ] `[command]`: [final line of output]
- [ ] No change in the diff is left unexplained

## Files touched
- `[path]`: [purpose of the change, requirement number]
````

## Prompt for the second model

For GPT-6.3 Astra. Attach HANDOFF.md, the plan, and REVIEW.diff.

```text
Start by reading HANDOFF.md in full, then the plan, then the diff. You are checking whether the result matches the plan. You are not redesigning it.

1. Go through the requirements one at a time. Find the code in the diff that satisfies each one and give your own verdict: met, partly met, not met, or cannot tell from what I have. Do not copy the status from the table.
2. Look for requirements in the plan that are missing from the table.
3. Judge each deviation: acceptable, or does it break the intent of the plan?
4. List changes in the diff that no requirement explains.
5. For anything you cannot confirm from the diff, name the exact check I should run.

Return a table of verdicts, then a short list of must-fix items, then optional suggestions kept clearly apart. If everything matches, say so plainly and do not invent problems.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: review password reset against the plan

From: Claude Opus 5.6 (implementation)
To: GPT-6.3 Astra (review)
Date: 2026-03-26
Plan: docs/password-reset.md
Diff: REVIEW.diff

## Done

| # | Requirement from the plan | Status | Evidence |
|---|---|---|---|
| 1 | Reset links expire after 30 minutes | done | `tokens.py`, `test_expired_link` |
| 2 | A link works once | done | `test_link_reuse` |
| 3 | Same message whether or not the email exists | done | `views.py: request_reset` |
| 4 | Sign out other sessions after a reset | partial | web only, mobile sessions stay active |

## Decisions
- Deviation: tokens are stored hashed. The plan did not say how to store them.
- Added beyond the plan: nothing

## Open items
- [ ] Requirement 4: mobile sessions use a separate table and need the same step
- [ ] Reviewer, please look closely at: response timing in `request_reset`

## Must-pass checks
- [ ] Every requirement has evidence the reviewer can confirm
- [ ] `pytest accounts/`: all passed
- [ ] No change in the diff is left unexplained

## Files touched
- `accounts/tokens.py`: create and check tokens (1, 2)
- `accounts/views.py`: request and confirm pages (3, 4)
- `accounts/tests/test_reset.py`: new tests (1, 2, 3)
````
