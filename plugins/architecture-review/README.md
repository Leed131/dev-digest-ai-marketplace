# architecture-review

One read-only agent, `architecture-review:architecture-reviewer`. It compares changed files with the
architecture rules **your repository documents** and returns findings with a `PASS` or `FAIL` gate. It brings no
rules of its own.

## Install

```bash
claude plugin install architecture-review@dev-digest-ai-marketplace --scope project
```

This also installs [`engineering-paved-path`](../engineering-paved-path/README.md), whose architecture skills
explain layer terms. `sdd-engineering` installs both.

## Use

Give it the files. It has no shell and cannot compute a diff:

> Run the architecture reviewer on src/orders/routes.ts and src/orders/service.ts.

The `run-plan` skill of `sdd-engineering` does this for you after an implementation.

## Where the rules come from

1. `AGENTS.md` or `CLAUDE.md`, at the root and next to the changed code
2. Architecture documents, such as `ARCHITECTURE.md` or `docs/architecture/`
3. Decision records in `docs/adr/` or `docs/decisions/`
4. Import rules in the linter configuration

Short, checkable sentences work best: "Routes call services. Only repositories import the database client."

Without documented rules, the agent says so and can only give `info` observations. The gate then always
passes, so **a `PASS` in a repository without architecture documents means nothing**. The first lines of the
report name the documents that were read.

## Result

| Severity | Meaning | Gate |
|---|---|---|
| `critical` | Breaks a documented invariant, or makes a cycle | FAIL |
| `high` | Clear violation of a documented rule | FAIL |
| `medium`, `low` | Little effect, or borderline | PASS |
| `info` | Not a violation, or cannot be decided | PASS |

Bugs, style, tests, performance and security are out of scope.

[Changelog](CHANGELOG.md) · [Compatibility](COMPATIBILITY.md)
