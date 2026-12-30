---
description: Investigation and remote state - read-only briefs, version numbers, tickets and PRs
---

# Mistake Fixes - Investigation

## Before using git in a read-only task: no fetch

Do not run `git fetch` in a read-only task, not even with `--dry-run`: it still contacts the remote. Use the refs that are there and say how old they are.

```bash
# Wrong
git -C <repo> fetch --dry-run

# Right
git -C <repo> log -1 --format='%h %cd' origin/main
```

In the report: "Checked against `origin/main` as last fetched, latest commit 2026-01-15. Newer branches may exist."

## Before picking a version number: search every branch

Search every local and remote-tracking branch, for every number from the current one up. If you search only for the number you want, you miss an open branch that has already taken the one before it.

Example: the current migration is 1.4.0 and you want 1.4.2. Search for all of 1.4.x:

```bash
# Wrong
git log --all --oneline -- '*1.4.2*'

# Right: lists each match with its branch
git for-each-ref --format='%(refname:short)' refs/heads refs/remotes | while read -r ref; do
  git ls-tree -r --name-only "$ref" | grep -E '1\.4\.[0-9]+' | sed "s|^|$ref: |"
done
```

Report near matches too: "1.4.2 is free, but 1.4.1 is on the open branch `story/1234-export-report`."

## Before updating a ticket or PR: read it in a separate command

Someone may have changed a ticket or PR since you last read it. Read its state in one command, look at the result, and write in the next one. In a combined command the write runs whatever the read shows.

```bash
# Wrong
az boards work-item show --id 1234 && az boards work-item update --id 1234 --state Review

# Right: the update is a separate command, sent after you have read this
az boards work-item show --id 1234 --query 'fields."System.State"'
```

If the state is not what you expected, stop and report it instead of writing.
