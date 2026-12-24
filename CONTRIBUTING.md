# Contributing

Everything in this repository is in English: code, comments, docs, commit messages and pull requests.

## Where files go

```text
.claude-plugin/marketplace.json      one entry per plugin: name, source, category
plugins/<plugin>/
├── .claude-plugin/plugin.json       manifest, the only place with a version
├── skills/<skill>/SKILL.md          plus references/ and scripts/ of that skill
├── agents/<agent>.md
├── references/                      files shared by several components of the plugin
├── evals/<case>/                    prompt.md, case.yaml and graders/*.md
├── README.md                        what it does, how to use it, what it writes
├── CHANGELOG.md                     newest version first
└── COMPATIBILITY.md                 minimum Claude Code version and why
```

## Manifest

`plugin.json` needs `name`, `version`, `description`, `author`, `license`, `repository` and `keywords`.
The name must match the directory and the marketplace entry. Do not put `version`, `skills` or `agents`
in the marketplace entry: `plugin.json` and the default folders are the source of truth.

## Dependencies

- Declare every plugin you reference, with a range: `{ "name": "research-tools", "version": "^1.0.0" }`.
- Refer to components by their full name, `plugin:component`, also in an agent's `skills` list.
- No cycles. A shared skill lives in one plugin; do not copy it.
- A range only resolves if the dependency has a release tag, so dependencies are released first.

## Components

- A `description` is one line. Say what the component does, when to use it, and when not to.
- An agent lists its `tools`. Give it the smallest set that does the job.
- Use `${CLAUDE_PLUGIN_ROOT}` for files of the plugin and `${CLAUDE_SKILL_DIR}` for files of a skill.
  An installed plugin runs from a cache, so any other path breaks.
- Do not assume a repository layout. Take paths and commands as inputs, or discover them and say what
  you found.

## Check your change

```bash
npm run check
npm run check:bumps    # after git fetch --tags origin
npm test
claude plugin validate .
claude plugin validate ./plugins/<plugin>
claude --plugin-dir ./plugins          # try it in a session
```

Behavior evals call the model with your account, so they do not run in CI. Run them when you change a
prompt, and paste the summary into the pull request:

```bash
npm run eval -- --runs 1                       # all plugins
npm run eval -- --runs 1 --case zod-question   # one case
```

Run them from the repository root like this. `claude plugin eval ./plugins/<plugin>` cannot load the plugins a
plugin depends on, and Claude Code then disables it. For the same reason, `case.yaml` lists the plugin and all its
dependencies in `plugins`.

`--scaffold` runs the setup scripts of the cases, so read them first if you did not write them.

## Pull request checklist

- [ ] One plugin per pull request, unless the change needs both.
- [ ] Version bumped by [SemVer](docs/RELEASES.md#versions), with a changelog entry.
- [ ] README and COMPATIBILITY.md still match.
- [ ] New behavior has an eval, and an eval for when it must stay quiet.
- [ ] The commands above pass.
- [ ] Code from another author has its source and license in the plugin's `THIRD_PARTY.md`.
