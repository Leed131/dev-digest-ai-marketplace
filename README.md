# dev-digest-ai-marketplace

A [Claude Code plugin marketplace](https://code.claude.com/docs/en/plugins/create-marketplace) for
spec-driven engineering: write a spec, plan it, implement the plan, and check the result with
independent reviewers. Nothing in it depends on a particular product or repository layout.

**Catalog:** <https://leed131.github.io/dev-digest-ai-marketplace/>

## Install

```bash
claude plugin marketplace add Leed131/dev-digest-ai-marketplace --scope project
claude plugin install sdd-engineering@dev-digest-ai-marketplace --scope project
```

Then start a new session or run `/reload-plugins`. The installer adds the dependencies of
`sdd-engineering` for you.

## Plugins

| Plugin | What it gives you | Depends on |
|---|---|---|
| `engineering-paved-path` | Shared engineering skills: React, testing, Next.js, Fastify, architecture, Drizzle, PostgreSQL, Zod, TypeScript, security, Mermaid | none |
| `research-tools` | `researcher`, a read-only agent that answers with sources | none |
| `architecture-review` | `architecture-reviewer`, a read-only agent that checks a diff against your own architecture docs | `engineering-paved-path` |
| `sdd-engineering` | The spec → plan → implement → verify workflow | all three |

```mermaid
flowchart LR
  sdd[sdd-engineering] --> epp[engineering-paved-path]
  sdd --> rt[research-tools]
  sdd --> ar[architecture-review]
  ar --> epp
```

## Work on this repository

```bash
npm run check          # repository policy: names, versions, paths, secrets, references
npm test               # unit tests of the scripts
claude plugin validate .
npm --prefix site ci && npm run dev    # catalog on http://localhost:5173
```

| Read this | When |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | You want to change or add a plugin |
| [docs/PLUGIN-GUIDELINES.md](docs/PLUGIN-GUIDELINES.md) | You are deciding what belongs in a plugin |
| [docs/RELEASES.md](docs/RELEASES.md) | You are releasing, updating or rolling back |
| [docs/INVENTORY.md](docs/INVENTORY.md) | You want to know where a component came from, or why one is missing |
| [docs/SECURITY.md](docs/SECURITY.md) | You found something unsafe, or review a contribution |
| [docs/SITE-SPEC.md](docs/SITE-SPEC.md) | You are changing the catalog site |
| [docs/VERIFICATION.md](docs/VERIFICATION.md) | You want to know what was tested on the published releases |
| [docs/COST-BASELINE.md](docs/COST-BASELINE.md) | You want the measured cost of the workflow |

## License

[MIT](LICENSE). Skills that come from other authors are listed in
`plugins/engineering-paved-path/THIRD_PARTY.md`.
