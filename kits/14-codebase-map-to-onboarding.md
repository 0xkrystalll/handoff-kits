# Codebase map to onboarding guide

Claude Opus 5.6 maps an unfamiliar repository. GPT-6.3 Astra turns the map into a guide for newcomers.

## When to use this handoff

- You inherited a project, or someone new joins next week.
- The README is outdated and the real knowledge is in the code.
- You want the guide to be based on facts from the repository, with sources.

## Prompt for the first model

For Claude Opus 5.6, in the repository.

```text
Map this repository for someone who will write an onboarding guide and cannot open the code. Do not change any file except HANDOFF.md.

1. Get the project running from a clean checkout. Write down each command that worked and each problem you hit.
2. Describe the main parts: what each one is responsible for and which folder it lives in.
3. Follow one typical request or user action through the code, from start to finish. Name the file at each step.
4. List words this project uses in its own way, with their meaning here.
5. List surprises: things that look wrong but are intended, and things that look fine but break easily.
6. Give a file path for every claim. If you are inferring something, write "inferred".
7. Leave out secret values. Name the variable only.

Fill in the template below and save it as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: onboarding guide for [repository]

From: Claude Opus 5.6 (map)
To: GPT-6.3 Astra (guide)
Date: [YYYY-MM-DD]
Commit: [hash]
Reader of the guide: [role, experience, what they do in week one]

## Done
- What the project does: [one sentence]
- Setup that worked: `[commands in order]`
- Main parts:
  - [part]: [responsibility] (`[path]`)
- One action, start to finish: [step (`path`), step (`path`)]
- Local vocabulary: [word]: [meaning here]

## Decisions
- Intended, though it looks odd: [thing]: [reason and source]
- Leave out of the guide: [topic]

## Open items
- [ ] Inferred, needs a human to confirm: [claim]
- [ ] Setup problem: [description and workaround]

## Must-pass checks
- [ ] Setup steps work on a clean machine
- [ ] Every path in the guide exists at the commit above
- [ ] No secrets or internal addresses

## Files touched
- `HANDOFF.md` only
````

## Prompt for the second model

For GPT-6.3 Astra. Attach HANDOFF.md.

```text
Start by reading HANDOFF.md in full. It is a map of a repository you cannot see. Write an onboarding guide for the reader described at the top.

1. Order the guide by what the reader needs first: get it running, make one small change, then understand the larger picture.
2. Use only facts from the file. Where something is missing, write "Ask the team: [question]" and do not fill the gap.
3. Keep items marked "inferred" out of the text until I confirm them. List them for me separately.
4. Explain a local word the first time it appears.
5. Suggest a first task that is small and safe, and touches the path described under "One action, start to finish".
6. Keep commands and paths exactly as written.

Return the guide as ONBOARDING.md, then the list of questions for the team.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: onboarding guide for parcel-desk

From: Claude Opus 5.6 (map)
To: GPT-6.3 Astra (guide)
Date: 2026-03-09
Commit: 4be91c2
Reader of the guide: backend developer, new to the team, fixes small bugs in week one

## Done
- What the project does: tracks parcels between a warehouse and pickup points
- Setup that worked: `cp .env.example .env`, `docker compose up -d`, `make seed`, `make dev`
- Main parts:
  - API: receives scans and answers status requests (`api/`)
  - Worker: sends text messages (`worker/`)
- One action, start to finish: scan arrives (`api/scan.go`), status saved (`store/parcel.go`), message queued (`queue/push.go`), text sent (`worker/sms.go`)
- Local vocabulary: "bounce": a parcel returned to the warehouse, not a failed message

## Decisions
- Intended, though it looks odd: scans are accepted twice, because scanners resend (`docs/scanners.md`)
- Leave out of the guide: the old PHP admin, it is being removed

## Open items
- [ ] Inferred, needs a human to confirm: the worker runs as a single copy
- [ ] Setup problem: `make seed` fails if the database is still starting, wait and run it again

## Must-pass checks
- [ ] Setup steps work on a clean machine
- [ ] Every path in the guide exists at the commit above
- [ ] No secrets or internal addresses

## Files touched
- `HANDOFF.md` only
````
