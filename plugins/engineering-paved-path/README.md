# engineering-paved-path

Shared engineering knowledge for TypeScript web projects, as twelve skills. Claude loads a skill when the
task matches it. Other plugins of this marketplace refer to these skills instead of carrying copies.

## Install

```bash
claude plugin install engineering-paved-path@dev-digest-ai-marketplace --scope project
```

`sdd-engineering` and `architecture-review` install it for you.

## Skills

| Skill | Use it for |
|---|---|
| `engineering-paved-path:react-best-practices` | Components, hooks, state |
| `engineering-paved-path:react-testing-library` | Component and hook tests |
| `engineering-paved-path:next-best-practices` | App Router, caching, Server Actions |
| `engineering-paved-path:frontend-architecture` | Where frontend code lives |
| `engineering-paved-path:onion-architecture` | Backend layers and dependency direction |
| `engineering-paved-path:fastify-best-practices` | Routes, plugins, schemas |
| `engineering-paved-path:drizzle-orm-patterns` | Schemas, queries, migrations |
| `engineering-paved-path:postgresql-table-design` | Types, keys, indexes |
| `engineering-paved-path:zod` | Validation and inferred types |
| `engineering-paved-path:typescript-expert` | Type modeling and hard compiler errors |
| `engineering-paved-path:security` | OWASP rules for web applications |
| `engineering-paved-path:mermaid-diagram` | Diagrams in Markdown |

## Use

Ask for the work as usual: "review this hook", "design a table for invoices". To load a skill yourself,
type its name, for example `/engineering-paved-path:zod`.

To give a skill to an agent of your own, name it in full:

```yaml
skills:
  - engineering-paved-path:onion-architecture
```

This adds the whole skill to every start of the agent. If the agent needs it only sometimes, let it load
the skill with the `Skill` tool instead.

## Limits

- The rules are defaults. A convention written in your repository comes first.
- Only the short descriptions are always in context; `claude plugin details engineering-paved-path` shows
  how much that is.
- The plugin has no hooks, no servers and no network access.

[Changelog](CHANGELOG.md) · [Compatibility](COMPATIBILITY.md) · [Third-party content](THIRD_PARTY.md)
