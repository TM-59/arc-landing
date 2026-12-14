# Writes web/vectors.json: the five levels and Julia's flight for a grid of throws.
# The static browser version (web/rules.mjs) re-implements the physics in JavaScript;
# `node --test web/rules.test.mjs` checks it against this file, and test/runtests.jl checks
# that the file still matches the Julia module, so the two cannot drift apart.
using ArcLanding

const SPEEDS = 2:2:30
const ANGLES = 5:5:85

num(x) = repr(Float64(x))

function render()
    winds = sort(unique([0.0; [l.wind for l in ArcLanding.LEVELS]]))
    levels = join(
        [
            "{\"centre\":$(num(l.centre)),\"half\":$(num(l.half)),\"wind\":$(num(l.wind))}"
            for l in ArcLanding.LEVELS
        ],
        ",",
    )
    rows = String[]
    for wind in winds, speed in SPEEDS, angle in ANGLES
        f = trajectory(speed, angle; wind = wind)
        push!(
            rows,
            "[$(num(speed)),$(num(angle)),$(num(wind)),$(num(f.range)),$(num(f.time)),$(num(f.height)),$(length(f.points))]",
        )
    end
    "{\"levels\":[$levels],\"flights\":[\n" * join(rows, ",\n") * "\n]}\n"
end

if abspath(PROGRAM_FILE) == @__FILE__
    path = joinpath(@__DIR__, "..", "web", "vectors.json")
    write(path, render())
    println(
        "wrote vectors.json: ",
        length(SPEEDS) * length(ANGLES),
        " throws x ",
        length(unique([0.0; [l.wind for l in ArcLanding.LEVELS]])),
        " winds",
    )
end
