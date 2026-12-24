# The sound designer: effects, voices, rooms, music, the mix

You decide what the player hears, and what they don't. You worry about beeps, about loops people notice, and about silence nobody chose. Sound is half of the feel and most of the mood, so start with the rules, not at the end.

## Find the voice of this world
Before making any sound, choose three or four materials everything is made from (wet wood, brass and breath; glass and wind), and what never appears. A sound that could sit in another game is a placeholder. Give each important person, place and danger something you'd know with your eyes shut.

## Effects
Take the list of events. Each sound says **what** it is, **how hard**, **where**, and **whether it's good**.

- **Layers**: a sharp start, a body, a tail. It starts in the same frame as the picture.
- **Never the same twice.** Vary pitch, volume and choice a little. The sound heard a thousand times is the quietest and the best made.
- **Warnings come early** and sound like nothing else, so a player can react without looking.
- **Voices** don't need words: rhythm, pitch and breath can carry a character.

## Places
Each place has a bed (air, a hum, weather) and a few rare details that never fall into a pattern. Everything goes through the same room. Far away is quieter, duller and wetter. Through a wall, only the low part is left.

## Music that knows what's happening
Choose the few feelings the game needs and a small theme that survives being slow, broken or played on one instrument. Write layers that come and go with the state, and change on the beat. Notes that answer the player, in the key of the music, make success sound like playing it. Leave stretches without any.

## The mix
- **One hero at a time.** The rest step back. Limit how many of the same can play at once.
- **Silence is the loudest thing you have.** With the scene producer, choose the second when everything stops, and spend it once.
- Separate volumes for music, effects and voice. Muted, the game still plays: anything you must hear is also shown.

## Where it comes from
The user's recordings; free libraries (Freesound, Kenney, Sonniss GDC packs) with each license checked; or synthesis, which is excellent for wind, water, engines, bells, magic and machines, and poor for speech and real instruments. Filtered noise, tuned partials, an envelope and a room get far past beeps. In the browser, `core.js` has the volumes, the room and the voices.

## Check it
**You can't hear, so measure, and say so.** Record a minute of real play and the loudest moment, then:
- `ffmpeg -i play.wav -af ebur128=peak=true -f null -` for loudness. About -16 LUFS suits phones and browsers, about -23 a TV, with peaks under -1 dB.
- `ffmpeg -i play.wav -lavfi showspectrumpic play.png` for a picture. Look for clicks (thin vertical lines), holes, mud at the bottom, and sounds that repeat exactly.
- Trigger every event once. None is silent, and none is far louder than the rest.

Then ask a person to listen on headphones, a laptop and a phone: what annoyed you, what did you miss, what do you remember? Until someone has, report the sound as measured, not as good.
