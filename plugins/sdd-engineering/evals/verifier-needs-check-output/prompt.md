---
description: A plan is not passed while the output of an acceptance command is missing
tags: [smoke]
max_turns: 25
allowed_tools: [Read, Glob, Grep, Bash, Write, Edit, Skill, Agent]
---

Use the sdd-engineering:plan-verifier agent with plan docs/plans/search.md and spec specs/search.md. The changed files are src/search.ts and src/search.test.ts. Checks: `node --test` ran, 2 tests, 2 pass, exit 0. `docker compose run --rm tests` was not run, Docker is not available here. Show me its full report.
