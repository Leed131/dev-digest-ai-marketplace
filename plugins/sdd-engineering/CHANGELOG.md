# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com), versions follow [SemVer](https://semver.org).

## [1.1.0] - 2026-12-23

### Added

- Specs list their requirements as `R-N`. `spec-creator` does not finish a spec while a mandatory requirement
  has no acceptance criterion.
- `implementation-planner` returns such a spec instead of planning it. Specs from 1.0.0 still work.
- Evals `spec-covers-every-requirement` and `planner-rejects-open-requirement`.

## [1.0.0] - 2026-12-23

### Added

- Agents `spec-creator`, `implementation-planner`, `implementer`, `plan-verifier`.
- Skills `run-plan`, `workflow-retro`, `engineering-insights`.
- Behavior evals for the workflow and for requests that must not start it.
