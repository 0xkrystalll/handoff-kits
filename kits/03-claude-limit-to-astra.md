# Claude hit its limit, continue in Astra

Claude Opus 5.6 stops mid-task. GPT-6.3 Astra picks up the same task at the same step.

## When to use this handoff

- You are close to a Claude usage limit, or already past it, and the task cannot wait.
- The work is half finished and the files on disk do not explain why they look that way.

Run the first prompt while you still have messages left. If you are already cut off, use the rescue steps under it.

## Prompt for the first model

For Claude Opus 5.6, before the limit.

```text
I am about to hit my usage limit. Stop starting new work. Another model will continue this exact task with no access to our conversation.

1. If a file is half edited, either finish that edit or revert it. Say which you did.
2. Write HANDOFF.md in the project root using the template below.
3. Put the single next step first under Open items. Make it concrete enough to start without asking me anything.
4. Record what you tried that did not work, and why, so it is not repeated.
5. Include anything I told you in this chat that is not written in the code: preferences, constraints, things I ruled out.
6. Only list a check as passing if you ran it in this session.

[paste the handoff file template]
```

**Already cut off?** Collect these by hand and paste them under the headings in the template:

1. The original task, as you first wrote it.
2. The output of `git status` and `git diff`, or a list of recently changed files.
3. Claude's last two or three messages, copied from the chat.
4. Under Decisions, add one line: "Rebuilt by hand after the limit. Verify before trusting."

## Handoff file template

````markdown
# HANDOFF: [task in one line]

From: Claude Opus 5.6 (stopped by usage limit)
To: GPT-6.3 Astra
Date: [YYYY-MM-DD HH:MM]
Original request: "[paste the task as the user wrote it]"

## Done
- [Finished step, and how it was verified]
- State of the working tree: [clean, uncommitted changes, or half-finished edit in `file`]

## Decisions
- [Choice]: [reason]
- User preferences from the chat: [list]
- Tried and rejected: [approach], because [what happened]

## Open items
- [ ] **Next step:** [one concrete action, with file and function]
- [ ] Then: [following step]
- [ ] Waiting on the user: [question, or "nothing"]

## Must-pass checks
- [ ] `[command]`: last result: [passed, failed, or not run]
- [ ] [Behavior that defines "finished"]

## Files touched
- `[path]`: [what changed and whether it is complete]
````

## Prompt for the second model

For GPT-6.3 Astra. Give it the project files and HANDOFF.md.

```text
Start by reading HANDOFF.md in full. Another model was working on this and had to stop. You are continuing the same task, not starting over.

Then:
1. Compare the file with the actual state of the project. Tell me about any mismatch before you change anything.
2. Run the must-pass checks once to get a baseline.
3. Summarize in three lines: where things stand, the next step, and anything you need from me. If you need nothing, continue without waiting.
4. Do the item marked "Next step" first, then the rest in order.
5. Respect everything under Decisions. If you believe one is wrong, say so and wait. Do not quietly redo finished work in your own style.
6. Keep HANDOFF.md up to date as you finish items, so I can switch back at any time.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: Add CSV export to the invoices page

From: Claude Opus 5.6 (stopped by usage limit)
To: GPT-6.3 Astra
Date: 2026-05-19 16:40
Original request: "Add a button that exports the filtered invoices as CSV. Excel has to open it without broken accents."

## Done
- `toCsv()` written and covered by unit tests, all passing
- Export button added to the toolbar, not connected yet
- State of the working tree: uncommitted changes, no half-finished edits

## Decisions
- Build the file in the browser: the filtered rows are already loaded
- Start the file with a UTF-8 byte order mark so Excel reads accents
- User preferences from the chat: no new dependencies, button label is "Export"
- Tried and rejected: a data URL download, because long lists were cut off

## Open items
- [ ] **Next step:** in `InvoiceToolbar.tsx`, make `onExport` call `toCsv(filteredRows)` and download it as a Blob
- [ ] Then: disable the button when no rows match
- [ ] Waiting on the user: nothing

## Must-pass checks
- [ ] `npm test`: last result: passed
- [ ] The export contains only filtered rows, in the order on screen
- [ ] "Café Zoë" opens correctly in Excel

## Files touched
- `src/lib/toCsv.ts`: new, complete
- `src/lib/toCsv.test.ts`: new, complete
- `src/invoices/InvoiceToolbar.tsx`: button added, handler is empty
````
