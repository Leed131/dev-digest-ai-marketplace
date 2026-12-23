# Marketplace research

Temporary notes from 2026-12-23. Delete this file once the plugins exist; the decisions live in the other docs.

## What the official documentation says

| Topic | Fact | Consequence here |
|---|---|---|
| [Structure](https://code.claude.com/docs/en/plugins/create-marketplace) | `.claude-plugin/marketplace.json` needs `name`, `owner`, `plugins`. A source path starts at the repository root and cannot contain `..` | `./plugins/<name>` |
| [Names](https://code.claude.com/docs/en/plugins/create-marketplace) | The entry name is used to install, the manifest name prefixes components | Checked to be equal |
| [Versions](https://code.claude.com/docs/en/plugins/host-marketplace) | Users get a new copy only when the version changes. If it is set twice, `plugin.json` wins | Version in `plugin.json` only |
| [Dependencies](https://code.claude.com/docs/en/plugins/dependencies) | Ranges resolve against git tags `<plugin>--v<version>`. For relative sources a missing tag falls back to the current copy | Dependencies are tagged first |
| [Channels](https://code.claude.com/docs/en/plugins/host-marketplace) | Two channels are two marketplaces with different names | `stable` branch with its own name |
| [Auto-update](https://code.claude.com/docs/en/plugins/host-marketplace) | Off by default; a marketplace cannot turn it on | Documented for users |
| [Components](https://code.claude.com/docs/en/plugins/components) | A plugin `CLAUDE.md` is not loaded. Agents ignore `hooks`, `mcpServers` and `permissionMode` | Instructions are skills or references |
| [Validation](https://code.claude.com/docs/en/plugins/cli-reference) | Validating a marketplace does not open the component files of its plugins | CI validates each plugin too |
| [Evals](https://code.claude.com/docs/en/plugin-evals) | `claude plugin eval` runs cases with and without the plugin. It uses the account of the caller | Local, not in CI |

## Practices from the community

- [Your marketplace needs more than a git repo](https://dev.to/michaeltuszynski/your-claude-plugin-marketplace-needs-more-than-a-git-repo-5631):
  start with a few plugins, write the review process down, pin by commit SHA for the stable channel.
- [Scaffold, structure and auto-updates](https://dev.to/nagell/build-your-own-claude-code-marketplace-scaffold-structure-and-auto-updates-4n3f):
  the install id uses the marketplace name, not the repository name; keep the registry in sync in CI.

## Scripts we decided to write

- **Release**: tagging has an order (dependencies first) and preconditions (merged, clean, bumped).
- **Stable channel**: the pinned marketplace file needs exact commit SHAs.
- Not needed: a "rollback" script for users. The documented commands are enough.
