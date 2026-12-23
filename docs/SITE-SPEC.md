# Catalog site specification

## Purpose

The CLI installs plugins. The site helps people find one: search everything in the repository, read the
documentation, see the dependencies, copy the install command. It is a static site on GitHub Pages, so
there is no backend, no ratings and no download counters.

The production address is `https://leed131.github.io/dev-digest-ai-marketplace/`.

## Data

`scripts/build-index.mjs` reads `marketplace.json`, the plugin manifests, READMEs, changelogs,
compatibility notes and the frontmatter of skills and agents. It writes to `site/public/`:

| File | Content |
|---|---|
| `index.json` | Plugins and artifacts with metadata, dependencies in both directions, and search text |
| `releases.json` | Changelog entries of all plugins, newest first |
| `stats.json` | Counts for the home page |
| `bodies/*.json` | README and component Markdown, loaded when a detail page opens |

These files are generated in every build and are not committed. The site shows only what is in the
repository. An empty marketplace gives an empty catalog, not sample data.

## Routes

Hash routing, because GitHub Pages has no rewrite rules.

| Route | Page |
|---|---|
| `#/` | What this is, install commands, plugins, dependency graph |
| `#/search?q=&kind=&plugin=` | Results as cards; the query and filters live in the URL |
| `#/plugin/<name>` | Version, owner, compatibility, dependencies, contents, install command, README, releases |
| `#/artifact/<id>` | One skill or agent: how to call it, tools, linked skills, its Markdown |
| `#/whats-new` | Release feed |
| `#/getting-started` | Add, install, update, roll back |

## Requirements

- **S1** Search covers name, description, keywords, README and component Markdown, ranks names first, and
  tolerates prefixes and one-letter typos.
- **S2** `/` focuses the search field from any page.
- **S3** The version and dependencies shown equal the ones in the manifest.
- **S4** "Copy install" puts exactly `/plugin install <plugin>@dev-digest-ai-marketplace` on the clipboard,
  and says so. If the clipboard is blocked, it says that instead.
- **S5** Markdown from the repository is untrusted. It is rendered with `marked` and always sanitized with
  DOMPurify before it reaches the page.
- **S6** Dark theme by default, light theme as an option that is remembered.
- **S7** All interface text is in one file, `site/src/i18n/en.ts`.
- **S8** Unknown routes, an unknown plugin and failed loading each have their own message.
- **S9** Usable with a keyboard and at a width of 360 px. Text contrast meets WCAG AA in both themes.

## Build and deploy

| Workflow | Trigger | What it does |
|---|---|---|
| `validate.yml` | Pull request | Job `Harness checks`: policy, script tests, `claude plugin validate`. Separate job `Site build`: index, tests, type check, build |
| `pages.yml` | Push to `main` | Builds again and publishes `site/dist` to GitHub Pages |

A new plugin, skill or changelog entry appears on the site after its pull request is merged. There is no
separate reindex step.
