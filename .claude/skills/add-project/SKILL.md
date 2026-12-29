---
name: add-project
description: Use when adding a project to this repo - "add project X", "set up config for a new project", "link this folder". Links the real folder into projects/, registers it, and creates its Claude config (CLAUDE.md, .claude/).
---

# Add a project

Run this from the main session in the start folder. Never overwrite an existing link or config file: report it and fill only what is missing.

## 1. Settle the inputs

- **Folder:** the absolute path of the real project. If it does not exist, ask whether to clone it (from which URL) or create it.
- **Name:** the folder's own name. The edit hook expects the project to sit next to the start folder under that name. If it sits elsewhere, tell the user the hook also needs its full path.
- **Status:** active, or linked but ignored unless named. Ask if the user did not say.

Step 3 widens which folders Claude may edit. Show the user the folder and the files that will change, and get a yes before continuing.

## 2. Create the link

Use a junction: it needs no admin rights. From the start folder:

```bash
mkdir -p projects
powershell -NoProfile -Command "New-Item -ItemType Junction -Path 'projects\<name>' -Target '<absolute Windows path>'"
ls projects/<name>/
```

The listing must show the project's files. To undo, run `cmd //c rmdir 'projects\<name>'` (Git Bash's own `rmdir` fails on a junction). Never delete a link recursively: that can delete the real project.

## 3. Register it in this repo

| File | Change |
|---|---|
| `.claude/linked-projects.local.json` | add the name to the JSON array; create the file if it is missing |
| `.claude/settings.local.json` | add the absolute path to `permissions.additionalDirectories` |
| `CLAUDE.local.md` | active: name it as the active project, with a one-line description. Otherwise: add it to the ignored list. Create the file if it is missing |

## 4. Create the project's config

Give this step to `software-architect`, with the project name and everything below. Allow it to edit config files only: no source code, no commit.

1. **Look first.** Read the README, build files, CI and folder layout. Note any existing `CLAUDE.md`, `AGENTS.md`, `.claude/` and `.ai/`.
2. **`CLAUDE.md` in the project root:** what the project is, its repo shape (single app, monorepo, submodules), stack, commands (install, run, build, test, single test, lint) and architecture. Take every command from a build file, and leave out what cannot be confirmed.
3. **`.claude/CLAUDE.md`, Angular projects only:** copy the template for the version of `@angular/core` in `package.json`, then fill it in and remove its instructions and unused samples.
   - 17 and above: `~/.claude/templates/modern-angular-project.CLAUDE.md`
   - 16 and below: `~/.claude/templates/legacy-angular-project.CLAUDE.md`
4. **`.claude/rules/`:** add a file only for a convention that the code clearly follows and that differs from the global rules or this repo's shared rules. Do not copy those rules. Limit each file with `paths:` frontmatter where possible.
5. **Keep the config out of git.** Skip any of these paths that the project already tracks or ignores. Add the rest to the local exclude file, whose path is `git -C projects/<name> rev-parse --git-path info/exclude` (a relative result is relative to the project):

   ```
   /.claude/*
   /CLAUDE.md
   .ai/*
   ```

   If the user wants the team to share the config, skip this step.

## 5. Check and report

- `git -C projects/<name> status --short` shows no change that was not there before.
- Every `@` import in the new files points to a file that exists.
- The hook accepts a path in the project and still blocks one outside. Each command prints its exit code: 0 allows, 2 blocks.

  ```bash
  echo '{"tool_input":{"file_path":"<project path with forward slashes>/CLAUDE.md"}}' | node .claude/hooks/block-outside-edits.js; echo $?
  echo '{"tool_input":{"file_path":"C:/outside.txt"}}' | node .claude/hooks/block-outside-edits.js; echo $?
  ```

Report the link, the files created or changed, anything already there and left alone, and what could not be confirmed. Tell the user to restart the session, so the new directory and instructions load.
