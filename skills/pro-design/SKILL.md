---
name: pro-design
description: Design, build or restyle web and app UI (page, landing, dashboard, screen, chart, component, animation) so it looks like a professional designer made it, not AI or a template. Picks from 9 tested UI libraries. Use for any visual UI work. `/pro-design client <business>` adds an interview, a legal step, business tools, a chosen number of versions and launch checks. `/pro-design game <idea>` designs, builds and tests a whole game of any type: interview, three directions, a playable toy, then art, levels, sound, code and play tests.
argument-hint: "<what to design> | fix <path or url> | client <business> | game <idea or folder>"
model: best
---

# Pro Design

Read, direct, build, prove. Open a reference only when a step names it, and never the guide of a library you didn't pick.

**Client option.** Only when the request starts with `client`, or the user asks for the client option: read `references/client.md` and run its steps around this workflow (interview, legal, business tools, a chosen number of versions, launch check). In every other case ignore that file, `legal.md` and `launch.mjs`, and go straight to §1.

**Game option.** Only when the request starts with `game`, or the user asks for a game to be designed or built: read `references/game.md` and let it run the project. It opens the files in `references/game/` one at a time, and uses this file for menus and other screens. In every other case ignore them.

## 1. Read
**Asked to `fix` a design?** Run the §5 checks on it first. List what works and must stay, then the three problems that hurt visitors most. Fix only those, keep the brand, and compare before and after at the same sizes. Skip the sketches and the competitor check unless a new direction is wanted.

Check `package.json`, the tokens and one existing screen. An existing design system wins: extend it. Find the user, the one job of the screen and the real content. Ask at most one message, only for facts that would change the design.

**Competitor check**, for a new public page or product only. Skip it for internal dashboards, components, fixes, or when research already exists.
1. Search for 3 real competitors, plus 1 admired site from another field. Run `node ~/.claude/skills/pro-design/tools/look.mjs <urls>` and look at each sheet; replace a site that fails or comes back blank.
2. Write `docs/research.md`, 25 lines at most: each site's URL, its strongest idea and its weak spot; what visitors in this field expect; what they all do the same; the opening that leaves.

Treat that file as a consultant: reread it for the six lines, before each main section, and at the final review. Keep what visitors expect, borrow the principle behind a good idea, and take the opening. Never copy a layout, text or asset.

## 2. Direct
Write these six lines before any code:

1. **Job**: who, doing what, in what mood; the three questions they arrive with; and the one action that counts as success.
2. **Idea**: something true only of this product that the layout can show, and that the competitors don't.
3. **Type**: one or two families and why. Never Inter, Geist, Roboto, Poppins or Montserrat for display.
4. **Color**: taken from the brand, material or place. Neutrals plus one accent, as tokens.
5. **Layout**: a named structure that follows from the idea.
6. **Signature**: one memorable moment, and the two levers you push to the extreme to get it.

**Swap test:** if a competitor could use the six lines unchanged, rewrite them.

**Be impressive and expressive.** Read `references/expressive.md` for any page or main screen: set the volume and choose the two levers. For a public page, sketch three different worlds, score them, and optimize the winner before building; one lever is World (`references/immersive.md`) or Image, so the page has light, material and depth. Avoiding the AI look is the minimum. Big type on flat color is the easy answer, and a tidy page nobody remembers has failed.

## 3. Build
Tokens first, then the main screen, then the rest. Real copy only: a missing fact becomes `[CLIENT: …]`, never an invented number, quote or logo.

**Write the words before you style them.** Read `references/words.md` for any page with more than labels, and for anything in Hebrew. Full sentences with facts, like the owner talking; one line per page may perform.

**You choose the libraries; don't wait to be told or ask.** For each part, take the component that serves the six lines best, and hand-build it when none does or when it's the signature. A library the user names wins. Say what you picked and why in one line. Keep to one base library per project, plus at most one for charts and one for effects. These are web libraries: plain HTML/CSS can use Transitions only, and native Expo screens follow §2 and §4 with `expo:expo-native-ui`.

| Need | Pick | Open |
|---|---|---|
| Menus, modals, toasts, tabs, any state change | **Transitions** (CSS) | grep `references/transitions/GUIDE.md` for the element, then that one numbered file |
| Charts | **EvilCharts** | `references/libraries.md` |
| Dashboard or admin from scratch | **BoardUI** | `references/boardui/GUIDE.md`; grep `references/boardui/references/components.md`, never read it whole (26k tokens) |
| Site or product UI, calm | **Arc** | `references/arc/GUIDE.md` |
| Animated or AI-chat UI | **beUI** | `references/beui/GUIDE.md` |
| A living scene: light, glass, water, cloth, steam | **`tools/scene.js`** + your own shader | `references/immersive.md` |
| A shader finish over a photo, logo or type | **Paper Shaders** | `references/libraries.md` |
| One playful block, glass, WebGL orb, sound | **Bencho, Liquid Glass, HorizonX, Kobra** | `references/libraries.md` |

**Install:** `yes n | npx shadcn@latest add <items> --yes`, then check the files exist: a hidden overwrite prompt can exit 0 with nothing installed. Registry URLs and quirks are in `references/libraries.md`.

**Retheme everything you install** to your tokens, type and radius. Library defaults are a template look too, and your six lines beat a library's house style.

**Premium finish.** For a public page, read `references/premium.md` and write its motion score before animating. The target is a page with peaks: loud where the idea is, exact everywhere else. App screens get fast state changes only.

**Signature reference.** Before building the signature or an interaction you'd be guessing at, read `references/inspiration.md` and see how two or three shipped products do it. Take the principle, never the look.

**3D is photoreal or it's cut.** Read `references/realistic-3d.md` before making any object. Never build one from code shapes; render it, or use a photo or type.

Every screen ships with: hover, focus, loading, empty and error states; 390px and 1440px layouts; reduced motion; AA contrast; RTL if there's Hebrew. Forms: visible labels, errors beside the field, and nothing typed is ever lost.

## 4. Never
- Hero, then logo strip, three icon cards, steps, testimonials, pricing, FAQ, CTA band
- Badge above the headline, eyebrow labels, one colored or italic word in a heading
- Purple-blue gradients, glow blobs, cream with serif and terracotta, glass everywhere
- Icons in tinted squares, emoji icons, cards in cards, one radius and shadow on everything
- Every section centered, with equal padding
- "Unlock, elevate, seamless, effortless", "Get started", fake metrics
- Strings of three-word sentences, "not X, but Y", a quip closing every item
- A slider or carousel as the way to make a page interactive (`immersive.md` has better gestures)
- Fade-up on every section
- Low-poly, faceted, clay or floating-shape 3D

## 5. Prove
1. Run the build, since a type check alone misses prerender errors. Then serve it and run `~/.claude/skills/pro-design/tools/check.sh <url> <page|app|component> <ui files>`. Fix every FAIL in your code, except the three a chosen lever may keep (end of `expressive.md`); fix a REFLEX or say why not.
2. **Visitor test**, for any page or screen: `node ~/.claude/skills/pro-design/tools/visit.mjs <url> "<question>=<selector>" … --do "<selector>"`, with the questions and action from the Job line. Each answer must be one scroll or one click from the top, on phone and desktop. Fix a FAIL with a small, well-placed link, never by crowding the first screen. Then read each link's words and each answer as a stranger would: the tool can't tell if they're clear.
3. **Words test**: `node ~/.claude/skills/pro-design/tools/words.mjs <url>` prints the text without the design. Fix every FAIL, then read it out loud and rewrite whatever the owner wouldn't say.
4. Open the `375` and `1440-full` screenshots from step 1, then go through the phone one screen at a time with the menu, a detail and any dialog open. Compare them with the research if there is any. Run the six tests in `references/expressive.md` and name the three weakest things, fix them, look again. Two rounds at most.
5. If anything moves on a public page, run `node ~/.claude/skills/pro-design/tools/motion.mjs <url>`, fix every FAIL and look at both sheets. Any 3D must pass the photo test.
6. Report the six lines, the sketch scores and why the winner won, the visitor test, what the research changed, what you used, what's still a placeholder, and the main lines of any Hebrew copy for the user to check by ear.

**Testing with real people**, when the user asks or the page is about to launch: write a one-page script. Five people from the Job line's audience, each visitor question turned into a task without naming the link ("find out what it costs"), one line on where to watch for hesitation, and "what did you expect?" after each. Fix what two or more of the five trip on. You write it and read the notes; never invent the results.

**Model:** make design decisions and judge screenshots on the session model, and give design subagents `model: opus`.
