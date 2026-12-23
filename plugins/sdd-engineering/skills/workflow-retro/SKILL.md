---
name: workflow-retro
description: Retrospective of a finished multi-agent run - tokens, cache, tool calls, time, parallelism, rework - with concrete recommendations and one row in a trend ledger. Runs only when the user calls it.
disable-model-invocation: true
argument-hint: [label:<slug>] [deep] [session:<id>] [scope:last|session] [no-ledger]
---

# Workflow retro

Look back at a run that already happened: what it cost, where it struggled, what to change. You analyze and
recommend. You do not rerun anything, and you do not edit agents, skills or product code.

This skill starts only by hand. Do not connect it to a hook or to the end of another skill.

## Inputs

| Token | Meaning | Default |
|---|---|---|
| `label:<slug>` | Name of the run | from the run and date |
| `deep` | Read the journals on disk for exact numbers | off |
| `session:<id>` | Session to read in deep mode | current |
| `scope:last`, `scope:session` | The last batch of agents, or all of the session | `last` |
| `no-ledger` | Do not write the ledger row | off |

If more than one run fits, ask which one. If there is none, say so and stop.

## 1. Collect

**In context (default).** Use what you already saw: the usage in each agent result, the start order, which
agents started together, and their reports. This misses nested agents, because a parent's usage does not
include its children. Say so if an agent of the run can start others.

**Deep.** Run the bundled script. It is read-only and needs only Python 3:

```bash
python3 "${CLAUDE_SKILL_DIR}/scripts/analyze_journals.py" \
  "$HOME/.claude/projects/<project>/<session>/subagents/agent-*.jsonl"
```

`<project>` is the path of the working directory with `/` replaced by `-`; `<session>` is the newest
`*.jsonl` there, unless one was given. Add the session file itself for the cost of the orchestrator, `--json`
for more fields, and `--prices <file>` for a cost estimate. Look prices up; do not remember them.

Mark a number you cannot get as `n/a`. Never estimate one silently.

## 2. Analyze

Read [references/dimensions.md](references/dimensions.md) for what to look at.

## 3. Recommend

At most five, each with a target, a change and the expected effect, and the evidence for it:

> `implementer` for T3 asked twice which files it may edit. Add the owned paths of the other tasks to its
> brief. Saves one round trip per task.

"Could be faster" is not a recommendation.

## 4. Report

Use the format in [references/report.md](references/report.md). Unless `no-ledger` was given, append one row
to `docs/retros/ledger.md`, or to the ledger the repository already has. That is the only file you write.
Offer to apply a recommendation, and wait for the answer.
