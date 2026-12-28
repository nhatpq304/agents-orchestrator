---
name: review-mistakes
description: Use to review the mistake logs in .ai/mistakes/ and turn them into rules in .claude/rules/mistake-fixes/ - "review the mistakes", "review mistake logs", "create rules from the mistakes". Marks each resolved log as .done.md.
---

# Review mistake logs

Run this from the main session in the start folder. Running it is the user's approval to create and change files in `.claude/rules/mistake-fixes/`, and nothing else.

## 1. Collect

- Review the logs in `$ARGUMENTS` (a project or a file). If none are given, take every open log: `find .ai/mistakes -name '*.md' ! -name '*.done.md'`. Skip ignored projects unless the user names one.
- If there are none, say so and stop.
- Read every file in `.claude/rules/mistake-fixes/`.

## 2. Decide per entry

Group entries with the same cause across all logs, then give each group one outcome:

| Situation | Outcome |
|---|---|
| A rule would have prevented it | add the rule (step 3) |
| A rule in `mistake-fixes/` covers it but did not prevent it | rewrite that rule: clearer, more specific, or with `paths` that match |
| A rule elsewhere already covers it | no copy; report which rule was missed and suggest a change to it |
| It only applies to one project | no rule here; propose one for that project's own `.claude/` |
| A one-off that a rule would not prevent | no rule; note why |
| The cause is unknown or the status is `open` | investigate if a few read-only commands settle it; otherwise leave it unresolved |

Check the claimed cause against the code or config before writing a rule from it. A wrong cause makes a wrong rule.

## 3. Write the rules

- One file per topic, such as `shell-commands.md` or `test-runs.md`, not per log. Add to or update an existing file when the topic fits; create a file only when none does.
- Merge rules that overlap, and correct or remove one that a newer entry proves wrong.
- State what to do, then the reason in a few words. Keep each rule to one or two lines, and leave out the story of the mistake.
- Use the format of the other rule files. Add `paths` only when the rule matters just for certain file types; without it the rule loads every time.
- Follow `no-names.md`: these files are committed, the logs are not.

```markdown
---
description: Running tests - paths, runners, scope
---

# Mistake Fixes - Test Runs

- Run specs from the real path of the project, not the link: path mappings do not resolve through it.
```

## 4. Mark the logs

Add a line under each reviewed entry:

`Resolved: {time} | {rule file, or why no rule is needed}`

Take the time from `date '+%Y-%m-%d %H:%M %z'`.

- When every entry in a log is resolved, rename it from `{name}.md` to `{name}.done.md`. Never overwrite an existing file.
- When any entry is unresolved, keep the name. The next review handles only entries without a `Resolved` line.
- An entry that needs the user's decision (another rule file, a project's `.claude/`) stays unresolved until they decide.

## 5. Report

List the rules added, changed or removed with their files, the logs marked done, the entries still unresolved and why, and the changes that need the user's decision. Do not commit unless asked.
