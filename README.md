# pro-design

**A Claude Code skill that designs websites around one idea only that business could use, then opens them in a real browser and tests them.**

![A night bakery's website. The word "bread" glows behind a steamed-up window, a hand wipes the steam away, and scrolling leads through the glass to the bread list and out to a rainy street](docs/images/bakery.webp)

This bakery sells bread through a window from three in the morning, so its site is that window. You can wipe the steam with your hand. Scrolling takes you inside to the bread list, then out to the wet street where the light is on.

```
/pro-design a landing page for a night bakery
```

[Install](#install) · [Showcase](#showcase) · [How it works](#how-it-works) · [Client projects](#client-projects) · [Tests](#the-tests)

## Showcase

The skill made these pages as tests. The businesses are invented, but the pages work: these are recordings and screenshots of them running in Chrome.

### A clinic where letters go missing

![A hearing clinic's headline pressed into pink satin. The letters s, f and th fade out of "You just can't follow what they say" and return when the pointer passes over them](docs/images/hearing.webp)

Hearing loss often starts with quiet, high sounds like *s*, *f* and *th*, so those letters sink out of the headline. Pass a hand over the satin and they come back. A button does the same for people using a keyboard, and screen readers always get the full sentence.

### A page that knows what time it is

| 22:30, still closed | 03:10, the window is open | 06:50, morning |
|---|---|---|
| ![The word is a thin outline of light in a dark window](docs/images/bakery-2230.webp) | ![The word is full and glowing yellow](docs/images/bakery-0310.webp) | ![The same window in pale daylight](docs/images/bakery-0650.webp) |

The bakery follows the visitor's clock. The word on the glass (לחם, "bread") fills out as opening time gets closer.

### A dashboard you can stand in

![A beehive dashboard set in a real meadow. The sun crosses the grass as the pointer moves along the day, bees leave the hives as threads of light, a swarm pours out of hive 4 at 11:40 and settles in an apple tree, and the view moves in on that hive](docs/images/hives.webp)

A beekeeper judges a hive by its traffic, so the dashboard is the meadow itself and every flight is a thread of light. Busy hives glow. Hive 9 barely flies, and hive 11 has gone silent. Move along the day at the bottom and the sun moves with you, until hive 4 swarms at 11:40 and its bees settle in the apple tree.

![Hive 4 up close: when it swarmed, what happened, what to bring, a button to add it to the round, and the swarm hanging in the tree beside it](docs/images/hives-close.webp)

It's still a tool. The headline says how many hives need a visit, each problem comes with what to bring, and one button plans the whole round. The meadow was rendered in Blender once for every hour of the day, and the page draws the wind, the bees and the swarm live.

Dashboards stay quiet unless you ask for more. This one was asked to be bold.

### On a phone

| Bakery | Clinic | Dashboard |
|---|---|---|
| ![The bakery on a phone, with the letters stacked down the screen](docs/images/phone-bakery.webp) | ![The clinic on a phone](docs/images/phone-hearing.webp) | ![The dashboard on a phone, looking down the rows of hives from the end of the meadow](docs/images/phone-hives.webp) |

The phone gets its own composition, sketched before the page is built. The bakery's letters stack, and the dashboard looks at the same meadow from its narrow end, so all twelve hives fit.

### What changed when it learned to be bolder

| An early version of the skill | The skill today |
|---|---|
| ![The same bakery as large flat letters on a plain background](docs/images/bakery-before.webp) | ![The bakery as a lit, steamed-up window](docs/images/bakery-0310.webp) |

It's the same bakery. The first attempt was tidy and flat. Today the skill has to sketch three different worlds, score them, and improve the winner before it builds the page.

## How it works

1. **Read.** It looks at your project and keeps your design system if you have one. For a new public page it also studies three competitors, to see what visitors expect and what nobody is doing.
2. **Direct.** It writes six lines before any code: the job, the idea, the type, the color, the layout and the one moment people will remember. If a competitor could use those lines, it rewrites them.
3. **Sketch.** For a public page it builds three quick scenes and scores each one: could only this business use it, would you stop for it, does it have depth, a mood, and a clear message? The winner then gets its own phone version, with the same scene framed for a small screen. The phone never makes the idea safer.
4. **Build.** It improves the winner and builds it with real text, loading and error states, phone and desktop layouts, and right-to-left when there's Hebrew. A missing fact stays marked `[CLIENT: …]`; it never makes up a price or a review.
5. **Prove.** It runs the tests below, looks at its own screenshots, and fixes the three weakest things.

It chooses UI libraries by itself from nine it knows, or builds a part by hand when that's better.

## Three ways to use it

| You type | You get |
|---|---|
| `/pro-design a pricing page for my app` | A designed and tested page or screen |
| `/pro-design fix http://localhost:3000` | The three problems that hurt visitors most, fixed, with your brand kept |
| `/pro-design client Dana's dog grooming studio in Haifa` | A full client project, from the first questions to the handover |

You can also just ask Claude for a page, a screen or a dashboard. Say "bolder" or "calmer" to change the volume.

## Client projects

`/pro-design client <business>` adds the work around the design:

- **Interview.** One short message you can forward to the client, in their language.
- **Legal step.** What the site must have in the client's country, with sources: accessibility, privacy, cancellation, cookies.
- **Business tools.** Booking, payments and hosting, with current monthly costs.
- **Versions.** You choose how many working versions the client picks from, and which pages each one has. Every version is a different idea.
- **Launch check.** Broken links, leftover placeholders, accessibility, search basics, missing legal pages, and speed on a slow phone.
- **Handover.** One page on how to run the site, what it costs, and what is still missing.

You can put your choices in the request: `/pro-design client <business>, 2 versions, home and shop`

The legal step is a starting point and doesn't replace a lawyer. The interview, the plan and the launch check have been tested. Building several versions and the handover are new and haven't been through a real project yet.

## The tests

They run in your own Chrome, and each also works alone from `~/.claude/skills/pro-design/tools/`.

| Tool | The question it answers |
|---|---|
| `check.sh` | Does it look like a template or generated by AI? |
| `visit.mjs` | Can a visitor find each answer within one scroll or one click, on phone and desktop? It also points out text that overlaps on a phone. |
| `words.mjs` | Does the text have the habits of generated writing, in English or Hebrew? |
| `motion.mjs` | Does the movement stay smooth, and does the page hold still while it loads? |
| `launch.mjs` | Is a client's site ready to go online? |

Try one on any page: `node ~/.claude/skills/pro-design/tools/words.mjs <url>`

The tools find problems, but they can't tell you whether a design is good. That's what the sketches, the scores and your own eye are for.

## Install

You need [Claude Code](https://claude.com/claude-code), [Node.js](https://nodejs.org) and Google Chrome.

```
git clone https://github.com/Itaira/pro-design.git
cd pro-design
bash install.sh
```

Got a zip file instead? Unzip it, open a terminal in its folder and run the last line. Then start a new Claude Code session.

If you already have a skill called `pro-design` or `hallmark`, the installer moves it to `~/.claude/backups` first.

**Good to know**
- It was built and tested on a Mac. On Linux, set `CHROME_PATH` to your Chrome; on Windows, use WSL. Neither has been tested.
- A public page takes longer and uses more of your Claude plan than a quick prompt, because it sketches three ideas and tests the result.
- Blender is optional, and only used for realistic 3D objects.

**Remove it:** delete `~/.claude/skills/pro-design` and `~/.claude/skills/hallmark`.

## License

pro-design is free to use, change and share, also for paid work, under the [MIT license](LICENSE). The parts made by others keep their own licenses, listed below.

## Credits

- [Hallmark](skills/hallmark) is the checker behind `check.sh` (MIT, Hallmark contributors).
- The BoardUI, beUI and Arc guides are included under their MIT licenses.
- Transitions.dev is downloaded from its author during install, because its license doesn't allow passing it on.
- Other libraries are installed only when a design uses them. Some have paid parts, and Kobra's free items need a license for client work. Details are in [libraries.md](skills/pro-design/references/libraries.md).
- Where every part came from is listed in [SOURCES.md](skills/pro-design/references/SOURCES.md).
