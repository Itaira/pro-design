# Premium finish

Expensive means precise and specific: `expressive.md` decides how loud the idea is, and this file makes it exact. Push the idea further, never the number of effects.

## The motion score
Write it before animating: one line for each moment you use.

| Moment | Spec |
|---|---|
| **Load** | One sequence, 0.9 to 1.4s in all: the main object settles, the headline follows by line, then the action. The headline is readable by 0.6s |
| **Set piece** | One per page, tied to scroll or pointer, that explains the product's idea |
| **Sections** | Most just sit there. Reveal two or three at most, each in a way that suits its content: a rule draws, a mask opens, a figure counts |
| **Hover** | One precise change: an underline draws, an image scales 1.02 inside its crop, an arrow moves 3px. 150 to 220ms |
| **State** | Menus, tabs, modals and toasts from `transitions/`. Exits run about 30% faster than entrances |
| **Page change** | View Transitions: the clicked image or title carries over to the next page |

An app screen uses State, Hover and number changes only. Its polish is speed.

**Tempo** follows the mood. Calm or luxury: 700 to 1100ms. Confident product: 400 to 700ms. Tool: 120 to 250ms. Keep one tempo across the page.

```css
:root {
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);      /* arrivals */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);  /* moves between two places */
  --dur-hover: 180ms; --dur-state: 320ms; --dur-scene: 900ms;
}
```

## Set pieces: pick one
| The product has | Do | With |
|---|---|---|
| A physical object | It turns, opens or lights as you scroll | Photoreal rendered frames, by the rules in `realistic-3d.md` |
| A process or a before and after | Pin the section and scrub through the states | GSAP ScrollTrigger |
| Strong photography | A crop opens to full bleed; the next one wipes over it | CSS `clip-path` with `animation-timeline: view()` |
| Data | The chart draws, then its one key point is named | EvilCharts or SVG |
| A place, a material or a force | The visitor moves through it, and it answers them | `immersive.md` |
| Only words | Large type that responds to scroll by line | GSAP SplitText |

**GSAP with smooth scroll** (`npm i gsap lenis`). Lenis suits public pages only, never apps:

```tsx
"use client";
useEffect(() => {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia(root);
  mm.add("(prefers-reduced-motion: no-preference) and (min-width: 48rem)", () => {
    const lenis = new Lenis({ lerp: 0.12 });
    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    gsap.timeline({ scrollTrigger: { trigger: ".scene", start: "top top", end: "+=180%", pin: true, scrub: 0.6 } })
      .to(".object", { rotateX: 0, ease: "none" });
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  });
  return () => mm.revert();
}, []);
```

Put the pinned layout in CSS under `@media (scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-width: 48rem)`. A class added by script makes the page jump on load.

Use `gsap.from()` or `@starting-style` so the finished layout is the default and nothing stays hidden if a script fails. On phones and with reduced motion, show the finished state.

## Surface and light
- **One light source.** Every shadow falls the same way, in layers, tinted with the background's hue: `0 1px 1px, 0 6px 12px -4px, 0 24px 48px -16px`, each at 6 to 12%.
- **Edges.** A 1px inner highlight on the lit side, a hairline on the other. Nested corners: inner radius = outer minus padding.
- **Material from the product**: brushed metal, paper, glass, cloth. Use it on the main object, not on every card.
- **Dark areas** get two or three close tones, never flat black. Add grain of 4% at most if gradients band.
- **Images** share one grade, one light direction and deliberate crops. Without real photos, render the object by `realistic-3d.md` or build the scene by `immersive.md`. Never stock people.

## Type and space
- Display type is large and tight: tracking -0.02 to -0.04em, line height 0.95 to 1.1. Jump at least 3x from body to display.
- Three weights at most. `tabular-nums` for figures, `text-wrap: balance` for headings, real quotes and dashes.
- Space is uneven on purpose: 160px or more around the main moment, tight inside groups. Align optically, not only by the grid.

## Looks cheap
Low-poly or code-shape 3D, fade-up on everything, bounce, tilting cards, glowing borders, cursor followers, floating blobs, particles, count-ups on small numbers, autoplay carousels, text that types itself, hover effects that move the layout, a loader hiding a fast page, scroll that fights the user.

## Prove it
`node ~/.claude/skills/pro-design/tools/motion.mjs <url>` makes a load sheet and a scroll sheet and checks smoothness, layout shift, reduced motion and no-script. Look at both sheets: is there one moment worth remembering, and does each frame look composed on its own?
