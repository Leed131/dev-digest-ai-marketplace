# Cost baseline

Status: **not measured yet.** The numbers are added after the workflow plugin exists.

## Method

- One fixed scenario: write a spec and a plan for a small feature in a fixture project.
- The same model, prompt, fixture and acceptance checks for every run, at least three runs per variant.
- One change at a time. The model and the routing stay the same.
- An optimization counts only if the quality checks still pass, no critical failure was added, and the
  cost or latency drops by more than the spread between runs. Otherwise the result is "within noise".

## Recorded for each variant

Plugin versions and commit SHA, model, input, output and cache tokens, API and tool calls, median cost,
median latency, pass rate, critical failures.
