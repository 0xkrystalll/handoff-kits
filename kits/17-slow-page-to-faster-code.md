# Slow page to faster code

GPT-6.3 Astra reads the profile and finds where time goes. Claude Opus 5.6 fixes it and measures again.

## When to use this handoff

- A page or endpoint feels slow and you have a trace, a profile, or screenshots of one.
- You want changes driven by measurements, not by guesses.
- You need the same measurement before and after, or the result means nothing.

## Prompt for the first model

For GPT-6.3 Astra. Attach the trace, profile, or screenshots, and say how they were recorded.

```text
Something is slow: [page or endpoint, and what the user waits for]. I attached measurements. Work out where the time goes and prepare a handoff for the model that will change the code.

How it was measured: [tool, device, network, cold or warm cache, number of runs]

1. Give the total time and split it into the largest parts. Quote values from the attached material only.
2. Rank the parts by how much time could be saved at most.
3. For the top three, separate what the data shows from what you suspect.
4. Say which attractive optimizations would not matter here, and why.
5. Write a measurement procedure exact enough to repeat, and set a target with me.
6. If the material is not enough to decide, say which recording you need. Do not guess.

Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: speed up [page or endpoint]

From: GPT-6.3 Astra (analysis)
To: Claude Opus 5.6 (fix)
Date: [YYYY-MM-DD]
Target: [metric] under [value], measured as described below

## Done
- How to measure: [tool, device, network, cache state, runs, which value to report]
- Baseline: [metric = value]
- Where the time goes:

| Part | Time | What the data shows |
|---|---|---|
| [part] | [value] | [observation] |

## Decisions
- Start with: [part], because [reason]
- Not worth doing here: [optimization]: [reason]
- Must not get worse: [metric or behavior]

## Open items
- [ ] Suspected cause 1: [hypothesis, how to confirm]
- [ ] Suspected cause 2: [hypothesis, how to confirm]
- [ ] Missing measurement: [what]

## Must-pass checks
- [ ] Before and after use the same procedure
- [ ] The target is met, or the remaining gap is explained
- [ ] Behavior is unchanged: `[test command]`
- [ ] Each change is kept only if it helped

## Files touched
- None yet. Likely area: `[path]`
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder.

```text
Start by reading HANDOFF.md in full. Make this faster without changing what it does.

Then:
1. Repeat the baseline with the given procedure. If your number is far from the one in the file, tell me before going further.
2. Confirm suspected cause 1 before you fix it. If it is wrong, record that and go to the next one.
3. Make one change at a time and measure after each. Keep a small log: change, before, after.
4. Undo any change that does not help. Extra complexity needs a measured gain.
5. Do not hide slowness behind a spinner or a cache unless the file allows it.
6. Run the must-pass checks. Report real numbers with the number of runs, and say where the result varies.
7. Update HANDOFF.md with the log and what limits the speed now.
```

## Filled-in example

A fictional project with invented numbers, shortened.

````markdown
# HANDOFF: speed up the product list

From: GPT-6.3 Astra (analysis)
To: Claude Opus 5.6 (fix)
Date: 2026-06-15
Target: list visible in under 1.5 s, measured as described below

## Done
- How to measure: browser performance panel, "Fast 4G", empty cache, 5 runs, report the median
- Baseline: list visible = 3.4 s
- Where the time goes:

| Part | Time | What the data shows |
|---|---|---|
| API response | 1.7 s | one request, waiting on the server |
| Images | 0.9 s | 48 images start before the list is shown |
| Script | 0.4 s | one long task |

## Decisions
- Start with: the API response, because it is the largest part
- Not worth doing here: smaller icons, they take almost no time
- Must not get worse: sort order, and prices always up to date

## Open items
- [ ] Suspected cause 1: one stock query per product. Confirm in the query log
- [ ] Suspected cause 2: images below the fold load right away. Confirm in the network panel
- [ ] Missing measurement: server time without the network

## Must-pass checks
- [ ] Before and after use the same procedure
- [ ] The target is met, or the remaining gap is explained
- [ ] Behavior is unchanged: `npm test`
- [ ] Each change is kept only if it helped

## Files touched
- None yet. Likely area: `api/products`, `web/ProductList`
````
