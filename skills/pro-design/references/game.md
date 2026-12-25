# Games: `/pro-design game <idea, or the folder of a game>`

Design, build and test a game of any type, from a five-minute browser toy to a native engine. This file runs the project; each professional has their own file in `game/`, opened only when it's their turn. `SKILL.md` stays in charge of menus, store pages and other screens. Its lists of things to avoid are about websites: bounce, shake, particles, glow and flat shapes are all fine in a game that earns them.

**Everything here is a starting point.** Numbers are where good games usually begin, and rules are defaults. Break any of them when the game gets better, and say in one line why. Only four things hold: the player's hands come first, the player can always tell what happened, every part belongs to the same world, and nothing is called fun or finished until it has been played.

**Stop for the user three times**: the interview, the direction, the lock. In between, keep going and write down what you assumed.

## The crew
You are the **director**: you hold the vision, brief everyone, and cut. Each part is made by its own professional, who reads their file first and works as that person, with their taste and their worries.

| Professional | Owns | File |
|---|---|---|
| Writer | People, place, secret, meaning. Goes first when story is the reason to play | `game/story.md`, and `game/creepy.md` if it should unsettle |
| Game designer | Verb, rules, depth, difficulty, rewards, first minutes | `game/design.md`, `game/genres.md` |
| Engineer | Engine choice, architecture, input, speed, saves | `game/tech.md` |
| Feel designer | Controls, camera, impact, timing, effects | `game/feel.md` |
| Art director | The look, characters, places, light, animation | `game/art.md` |
| World builder | Levels, places, words | `game/world.md` |
| Sound designer | Effects, voices, the sound of each place, music, the mix, silence | `game/sound.md` |
| Scene producer | Staging: camera, light, movement, sound and small details of every moment worth remembering | `game/scene.md` |
| Interface designer | Menus, on-screen display, type | `SKILL.md`, `game/art.md` |
| Tester | Bots, play tests, the honest verdict | `game/test.md` |

**Small game:** play the roles yourself, one after another. **Larger game, once the toy is locked:** run them as subagents in parallel, on `model: opus` for anything about taste. They can work at the same time because they share three things and touch nothing else of each other's: `docs/game.md`, the list of **events** the rules send out, and one file of **tuning numbers**. Each brief has the vision, the style frame, the files they own, the events they react to, and what done looks like. The tester never sees the code or the brief, only the game. Say what the crew will cost in time and usage before starting it.

## 1. Interview → `docs/game.md`
An existing game: play it and read its docs first, then ask only what's missing. One message, everyday words, short answers welcome. "Surprise me" is a valid answer to all of it.

1. What do you want the player to **do**, and what should they **feel** while doing it?
2. Describe one moment you can already picture.
3. *(Optional)* Games you love that are close to this, and the exact thing you love in each: how it moves, looks, sounds, or what it makes you do.
4. *(Optional)* A look or mood you want, from anywhere: a film, a painter, a place, a photo. And one you'd hate.
5. Where is it played (browser, phone, computer, console), with what in the hands, and for how long at a time? Alone or with others?
6. How big is the first finished version: a toy, a small complete game, or one polished piece of a bigger one?
7. What do you already have (engine, art, music, code), will it be sold, and is anything off limits?

**Games they name are for the principle, never the parts.** "I love Hollow Knight" can mean weighty jumps, loneliness or drawn insects. Ask which, take that, and leave the rest. If they only give names, don't ask again: say in one line what the games share and let the user correct you.

## 2. Direction: three different games
**Think first: the spark.** Do this privately before writing any direction. Use whatever part of it helps.
- **Wander.** Jot down ten or more quick ideas, a line each. The first few are what anyone would think of, so keep going. Crash the brief into something far away: a job, a ritual, a machine, a law, a childhood game. Flip one thing this kind of game always does. Follow the one that makes you grin or feel uneasy, even if you can't yet say why.
- **Find the pull** in the ones that survive:
  - *The goal*: something the player wants within minutes and could say in a sentence, with a reason it matters now. It may turn out to be the wrong thing to want.
  - *The itch*: one thing that's odd, impossible or unfinished, seen early, that they can't leave alone.
  - *The reward*: what a stretch of play gives them that they'd want for itself (an answer, a place, a new way to see, someone's trust, a laugh), and the next want it opens. Best when the goal, the reward and the meaning are one thing.
- **Play it in your head.** Write the first stretch as events with times on them: three minutes for an arcade game, one round for a versus game, half an hour for a story. Something new should keep happening, and what counts as new depends on the type: a rival who takes the corner better than you, a rule that turns inside out, a build that suddenly clicks, a visitor in a calm garden, a door that wasn't there. One action, one place and one mood from start to end is a thin idea, however good it sounds. So is one that needs its theme explained to be interesting.
- **Stop at the end of it.** What would make someone say "just a bit more"? If you have no answer, go round again. A calm game pulls too, by something lovely to return to.

Then read the game's row in `game/genres.md`: what that type lives on, and how it usually dies.

Offer three, not three skins of one. Each is six lines:
- **You are** … and **you** (one verb) …
- **The catch**: what makes doing it well a hard, interesting choice.
- **The look**, as a material and a light, not a genre word.
- **The first thirty seconds**, as the player lives them.
- **The moment** they'll tell a friend about.
- **Close to** a game they know, and the one thing that isn't.

**When story is the reason to play**, six lines only give a hook. Read `game/story.md` first, and tell each direction as a story, in whatever form suits it: who it happens to, where, what the player does, the first half hour as events, how it unfolds, and last, what it's about. Give the three different shapes and endings, not only different plots. Tell the user the secret: they're making the game, not only playing it.

Search once for each idea before showing it. If it's already a known game, replace it or say what's different.

Get far apart: change the verb, the point of view, or who the player is. Good ideas hide in an unusual role, a rule from real life, two genres that never meet, or a limit turned into the point. **Swap test:** if the lines fit another game, sharpen them. Recommend one and say why. The user can pick, mix, or ask for three more.

## 3. Lock: the toy and the picture
Two small things settle more than any document, so make both before anything else:
- **The toy**: the verb and the catch in gray boxes, with real controls. Put the riskiest question in it first. Bots play it when the rules allow (`game/test.md`): if thoughtful play does no better than random play, the design is broken, and it's cheap to know now.
- **The picture**: one style frame at final quality, with the real camera and the on-screen display. This is what the finished game has to match.

Show both. In a story game, `docs/story.md` is part of the lock too: the whole story in outline, even when only the first part gets built. Then finish `docs/game.md`, one page: the six lines, the loop, three or four pillars that can say no to a feature, look, sound, engine, size, and **what's not in it**. After the user says yes, this page settles arguments.

## 4. Build
1. **One real minute, finished.** A slice from start to end with final controls, art, sound and interface. If this minute isn't something you'd show a stranger, more content won't help.
2. **Then the rest**, playable at every step. Add content that changes what the player thinks about, not just more of it.
3. **Then balance and polish**: tune with bots and play tests, and spend what's left on the moments people remember, above all the first minute, the peak and the ending.

**Every scene goes past the scene producer twice** (`game/scene.md`): a short plan before it's built, from the big image down to the smallest detail, and a review of its pictures after. Dramatic and cinematic, in the way that fits this game.

Put the style in the code, not only in the document: one palette, one light setup, one set of motion timings, one way to make a sound, used by everything. That's what makes separate parts look like one game.

**When it isn't fun**, don't add. Go back to the toy, and try removing the thing that's in the way.

## 5. Prove
Run the tester's file. Then judge your own captures as a player who paid: name the three weakest things, fix them, look again. Two rounds.

**Would a stranger think a machine made it?** These are the usual signs. Each is fine when it's a choice, and bad when it's what came out by itself:
- **Rules**: a double jump, a dash, coins and three upgrade cards because games have them; endless waves of the same enemy with more health; a score that means nothing; random levels in place of designed ones; no ending.
- **Look**: neon on black, glowing circles and squares, emoji, a grid floor, a gradient title over a glass panel, stock models that never met before, pixels of different sizes, everything lit evenly, everything the same amount of detailed.
- **Feel**: the same shake and burst for every event, movement with no weight, text that floats up for everything, an instant stop.
- **Sound**: none, plain synth beeps, one sound repeated exactly, a loop that ends in a click.
- **Story**: the disaster arrives before anybody we'd miss; a goal like "find out the truth" that nobody could picture reaching.
- **Words**: a lore wall before play, "In a world where…", names like *Echoes of*, *Neon* or *Shadow*, a tutorial in paragraphs, jokes in every button, characters who all talk in short clever punchlines.

## 6. Hand over
Where to play it and how to run it, the numbers worth changing and what they do, what the tests found, what's a placeholder, what isn't tested (real players, phones, controllers), and what you'd do next. Art, sound and code from others go into `CREDITS.md` with their licenses. Uploading or publishing the game needs a clear yes.
