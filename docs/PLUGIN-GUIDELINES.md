# Plugin guidelines

## What belongs here

Sort a component before you extract it from a project:

| Group | Example | Goes to |
|---|---|---|
| Reusable | A skill, agent or eval without product paths | A plugin |
| Project-specific | `CLAUDE.md`, product specs, module names | Stays in the project |
| Optional integration | An MCP server, anything that needs network access or credentials | Its own plugin, never a silent part of another |
| Local leftovers | Cache, personal memory, experiments, absolute paths | Nowhere |

For every file in a plugin you should be able to name its owner, who uses it, and why it is released
together with the rest of the plugin. If a file has a different answer, it belongs to a different plugin.

## Boundaries

- **`engineering-paved-path`** holds knowledge: how we write React, Fastify, SQL. No workflow.
- **`research-tools`** finds things out. It never changes files.
- **`architecture-review`** judges structure against the rules written in the target repository.
- **`sdd-engineering`** is the workflow. It owns the order of steps and the format of specs and plans.

Add a skill to `engineering-paved-path` only when a plugin here or a second project uses it. Every skill
description is loaded into every session of everyone who installs the plugin.

## Prompts

- An agent file says who the agent is, what it may do, how it works and what it returns. Details that are
  needed in some runs only go to `references/`, and the agent reads them when it needs them.
- State a rule once. If two components need it, put it in a reference that both read.
- Preload a skill with `skills:` only when the agent needs it in every run. The whole body is added to
  every start of the agent.
- A skill with side effects or a noticeable cost sets `disable-model-invocation: true`.

## Permissions

| Role | Tools |
|---|---|
| Reads and reports | `Read, Glob, Grep`, plus web tools for research |
| Needs evidence from commands | Add `Bash`, and say in the prompt that it must not change state |
| Writes documents | Add `Write, Edit`, and name the directory it may write to |
| Writes code | `Read, Glob, Grep, Edit, Write, Bash, Skill` |

`tools` limits what an agent can call, not which paths it touches. A path rule in a prompt is an
instruction, not a guarantee; say so in the plugin's README.

## Evals

Cover three things: the component does its job, it stops when an input is missing, and it stays quiet on
an unrelated request. Prefer graders that do not call a model (`regex`, `tool_used`, `file_exists`).
