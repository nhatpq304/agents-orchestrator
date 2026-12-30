---
description: Reports - numbers from a command, background commands finished
---

# Mistake Fixes - Reporting

## Before reporting a number: get it from a command

Counts made by hand from long output are often wrong, and the reader has no way to notice. Count with a command, and check that the parts add up to the total.

```bash
# Wrong: read the output and count by eye
cat logs/*.md

# Right
grep -h '^### ' logs/*.md | wc -l
grep -h '^Resolved:' logs/*.md | wc -l
```

## Before reporting: collect the background commands

Check that every background command has finished and read its output. A report sent while a log is still downloading misses what that log shows.
