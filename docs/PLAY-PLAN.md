# The rope and her six things

Plan for puzzles **on the water** (never on land). Written 26 December 2026. The player likes the plan; **only step 1, the rope by itself, is built** (v2.275, not rated yet).
*(Story spoilers.)* Marked **[open]**: ask him first. Marked **[proposal]**: suggested, not separately confirmed.

## The idea
- Pip is the sea, she is eight, and she wants to play with Papa. Every puzzle is a children's game made of what floats.
  It is also a kind way of keeping him from the middle. Fun first; the sadness comes later.
- **He holds on, she plays.** The rope is him. Half of her things change what the rope can do, the other half ask the sea for something.
  The best puzzles need both.
- The presents are the keepsakes that are already in the game (`KEEP`, `play/sea-company.js`; `boat/her-things.js`), plus the rope.

| sea | present | what it does | her game | kind |
|---|---|---|---|---|
| Kingdoms | rope | swing round posts, tow, pull | tug of war | rope |
| Witch Waters | toy boat | trails on the rope through small gaps, carries a flame; wisps follow it | tag | rope |
| Drowned Spires | wrist bell | the old bells answer: the water rises or falls *there* | hide and seek | sea |
| The Murk | red mitten | a second hand on the rope: tie two things to each other | holding hands | rope |
| Ember Sea | slate | draw a line, the sea makes a short current there; it washes out | drawing | sea |
| Sleeping Sea | rag rabbit | sleeping creatures trust you and tow you without wind | don't wake them | rope |
| Frozen Reach | yellow hat | the sea holds its breath: waves stop, one becomes a ramp | statues | sea |

## How it handles
- Two buttons: the rope, and her things (tap to use, hold to choose). More than that and nobody experiments.
- **Thumb down holds the rope, thumb up lets go.** The same gesture as `thumbHold` in the night and at the end, so hours of play
  rehearse it. A double tap makes the rope fast for a long tow.
- The rope takes the nearest sensible thing: no aiming. Letting go is a little forgiving and keeps all the speed.
- You must be able to tell where you go when you let go. No drawn line or marker on the water (`DESIGN-STYLE.md`, 6): use his look, the lean of the boat, the sound of the rope. **[proposal]**

## Rules everywhere
- Fire burns wood and rope, melts ice, sets off kegs. Pull is stronger with more wind in the sail. Kegs are found, not carried.
- More than one solution is fine. No present may solve everything (that is why there is no gliding sail).
- Show the goal first. Teach in three steps: safe, harder, a twist. The idea is the puzzle, carrying it out is quick.
- No precise sailing upwind, no timers, no fail screen; sail away and it resets. Close to the route.
- Every present works in every sea and makes plain sailing more fun by itself.

## The dark side ("Dark is good", the player, 26 December)
**The rope**
1. Kingdoms: found aboard. A small loop at one end; it stops at his knuckles. He says nothing about it.
2. Before the Arch: in tug of war something pulls back, giggles, and lets you win.
3. The night: Vane: "Tie her on." He: "In a minute." **[open]** (the night is approved and not changed without asking)
4. After the Arch: tug of war again, and nobody pulls. The rope comes up with the loop drawn tight, and empty.

**Her things**, one dark turn each, then it is a toy again
- Toy boat: let loose after the Arch, it always drifts to the middle.
- Bell: over deep water a second one answers, from far below.
- Mitten: now and then a knot you did not make. A child's knot.
- Slate: in the morning there is a second line on it, in a child's hand, leading home.
- Rabbit: one of the sleepers wears your yellow coat. Then you see there are more of him.
- Hat: a wave stands frozen on the horizon, closer each time you use it. It is *that* wave. Last puzzle of the Reach: sail over it.

After the Arch the bell and the slate stay silent for a while, as the whistle does; only the rope works. After the end you are Pip:
the sea is Papa, and he answers a little too strongly. The letting go itself stays exactly as it is.

Nobody explains any of it. No jump scares. Pip is never a monster.

## Order of work
1. **Only the rope**, in a playground from DEV: three posts, a barrel, a raft, a stuck gate, with models that exist. Is swinging fun with nothing to solve? If not, stop and rethink. **Built in v2.275, not rated by him yet**: at sea, east of Lantaarnduin (`js/play/rope.js`); a bell buoy to throw the barrel at instead of the stuck gate; the rope is aboard from the first docking on.
2. The Kingdoms: the rope found after the first docking (the first stretch stays as it is), one small game, one real puzzle.
3. Toy boat and mitten (they build on the rope).
4. Bell, then rabbit, then hat and slate (the hardest two).
New models follow the asset pass and `GRAPHICS-RULES.md`.

*See also `docs/STORY-PLAN.md` (27 December): sailing into islands, playable memories, marks of the loop, more Vane. The rope and her six things are used there.*
