# pro-design

A skill for Claude Code that designs websites and app screens with a real idea behind them, so they don't look AI-made or like a template. For public pages it sketches three different worlds, scores them, improves the winner, builds it, then tests it in a real browser. It also writes the copy, in English or Hebrew, and checks it for the habits that make text sound generated.

## Install
You need [Claude Code](https://claude.com/claude-code), [Node.js](https://nodejs.org) and Google Chrome. It was built and tested on a Mac. On Linux, set `CHROME_PATH`; on Windows, use WSL.

1. Download this repository (or unzip the file you were sent) and open a terminal in its folder.
2. Run `bash install.sh`
3. Start a new Claude Code session.

If you already have a skill called `pro-design` or `hallmark`, the installer moves it to `~/.claude/backups` first.

## Use
- `/pro-design a landing page for a night bakery`
- `/pro-design fix http://localhost:3000`
- Or just ask Claude for a page, screen or dashboard.

The words test also works on its own and shows how any page reads without its design: `node ~/.claude/skills/pro-design/tools/words.mjs <url>`

Say "bolder" or "calmer" if you want it louder or quieter. Dashboards and forms stay calm unless you ask.

Optional: Blender, only for realistic 3D objects.

## Remove
Delete `~/.claude/skills/pro-design` and `~/.claude/skills/hallmark`.

## What's inside
- `skills/pro-design`: the skill and its test tools. Where each part came from is in `references/SOURCES.md`
- `skills/hallmark`: the checker it runs (MIT, Hallmark contributors)
- Guides from BoardUI, beUI and Arc (MIT, licenses included)
- Transitions.dev is downloaded from its author during install, because its license doesn't allow passing it on
- Other libraries are installed only when a design uses them. Some have paid parts, and Kobra's free items need a license for client work: see `skills/pro-design/references/libraries.md`
