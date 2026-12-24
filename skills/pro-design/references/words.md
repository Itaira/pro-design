# Words: copy a person would have written

For characters in a game or a story, see "How people talk" in `game/story.md`.

The design makes the impression; the words have to be believed. Copy sounds generated when every line tries to be quotable: three-word sentences, "not this, but that", a wink at the end of each item.

## How to write it
1. **Listen first.** Run `tools/words.mjs <url> --read` on two or three businesses in this field and this language, and keep ten of their ordinary phrases: what they call the product, the button, the visit. Big companies often write badly too, so take their vocabulary, not their slogans.
2. **List the facts** each part has to deliver, plainly and without style: what it is, when, where, how much, what happens next.
3. **Write each part as an answer**, the way the owner would say it to someone at the counter. Whole sentences, joined with "and", "because", "so", "until". Joined doesn't mean longer: the first screen is still a headline, one sentence and the action.
4. **Give the page one performing line**, two on a Loud page, usually the headline or the ending. It has to be a true detail nobody else could print. Everything around it informs, and that contrast is what makes the line land.
5. **Read only the words**, out loud, from `words.mjs`. For each line ask: would the owner say this? Does it tell me something? If it needs the design to make sense, rewrite it.

## What each part is for
| Part | Job |
|---|---|
| Headline | What this is or what changes for me, in the visitor's own words. Clever only if it's also clear |
| Line under it | The facts that make someone stay: what, where, when |
| Section heading | What the section answers. It should work as a link in the menu |
| List item | One useful detail each. Vary the shape: some need a sentence, some three words |
| Button | The action and its object, the same words everywhere on the page |
| Hint on a scene | What you can do, said once, in a normal sentence |
| Error, empty, success | What happened and what to do now. No jokes on an error |

## Habits to break
- Short sentence after short sentence. Join them.
- "Not X. Y." and "No X. Just Y." Say Y.
- A quip, a moral or a twist closing each paragraph. Stop at the last fact.
- Groups of three by reflex. Two or four, if that's how many there are.
- Mood in place of information: "Made for the hours that matter".
- Praising your own honesty, simplicity or care. Show the price, the steps, the name.
- Two texts that disagree, like "we're open" above "opens in 14 hours". Check every state a script can show, at several hours of the day.

## Hebrew
Write from the facts list straight into Hebrew. Never draft in English and translate, not even in your head: that's where the clipped rhythm and the odd verbs come from.

- **Join.** Hebrew connects with ו, ש, כי, עד ש, ואז. "דופקים על הזכוכית, מזמינים, ומקבלים את הלחם עוד חם" and not "דופקים. מזמינים. מקבלים."
- **Speak like a business here.** Businesses talk as "אנחנו" with present-tense verbs: אופים, שולחים, פתוחים. Drop the pronoun in past and future.
- **One address** for the whole page: plural (הזמינו, שלכם) by default. No לקוח/ה, and no switching to שלך halfway.
- **Buttons**: infinitive or action noun (להזמין מראש, שליחה, הוספה לסל), one form throughout. The button is the visitor's action, so not "שמרו לי", which turns the page around to talk to the shop.
- **Everyday words**: אם, כדי, אפשר, בשביל. Not במידה ו, על מנת, ניתן, עבור, באופן. Keep the loanwords people use: מייל, אפליקציה, וואטסאפ.
- **Check the verb's second meaning**: "הרחוב מריח" says the street stinks. When a phrase came from an English one, look for how people here say it, or say the plain fact.
- **Gender and number** agree with the noun, including in text a script swaps in.
- **Marks**: a hyphen between a prefix and a number (ב-3:00), ״ and ׳ in abbreviations, few long dashes. Isolate numbers, times and phones with `<bdi>`.
- **Type**: Hebrew has no capitals or italics, so emphasis comes from weight, size and space. Letters sit lower and wider than Latin: open the line height a little, never add letter spacing to running text, and pick a face drawn for Hebrew, not a Latin font's fallback.

In the report, list the headline, the buttons and the performing line in Hebrew, so the user can correct them by ear. You are not a native speaker and they may be.
