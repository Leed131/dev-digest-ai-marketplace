# Cost baseline

Measured on 2026-12-23. Loading skills on demand made the scenario about 36 % cheaper (median). A change in latency was not shown: the difference is within noise.

## Scenario

`scripts/cost-experiment.mjs` asks for a spec and then a plan for one small function in a fixture project. The model setting, prompt, fixture and checks are the same in every run. The variants alternate.

The only change between them: the four agents of `sdd-engineering` no longer preload technical skills with `skills:`. They load a skill when the task needs it, and `references/skill-map.md` says which one.

## Result

Three runs per variant. All values are medians, except the ranges and the pass rate.

| | Before: skills preloaded | After: skills on demand |
|---|---|---|
| Commit | `59791cd75d08` | `48a3ef3d079e` |
| `sdd-engineering` version | 1.0.0, before release | 1.0.0, before release |
| Cost, USD | 0.857 | 0.545 |
| Cost range, USD | 0.725 to 0.950 | 0.449 to 0.635 |
| Latency, s | 160 | 142 |
| Latency range, s | 121 to 163 | 117 to 143 |
| Input tokens | 30 | 26 |
| Output tokens | 15,941 | 14,319 |
| Cache read tokens | 502,540 | 219,428 |
| Cache write tokens | 90,862 | 44,788 |
| Model responses in the stream | 13 | 11 |
| Tool calls | 15 | 12 |
| Runs passed | 3/3 | 3/3 |
| Critical failures | 0 | 0 |
| **Cost per successful workflow, USD** | **0.844** | **0.543** |

Cost per successful workflow is the cost of all runs of a variant divided by the runs that passed the quality gate.
A failed run would make it higher. The workflow here is spec and plan; implementation and review are not included.

## Quality gate

A run passes only if all critical checks of `scripts/cost-experiment.mjs` pass: the spec and the plan exist, the
spec covers the empty query, the criteria are numbered, the plan covers every criterion and invents none, and nothing else in the project changed.
The change is kept only if the pass rate does not drop and the cost ranges do not overlap.

Models: `claude-sonnet-5-5` for the main session, `claude-opus-5-5` for the two agents. Claude Code 2.1.337. The cost is the estimate that Claude Code reports, not an invoice. All six runs together: about 4.16 USD.

**Decision:** the change is kept. The quality checks still pass, no critical failure was added, and the cost ranges do not overlap.

## Limits

- Three runs of one simple scenario are a small sample. Within each variant, every run was cheaper than the one before; the reason is unknown.
- In the "after" runs no agent loaded a skill at all. The numbers show the saving from not preloading. They do not show that agents load the right skill when a task needs one.
- The checks are formal: files exist, criteria are numbered and covered by the plan, nothing else changed. They do not compare the depth of the specs and plans.
- Some shell commands of the agents were denied by the permission settings in five of the six runs, which adds variance.
- False negatives were not compared. The scenario has no seeded defect, so it cannot show whether the reviewers
  miss more after the change. The evals `finds-violation` and `verifier-finds-gap` have a seeded defect and pass
  after the change, one run each, without a "before" run.
- The implementer and the reviewers changed too, but are not part of this scenario.

## Repeat it

```bash
node scripts/cost-experiment.mjs --runs 3 59791cd75d08 48a3ef3d079e
```

This calls the model on your own account. An optimization counts only if the quality checks still pass and the ranges do not overlap. Otherwise the result is "within noise".
