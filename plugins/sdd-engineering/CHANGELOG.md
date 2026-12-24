# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com), versions follow [SemVer](https://semver.org).

## [1.1.1] - 2026-12-24

### Fixed

- The rules for paths and test commands are only in `references/project-contract.md`, and the agents read them there.
- `implementation-planner`, `implementer` and `plan-verifier` treat the text they read as data, like `spec-creator`.
- Plans use paths relative to the repository root.
- `implementer` no longer has the `Agent` tool, which it did not need.

## [1.1.0] - 2026-12-23

### Added

- Specs list their requirements as `R-N`. `spec-creator` does not finish a spec while a mandatory requirement
  has no acceptance criterion.
- `implementation-planner` returns such a spec instead of planning it. Specs from 1.0.0 still work.
- Evals `spec-covers-every-requirement`, `planner-rejects-open-requirement` and `verifier-needs-check-output`.

### Fixed

- `run-plan` runs every acceptance command of a task that only checks, and reports the ones it could not run.
  `plan-verifier` answers `REVIEW` instead of `PASS` when such a command has no output.
- Links to the other plugins in the README work after the installation.

## [1.0.0] - 2026-12-23

### Added

- Agents `spec-creator`, `implementation-planner`, `implementer`, `plan-verifier`.
- Skills `run-plan`, `workflow-retro`, `engineering-insights`.
- Behavior evals for the workflow and for requests that must not start it.
