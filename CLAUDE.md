# Development rules

Use the native package manager and test framework.
Runtime: track the current supported stable Julia release (1.13.4) without an upper version cap; keep Project.toml, the Manifest.toml files, .github/workflows/unit.yml and README.md aligned.
Keep each milestone small and covered by meaningful tests.
Run make test and make check locally; never use containers.
Keep generated test reports, dependencies and secrets out of Git.
Use only original terminal text; no imported art, audio or fonts.
Public commits and pull requests must have no generated author trailers.
Run light unit checks only on pull requests, with paths and concurrency filters.
Keep docs/theory in step with the code: a new law or rule gets a page section, a figure and a table row in the same pull request; make theory-figs and make theory-check must pass, and the README's statement count (9) must match the table.
Style: make fmt rewrites; make check-style runs JuliaFormatter, Aqua and JET (style/ environment) and Ruff (every rule) and mypy strict on scripts/.
No ignore files, excludes or inline suppressions; fix the code. Ruff leaves out only the side of contradicting pairs: D203/D213, COM812 (formatter) and S603 (S607 needs absolute paths found at run time).
Story playback controls (#13): there are no story scenes. A pull request that adds a timed one adds skip, 2x fast-forward, 0.5x slow, pause and resume in the same pull request.
