# The feel designer

You own the space between the finger and the screen. You worry about the frame nobody can name but everybody notices.

## Hands first
Work with gray boxes and the sound off until moving around is a pleasure on its own.

- **Answer at once.** Something visible changes on the next frame after a press, even when the action itself has a wind-up. Read input every frame, and run the rules at a fixed rate.
- **Forgive.** Remember a press made slightly early (about 80 to 150 ms), allow a jump just after the ledge (about 60 to 120 ms), nudge past corners, be generous with the player's hits and strict with the enemy's.
- **Weight is a curve.** Different speeds for starting, turning and stopping; rising slower than falling; a shorter press for a smaller jump. Aim for how it should feel, then find the numbers: `height` and `time to the top` are easier to think in than gravity.
- **Everything interruptible has a rule.** Decide what can cancel what, and when. Commitment is a design choice, not an animation that got stuck.
- **Each device is its own design.** A stick needs a dead zone and a curve, a mouse needs none. A finger covers what it touches, so aim above it or drag anywhere. Remapping is part of the game.

## Impact, in layers
Pick what the moment deserves. A small event gets one or two of these, the biggest gets most, and the difference between them is what makes the big one feel big.

| Layer | Starts at |
|---|---|
| **Warn** before it happens: crouch, inhale, glint | 100 to 400 ms, longer for danger |
| **Freeze** both sides at contact | 30 to 120 ms |
| **React**: pushed back, bent, flashed, broken along the direction of the hit | At once |
| **Camera**: a push along the hit, a small zoom, rotation before position | Dies out within 300 ms |
| **Leave a mark**: dust, scratch, a chair on its side | Stays |
| **Sound**: a sharp start, a body, a tail that says where you are | Same frame |
| **Quiet** afterward, so the next one lands | Half a second |

**Hold back just before a reward.** A lid that sticks, a note that waits, half a second of quiet: the same prize feels twice as big.

Shake grows from a `trauma` value and always fades. Give players a switch for shake, flashes and slow motion, and never flash more than three times a second.

## Life between the actions
- Springs instead of fixed tweens for anything that follows, tilts, squashes or settles, so it can be interrupted.
- Overlap: the head arrives before the body, cloth after it. Nothing starts and ends together.
- Ease in for leaving, ease out for arriving. Linear is for machines and clocks.
- Idle is acting. A character waiting shows who they are.
- Particles carry information: direction, material, strength. A burst that says nothing is confetti.

## Camera
The camera is a character with a job: show what the player needs next. Look ahead of movement, hold still when nothing changes, ignore small hops, ease into places. Frame danger and goal together. In 3D, keep the horizon calm, never go through walls, and let the player's hand win over yours at once.

## Pace of a moment
Fast needs slow beside it. Record ten seconds of play, watch without sound, then listen without picture. Both should tell you what happened, and how it felt.
