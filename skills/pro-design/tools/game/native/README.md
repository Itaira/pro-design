# Native game starter

A small working game: a heavy iron ball in a yard of stone walls. It exists so there's something to change, not to keep. SDL3, bgfx, Jolt Physics, glm, flecs, Dear ImGui, spdlog, fmt, FreeType and HarfBuzz each do one job.

```
cmake -B build -G Ninja -DCMAKE_BUILD_TYPE=Release     # downloads the ten libraries, about 3 minutes and 1.6 GB with the build
cmake --build build --target game                      # about five minutes the first time, seconds after that
build/game                                             # F1: tuning panel, R: another yard, Esc: quit
build/game --test 3600 --seed 7                        # no window: a bot plays twice, the results must match
build/game --shot yard.png --at 300                    # saves a picture and quits. Also --hebrew and --panel
```

| File | Job | May know about |
|---|---|---|
| `src/sim.*` | The rules: flecs holds the things, Jolt moves them, events say what happened | Nothing else. It's a separate library, so it can't draw by mistake |
| `src/render.*` | Sun, shadows, stone and iron, letters, the ImGui panel | Reads the rules |
| `src/text.*` | FreeType and HarfBuzz, right-to-left included | Letters only |
| `src/main.cpp` | Window, hands, clock, camera, sound, test and picture modes | Everything |
| `shaders/` | Written once, compiled for each graphics system | |

**Making it yours:** put the font in `assets/font.ttf`, change `Tuning` and `build()` in `sim.cpp` into your toy, then the look in `fs_solid.sc`. Add an event before you add an effect. Built and tested on macOS with Metal; the Windows and Linux paths are written but not tested here.
