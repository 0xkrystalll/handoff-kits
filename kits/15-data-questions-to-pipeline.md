# Data exploration to pipeline

GPT-6.3 Astra explores a dataset and settles the rules. Claude Opus 5.6 turns them into a script you can rerun.

## When to use this handoff

- You cleaned up a spreadsheet in a chat and now need the same result every week.
- The hard part is the rules: which rows count, what a blank means, how duplicates are handled.
- You want numbers to compare against, so the script can be proven right.

## Prompt for the first model

For GPT-6.3 Astra, at the end of the exploration.

```text
We explored this data and agreed on how to treat it. Write a handoff file so another model can rebuild the result as a script.

1. Describe each input: file name, how it is produced, columns with type and meaning, and row count.
2. Write each cleaning rule as one testable sentence, in the order it is applied. Say how many rows it affected in our sample.
3. Define every metric with its exact formula, including what is excluded.
4. Give control totals from our sample that the script must reproduce. Only include numbers you computed in this session, not estimates.
5. List oddities you saw and did not resolve.
6. Do not include personal data. Use invented rows where an example is needed.

Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: rebuild [report] as a script

From: GPT-6.3 Astra (exploration)
To: Claude Opus 5.6 (pipeline)
Date: [YYYY-MM-DD]
Question the report answers: [one sentence]

## Done
- Input: `[file]`: [source, encoding, separator, row count]

| Column | Type | Meaning | Blank means |
|---|---|---|---|
| [name] | [type] | [meaning] | [meaning of blank] |

- Control totals for the sample: [metric = value]

## Decisions
- Rule 1: [condition and action], [n] rows in the sample
- Rule 2: [condition and action], [n] rows in the sample
- [Metric] = [formula], excluding [what]

## Open items
- [ ] Unresolved oddity: [description, example row with invented values]
- [ ] Output: [format, location, schedule]

## Must-pass checks
- [ ] The script reproduces every control total on the sample
- [ ] Running it twice gives the same output
- [ ] A missing column or empty file stops it with a clear message
- [ ] The original input is never changed

## Files touched
- `[sample file]`: input, read only
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder, with the sample file.

```text
Start by reading HANDOFF.md in full. Build a script that produces the report from the input files.

Then:
1. Load the sample and compare it with the column table. Stop if they do not match and show me the difference.
2. Write one function per rule, in the given order, and log how many rows each one affects. Compare with the counts in the file.
3. Write a test for each rule with a few invented rows, and one test for the control totals.
4. If a control total does not match, find the rule that causes it. Do not adjust the numbers to make it fit.
5. Validate the input before processing, and write the output to a new file.
6. Ask me about the unresolved oddities. Until I answer, log those rows and leave them unchanged.
7. Run the must-pass checks and update HANDOFF.md with the command for the next run.
```

## Filled-in example

A fictional project with invented numbers, shortened.

````markdown
# HANDOFF: rebuild the weekly returns report as a script

From: GPT-6.3 Astra (exploration)
To: Claude Opus 5.6 (pipeline)
Date: 2026-04-20
Question the report answers: which products are returned most, and why

## Done
- Input: `returns.csv`: shop export, UTF-8, semicolons, 412 rows

| Column | Type | Meaning | Blank means |
|---|---|---|---|
| order_id | text | order number | never blank |
| reason | text | chosen by the customer | not asked, older orders |
| qty | integer | items returned | 1 |

- Control totals for the sample: valid rows = 397, items returned = 431

## Decisions
- Rule 1: drop rows where order_id starts with "TEST", 9 rows in the sample
- Rule 2: same order_id and product twice, keep the later one, 6 rows in the sample
- Return share = items returned / items sold, excluding gift cards

## Open items
- [ ] Unresolved oddity: some quantities are negative, for example order "A-100", qty -1
- [ ] Output: `out/returns-[date].csv`, every Monday

## Must-pass checks
- [ ] The script reproduces every control total on the sample
- [ ] Running it twice gives the same output
- [ ] A missing column or empty file stops it with a clear message
- [ ] The original input is never changed

## Files touched
- `returns.csv`: input, read only
````
