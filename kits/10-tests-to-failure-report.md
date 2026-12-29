# Tests to failure report

Claude Opus 5.6 writes the tests. GPT-6.3 Astra runs them and reports what fails, and why.

## When to use this handoff

- You want the author of the tests and the judge of the results to be different models.
- Failures need sorting: a real bug, a wrong test, or a broken environment.
- Your Astra session can run commands. If it cannot, run them yourself and paste the full output.

## Prompt for the first model

For Claude Opus 5.6, in the project folder.

```text
Write tests for [feature or module]. Another model will run them and report failures, and it will not know what you intended unless you write it down.

1. Derive the cases from the requirements below, not from the current code. If the code disagrees with a requirement, keep the test and let it fail.
2. Cover normal use, boundaries, invalid input, and one or two likely failures of outside services.
3. Name each test after the behavior it protects.
4. Make tests independent: no fixed order, no real network, no dependence on today's date.
5. Do not change production code.

Requirements: [paste them]

Then fill in the template below as HANDOFF.md. Include exact setup commands for a clean machine, and list any test you expect to fail with the reason.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: run tests for [feature]

From: Claude Opus 5.6 (test author)
To: GPT-6.3 Astra (test runner)
Date: [YYYY-MM-DD]

## Done
- Setup from a clean checkout: `[commands]`
- Run everything: `[command]`
- Run one test: `[command]`
- What the tests cover:

| ID | Behavior protected | Test name | Expected now |
|---|---|---|---|
| T1 | [requirement] | `[name]` | [pass or fail, and why] |

## Decisions
- Replaced with fakes: [service]: [reason]
- Not covered on purpose: [area]: [reason]

## Open items
- [ ] Run the suite and report every failure
- [ ] Unclear requirement: [question for the user]

## Must-pass checks
- [ ] The suite runs from a clean checkout with only the commands above
- [ ] Three runs in a row give the same result
- [ ] Every failure is classified: bug, wrong test, or environment

## Files touched
- `[test file]`: [what it covers]
- Production code: not changed
````

## Prompt for the second model

For GPT-6.3 Astra. Give it the project and HANDOFF.md.

```text
Start by reading HANDOFF.md in full. Run the tests it describes and report the result. Do not fix anything.

1. Follow the setup commands exactly. If one fails, record that as an environment failure and say what you did to get past it.
2. Run the suite three times. Note any test whose result changes between runs.
3. For each failure, run that test alone, then report:
   - ID and test name
   - the assertion and actual output, quoted
   - your classification: bug in the code, wrong test, or environment
   - the reason, with the requirement it relates to
4. Report tests that passed although the file expected them to fail.
5. Do not edit, skip, or loosen a test. Do not estimate results. If you could not run something, write "not run".

Write the report to TEST-REPORT.md: a one-line summary with real counts, then bugs first, then wrong tests, then environment problems.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: run tests for discount codes

From: Claude Opus 5.6 (test author)
To: GPT-6.3 Astra (test runner)
Date: 2026-10-05

## Done
- Setup from a clean checkout: `uv sync`
- Run everything: `uv run pytest tests/discounts`
- Run one test: `uv run pytest tests/discounts -k [name]`
- What the tests cover:

| ID | Behavior protected | Test name | Expected now |
|---|---|---|---|
| T1 | 10% code lowers the subtotal | `test_percent_code` | pass |
| T2 | A code works through its last day | `test_valid_on_last_day` | fail, code stops at 00:00 that day |
| T3 | The total never goes below zero | `test_total_floor` | pass |

## Decisions
- Replaced with fakes: the clock: expiry tests need a fixed date
- Not covered on purpose: the admin page for creating codes, handled separately

## Open items
- [ ] Run the suite and report every failure
- [ ] Unclear requirement: can two codes be combined?

## Must-pass checks
- [ ] The suite runs from a clean checkout with only the commands above
- [ ] Three runs in a row give the same result
- [ ] Every failure is classified: bug, wrong test, or environment

## Files touched
- `tests/discounts/test_codes.py`: T1 to T3
- Production code: not changed
````
