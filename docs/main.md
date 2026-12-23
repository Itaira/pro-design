# pro-design: project notes

A Claude Code skill, packaged for sharing. Start with the [README](../README.md).

- `skills/pro-design/SKILL.md` is the workflow: read, direct, build, prove. It opens a file from `references/` only when a step needs it.
- `skills/pro-design/tools/` holds the browser tests: `check.sh` (generic look), `visit.mjs` (can a visitor find things), `words.mjs` (does the copy sound generated), `motion.mjs` (smoothness), `look.mjs` (competitor sheets). `scene.js` is the starting point for live WebGL scenes, `studio.py` renders objects in Blender.
- `skills/hallmark/` is the checker `check.sh` runs, unchanged.
- `install.sh` copies both skills into `~/.claude/skills`, backs up older copies, and downloads Transitions from its author, whose license doesn't allow passing it on.

State on 2026-12-23: tested on a Mac. Linux and Windows are untested.
