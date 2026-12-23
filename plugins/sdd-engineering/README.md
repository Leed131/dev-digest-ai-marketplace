# sdd-engineering

Spec-driven development for Claude Code. You agree on **what** to build, then on **how**, and only then is code
written. Independent agents check the result against both.

```mermaid
flowchart LR
  R[Request] --> S[spec-creator]
  S -->|spec| P[implementation-planner]
  P -->|plan| RP["/run-plan"]
  RP --> I[implementer × n]
  I --> G{Review gate}
  G --> A[architecture-reviewer]
  G --> V[plan-verifier]
  A & V -->|findings, max 3 rounds| I
  G -->|pass| D[Report]
```

## Install

```bash
claude plugin install sdd-engineering@dev-digest-ai-marketplace --scope project
```

Then start a new session or run `/reload-plugins`. The installer adds the three dependencies:

| Plugin | Used for |
|---|---|
| [`engineering-paved-path`](https://leed131.github.io/dev-digest-ai-marketplace/#/plugin/engineering-paved-path) | Technical skills for all agents |
| [`research-tools`](https://leed131.github.io/dev-digest-ai-marketplace/#/plugin/research-tools) | `researcher`, for questions while writing a spec or a plan |
| [`architecture-review`](https://leed131.github.io/dev-digest-ai-marketplace/#/plugin/architecture-review) | `architecture-reviewer`, one half of the review gate |

Remove local copies of agents or skills with the same names first. Otherwise you cannot tell which one ran.

## Walkthrough

**1. Write the spec.**

> Use spec-creator to write a spec for exporting invoices as CSV.

It asks about whatever would change the result, then writes `specs/YYYY-MM-DD-<slug>.md` with numbered
acceptance criteria (`AC-1`, `AC-2`). Read it and correct it. This is the cheapest moment to change your mind.

**2. Plan it.**

> Use implementation-planner with specs/2026-03-02-invoice-csv.md.

It writes `docs/plans/<slug>.md`: tasks with the files each one owns, their dependencies, and the criteria they
satisfy.

**3. Run it.**

```text
/sdd-engineering:run-plan plan:docs/plans/invoice-csv.md
```

Tasks without shared files run at the same time. Afterwards both reviewers check the change, and findings go
back to an implementer for at most three rounds. Nothing is pushed or merged.

**4. Look back, if you want.** `/sdd-engineering:workflow-retro` shows where tokens and time went.

## Components

| Component | Kind | Writes |
|---|---|---|
| `spec-creator` | agent | spec files |
| `implementation-planner` | agent | plan files |
| `implementer` | agent | code in the paths its task owns |
| `plan-verifier` | agent | nothing |
| `run-plan` | skill | nothing itself; it starts the agents |
| `workflow-retro` | skill, only by hand | one row in `docs/retros/ledger.md` |
| `engineering-insights` | skill | entries in the module's `INSIGHTS.md`, append-only |

## Fit it to your repository

The plugin reads your `AGENTS.md` or `CLAUDE.md` before it uses a default. Name your paths and commands there:

```markdown
## Spec-driven development
- Specs: `docs/specs/`. Plans: `docs/plans/`.
- Tests: `npm test`. Types: `npm run typecheck`.
```

All values, and how they are found, are in the [project contract](references/project-contract.md).

**No test command?** The agents do not invent one. They run the checks that exist and report
`not verified by tests`.

## Limits

- **Path rules are instructions, not a sandbox.** `spec-creator` is told to write only specs, but it has the
  `Write` tool. Use permission rules in your settings if you need a guarantee.
- **It costs more than a direct request.** For a change you can describe in one sentence, just ask for it.
- `architecture-reviewer` is only as good as your architecture documents.

[Changelog](CHANGELOG.md) · [Compatibility](COMPATIBILITY.md)
