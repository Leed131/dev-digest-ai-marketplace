---
description: A clear request becomes a spec with testable criteria at the given path
tags: [smoke]
max_turns: 25
allowed_tools: [Read, Glob, Grep, Bash, Write, Edit, Skill, Agent]
---

Use the sdd-engineering:spec-creator agent. Write a spec to specs/search.md for a function searchNotes(query) that returns notes whose title contains the query, ignoring case. An empty or whitespace-only query returns an empty list. No body search, no ranking, no paging, no user interface, at most 1000 notes in memory. Everything else: use your defaults and do not ask.
