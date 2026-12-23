# pro-design: project notes

A Claude Code skill, packaged for sharing. Start with the [README](../README.md).

- `skills/pro-design/SKILL.md` is the workflow: read, direct, build, prove. It opens a file from `references/` only when a step needs it.
- `skills/pro-design/tools/` holds the browser tests: `check.sh` (generic look), `visit.mjs` (can a visitor find things), `words.mjs` (does the copy sound generated), `motion.mjs` (smoothness), `look.mjs` (competitor sheets). `scene.js` is the starting point for live WebGL scenes, `studio.py` renders objects in Blender.
- `references/client.md` and `references/legal.md` are the client option, with `tools/launch.mjs` as its launch check. They open only for `/pro-design client …`.
- `references/game.md`, `references/game/` and `tools/game/` are the game option: the flow, one file for each professional, browser plumbing (`core.js`), the play test (`play.mjs`) and a C++ starter (`native/`). They open only for `/pro-design game …`.
- `skills/hallmark/` is the checker `check.sh` runs, unchanged.
- `install.sh` copies both skills into `~/.claude/skills`, backs up older copies, and downloads Transitions from its author, whose license doesn't allow passing it on.
- `docs/images/` holds the README showcase: animated WebP recordings and stills (the hive dashboard was rebuilt from zero on 2026-12-23) of the example pages, which are not in this repository. The businesses in them are invented.

- The winning sketch gets a phone version after the scoring, so the phone can't push the choice toward safer ideas (`references/expressive.md`, section 3).

- `examples/the-better-half/` is the first full run of the game option: the code of the game at https://the-better-half.vercel.app and its scene plans. Its story and drawings have their own license. The plan for the rest of the story is not in this repository.
- The scene producer (`references/game/scene.md`) plans each game scene before it's built and reviews it afterwards as a storyboard.

State on 2026-12-24: tested on a Mac. Linux and Windows are untested.
