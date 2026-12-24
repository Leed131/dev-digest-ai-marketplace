# Verification

What was checked on the published releases, and how. Checked on 2026-12-23 on macOS with Claude Code 2.1.337
(auto-update: 2.1.357), in a copy of an existing Python project that has no DevDigest files.

| Claim | Evidence |
|---|---|
| `sdd-engineering@1.0.0` works without DevDigest files | Installed from GitHub with project scope. The workflow wrote a spec with 11 criteria, a plan with 3 tasks, the code and its tests. Architecture gate `PASS`, 13 of 13 requirements verified. The project's full test suite passes: 24 tests before, 79 after |
| Dependencies install and load without errors | `claude plugin list --json`: 4 plugins, enabled, project scope, no errors after every step |
| The active version is known | The `init` event of a session (`--output-format stream-json`) lists plugin, version and cache path, without `plugin_errors` |
| Updating the catalog and the plugin are separate | After `marketplace update`: still 1.0.0. After `plugin update`: 1.1.0, dependencies 1.0.0 |
| 1.1.0 has the new behavior | Evals `spec-covers-every-requirement`, `planner-rejects-open-requirement` and `verifier-needs-check-output` pass. In the project, the planner refused a spec with an open requirement |
| Nothing old broke in 1.1.0 | The 8 older evals of the plugin pass too, one run each |
| The stable channel gives back 1.0.0 | After the switch, a session loads 1.0.0 from the stable cache. The smoke eval `verifier-finds-gap` passes on the tag |
| Going back to latest works | 1.1.0 again, no leftovers of the other channel |
| Auto-update works | A new session updated `research-tools` from 1.0.0 to 1.0.1 without a command |

## Not verified

- Installation on a second person's machine. The project was a different one, the computer was the maintainer's.
- Repeated eval runs. One run per case shows that a case can pass, not how often.
- An eval for the `run-plan` rule about tasks that only run checks.

How to repeat the steps: [RELEASES.md](RELEASES.md). Cost: [COST-BASELINE.md](COST-BASELINE.md).
