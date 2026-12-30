---
description: Shell commands - names and paths, Git Bash, az, slow or large output, temporary files
---

# Mistake Fixes - Shell Commands

## Before using a name: look it up

List what exists before you use a path, branch, build id, config file or constant. A guess costs a failed command, or worse, a search that finds nothing and looks like an answer.

| You need | Look it up with |
|---|---|
| a folder or file | `ls <parent>` or `find <parent> -name '<pattern>'` |
| a tsconfig | `ls <project>/tsconfig*.json` (a library may have `tsconfig.lib.json`, not `tsconfig.app.json`) |
| a PR's branch | `az repos pr show --id <id> --query sourceRefName` |
| a build id | `az pipelines runs list --branch <branch>` |
| an enum member or constant | open the file that declares it |

```bash
# Wrong: assumes the file name
npx tsc -p libs/orders/tsconfig.app.json --noEmit

# Right
ls libs/orders/tsconfig*.json
npx tsc -p libs/orders/tsconfig.lib.json --noEmit
```

## Before passing `<ref>:<path>` in Git Bash: turn off path conversion

Git Bash can turn the argument into a Windows path, and git then fails with `ambiguous argument 'origin\main;...'`. Turn the conversion off for that one command. Do not `export` it: later commands that pass `/c/...` paths to Windows programs would break.

```bash
# Wrong
git show origin/main:.pipelines/ci.yaml

# Right
MSYS_NO_PATHCONV=1 git show origin/main:.pipelines/ci.yaml
```

## Before reading text with `az rest`: send it to a file

On Windows `az` can crash with `UnicodeEncodeError: 'charmap' codec can't encode characters` when a log has non-ASCII text. Setting `PYTHONIOENCODING` does not help, because `az` starts Python in isolated mode, which ignores it.

```bash
# Wrong
PYTHONIOENCODING=utf-8 az rest --method get --url "<log url>" --resource "<resource id>" | grep -i error

# Right
az rest --method get --url "<log url>" --resource "<resource id>" --output-file "<scratchpad>/build.log"
grep -n -i error "<scratchpad>/build.log"
```

## Before running several remote calls: split them

Many in one foreground command run past the timeout. Send independent calls as separate commands, or run them in the background.

## Before printing or searching big files: filter

Output that is too long is cut to a preview, so the part you need may be missing. Filter first, and read big files in parts.

```bash
# Wrong: matches source maps and prints whole minified lines
grep -rn "loadOrders" dist

# Right
grep -rln "loadOrders" dist --exclude='*.map'
sed -n '120,180p' src/orders/orders.service.ts
```

## Before writing a temporary file: use the scratchpad

Write it to the session scratchpad, never to `/tmp` or the project. This includes small lists made only to compare two things.

```bash
# Wrong
ls migrations > /tmp/versions.txt

# Right
ls migrations > "<scratchpad>/versions.txt"
```
