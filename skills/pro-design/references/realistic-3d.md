# Realistic 3D, or none

A 3D object ships only if a stranger would take a still of it for a product photo. Otherwise cut it. A strong photo or strong type always beats weak 3D.

## Never
- Objects assembled from code shapes: Three.js Box, Sphere, Cylinder, Torus or Lathe geometry, or CSS boxes posing as a product
- Low-poly, faceted edges, floating abstract shapes, blobs, glossy "clay" icons, plastic people
- Flat single-color materials, no reflections, no contact shadow, hard computer-sharp edges
- A wobble, a constant spin or a bounce to make it "feel 3D"

## Where the object comes from, best first
1. **The client's product photos or CAD file.** Ask for them. A photo sequence on a turntable needs no 3D at all.
2. **A scanned or artist-made model**: Poly Haven (CC0), or Sketchfab with its license checked. Ask before downloading, stating the source and size.
3. **A hand-modeled object in Blender**, for simple manufactured shapes only: discs, bottles, boxes, knobs. Real dimensions, bevels on every edge, real materials.
4. **AI-generated 3D** (`generate_3d`) for background props only, never the hero. It can cost credits, so ask first.

People, animals, food, plants, cloth and hands: photo or scan only, never modeled.

## How it reaches the page
**Render first, WebGL last.** Pre-rendered frames look the same on every device, and Cycles light is real light.

| Need | Use |
|---|---|
| The object sits there | One still: AVIF or WebP at 2x |
| It turns or opens on scroll | 48 to 90 frames drawn on a `<canvas>`, first frame as the poster, frames preloaded near the section. Under 4 MB on desktop, half the frames on phones. A slow or self-running turn needs about 240 (1.5° apart), blended in pairs; never blend frames further apart, details show double |
| It moves by itself | A short muted `<video>` loop with a poster |
| The visitor rotates or configures it | WebGL, only with a scanned or artist-made GLB: `MeshPhysicalMaterial`, HDRI lighting, baked contact shadow, AgX or ACES tone mapping, antialiasing, a rendered poster |

## Render it
Blender is at `/Applications/Blender.app`. This runs in its own process and never touches the user's open file:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P ~/.claude/skills/pro-design/tools/studio.py -- \
  --model thing.glb --out frames --size 1600x900 --samples 128 --frames 1
```

It sets up soft studio lights, reflections, depth of field, AgX color and denoising. `--model` also takes a `.py` file with a `build()` function. Render one small still first (`--size 640x360 --samples 32`) and fix the look before rendering any sequence. Run sequences in the background: about 4 seconds a frame at 1280x720 on this Mac's GPU, once its first-ever run has compiled for about 5 minutes.

The background is part of the picture, so scale the frame up enough that no edge shows when it moves.

**What makes it real:** bevels that catch light, roughness that varies, fine surface marks (scratches, grain, brush lines), true scale, an 85mm lens, one clear key light, dark areas left dark, contact with the ground.

## The photo test
Open the render at full size and answer honestly:
1. Could it be a product photo?
2. Is any edge faceted, or razor-sharp?
3. Does the material read at once as metal, glass, paper or whatever it is?
4. Do the shadow and reflections agree with the page's light?

One bad answer: fix it. Still bad after two tries: drop the 3D, use a photo or type, and tell the user why.
