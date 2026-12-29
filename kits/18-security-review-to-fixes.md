# Security review to fixes

GPT-6.3 Astra reviews your code for weaknesses. Claude Opus 5.6 confirms and fixes them.

## When to use this handoff

- It is your own code, or you have permission to review it.
- You are about to launch, or you just added login, payments, uploads, or an admin area.
- You want findings confirmed before anyone spends time on them.

This does not replace a professional audit where one is required.

## Prompt for the first model

For GPT-6.3 Astra. Give it the relevant code.

```text
Review this code for security problems. It is our own project and we want to fix what you find.

Scope: [folders or features]
Who uses it: [visitors, customers, staff, admins]
What must be protected: [data and actions]

1. List the places where outside input enters, and what each user role may do.
2. For each entry point, check: who is allowed, how input is validated, what reaches the database, files, or other services, and what is shown back.
3. Report only problems you can point to in the code. Give the file, the function, and the path from input to effect.
4. Rate each as high, medium, or low, with one sentence on the realistic impact for this project.
5. Say how confident you are, and what would confirm it on a local copy.
6. If you find a secret in the code, name its location and type. Never repeat the value.

Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: security fixes for [project or feature]

From: GPT-6.3 Astra (review)
To: Claude Opus 5.6 (fixes)
Date: [YYYY-MM-DD]
Scope: [what was reviewed, commit]

## Done
- Entry points reviewed: [list]
- Findings:

### S1: [title]
- Severity: [high, medium, low]. Confidence: [high, medium, low]
- Where: `[file: function]`
- Path: [input] reaches [effect] because [missing check]
- Impact here: [one sentence]
- Confirm locally by: [test]

## Decisions
- Accepted risk: [item]: [reason, who accepted it]
- Order of work: [IDs]

## Open items
- [ ] S1: confirm, fix, test
- [ ] Not reviewed: [areas]
- [ ] Needs a person: [rotate a key, inform someone, check logs]

## Must-pass checks
- [ ] Each fixed finding has a test that failed before the fix
- [ ] The same mistake was searched for in the rest of the code
- [ ] Normal use still works for every role
- [ ] No secrets in code, logs, or this file

## Files touched
- None yet
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder, against a local copy only.

```text
Start by reading HANDOFF.md in full. It lists possible security problems in our own project. Confirm and fix them. Work on the local copy only.

For each finding, in the given order:
1. Read the code and decide: confirmed, not a problem, or cannot tell. Explain in one or two sentences.
2. If it is confirmed, write a test that shows the missing protection.
3. Fix the cause in the place where it protects every caller, not only the reported one.
4. Search for the same pattern elsewhere and list what you find.
5. Check that allowed users can still do their work.

Then run the must-pass checks. In HANDOFF.md, record the verdict for each ID. List separately what a person has to do, such as replacing a key. Keep the file out of public places until the fixes are live.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: security fixes for the club member portal

From: GPT-6.3 Astra (review)
To: Claude Opus 5.6 (fixes)
Date: 2026-07-21
Scope: `portal/`, commit 91d0a7e

## Done
- Entry points reviewed: login, profile, invoice download, photo upload
- Findings:

### S1: Members can open other members' invoices
- Severity: high. Confidence: high
- Where: `portal/invoices.py: download`
- Path: the invoice number from the URL is loaded without checking its owner
- Impact here: names, addresses, and amounts are visible to any member
- Confirm locally by: two test accounts, one asks for the other's invoice

### S2: Uploads are checked by file name only
- Severity: medium. Confidence: medium
- Where: `portal/photos.py: save`
- Path: any content is stored if the name ends in .jpg
- Impact here: unexpected files on the server
- Confirm locally by: uploading a text file named "a.jpg"

## Decisions
- Accepted risk: member names are visible to other members, agreed by the board
- Order of work: S1, S2

## Open items
- [ ] S1: confirm, fix, test
- [ ] S2: confirm, fix, test
- [ ] Not reviewed: the newsletter tool
- [ ] Needs a person: check download logs for S1

## Must-pass checks
- [ ] Each fixed finding has a test that failed before the fix
- [ ] The same mistake was searched for in the rest of the code
- [ ] Normal use still works for every role
- [ ] No secrets in code, logs, or this file

## Files touched
- None yet
````
