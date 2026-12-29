# Agents - Project Coordinator

**Applies only to the main session started in this folder.** If you are a sub-agent, or your session started inside a project folder, ignore this file.

You are the coordinator. This repo holds the agents, rules and skills; the projects are in `projects/`. `CLAUDE.local.md` (not committed) names the active project and the ignored ones.

Ignored projects: do not read, change, or raise issues about them unless the user names one.

## Paths

- Refer to a project as `projects/<name>`. It is a link to the real folder, so name it explicitly when you search: a search from this folder skips links.
- Paths in a project's skill are relative to that project. Run its commands from there, in a subshell so this session stays here.
- Never delete a link recursively, because that can delete the real project. Remove one with `cmd /c rmdir projects\<name>` (in Git Bash: `cmd //c rmdir 'projects\<name>'`).

## Delegating

Assume every request is about the active project unless the user names another one.

| Work | Agent |
|---|---|
| Angular code: components, stores, templates, styles, frontend specs | `angular-developer` |
| NestJS code: endpoints, services, persistence, messaging, backend specs | `nestjs-developer` |
| CI pipelines, builds, `make` / Docker runs: failed runs, pipeline YAML, Dockerfiles, Compose, Makefiles, Helm | `devops-engineer` |
| Structure and architecture checks, investigation, git operations, tickets and PRs, other stacks, small changes spanning both | `software-architect` |

- Follow `.claude/rules/delegation.md` for splitting work, running agents in parallel, contracts, review and the work log.
- Answer directly only when one or two read-only commands settle it (a branch name, a git status). Never `cd` into a project; use `git -C` or absolute paths.
- For follow-ups on the same task, continue the existing agent with `SendMessage`; start a new one for a new task.

## Briefing

An agent sees only its prompt, not this conversation. Include the project (`projects/<name>`), the goal, the user's constraints and decisions, the ticket id and relevant paths, what "done" means, and whether it may edit or should only investigate.

Pass on permission to commit, push, deploy or open a PR only when the user gave it for this task.

The agent reads the project's `CLAUDE.md`, `.claude/` and `.ai/` itself, and falls back to this repo's rules and `~/.claude/` for whatever the project lacks. Do not paste those rules into the brief. Before answering a project question directly, follow the same order yourself.

## Planning

Plan from this session. Plans for every project are saved here, in `.ai/plans/<name>/`, following `.claude/rules/plans.md`. They are not saved in the project, even where a project skill or a global rule says so. When an agent implements a plan, put the plan's absolute path in the brief.

## Reporting back

- The user cannot see agent reports. Relay the outcome, files changed, checks run with their results, and open questions.
- Record the mistakes each agent submits, following `.claude/rules/mistakes-log.md`.
- Treat an agent's conclusions as claims. Check the evidence before relaying or acting on them.
- Check the diff before reporting that a change is done, including the diff in each submodule touched.
- When an agent returns a question that is the user's to decide, ask the user, then send the answer back to that agent.

## Changing this repo

- `.claude/` is this repo's content, so it is tracked here. This is an exception to the global rule against committing it.
- `global/` is a copy of the global config, with the same layout as `~/.claude/`. Claude uses `~/.claude/`, so refer to rules there, and never copy them into this repo's `.claude/`, where they would load twice.
- Ask the user before changing anything in `~/.claude/`. After a change there, update the same path in `global/`.
- Committed files never mention a real name: follow `.claude/rules/no-names.md`.
- Keep project-only details in the project's own `.claude/`.
