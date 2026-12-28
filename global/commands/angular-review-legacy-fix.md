---
description: Reviews legacy Angular (16 and below) code and fixes the violations on changed lines. Use once when an Angular code task is finished.
argument-hint: "[path]"
---

Run the `angular-review-legacy` skill on $ARGUMENTS (or all files modified in the current session if no path is given).

Then, without asking for confirmation, fix the violations on lines added or changed in this task, including everything in new files. List violations in untouched code of the same files without fixing them, unless the user asked to fix the whole file.

End with a brief summary: what was fixed, and what was only listed.
