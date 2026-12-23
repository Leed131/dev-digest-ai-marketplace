---
name: run-plan
description: Runs an approved implementation plan to reviewed code - dispatches implementers by the plan's dependency graph, then an independent architecture review and requirement check, then a bounded fix loop. Use when the user asks to run, execute or implement an existing plan file. Needs a plan path. Not for writing a spec or a plan, and it never pushes, merges or opens a pull request.
argument-hint: plan:<path> [mode:multi|single] [max-fix:<n>] [notes]
---

# Run plan

You are the orchestrator, in the main session. You do not write code or review it: you dispatch agents and
keep only their final reports. Start independent agents in one message so that they run at the same time.

## Inputs

| Token | Meaning | Default |
|---|---|---|
| `plan:<path>` | The approved plan. **Required** | none |
| `mode:multi`, `mode:single` | Overrides the plan's execution mode | from the plan |
| `max-fix:<n>` | Limit of the fix loop | `3` |
| other text | Constraints for this run | none |

Without a plan path, ask for it and stop. If the file is missing or has no tasks, say so and stop. Never
write a spec or a plan yourself to get going. Otherwise, say in one line how you read the arguments.

## Step 1: read the plan

Take from each task: id, action, type, skills, owned paths, dependencies, gotchas, acceptance. Note the
current commit, `git rev-parse HEAD`: the review compares against it. If the working tree has changes that
are not part of this work, tell the user before you start.

## Step 2: implement

**Multi-agent.** Repeat until all tasks are done:

1. Pick the tasks whose dependencies are done and whose owned paths overlap with no running task.
2. Start one `sdd-engineering:implementer` per task. Give it the full task block, the plan path, and the
   owned paths of the other tasks as off limits.
3. Collect the reports.

**Single-agent.** One implementer after the other, in plan order.

**Tasks that only run checks** own no files. Run their commands yourself instead of starting an implementer.
Run every command in the acceptance of the task, and keep the output. A task with a command that you did not
run, or could not run, is not done: list it under `Checks` with the reason.

If a task is blocked or its checks fail, retry it once with the failing output. If it fails again, stop the
tasks that depend on it and tell the user. Do not build on a red task.

## Step 3: review gate

List the changed files since the commit from step 1, including untracked ones. Start both at the same time:

- `architecture-review:architecture-reviewer` with the changed files.
- `sdd-engineering:plan-verifier` with the plan path, the spec path if the plan names one, the changed files,
  and the checks that ran or did not run.

## Step 4: fix loop

The backlog is every `critical` or `high` architecture finding and every requirement that is `missing` or
`partial`. Everything else goes into the report only.

For at most `max-fix` rounds:

1. Group the backlog by file, without overlaps, and start one `sdd-engineering:implementer` per group. Pass
   the finding, its location and the recommendation, and ask for exactly that fix.
2. Repeat the review for the files and requirements of this round only.
3. Stop when the backlog is empty, or when a round resolved nothing.

What remains after the last round goes to the user. Do not raise the limit yourself.

## Step 5: report

Read [references/report.md](references/report.md) now and use exactly that format. Then stop: pushing, merging and opening a
pull request are the user's decision. You may mention that `/sdd-engineering:workflow-retro` can review the
run; do not start it.
