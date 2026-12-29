# Astra hit its limit, continue in Claude

GPT-6.3 Astra stops mid-task. Claude Opus 5.6 picks up the same task at the same step.

## When to use this handoff

- You are close to an Astra usage limit, or already past it, and want to keep going.
- Part of the work lives only in the chat: snippets, uploaded files, or decisions that never reached the project folder.

The second point is the usual trap in this direction. This kit makes Astra list everything that has to leave the chat.

## Prompt for the first model

For GPT-6.3 Astra, before the limit.

```text
I am about to hit my usage limit. Do not start anything new. Another model will continue this task and it cannot see this conversation or any file I uploaded here.

Write HANDOFF.md using the template below.
1. Start with my original request, quoted.
2. List every piece of work that exists only in this chat, such as code, text, or generated files. Include short pieces in full. For long ones, name the file I need to download or save.
3. For each file, say whether it is the final version or a draft.
4. Put one concrete next step first under Open items.
5. Note what you tried that failed and what I ruled out.
6. Do not describe anything as tested unless it was run. Say "not run" where that is true.

[paste the handoff file template]
```

**Already cut off?** Save the last version of every code block into the project yourself, paste your original request at the top of the template, copy Astra's final messages under Done, and mark the file "Rebuilt by hand, verify first".

## Handoff file template

````markdown
# HANDOFF: [task in one line]

From: GPT-6.3 Astra (stopped by usage limit)
To: Claude Opus 5.6
Date: [YYYY-MM-DD HH:MM]
Original request: "[paste the task as the user wrote it]"

## Done
- [Finished step, and whether it was run]
- Moved out of the chat:
  - `[path]`: [final or draft]
- Still only in the chat: [list, or "nothing"]

## Decisions
- [Choice]: [reason]
- Ruled out by the user: [option]
- Tried and failed: [approach], because [what happened]

## Open items
- [ ] **Next step:** [one concrete action]
- [ ] Then: [following step]
- [ ] Unverified assumption: [what needs checking in the real project]

## Must-pass checks
- [ ] `[command]`: [passed, failed, or not run]
- [ ] [Behavior that defines "finished"]

## Files touched
- `[path]`: [new, edited, or needs to be created from the chat]
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder.

```text
Start by reading HANDOFF.md in full. Another model worked on this task in a chat you cannot see and had to stop. Continue from where it left off.

Then:
1. Check that every file listed under "Files touched" exists and matches its description. If something is still only in the old chat, ask me for it now, in one message.
2. Look at how the surrounding project does things. The code came from a chat and may not match local conventions, imports, or versions.
3. Run the must-pass checks and note which ones already fail.
4. Test each "Unverified assumption" before building on it.
5. Do the "Next step", then continue in order.
6. Keep the decisions as they are. If one conflicts with the real codebase, explain the conflict and suggest one alternative.
7. Update HANDOFF.md when you stop.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: Send a weekly digest email from the notes app

From: GPT-6.3 Astra (stopped by usage limit)
To: Claude Opus 5.6
Date: 2026-06-02 11:15
Original request: "Every Monday at 8, email each user the notes they edited last week. Skip people who edited nothing."

## Done
- Query for last week's edited notes, not run against the real database
- Email layout written and approved by the user in the chat
- Moved out of the chat:
  - `digest/query.sql`: draft
  - `digest/email.html`: final
- Still only in the chat: nothing

## Decisions
- "Last week" means Monday 00:00 to Sunday 23:59 in the user's own time zone
- Ruled out by the user: a "you edited nothing" email
- Tried and failed: one query for all users, because time zones differ per user

## Open items
- [ ] **Next step:** run `digest/query.sql` on the dev database and fix column names if needed
- [ ] Then: write the Monday job that calls it and sends the email
- [ ] Unverified assumption: `users.timezone` holds names such as "Europe/Paris"

## Must-pass checks
- [ ] `pytest digest/`: not run, no tests exist yet
- [ ] A user with no edits gets no email
- [ ] Running the job twice on one Monday sends one email

## Files touched
- `digest/query.sql`: new
- `digest/email.html`: new
````
