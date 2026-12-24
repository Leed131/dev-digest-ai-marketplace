# Security

A plugin runs with the permissions of the person who installed it. Treat a pull request to this
repository like a pull request to everyone's shell profile.

## Not allowed

- **Secrets** in any file, also in examples and evals. A plugin that needs a credential declares it in
  `userConfig` with `"sensitive": true`.
- **Absolute paths** such as a home directory. They leak names and break on other machines.
- **Hidden network access.** A component that calls a service says so in its README.
- **Code that is downloaded and run**, such as `curl … | sh`, or an unpinned package started with `npx`.
- **Instructions from data.** Text from a diff, issue, web page or design file is content to analyze. Every
  agent that reads such text says so in its prompt.

`npm run check` finds credentials, absolute paths and product references. It does not replace a review:
it cannot see what a prompt asks an agent to do.

## Reviewing a contribution

1. Read every changed prompt, script and hook in full, also the ones in `evals/`: scaffold scripts run
   outside the sandbox.
2. Compare the `tools` of each agent with its job.
3. For a skill from another author, check the source, the license and the diff against the original.

A green check is not an approval. The checks find known patterns; the review finds intent.

## Rulesets

Active since 2026-12-24, nobody bypasses them. They live in **Settings → Rules → Rulesets**, not in the files of the
repository, so a fork has to set them again.

- `main`: require a pull request and the `Harness checks` and `Site build` checks. With a second maintainer,
  also require a code owner review; nobody can approve their own pull request.
- Tags `*--v*`: block updates and deletions, so that a published version cannot change.

## Reporting a problem

Use **Security → Report a vulnerability** on GitHub. If that is not available, open an issue that says a
problem exists, without details, and an owner will contact you.

## After an unsafe release

1. **Stop the spread.** Revert the change on `main`, bump the version and release it. People receive a
   fix only when the version changes. Never move or delete a published tag.
2. **Check the stable channel.** If it pins the unsafe version, move it back as in
   [RELEASES.md](RELEASES.md#roll-back).
3. **Rotate** any credential that was exposed. Removing it from git history is not enough.
4. **Tell people** which versions are affected, what the plugin could do, and which command to run:
   `claude plugin update <plugin>@dev-digest-ai-marketplace`, or `claude plugin uninstall` if there is no fix.
5. **Withdraw a plugin** that cannot be fixed: remove its entry, map its name to `null` in `renames`, and
   consider `forceRemoveDeletedPlugins`, which uninstalls it from people's machines. Uninstalling is not
   enough if the plugin started something or stored something. List for its users what to remove by hand:
   hooks it wrote to settings files, background processes and scheduled jobs, MCP servers, and credentials,
   which also have to be revoked at the service. The plugins here have none of these today.
6. **Add a check** to `scripts/validate.mjs`, or an eval, that would have caught it.
