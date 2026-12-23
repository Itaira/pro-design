# Client projects: `/pro-design client <business>`

Extra steps around the normal workflow, for a site a real business will run. The design process in `SKILL.md` stays in charge and nothing here replaces it.

**Who decides what.** The client decides facts, goals, brand and limits. The law decides what must exist. The design decides how all of it looks, moves and is laid out. A check may change how something is built, what it says or where a link sits, but never flattens the idea. If one seems to demand that, build it another way; if there's no other way, put the trade-off to the user in two sentences.

**Stop for the user three times only**: the interview, the plan, the choice of version. Otherwise keep going, mark assumptions, and list them at the end.

## 1. Interview → `docs/brief.md`
Read what you already have first: the message, files, the current site, public profiles. Then send **one message** with only the questions still open, in everyday words. If the user is passing it on, write it ready to forward, in the client's language, by `words.md`.

**Needed to start**
1. What do you sell, to whom, and where are they?
2. What should a visitor do on the site, and what happens today when someone does it?
3. What do people always ask before they buy?

**Whatever comes to mind**
4. Why do people choose you and not the place next door?
5. Something about the work that most people don't know.
6. A place, object or site that feels right for you, and one that feels wrong.
7. What would make this site worth the money in six months?
8. What you already have (logo, photos, texts, domain, booking or payments; links are enough), what must or mustn't be there, who approves it, and by when.

Keep each question to a line or two and say that short answers or a voice note are fine. Someone running a business answers eight easy questions, not a form.

Ask about the business, never "which layout" or "how much animation": people can't choose those before they've seen an idea, and the answer locks the design. If they bring it up, write down what they want it to *feel* like. Their example in question 6 works the same way: translate the feeling, never the props. "An old barber shop" means patience, tools in order and a trusted hand, not a striped pole.

In the brief, quote their own words. Question 2 gives the main action, 3 the three visitor questions, 5 often the Idea, 7 the success number. Wait only for what is sold, in which country, and the main action; anything else missing becomes a marked assumption.

## 2. Plan → `docs/plan.md`, one page
Run the competitor check, then the legal step (`legal.md`), then ask everything in one go, each with your recommendation first. Skip what the request already settles ("client …, 2 versions, home and booking").
- **How many working versions** to choose from. 1 when the user decides alone, 2 when a client chooses, 3 when tastes are far apart or several people decide. Any number they name is fine; past 3, say once that it slows the choice.
- **Which pages** each version includes. Homepage by default; add the page where the money is made (product, booking, menu).
- **Pages of the finished site.** Fewer, stronger pages; cut any that answers no visitor question.
- **Tools**, from the table below, with today's monthly cost looked up live.
- **What else has to change** for the success number to happen, if a site alone won't do it: an automatic WhatsApp reply, a link in the Instagram profile, someone to answer the form.

Add dates, with what each one waits for from the client.

| Need | Start with |
|---|---|
| A few pages, rarely changed | Plain HTML or Astro |
| The client edits it alone | Astro with a small CMS (Keystatic, Sanity). Only the parts they'll really edit |
| Accounts, dashboard, live data | Next.js |
| Up to about ten products | The payment provider's checkout link or page |
| A real store | Shopify. Check which payment companies work in the client's country |
| Booking | What they use now; otherwise Cal.com or a local service |
| Messages | A form that reaches an inbox they read, plus WhatsApp or phone where customers expect it |
| Visitor numbers | A counter without cookies (Plausible, Umami), plus one event for the main action |

Keep what already works for them. Choose the cheapest tool that does the job, and remember its look: one that can't wear the site's type and color opens on its own page, after the site has answered the visitor's questions, said where they're going and given them a way back. Domain, hosting and payment accounts belong to the client. Open accounts, buy, publish or connect payments only with a clear yes.

## 3. Versions → `versions/a`, `versions/b` …
Run `SKILL.md` §2 as always. With one version, build the winner. With more, take the best-scoring sketches that pass, one per version, and raise each to 4 or more. Too few pass? Sketch new worlds; never fill a slot with a weak one or a recolor.

- Same facts, same main action. Different world, gesture, type, color and composition.
- Full quality on the chosen pages: real copy, all states, phone and desktop, §5 tests passed. Tools and forms run as labeled demos.
- Build them one after another over one shared base. Use subagents only if the user asks for speed.

**Choice page**, `versions/index.html`: one large live screenshot of each, a link, one sentence that ties the idea to the client's own words, and one on who it suits ("choose this if most of your orders come by phone"). Plain, so the versions do the talking. Say which you'd pick and why, tied to the brief's goal. The user can mix; when a mix breaks an idea, say so and offer what would keep it. Sending the client a link means putting it online: a preview address hidden from search engines, and only with a clear yes.

**Feedback.** Gather it into one list and sort it: *wrong* (a fact, a bug: fix it), *taste* (find what bothers them before changing anything; "make the logo bigger" often means "I can't tell whose site this is"), *new* (a page or feature that wasn't in the plan: say what it adds to time and cost, then ask). Protect the idea and give way on the rest.

## 4. Finish the site
Extend the chosen version to every page, in the same world, with the volume set per page. Build the legal parts by `legal.md`, connect the approved tools, and add a 404 page that helps people back. Leftover versions stay in their folder and never go online.

## 5. Launch check
`node ~/.claude/skills/pro-design/tools/launch.mjs <url> --need "<link text>" …`, one `--need` for each legal page in `docs/legal.md`. About a minute.

- **STOP** is a real blocker: a broken page, a leftover placeholder, a missing legal page, something a person with a disability can't use. Fix all of them.
- **FIX** costs visitors or search traffic. Fix it in the build, not in the look.
- **LOOK** is a judgment call. Decide, and say why in one line.

A slow result on a page with a scene: show the text and a still first, load the scene after, draw fewer pixels. Then do by hand what no tool can: send each form and find the message, make one test payment with the provider's test card, finish the main action with only the keyboard, and open the site on a real phone.

## 6. Hand over → `docs/handover.md`, in the client's language
One page: how to change things, which accounts exist and who pays what, what's still missing from them, what a lawyer should read, and the success number with a date a month away to look at it. Then a short message the user can forward with the link.

In the report add to the usual: versions built and why one won, assumptions still open, running costs a month, STOPs left, and what wasn't tested.
