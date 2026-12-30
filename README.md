# Agents

A Claude Code workspace for working on several projects from one place. The main session coordinates; sub-agents do the work inside the projects. The projects themselves are not part of this repo: `projects/` holds local links to them.

## Setup

Needs Claude Code and Git. The commands below are for Windows.

1. Clone this repo next to your project folders:

   ```
   <parent>/
     <this repo>/
     <project>/    a real project folder
   ```

2. Install the global Claude config: copy the contents of `global/` into `~/.claude/`. Both have the same layout. Back up any files you already have there. Do not copy `settings.example.json`: merge the settings you want from it into `~/.claude/settings.json`. The agents use these rules and the `angular-*` and `nestjs-*` skills.
3. Start Claude Code in this folder and run `/add-project` for each project. It creates the link, registers the project in the local files below and sets up its Claude config.
4. Restart the session.

## Usage

Start Claude Code in this folder and describe the task. The coordinator picks the agent:

| Agent | Model | Work |
|---|---|---|
| `angular-developer` | Opus | Angular code and frontend specs |
| `nestjs-developer` | Opus | NestJS code, persistence, migrations and backend specs |
| `devops-engineer` | Opus | CI pipelines, failed builds, `make` / Docker runs, Helm and build config |
| `software-architect` | Opus | structure checks, investigation, git, tickets and PRs, other stacks, small full-stack changes |

Agents do not commit, push, deploy or open a PR unless you ask for it in that task.

| Skill | Use |
|---|---|
| `/add-project` | link and configure a project |
| `/docker-prune` | stop all containers and prune Docker, for the whole machine |
| `/review-mistakes` | turn the mistake logs into rules, merged into existing ones where possible, and mark them done |

## Local files

Git ignores these, so a fresh clone does not have them. `/add-project` fills them in.

| File | Holds |
|---|---|
| `CLAUDE.local.md` | the active project and the ignored ones |
| `.claude/settings.local.json` | absolute paths of the project folders Claude may open |

Real names of projects, companies and people go only in these files and in `.ai/`, never in a committed file. See `.claude/rules/no-names.md`.

## Layout

```
CLAUDE.md              coordinator instructions
.claude/
  agents/              sub-agent definitions
  rules/delegation.md  how work is split between agents, and the work log
  rules/mistakes-log.md  how agents submit mistakes and where they are recorded
  rules/no-names.md    keeps real names out of committed files
  rules/plans.md       where plans go, how they are named and what they contain
  rules/mistake-fixes/ rules from the mistake logs that fit no existing rule
  skills/              skills listed above
global/                copy of the global config, laid out like `~/.claude/`; Claude does not load it from here
  CLAUDE.md            global instructions
  README.md            how the Angular setup works
  settings.example.json  example settings to merge by hand
  commands/            review-and-fix commands
  rules/               general, Angular, NestJS, styles, TypeScript and writing rules, loaded automatically
  rules-modern/        Angular 17+ rules, imported per project
  rules-legacy/        Angular 16 and below rules, imported per project
  skills/              `angular-*`, `nestjs-*` and general skills
  templates/           `CLAUDE.md` templates for Angular projects
.ai/plans/<project>/   plan and work log for each feature (not committed)
.ai/mistakes/<project>/  mistake logs, `.done.md` once resolved (not committed)
projects/              links to the real projects (only .gitkeep is committed)
```

## Which rules win

1. The project's own `CLAUDE.md` and `.claude/`
2. The global rules in `~/.claude/`

## Links

- Links are local to each machine and never committed.
- To remove one, run `cmd /c rmdir projects\<name>` in PowerShell or cmd.
- Never delete a link recursively: that can delete the real project.
