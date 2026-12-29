# Database migration to risk review

Claude Opus 5.6 writes the migration. GPT-6.3 Astra looks for ways it could lose data or lock you out.

## When to use this handoff

- A schema or data change will run against a database people are using.
- Undoing it later would be hard or impossible.
- You want the rollback plan questioned before the day itself.

This kit prepares a review. A person still decides when to run the migration, and takes the backup first.

## Prompt for the first model

For Claude Opus 5.6, in the project folder.

```text
Write the migration for [change]. Do not run it against any shared or production database. Another model will review the risk, so also prepare a handoff file.

1. Inspect the current schema and every place in the code that reads or writes the affected columns.
2. Split the change into steps where old and new application code both keep working between steps.
3. For each step, write the forward script, the way back, and what is lost if we go back.
4. Test it on a local copy with realistic volume: forward, back, forward again. Record actual timings and row counts.
5. State what you could not test locally.

Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: risk review of migration [name]

From: Claude Opus 5.6 (migration)
To: GPT-6.3 Astra (risk review)
Date: [YYYY-MM-DD]
Database: [engine and version], largest affected table: [name, row count]

## Done
- Purpose: [one sentence]
- Steps:

| # | Change | Way back | Lost if we go back |
|---|---|---|---|
| 1 | [change] | [script] | [nothing, or what] |

- Local test: forward [result, time], back [result, time], forward again [result, time]

## Decisions
- [Approach] over [alternative]: [reason]
- Point of no return: after step [n]

## Open items
- [ ] Not tested: [volume, traffic, replica, permissions]
- [ ] Needs a person: [backup, time window, announcement]

## Must-pass checks
- [ ] Row counts match before and after
- [ ] The current application version works after every step
- [ ] The way back was run, not only written
- [ ] A backup was restored successfully somewhere else

## Files touched
- `[migration file]`: step [n]
- `[code file]`: reads or writes [column]
````

## Prompt for the second model

For GPT-6.3 Astra. Attach HANDOFF.md, the migration scripts, and the affected code.

```text
Start by reading HANDOFF.md in full, then the scripts. Assume the migration will go wrong and work out how. You are reviewing, not rewriting.

1. For each step, say what happens if it stops halfway, runs twice, or runs while users are writing.
2. Check locks: which statements could block reads or writes on this engine and version, and for how long? If you are unsure, write "verify in the docs for [version]".
3. Compare the scripts with the table. Report any change that is in a script and not in the table.
4. Look for data that does not fit the new rules: nulls, duplicates, overly long values, old formats. Write a read-only query that would find each one.
5. Test the claim in "Point of no return". Is there an earlier one?

Return: blockers, then risks with a way to reduce each, then the queries to run beforehand, then a go or no-go recommendation with your reasons.
```

## Filled-in example

A fictional project with invented numbers, shortened.

````markdown
# HANDOFF: risk review of migration split-customer-name

From: Claude Opus 5.6 (migration)
To: GPT-6.3 Astra (risk review)
Date: 2026-05-06
Database: PostgreSQL 16, largest affected table: customers, 240,000 rows

## Done
- Purpose: store given and family name separately, for invoices
- Steps:

| # | Change | Way back | Lost if we go back |
|---|---|---|---|
| 1 | add two empty columns | drop them | nothing |
| 2 | app writes old and new columns | previous release | nothing |
| 3 | fill old rows in batches | clear the new columns | manual corrections |
| 4 | drop the old column | restore from backup | later edits |

- Local test: forward ok, 38 s. Back to step 1 ok, 4 s. Forward again ok, 37 s

## Decisions
- Batches of 1,000 over one large update: shorter locks
- Point of no return: after step 4

## Open items
- [ ] Not tested: step 3 while users are editing their profile
- [ ] Needs a person: approve how one-word names are split

## Must-pass checks
- [ ] Row counts match before and after
- [ ] The current application version works after every step
- [ ] The way back was run, not only written
- [ ] A backup was restored successfully somewhere else

## Files touched
- `migrations/031_add_names.sql`: step 1
- `jobs/fill_names.py`: step 3
- `billing/invoice.py`: reads the name
````
