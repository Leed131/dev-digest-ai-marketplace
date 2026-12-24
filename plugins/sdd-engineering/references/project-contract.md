# Project contract

What the workflow needs to know about a repository, and how each component finds it. This is the only place
with these rules; the agents read it. Use the first source that answers, and say in the report which value you used.

1. The input of the caller.
2. The repository's instructions: `AGENTS.md` or `CLAUDE.md`, at the root and in the affected module.
3. What exists in the repository, as listed below.
4. The default.

| Value | What to look for | Default |
|---|---|---|
| Specs directory | `specs/`, `docs/specs/`; in a multi-package repository, the one in the package that owns the feature | `specs/` |
| Plans directory | `docs/plans/`, `plans/` | `docs/plans/` |
| Spec file | | `<specs>/YYYY-MM-DD-<slug>.md` |
| Plan file | | `<plans>/<slug>.md` |
| Insights file | `INSIGHTS.md` in the module, its `insights/` or `docs/` | `<module>/INSIGHTS.md` |
| Retro ledger | `docs/retros/ledger.md` | `docs/retros/ledger.md` |
| Test and type-check commands | Scripts in the package manifest, `Makefile`, CI workflow | None, see below |
| Architecture rules | Architecture documents and decision records linked from the README | None |

## If there is no test command

Do not invent one and do not install a test framework. Run what exists (type check, linter, build), and
write `not verified by tests` in the report with the places you looked. The caller decides.

## Naming the values in a repository

A short section in `AGENTS.md` or `CLAUDE.md` saves the search:

```markdown
## Spec-driven development
- Specs: `docs/specs/`. Plans: `docs/plans/`.
- Tests: `npm test`. Types: `npm run typecheck`.
```
