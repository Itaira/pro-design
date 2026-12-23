# Impressive and expressive

**Impressive**: a stranger stops, and can describe the page an hour later. **Expressive**: the page has a mood you can name, and every choice agrees with it. Both come from pushing one idea much further than feels safe. Adding effects does neither.

## 1. Set the volume
| Surface | Volume |
|---|---|
| Launch, portfolio, event, culture, food, sport, fashion | **Loud**: the idea takes over the whole page |
| Company, product, service | **Bold**: an immersive first screen and one more peak, clear in between |
| Law, health, finance, public service | **Assured**: one calm, rich scene plus scale and composition; motion stays slow |
| Form, sign-up, checkout | **Calm, same family**: one task and no distractions; character in the heading, the wording and the success state |
| Dashboard, tool, settings | **Quiet, with moments**: plain work screens; character goes into the key number, empty states, first run and success |

Set it per screen, not per site: a loud homepage can lead to a calm form. Torn between two? Go louder where people discover, quieter where they're completing something.

**Usability decides what must be possible; the idea decides how it looks.** If they clash, look for a bold answer that works before toning anything down.

## 2. Push two levers to the extreme
Choose the two that say the idea best, and hold the rest still. Everything at medium is what looks generated.

| Lever | Timid | Committed |
|---|---|---|
| **World** | A gradient or texture behind the text | The page is a place or a material with its own light, and the visitor touches it: a window steams up, cloth folds, a street gets wet |
| **Scale** | 64px headline | A word, figure or object that fills the screen or runs off it |
| **Color** | White page, accent on the buttons | One color floods the screen, or the color changes with the story |
| **Type** | A nice font, set normally | Letters that act: stretched, stacked, cut, or driven by real data through a variable font |
| **Composition** | Centered, or half text and half picture | Hard asymmetry, a brutal crop, overlap, one huge empty area |
| **Image** | A picture in a rounded box | One picture that is the page, with type set into it |
| **Motion** | Things fade in | The visitor's scroll, pointer or time of day drives the idea itself |
| **Voice** | Describes the product | One true detail only this company could print, set large, with plain speech around it |

**On a Loud, Bold or Assured public page, one of the two is World or Image.** Big type on a flat color is the easy answer, and it reads as simple however large it gets. Go flat only when the user asks for it, or the brand itself is a printed, graphic thing. Build the world by `immersive.md`.

The strongest lever is a true fact of the product turned into behavior: real physics, real time, real data.

## 3. Choose it, then optimize it
For a public page, before building:

1. **Three different worlds, not three layouts.** Take one idea each from the place it happens, the material it's made of, and the invisible force in it (heat, sound, time, pressure). Each must suit only this product.
2. **Sketch the hard part for real.** Real light, real headline, everything else missing. A rough sketch makes flat type win every time, because it's the only thing that looks finished in five minutes. `tools/scene.js` gets a scene on screen fast.
3. **Screenshot them together and score each 1 to 5**, looking only at the pictures:

| | 5 means |
|---|---|
| **Only this** | A competitor couldn't use it |
| **Stop** | You'd show it to a friend |
| **Depth** | Light, material and space that a flat mock-up couldn't show |
| **Mood** | One word, and everything agrees with it |
| **Clear** | What it is and what to do, within three seconds |

A 2 or lower in **Only this**, **Stop** or **Mood** is out: that's the idea, and polish won't save it. A low **Depth** or **Clear** is craft, and step 4 fixes it. Highest total wins; a tie goes to **Only this**.

4. **Optimize the winner before building the page.** Take the best single part of each loser if it serves the winner's idea. Then name its two lowest scores and raise them, look again, and repeat until every score is 4 or more. Three rounds at most; still stuck means the idea is wrong, so take the runner-up.
5. **Then sketch the winner at 390px**, still before building. Same world and mood, its own composition: the part of the scene a phone shows best, with touch or scroll instead of hover. A still picture of the scene is fine; if only text on a flat color is left, it failed: recompose it, don't simplify it. The phone never changes which idea wins, and the desktop never gets simpler to match it.

Put the scores in the report, one line each, with why the losers lost.

## 4. Give the page a shape
- **Open** at full strength: the idea is visible before any scroll.
- **Then drop** to something quiet and useful, so the next peak lands. Stay in the same world: move closer, go inside, change the hour. A scene that ends at the first scroll was a banner.
- **Peak** once more past the middle: the set piece, the biggest contrast on the page.
- **End** on an image or line that completes the idea, not a generic call-to-action band.

Neighboring sections differ in at least two of: density, scale, color, alignment.

## 5. The six tests
Look at the screenshots, not the code. Each needs a yes:
1. **Poster**: would the first screen work as a printed poster?
2. **Thumbnail**: at 200px wide, is there one unmistakable shape or color?
3. **Retell**: can you describe it in one sentence without "clean", "modern" or "sleek"?
4. **Mood**: do type, color, motion and words all give the same one-word mood?
5. **Depth**: is there light, material or space here, and does something answer the visitor's hand or scroll? Work screens skip this one.
6. **Use**: can a visitor see what it is and what to do? `visit.mjs` measures the rest.

A no on 1 to 5: push a lever further, don't add an effect. A no on 6: clarity wins, so pull back until it's a yes.

## When the checker disagrees
`check.sh` prefers ordinary pages. Keep these when they come from a lever you chose, and say so in the report: **44d** (display type running to the screen edge), **55a** (tight line height, only on single-line words that can't wrap) and **77** (too few sections). Everything else stands, above all sideways scroll (**34**), contrast and hidden text: huge type is what usually causes them, so check 320 to 1920px.
