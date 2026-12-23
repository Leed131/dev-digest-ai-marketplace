---
name: engineering-insights
description: Records non-obvious findings from finished work in the INSIGHTS.md of the affected module, append-only. Use when a session uncovered unexpected behavior, a dead end or a decision with a reason, or when the user asks to record insights or learnings. Not for summaries of what was done, and not for findings that are obvious from the code.
---

# Engineering insights

Keep what the next person cannot see in the code. **Append only: never edit or delete an entry.**

## 1. Find the file

The module is the nearest directory above the changed files with its own package manifest or its own
`AGENTS.md`, `CLAUDE.md` or README. Use its existing `INSIGHTS.md` (also in `insights/` or `docs/`).
Create `<module>/INSIGHTS.md` if there is none. In a repository with one package, that is the root.

## 2. Choose the findings

At most five per module, in this order of value:

1. The user corrected you.
2. An approach failed, and you know why.
3. The same problem came up more than once.
4. The solution needed an investigation.

Drop a finding if someone would see it after five minutes in the code, if it is general advice, or if the
file already says it. No finding is a valid result; say so and write nothing.

| Drop | Keep |
|---|---|
| "Be careful with async" | "`Promise.all` over the import queue hits the 30 s gateway timeout above 40 items; batches of 10 work" |
| "The server uses Fastify" | "Route schemas are compiled at start, so a bad `$ref` fails on boot and not in the test of the route" |

## 3. Write

Read the whole file first. Put each entry under its section, newest last:

```text
YYYY-MM-DD: <specific fact, with the reason>. ref: path/to/file.ts:42
```

Sections: `What works`, `What does not work`, `Patterns and decisions`, `Tools and libraries`,
`Errors and fixes`, `Open questions`. Add a missing section at the end. Every entry except an open question
needs a `ref`. When a question is answered later, add a new entry; leave the old one.

## 4. Report

Say which file got how many entries, and which candidates you dropped and why, one line each.
