# Libraries: install and quirks

All installs were tested on 2026-12-22 (Next 16.5, React 19, Tailwind 4, shadcn 4.24). They need React 19, Tailwind 4 and a `components.json` (`npx shadcn@latest init -d`). Commit first, so the diff shows what an install changed.

| Library | Install | License |
|---|---|---|
| Transitions | Copy the snippet; `transitions/_root.css` once | Free in any project; don't republish the library |
| EvilCharts | `@evilcharts/recharts-<area\|line\|bar\|composed\|pie\|radial\|radar\|sankey\|heatmap>-chart` | MIT |
| BoardUI | `npx boardui@latest init -y`, then `npx boardui@latest add <name> --yes` | MIT; Pro items paid |
| Arc | `https://uiarc.dev/r/<name>.json` | MIT; Pro items paid |
| beUI | `@beui/<slug>` | MIT; Pro items paid |
| Bencho | `https://bencho.dev/r/<name>.json` | MIT |
| Liquid Glass | `npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/<name>.json` | MIT |
| Paper Shaders | `npm i @paper-design/shaders-react@0.0.84` (or `@paper-design/shaders`, no framework). Pin it: updates break | Apache 2.0; no credit needed on a site |
| HorizonX | `https://horizonx.so/r/<name>.json` | Free drops OK in client work, not in kits; the rest is a paid plan |
| Kobra | `@kobra/<name>` + registry entry below | Free items: treat as personal use only; client work needs a license |

## Quirks
- **EvilCharts**: usage is at `https://evilcharts.com/docs/recharts/<area-chart>/static.md`, and shared options at `/docs/chart-config.md`. Set `colors` in `chartConfig` from your tokens; the examples' colors are not yours. On Next 16, wrap each chart in `<Suspense>` inside a fixed-height box, or `next build` fails on `Math.random()`.
- **BoardUI**: `init` rewires global styles and expects Inter. Use it on new projects, then swap the font and accent (`boardui/references/theming.md`).
- **Arc**: import `@/components/arc/foundation.css` once in the root layout. It expects `--font-geist` and `--font-inter`; point both at your own fonts.
- **beUI**: it asks to overwrite `lib/utils.ts` even with `--yes`. `yes n |` keeps yours. Put `overflow: clip` on the parent of `number-ticker`, or its hidden digits stretch the page.
- **Liquid Glass**: set the tsconfig `target` to ES2018 or later. If the error stays, run `npx tsc --noEmit --incremental false`. Never edit the engine. One or two glass controls, never whole panels.
- **HorizonX**: give the parent a width and height.
- **Kobra**: add `"registries": {"@kobra": "https://kobra.systems/r/{name}.json"}` to `components.json`. Toast, carousel, video, morphing-icons and ai-editor are listed as free but pull in paid parts and fail.

## Names
- **Bencho**: budget-donut, huddle, card-swap, asset-swap, stacked-bars, wake-slider, ascii-wake, context-meter, slingshot, rolling-counter, toast-stack, folding-bill, emoji-reactions, heat-word, image-compare, like, signature, voice-note, eye-tracker, time-scrubber, particles, label-input, one-time-code, generate, step-player, todo-tower, image-accordion, glass-bubble, action-node, magnet-select, slide-confirm, picker, checklist, carousel, palette, liq-toggle, dock, sound, pull, aspect, tilt, drag-ball, seek, liq-create
- **Liquid Glass**: button, action-button, tabs, badge, slide-to-confirm, card, button-group, slider, switch, checkbox, select, dropdown-menu, popover, menu, search, input, dialog, accordion, toast, date-reel, sweep
- **Paper Shaders**: over an image: fluted-glass, water, paper-texture, halftone-dots, halftone-cmyk, image-dithering, lens-distortion, heatmap, liquid-metal, gem-smoke. On their own: god-rays, smoke-ring, grain-gradient, mesh-gradient, metaballs, voronoi, warp, waves, swirl, spiral, neuro-noise, dot-orbit, color-panels, pulsing-border
- **HorizonX free**: plasma-orb (AI agent states), ember-sun, ember-eclipse, opal-loop, elastic-mesh
- **Kobra free**: command-menu, input-otp, navigation-menu, conversation, halftone-dots, sound

Not listed or not found? Fetch `<site>/llms.txt` and grep it.
