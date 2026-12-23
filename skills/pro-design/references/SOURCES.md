# Sources

Copied on 2026-12-22 after a read-through and a scan for unsafe instructions. Each upstream `SKILL.md` was renamed `GUIDE.md` so it doesn't load as a separate skill. Nothing else was changed.

| Folder | Upstream | Version |
|---|---|---|
| `transitions/` | github.com/Jakubantalik/transitions.dev `skills/transitions-dev` | c9e1950 |
| `boardui/` | github.com/BoardUI/boardui `plugins/boardui/skills/boardui` | 8190cb4 |
| `beui/` | github.com/starc007/ui-components `skills/beui` | c224834 |
| `arc/` | uiarc.dev/r/arc-skill.json | fetched 2026-12-22 |

The library list came from a Facebook reel by "Mihail - AI Developer" (facebook.com/share/r/19uDXAS6Zx). The sites in `inspiration.md` came from two reels by janm_ux (facebook.com/share/r/1JeZ5CbiCk and /1BZMRc68Hm), checked on 2026-12-23; nothing was copied from them. Paper Shaders (github.com/paper-design/shaders, 0.0.84, Apache 2.0) is installed per project, not copied. The fill or effect split comes from Figma's `figma-shaders` skill (github.com/figma/mcp-server-guide), and the idea of testing with people from Anthropic's `user-research` (knowledge-work-plugins, Apache 2.0); both reached through a third janm_ux reel (/1D8ZACLpP4). To update a folder, read the upstream diff first, then copy it over.

`game.md`, `game/` and `tools/game/` (2026-12-23) are our own. The lenses in `game/design.md` are long-known ideas from their authors: self-determination (Deci, Ryan), flow (Csikszentmihalyi), blame after failure (Weiner), peak and end (Kahneman), fast and slow thinking (Stanovich, West, Kahneman), open tasks (Zeigarnik), the pre-mortem (Klein). Which ones earn a place in a game project was learned from github.com/Stanestane/game-design-skills-bundle, a set of 46 focused design audits. Its license is PolyForm Noncommercial, so nothing was copied and it isn't included; someone who wants its full step-by-step audits can install it next to this skill for noncommercial work. The engine and library choices in `game/tech.md` were picked with the help of github.com/raizam/gamedev_libraries and github.com/DJLink/list-of-game-engines-and-frameworks (no license, linked only). The native starter downloads SDL3, bgfx, Jolt Physics, glm, Dear ImGui, flecs, spdlog, fmt, FreeType and HarfBuzz from their authors when it's built.

`words.md` and `tools/words.mjs` (2026-12-23) are our own, written after reading github.com/skills-il/localization `hebrew-ai-text-humanizer`, github.com/Skills-Plugins/hebrew-dugri and github.com/blader/humanizer (all MIT). None was copied: they edit posts and emails, not pages, and advice on fooling AI detectors was left out.

**The writer (`game/story.md`, 2026-12-23)**: own wording, built on ideas from Frictional Games' essays on interactive storytelling (Thomas Grip: the 4-Layers approach and the five core elements), interviews with Ian Dallas (*What Remains of Edith Finch*: start from a feeling) and Natalia Figueroa (*Fran Bow*: clues that support an open ending), Daniel Mullins on *Inscryption*, the Three Clue Rule (Justin Alexander), Dan Harmon's story circle, the "therefore/but" test (Trey Parker and Matt Stone), and an essay on anticipation from *The Game Narrative Kaleidoscope* (spectrecollie.com).

**Creepiness (`game/creepy.md`, 2026-12-23)**: own wording, built on Francis McAndrew and Sara Koehnke's study "On the nature of creepiness" (2016: uncertainty about whether there's a threat) and Mark Fisher's *The Weird and the Eerie* (something present where nothing should be, nothing where something should).
