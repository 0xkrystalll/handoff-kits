# Refactor to behavior check

Claude Opus 5.6 restructures the code. GPT-6.3 Astra looks for anything that now behaves differently.

## When to use this handoff

- The refactor is meant to change structure only, with no visible difference.
- Test coverage is thin, so passing tests alone do not settle it.
- You want a reviewer whose only question is "does this still do the same thing?"

## Prompt for the first model

For Claude Opus 5.6. Send it before the refactor starts, because the baseline has to come first.

```text
Refactor [module or folder] so that [goal of the refactor]. Behavior must not change. Another model will check that afterwards.

Before you edit:
1. List the observable behavior of this code: return values, errors thrown, side effects, order of calls, log lines, default values, and odd cases that callers may rely on.
2. Run the existing tests and record the result. Where a behavior has no test, add one that captures what the code does today, even if it looks wrong.

While you edit:
3. Work in small steps and run the tests after each one.
4. If you find a bug, do not fix it here. Record it under Open items.

When finished, fill in the template below as HANDOFF.md, and save the old and new versions of each changed file as BEFORE and AFTER so the reviewer can compare them.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: behavior check after refactoring [module]

From: Claude Opus 5.6 (refactor)
To: GPT-6.3 Astra (behavior check)
Date: [YYYY-MM-DD]
Purpose of the refactor: [one sentence]

## Done
- [Structural change]: [from, to]
- Baseline before the refactor: `[command]`: [result]
- After the refactor: `[command]`: [result]

## Decisions
- Behavior that must stay the same:
  - B1: [input or situation] gives [result]
  - B2: [error case] gives [exact error]
- Odd behavior kept on purpose: [description]

## Open items
- [ ] Bug found, not fixed: [description, location]
- [ ] Not covered by a test: [behavior]

## Must-pass checks
- [ ] Each behavior B1 to B[n] is the same before and after
- [ ] Public names, parameters, and defaults are unchanged
- [ ] No test was edited to make it pass

## Files touched
- `[old path]` is now `[new path]`: [what moved]
````

## Prompt for the second model

For GPT-6.3 Astra. Attach HANDOFF.md and the before and after files.

```text
Start by reading HANDOFF.md in full. A refactor was done that should not change behavior. Try to prove that it did.

1. For each behavior in the list, trace the old code and the new code with the same input. Say whether the result is identical, and quote the lines you relied on.
2. Then look for behavior missing from the list. Check: default values, null and empty input, error types and messages, order of side effects, async timing, rounding, mutation of arguments, and anything exported.
3. Look at the test changes. Flag any test that was loosened, removed, or rewritten.
4. For each difference, give one concrete input that shows it: old result, new result.
5. Ignore style. Do not suggest further refactoring.

Close with one of these verdicts: "No difference found", "Differences found", or "Cannot decide without running it". For the last one, list the exact inputs I should run on both versions.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: behavior check after refactoring price formatting

From: Claude Opus 5.6 (refactor)
To: GPT-6.3 Astra (behavior check)
Date: 2026-08-13
Purpose of the refactor: replace three copies of the price formatter with one

## Done
- `formatPrice` in cart, checkout, and email merged into `lib/price.ts`
- Baseline before the refactor: `npm test`: passed, after adding tests for B2 and B3
- After the refactor: `npm test`: passed

## Decisions
- Behavior that must stay the same:
  - B1: `1999, "USD"` gives "$19.99"
  - B2: `null` gives an empty string in the cart and "Free" in checkout
  - B3: an unknown currency code throws `RangeError`
- Odd behavior kept on purpose: the email version drops ".00" from whole amounts

## Open items
- [ ] Bug found, not fixed: yen amounts are divided by 100 in `lib/price.ts`, as before
- [ ] Not covered by a test: negative amounts for refunds

## Must-pass checks
- [ ] Behaviors B1 to B3 are the same before and after
- [ ] Callers in cart, checkout, and email pass the right options
- [ ] No test was edited to make it pass

## Files touched
- `cart/format.ts`, `checkout/format.ts`, `email/format.ts`: removed
- `lib/price.ts`: new shared formatter
- `lib/price.test.ts`: new
````
