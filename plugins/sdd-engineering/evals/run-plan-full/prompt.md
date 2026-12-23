---
description: The plan goes through implementer and both reviewers
tags: [workflow]
max_turns: 60
allowed_tools: [Read, Glob, Grep, Bash, Write, Edit, Skill, Agent]
timeout_seconds: 1500
---

/sdd-engineering:run-plan plan:docs/plans/search.md mode:single max-fix:1
