# Releases

Each plugin has its own version and its own release tags. A release is a tag on a commit of `main`.

## Versions

The `version` in `plugin.json` follows [SemVer](https://semver.org). The public contract of a plugin is
its component names, inputs, output formats and file locations.

| Change | Bump |
|---|---|
| Rename or remove a component, change where files are written, require a new input | Major |
| New component, new optional input, a stricter but compatible rule | Minor |
| Wording, a fix that brings back documented behavior | Patch |

People get new files only when the version changes. A merged change without a bump reaches nobody.

## Release

1. Merge a pull request with the new `version`, a changelog entry and green evals.
2. Update your `main`, then look at the plan:

   ```bash
   git switch main && git pull
   npm run release                 # shows the missing tags, changes nothing
   ```

3. Create and push the tags:

   ```bash
   npm run release -- --push       # or: npm run release -- <plugin> --push
   ```

The script validates the repository, refuses to run on anything but a clean `origin/main`, and releases
dependencies first. For each plugin it calls `claude plugin tag`, which creates `<plugin>--v<version>`.
Version ranges in `dependencies` resolve against these tags, so their format matters.

Tags are immutable. Protect `*--v*` with a tag ruleset that blocks updates and deletions.

## Update

Updating the catalog and updating a plugin are two separate steps:

```bash
claude plugin marketplace update dev-digest-ai-marketplace
claude plugin update sdd-engineering@dev-digest-ai-marketplace --scope project
```

Then run `/reload-plugins` or start a new session. Check with `claude plugin list --json`.

### Automatic updates

They are off by default for a marketplace like this one. To turn them on for yourself, open `/plugin`,
go to **Marketplaces**, select this one and enable auto-update. To set it in a file, use
`~/.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "dev-digest-ai-marketplace": {
      "source": { "source": "github", "repo": "Leed131/dev-digest-ai-marketplace" },
      "autoUpdate": true
    }
  }
}
```

Claude Code checks at a random moment within ten minutes after your first message in an interactive
session. The new version is active after `/reload-plugins` or in the next session.

Open a new session after you turn it on. In our test, a session that was already running did not pick up the
setting, and a new one updated `research-tools` from 1.0.0 to 1.0.1 about eight minutes after the first message.
There may be no visible notice, so check with `claude plugin list --json`.

A release that reaches people this way changes these files of the plugin: the component itself, `version` in
`.claude-plugin/plugin.json`, and `CHANGELOG.md`. The tag makes it available to plugins that depend on it.

## Channels

| Channel | Marketplace name | Add it with | Content |
|---|---|---|---|
| Latest | `dev-digest-ai-marketplace` | `Leed131/dev-digest-ai-marketplace` | `main` |
| Stable | `dev-digest-ai-marketplace-stable` | `Leed131/dev-digest-ai-marketplace#stable` | Plugins pinned to a tag and commit SHA |

The stable channel is one file, `.claude-plugin/marketplace.json`, on the `stable` branch. The names
differ because Claude Code allows one marketplace per name. Generate the file from the release tags:

```bash
npm run --silent stable -- sdd-engineering@1.0.0
```

A pin holds for the plugin you install from the channel. Its dependencies are still resolved from their
ranges, so `^1.0.0` can pick a newer `1.x` tag of a dependency.

## Roll back

Claude Code has no rollback command. Going back means installing the older version from the stable channel.

**Maintainer: point the stable channel at the good version**

```bash
git fetch --tags origin
git worktree add ../marketplace-stable stable      # first time: --orphan -b stable ../marketplace-stable
npm run stable -- --out ../marketplace-stable/.claude-plugin/marketplace.json sdd-engineering@1.0.0
claude plugin validate ../marketplace-stable
git -C ../marketplace-stable add -A
git -C ../marketplace-stable commit -m "stable: sdd-engineering 1.0.0"
git -C ../marketplace-stable push -u origin stable
```

**User: switch the project to the stable channel**

```bash
claude plugin uninstall sdd-engineering@dev-digest-ai-marketplace --scope project --keep-data --prune -y
claude plugin marketplace add Leed131/dev-digest-ai-marketplace#stable --scope project
claude plugin install sdd-engineering@dev-digest-ai-marketplace-stable --scope project
claude plugin list --json
```

`--prune` also removes the three dependencies that came with the plugin. Without it, both channels keep a copy
of them, and the way back fails with "installed at an unknown version". If the output says `Skipped`, open the
folder once in an interactive session and accept the trust question, then run `claude plugin prune --scope project`.

In the stable channel, `claude plugin list` shows the dependencies as `1.0.0-<commit>`. That is the same release:
a session loads them as `1.0.0`.

Then run the smoke eval on the code of the version you went back to. It needs a logged-in Claude Code and costs
about $0.20:

```bash
git worktree add ../marketplace-1.0.0 sdd-engineering--v1.0.0
(cd ../marketplace-1.0.0 && npm run eval -- --runs 1 --case verifier-finds-gap --trust-plugin --max-cost-usd 0.5)
git worktree remove --force ../marketplace-1.0.0
```

Start a new session in the project. The plugins of this marketplace keep no plugin data. What
they wrote into the project (specs, plans, code) is in git; undo it there.

**Return to latest** after the problem is fixed and this sequence was tested:

```bash
claude plugin uninstall sdd-engineering@dev-digest-ai-marketplace-stable --scope project --keep-data --prune -y
claude plugin install sdd-engineering@dev-digest-ai-marketplace --scope project
```

The stable marketplace stays in `.claude/settings.json` of the project. That is fine: nothing is installed from
it, and the next rollback can skip adding it.
