# Immersive: the page as a place

Read this when World is a lever. The scene *is* the idea, never a backdrop: if the page works as well with the scene swapped for a photo of clouds, start over.

## Make it feel real
- **One light, and everything obeys it.** Decide where it is and what it's made of. It falls off with distance, tints what it hits and leaves most of the frame dark or quiet. Even light is what makes a scene look like a game.
- **Three depths**: something near (glass, drops, dust), the subject, something behind it that is out of focus.
- **Material shows at its edges**: smears, grain, wet reflections, uneven thickness. Break up every repeat with two sizes of noise.
- **It answers the visitor** the way the real thing would, then slowly recovers. It also does something once by itself on load, so nobody needs instructions.
- **It has states**: a time of day, a temperature, a level. What moves it between them is a design decision: see the next section.
- **Things you can recognize up close are not drawn in code**: food, faces, hands, products. Use a photo or a render (`realistic-3d.md`), or keep them behind glass, in shadow or out of focus.

## Pick the gesture from the material
Ask what a hand would do to the real thing, and take the first row that fits:

| What changes the scene | When |
|---|---|
| Nothing the visitor does: the real hour, weather, date, stock | The fact is true right now. The strongest, and it needs no instructions |
| Moving through the page | The idea is a journey, a depth or a process |
| Touching the thing itself: wipe, press, pull, tear, stroke, tilt, light it | The scene is a material. The effect happens under the hand, not in a control beside it |
| Choosing something real: a loaf, a room, a date, a sound | The visitor came to choose anyway, so the choice changes the scene |
| A slider | Only for a value they came to set, like a budget or a loan, or for comparing two pictures |

A slider beside a scene is a remote control: the visitor watches the widget and not the world. Give the three sketches three different gestures, and don't repeat the one from the last project. Anything a gesture reveals that matters is also there as text or as a button.

## How to build it
| The scene is | Use |
|---|---|
| Light, glass, steam, water, cloth, sand, smoke | A fragment shader on `tools/scene.js`, one plain file, no library |
| A finish over a photo, logo or type: fluted glass, halftone, paper, water, liquid metal, dithering | **Paper Shaders** (`libraries.md`). Tune its colors and scale; the defaults are everywhere |
| A real object | Rendered frames, by `realistic-3d.md` |
| A real place | The client's photo or video, graded, with depth added over it |

Decide first whether the shader is a **fill** (makes the picture) or an **effect** (bends a picture you give it). Draw type and photos to a texture and light that; don't rebuild them in math. Copy the plumbing from `scene.js`, never a scene from an earlier project.

## Rules that keep it usable
- Every word stays real HTML above the canvas. The page must be complete with the canvas removed: that is the fallback for no WebGL, and it gets designed and tested too (Chrome with `--disable-3d-apis`). Don't give the canvas an `id` that matches a `window` function: the element answers to that name when the script stops early.
- Text over the scene sits where the scene is calm. Darken or lighten that zone inside the shader, and check it in every state, brightest and darkest. Size the zone from the text's real height, or it covers the scene on a tablet, and fade it in slowly: a hard edge shows up as a box. Check again whenever the copy changes.
- Nothing jumps when the scene appears: if the page is laid out differently with it, set that class in a one-line `<head>` script before the first paint, and use `live` only for color and visibility. Don't animate the size of text the scene has replaced.
- Pinned text needs `overflow: clip` on its section, since `overflow: hidden` silently stops `sticky` from working. Scroll slowly past the end of each scene: that's where words cross the bright part.
- `touch-action: pan-y` on the scene, so a phone can still scroll over it. Nothing is reachable only by playing with it.
- Reduced motion shows one good still. Off screen or in a hidden tab, drawing stops.
- Render at 1.5x at most and about 2 million pixels. Blur by drawing a blurred texture once, not by 20 samples a pixel.
- Before calling it done, look at: load, middle of the interaction, each state, each scroll scene, and all of it at 390px. Portrait needs its own framing, not a crop.

## Looks cheap here too
A shader gradient behind a normal page, particles, a glowing orb, noise that just drifts, brick or wood patterns lit evenly, effects unrelated to the product.
