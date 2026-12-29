# Incident to postmortem

Claude Opus 5.6 gathers the evidence after an outage. GPT-6.3 Astra writes a postmortem the whole team can use.

## When to use this handoff

- Something broke in production, and it is stable again.
- The facts are spread over logs, commits, and chat messages.
- You want to learn from it without looking for someone to blame.

Restore the service first. This kit is for afterwards.

## Prompt for the first model

For Claude Opus 5.6, with access to the repository and exported logs.

```text
The incident is over: [one sentence]. Collect the facts for a postmortem that another model will write. Investigate only. Do not change code or systems.

1. Build a timeline in one time zone: change, first error, detection, each action, recovery. Give a source for each entry.
2. Work out the cause from evidence. Show the chain from trigger to what users saw. Keep contributing factors separate.
3. Test the explanation: does it account for the start, the end, and who was not affected? If not, say what is unexplained.
4. State the impact with numbers from the logs. If you cannot measure it, write "unknown".
5. Note what limited the damage and what slowed the response.
6. Refer to roles, not names. Remove customer data and secrets.

Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: postmortem for [incident]

From: Claude Opus 5.6 (evidence)
To: GPT-6.3 Astra (postmortem)
Date: [YYYY-MM-DD]
Status: [resolved, or workaround in place]

## Done
- Timeline ([time zone]):

| Time | Event | Source |
|---|---|---|
| [HH:MM] | [event] | [log, commit, message] |

- Cause: [trigger], then [effect], then [what users saw]
- Evidence for the cause: [log line, test, diff]
- Impact: [who, what, how long, or unknown]

## Decisions
- Contributing factors: [list]
- Ruled out: [explanation]: [evidence]
- What helped: [list]

## Open items
- [ ] Unexplained: [observation]
- [ ] Possible action: [action], prevents [what]
- [ ] Workaround to remove: [what, by when]

## Must-pass checks
- [ ] Every timeline entry has a source
- [ ] The cause explains the start, the end, and the scope
- [ ] No names, customer data, or secrets
- [ ] Every action has an owner and a date

## Files touched
- None. Files that played a part: `[path]`
````

## Prompt for the second model

For GPT-6.3 Astra. Attach HANDOFF.md.

```text
Start by reading HANDOFF.md in full. Write a postmortem for the whole company, including people who do not write code.

1. Begin with a summary of at most five sentences: what happened, who was affected, how long, why, and what changes now.
2. Tell the timeline briefly and keep the times exact.
3. Explain the cause in plain language first, then in technical detail.
4. Describe decisions as they looked at the time, with what people knew then. Assign no blame.
5. Keep unknowns visible. Do not smooth over what is listed as "Unexplained".
6. Propose at most five actions. Prefer ones that prevent the problem or reveal it sooner over "be more careful". Leave owner and date blank for us.
7. Use no fact or number that is not in the file.

Then write a separate customer version of up to 120 words, without internal details.
```

## Filled-in example

A fictional project with invented numbers, shortened.

````markdown
# HANDOFF: postmortem for failed ticket orders

From: Claude Opus 5.6 (evidence)
To: GPT-6.3 Astra (postmortem)
Date: 2026-11-24
Status: resolved

## Done
- Timeline (UTC):

| Time | Event | Source |
|---|---|---|
| 14:02 | release with a new order form | deploy log |
| 14:05 | first "invalid date" error | API log |
| 14:41 | support reports complaints | team chat |
| 14:52 | previous release restored | deploy log |
| 14:54 | last error | API log |

- Cause: the form sent dates as day/month, the API read month/day, orders for the 13th or later failed
- Evidence for the cause: every failed request has a day above 12
- Impact: 63 failed orders in 49 minutes

## Decisions
- Contributing factors: tests only used the 1st of a month, no alert on failed orders
- Ruled out: the payment provider, no errors on its side
- What helped: going back took two minutes

## Open items
- [ ] Unexplained: some orders for days 1 to 12 may have the wrong date
- [ ] Possible action: alert on failed orders, reveals this sooner
- [ ] Workaround to remove: none

## Must-pass checks
- [ ] Every timeline entry has a source
- [ ] The cause explains the start, the end, and the scope
- [ ] No names, customer data, or secrets
- [ ] Every action has an owner and a date

## Files touched
- None. Files that played a part: `web/order-form.ts`, `api/orders.py`
````
