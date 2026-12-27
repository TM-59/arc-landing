# Arc Landing

Choose speed and angle to land on the target in at most three throws. Enter two numbers such as **16.5 45**. The result says by how many metres you landed short or long, how far the wind moved the landing, and draws an ASCII trajectory. There are five levels: the first is **30 ± 2 metres** with a wind to the right, the other four are placed by a fixed seed (the same on every machine) with their own target and wind. **r** retries the level from scratch, **n** goes to the next level, **q** or EOF exits; invalid input consumes no throw.

Wind is a constant horizontal acceleration, **+1.2 m/s²** to the right on level 1 and between −1.8 and +0.9 m/s² on the others. Julia integrates motion with fixed-step velocity Verlet (at most 0.02 seconds per step) and interpolates the ground crossing. Gravity is 9.81 m/s², without drag. The exact no-wind equations remain as `flight` for comparison; `trajectory` accepts wind and step size for experiments. This is an aiming model, not a weather simulation.

![Actual CLI output](docs/images/play.png)

The last two screens of the real CLI demo (`make demo`) on 2026-11-11: level 1 won, then a short throw on level 2. Its stdout is in [docs/images/screen.txt](docs/images/screen.txt) and is rendered in a monospace viewer for the image. The game runs in a terminal.

**Theory handbook**: [docs/theory/](docs/theory/README.md) — 9 statements (projectile motion, the wind as a constant acceleration, why the step is exact, the interpolated landing and its error, the shortened step, the target and turns, input validation, the character plot, the five seeded levels with retry and next), each with its equation, assumptions, derivation, code, tests and a figure. `make theory-figs` regenerates the figures and the measured values; `make theory-check` checks the coverage table.

## Play in the browser (no server)

`make web` checks the JavaScript physics (`web/rules.mjs`) against Julia (`web/vectors.json`, written by
`julia --project=. scripts/web_vectors.jl`: the five seeded levels and range, time, peak and sample count for
1275 throws; `test/runtests.jl` keeps the file equal to the module) with `node --test`, then copies the page to
`dist/`. Open `dist/index.html` through any static file server. Set speed and angle with the buttons (or the
arrow keys), throw, and read how far short or long you landed and how much the wind moved it. "How to play" at the top
opens a page with the goal, the first throws, every control and the words of the game; the button next to it
switches between English and Japanese. Keys: arrows (speed, angle), Enter (throw), R (retry), N (next level). The owner plays it
on a private site behind an owner-only gate, which runs `make web` to build it. The terminal game stays as it is.

![The browser version on an iPhone-sized screen](docs/images/web-portrait.png)

## Install and play

Linux x86-64, no sudo or containers. Install the current stable runtime as checked on 2026-12-11 ([Julia manual downloads](https://julialang.org/downloads/manual-downloads/)).

```sh
curl -fLO https://julialang-s3.julialang.org/bin/linux/x64/1.13/julia-1.13.4-linux-x86_64.tar.gz
curl -fLO https://julialang-s3.julialang.org/bin/checksums/julia-1.13.4.sha256
awk '$2 == "julia-1.13.4-linux-x86_64.tar.gz"' julia-1.13.4.sha256 | sha256sum -c -
mkdir -p "$HOME/.local"
tar xzf julia-1.13.4-linux-x86_64.tar.gz -C "$HOME/.local"
export PATH="$HOME/.local/julia-1.13.4/bin:$PATH"
julia --project=. --startup-file=no -e 'using Pkg; Pkg.instantiate()'
julia --project=scripts/report --startup-file=no -e 'using Pkg; Pkg.instantiate()'
```

The local report adapter runs on Python 3.14 through [uv](https://docs.astral.sh/uv/) (`uv run --locked`); the tests write JUnit through TestReports in the `scripts/report` environment. From this repository:

```sh
make play
make demo
make test
make check
make check-style   # JuliaFormatter, Aqua, JET; Ruff and mypy for scripts/
```

`test` runs native unit tests; `check` also drives a real CLI victory. JUnit XML and schema-versioned summary JSON go to ignored `test-results/`. No test contacts a live service. PR CI runs `make check-style`, the unit tests and `node --test web/rules.test.mjs` (the browser physics against `web/vectors.json`) only.

M3 is implemented: five fixed-seed levels, the reason for a miss, retry and next. Terminal accessibility, Windows and macOS execution, long sessions and player enjoyment are unverified.

Verified on Linux (Julia 1.13.4): 381 native Test results + 1 CLI smoke, all passing. See [requirements](docs/requirements.md).
