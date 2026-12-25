# pro-design

**A Claude Code skill that designs websites, app screens and games around one idea nobody else could use, then opens them in a real browser and tests them.**

![A night bakery's website. The word "bread" glows behind a steamed-up window, a hand wipes the steam away, and scrolling leads through the glass to the bread list and out to a rainy street](docs/images/bakery.webp)

This bakery sells bread through a window from three in the morning, so its site is that window. You can wipe the steam with your hand. Scrolling takes you inside to the bread list, then out to the wet street where the light is on.

```
/pro-design a landing page for a night bakery
```

**[Play the game it made](https://the-better-half.vercel.app)** · [Install](#install) · [Showcase](#showcase) · [How it works](#how-it-works) · [Client projects](#client-projects) · [Games](#games) · [Tests](#the-tests)

## Showcase

The skill made these pages as tests. The businesses are invented, but the pages work: these are recordings and screenshots of them running in Chrome.

### A clinic where letters go missing

![A hearing clinic's headline pressed into pink satin. The letters s, f and th fade out of "You just can't follow what they say" and return when the pointer passes over them](docs/images/hearing.webp)

Hearing loss often starts with quiet, high sounds like *s*, *f* and *th*, so those letters sink out of the headline. Pass a hand over the satin and they come back. A button does the same for people using a keyboard, and screen readers always get the full sentence.

### A story game you can play right now

[![A trailer. A saw of light crosses a crack with two eyes in it. A tall magician tidies a girl's hair while she pretends to be furniture. She rides a wooden dog down a painted street, joins its two halves, saws the sky open, and looks through a lit window](docs/images/better-half.webp)](https://the-better-half.vercel.app)

**The Better Half.** On Thursdays there's fish at six, and everybody brings one thing to tell. Then a magician saws Tove in half, and her legs go home without her. She rides whatever she can find, saws things in two to see what's inside, and tries to get home before the magician has counted her three times.

**[Play the first act](https://the-better-half.vercel.app)** in your browser. It's made for a keyboard, and has touch buttons for a phone held sideways. It has ten scenes and takes about half an hour. Turn the sound on.

| | |
|---|---|
| ![Tove dances in the kitchen, standing on her father's shoes, while her mother and the dog watch](docs/images/better-half-dance.webp) | ![On a snowy street Tove asks her friend Else about the violin. Behind them hang the magician's posters](docs/images/better-half-lane.webp) |
| ![Ingrid, half a woman behind a counter, says: That's odd. It says Tove here as well.](docs/images/better-half-ingrid.webp) | ![Mr. Knock, half a comedian, waits by a door for the end of his own joke](docs/images/better-half-knock.webp) |
| ![Tove and her dog in front of a painted evening sky, with a bright cut coming down it. The tag says: saw the sky in half](docs/images/better-half-sky.webp) | ![Tove rides the dog along a real harbor at night, in the snow](docs/images/better-half-harbor.webp) |

The skill made all of it in code: the ink drawings, the lamps, the lettering, the voices and the music. There are no image files in the game except its cover. [How it was made](#how-the-better-half-was-made)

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

### A game where you are the lighthouse

![A night sea from above. A lighthouse turns its beam onto dark rocks, which keep a turquoise glow, and small lit boats steer around them into a harbor that fills up with lights](docs/images/skerry.webp)

Boats steer only around the rocks you've shown them, and a rock fades nine seconds after your light leaves it. Stare at a boat for too long and it sails blind. The night takes four minutes, and at dawn you see who made it home.

| The first screen | Dawn | On a phone |
|---|---|---|
| ![The title over a dark sky, with the lamp shining past it](docs/images/skerry-title.webp) | ![Dawn over the rocks. All 28 boats came home](docs/images/skerry-dawn.webp) | ![The same night on a phone, seen from higher up](docs/images/skerry-phone.webp) |

Before there was any art, four bots of different skill played it. They showed that careful play did no better than waving the light around, so the rules changed first and the picture came after.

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

## Four ways to use it

| You type | You get |
|---|---|
| `/pro-design a pricing page for my app` | A designed and tested page or screen |
| `/pro-design fix http://localhost:3000` | The three problems that hurt visitors most, fixed, with your brand kept |
| `/pro-design client Dana's dog grooming studio in Haifa` | A full client project, from the first questions to the handover |
| `/pro-design game a cozy game about repairing old radios` | A game of any type, from the first questions to a tested build |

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

## Games

`/pro-design game <idea>` works like a small studio. Give it the folder of an existing game and it improves that one.

1. **Interview.** Seven questions about what the player does and feels, games you love and why, the look, the device and the size. "Surprise me" is a fine answer.
2. **Three directions.** Three different games, not three looks for one.
3. **Lock.** You get the core action in gray boxes to try, and one finished picture of how it will look. Nothing else is built until you say yes.
4. **Build.** One finished minute first, then the rest.
5. **Prove.** Bots check the balance, a script plays it like a stranger, and the three weakest things get fixed.

Every part has its own professional: writer, game designer, engineer, feel designer, art director, world builder, sound designer, scene producer, interface designer and tester. In a large game they work at the same time as separate agents.

It picks the engine by the game: browser, Godot, Unity or Unreal, small engines for stories and retro games, or its own [C++ starter](skills/pro-design/tools/game/native) with SDL3, bgfx, Jolt Physics, glm, flecs, Dear ImGui, spdlog, fmt, FreeType and HarfBuzz.

### How The Better Half was made

It was the first game to go through every step, with a person as the client. They turned down three rounds of stories before this one, and each no changed the skill: the early ideas were clever but had nobody in them, and the later ones were essays with no adventure.

| Who | What they did here |
|---|---|
| **Writer** | Wrote the town, the people and the secret before anything was drawn. Later rewrote the whole script, because everybody spoke in clever one-liners, and [the writer's guide](skills/pro-design/references/game/story.md) now explains how to avoid that. Then added a playable evening at home before the trouble, so there's something to lose and a reason to hurry. |
| **Game designer** | Found one action that carries the game: saw something in half, then use a half. What you ride decides how you move. |
| **Art director** | Settled on a toy theater, with ink drawings on flat cut-outs under real lamps. The pen is now [part of the skill](skills/pro-design/tools/game/ink.js). |
| **Scene producer** | Planned every scene before it was built, and reviewed it afterwards as a storyboard. |
| **Engineer** | Kept the rules apart from the picture, so a bot can play the first room in a moment. |
| **Tester** | Made a mess for a minute, then checked that a careful player could still finish: 40 of 40. |

**The scene producer** thinks like a film director. Before a scene is built, they decide what changes in it, the one picture you should remember, where the light comes from, when the sound stops, and what your hand is doing at the strongest moment. This is one of the plans, shortened:

> **The count.** *Fear, then worse than fear.* His face comes down into the light, kindly. Lamps come on one after another toward us, and the third one doesn't. We hear shoes, then only her breath. You hold your breath with her. He names what you are, and he's pleased.

![Six pictures of that scene in a row. The magician arrives, leans down over the girl, reaches out, tidies her hair, counts, and leaves](docs/images/better-half-board.webp)

The same storyboards also showed what was wrong: a chair in front of her face, a dog nobody could see, and a corridor too dark to read. You can read [all the scene plans](examples/the-better-half/docs/scenes.md) (they give the story away) and [the game's code](examples/the-better-half).

**What has been tested:** bots played the whole story from start to finish, with different answers, wrong jokes and getting caught. Menus, saving, keyboard and touch buttons were checked with real input in Chrome, but nobody has finished it on a phone or with a gamepad. No group of real players has tried it yet, and only they can tell you if a game is fun. A large game built by several agents at once hasn't been tested either.

## The tests

They run in your own Chrome, and each also works alone from `~/.claude/skills/pro-design/tools/`.

| Tool | The question it answers |
|---|---|
| `check.sh` | Does it look like a template or generated by AI? |
| `visit.mjs` | Can a visitor find each answer within one scroll or one click, on phone and desktop? It also points out text that overlaps on a phone. |
| `words.mjs` | Does the text have the habits of generated writing, in English or Hebrew? |
| `motion.mjs` | Does the movement stay smooth, and does the page hold still while it loads? |
| `launch.mjs` | Is a client's site ready to go online? |
| `game/play.mjs` | Does a browser game start, react fast, stay smooth, pause, and work by touch? |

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
- Blender is optional, and only used for realistic 3D objects. The C++ starter needs CMake, Ninja and a compiler.

**Remove it:** delete `~/.claude/skills/pro-design` and `~/.claude/skills/hallmark`.

## License

pro-design is free to use, change and share, also for paid work, under the [MIT license](LICENSE). The parts made by others keep their own licenses, listed below.

The Better Half is different: its code is MIT too, but its story, characters, words and drawings [are not](examples/the-better-half/LICENSE.md).

## Credits

- [Hallmark](skills/hallmark) is the checker behind `check.sh` (MIT, Hallmark contributors).
- The Better Half draws with [Three.js](https://threejs.org) (MIT).
- The BoardUI, beUI and Arc guides are included under their MIT licenses.
- Transitions.dev is downloaded from its author during install, because its license doesn't allow passing it on.
- Other libraries are installed only when a design uses them. Some have paid parts, and Kobra's free items need a license for client work. Details are in [libraries.md](skills/pro-design/references/libraries.md).
- The game option was shaped by reading [Stanestane's game design skills](https://github.com/Stanestane/game-design-skills-bundle). Nothing was copied, because that license is noncommercial. If you want its 46 detailed audits, install it next to this one.
- Where every part came from is listed in [SOURCES.md](skills/pro-design/references/SOURCES.md).
