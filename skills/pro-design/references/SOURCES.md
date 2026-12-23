# Sources

Copied on 2026-12-22 after a read-through and a scan for unsafe instructions. Each upstream `SKILL.md` was renamed `GUIDE.md` so it doesn't load as a separate skill. Nothing else was changed.

| Folder | Upstream | Version |
|---|---|---|
| `transitions/` | github.com/Jakubantalik/transitions.dev `skills/transitions-dev` | c9e1950 |
| `boardui/` | github.com/BoardUI/boardui `plugins/boardui/skills/boardui` | 8190cb4 |
| `beui/` | github.com/starc007/ui-components `skills/beui` | c224834 |
| `arc/` | uiarc.dev/r/arc-skill.json | fetched 2026-12-22 |

The library list came from a Facebook reel by "Mihail - AI Developer" (facebook.com/share/r/19uDXAS6Zx). The sites in `inspiration.md` came from two reels by janm_ux (facebook.com/share/r/1JeZ5CbiCk and /1BZMRc68Hm), checked on 2026-12-23; nothing was copied from them. Paper Shaders (github.com/paper-design/shaders, 0.0.84, Apache 2.0) is installed per project, not copied. The fill or effect split comes from Figma's `figma-shaders` skill (github.com/figma/mcp-server-guide), and the idea of testing with people from Anthropic's `user-research` (knowledge-work-plugins, Apache 2.0); both reached through a third janm_ux reel (/1D8ZACLpP4). To update a folder, read the upstream diff first, then copy it over.

`words.md` and `tools/words.mjs` (2026-12-23) are our own, written after reading github.com/skills-il/localization `hebrew-ai-text-humanizer`, github.com/Skills-Plugins/hebrew-dugri and github.com/blader/humanizer (all MIT). None was copied: they edit posts and emails, not pages, and advice on fooling AI detectors was left out.
