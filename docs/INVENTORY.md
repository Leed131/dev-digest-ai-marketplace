# Inventory

Every component of the source project's `.claude/` folder, and what happened to it. Source: the DevDigest course
repository, state of lesson 7. The groups are explained in [PLUGIN-GUIDELINES.md](PLUGIN-GUIDELINES.md).

## Taken

| Component | Now in | What changed |
|---|---|---|
| `spec-creator`, `implementation-planner`, `implementer`, `plan-verifier` | `sdd-engineering` | Product paths and module names removed; skills load on demand |
| `run-plan`, `workflow-retro`, `engineering-insights` | `sdd-engineering` | Paths come from the project contract; `workflow-retro` starts only by hand |
| `researcher` | `research-tools` | Shorter, no project knowledge |
| `architecture-reviewer` | `architecture-review` | Takes its rules from the target repository instead of DevDigest |
| `drizzle-orm-patterns`, `fastify-best-practices`, `frontend-architecture`, `mermaid-diagram`, `postgresql-table-design`, `react-best-practices`, `react-testing-library`, `security`, `zod` | `engineering-paved-path` | Shorter descriptions, product names removed |
| `onion-architecture`, `next-best-practices`, `typescript-expert` | `engineering-paved-path` | Written again; the last two sources had no clear license |

## Left out

| Component | Why |
|---|---|
| `architecture-reviewer-lite` | A variant of the same reviewer with DevDigest rules. One reviewer is enough |
| `doc-writer`, `test-writer` | Not needed by the workflow, and both know the DevDigest folders |
| `dependency-checker` | Written for the DevDigest packages |
| `pr-self-review` and the push hook in `settings.json` | Compares DevDigest folders, and a hook that blocks `git push` must be a decision of each project |
| `settings.json`, `CLAUDE.md`, the README files | Project configuration and documentation |

The `.mcp.json` next to the folder stays in the project too: an MCP server is never a silent part of a plugin. The
folder had no credential, personal memory or cache. `npm run check` looks for credentials and
absolute paths in everything that was taken.
