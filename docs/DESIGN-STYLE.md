# Design style

What Open Seas looks, moves and speaks like, and how to tell whether something belongs. Written 25 December 2026 at v2.228, from what the player approved, what the code does and the complete review.
New here, and so a **proposal until the player agrees**: the numbers in part 3 (70/25/5, three tones), part 7, "made of" and "feels like" in part 5, and the ten questions. The rest was approved before or is in the game.
What a thing may *cost* is in `GRAPHICS-RULES.md`. *(Contains story spoilers.)*

![The seven seas](style/seas.jpg)

## 1. In one sentence
**A storybook carved out of wood and lit by a real sun:** chunky, warm, a little crooked, calm enough to hear the wind, with something sad under it.

Five things that are always true:
1. **Chunky, never fussy.** Few big facets, everything a little too thick.
2. **Light makes the picture.** One strong sun, a warm side and a cool side.
3. **Calm.** The water is quiet, the screen is empty, one voice at a time.
4. **Everything has been used.** Patched, mended, leaned on. Somebody lives here.
5. **Charm asks for nothing.** The otters give no coins.

## 2. Shape
![What we want](style/good.jpg)

- **The outline first.** Seen as a black shape, from the distance you normally see it, you must know what it is.
- **Three sizes of shape:** one big (the hull), a few middle (cabin, mast), a handful small (a lamp). Never small ones all over.
- **On islands the light draws them** (v2.265, `edgesOf` in `islands/geo-kit.js`): a model for an island needs no planed edges of its own. One rule for all rock in all seas (v2.304): the same thin line by distance alone, gone by 240 m, fainter in the dark.
- **Soft ground is smooth, everything else has facets** (v2.304; the player, 1 January: "Sometimes the land is flat polygons, sometimes not"). Turf, sand, snow, ash and bare earth: soft light, colours that run into each other. Rock, ice, trees and everything made: facets. By what it is, never by how far off it is. Where turf meets rock or earth the border stays crisp.
- **Planed edges, thin and soft. For every asset in the game (the player, 26 December: "edge lines too thick").** Every edge that catches light is cut off a little, but it is never a line: narrow, and hardly lighter than its faces. The light finds it; it is not drawn. Nothing razor sharp, nothing round and smooth. The loose rocks and the ice show how it should be (approved); everything with corners has to look like that. What stands for something round (a lighthouse) has a soft rim, but no edges down its sides.
- **Proportions of a toy, posture of the real thing.** Heads and hulls too big, ropes and rails too thick; but it stands, floats and leans as it would.
- **One thing crooked.** A mast that leans, a door out of true. Two is a ruin, none is a factory.
- **People are low-poly chibi** (the player, 26 December): two to two and a half heads tall, big round-cornered eyes low on the face, a button nose, mittens, thick clothes, big boots, no gloss. The rules: `ASSET-PASS.md`, stage 6. You know somebody by hat, colour and what they carry.

![What we don't want](style/weak.jpg)

Each of these fails the same way: it is the first simple form that came to hand. A box, a ball, a stack of rings, a flat leaf.

## 3. Colour
- **Models use `PROP_C`** (`js/boat/prop-kit.js`) and nothing else:

| | |
|---|---|
| Wood | `#b27a45` `#d09c61` `#99663b` `#6b4830` |
| Red, the colour of home | `#c0432f` `#97321f` |
| Cream and sail | `#efe7da` `#eadfc4` |
| Navy, blue, teal | `#33456b` `#2f5f8a` `#2f7a78` |
| Gold and ochre, only small | `#f0bd45` `#d99a3a` |
| Iron, stone, moss | `#3a3d45` `#8f887b` `#74883f` |

- **One main colour, one partner, one small accent.** Roughly 70, 25 and 5 parts of a hundred.
- **Three clear tones** between light and dark, readable in grey.
- **No black, no white.** The darkest is a dark brown or blue, the lightest is cream.
- **Shade is a colour:** violet, blue or green, never grey.
- **Each facet a hair lighter or darker** than its neighbour. A dark wet foot where it meets water, pale shoulders on stone and ice.
- **Yellow is the captain's coat.** Keep big yellow things out of his neighbourhood.

## 4. Light
- One sun, low rather than high. Golden hours last longer than they should.
- Warm where the sun is, cool where it isn't, by day too.
- Shade in corners and under eaves is baked in and soft.
- Lamps are amber, and rare enough to be a promise.
- Bright rock keeps its facets: never burn out to cream.

## 5. The seven seas
Each sea has its own light, one picture to remember, its own building material and its own small lives. Without the text you must know where you are.

| Sea | Light | Picture to remember | Made of | Feels like | State |
|---|---|---|---|---|---|
| Kingdoms | Clear blue, warm sun | Zoutmond: castle, town, balloon | Brick, white gables, red roofs, green banks | A fine morning | Approved; rebuilt in the pass, same picture |
| Witch Waters | Violet down to amber, a sun like a lamp | The root that carries a lantern | Bent bark, hat roofs, stilts, toadstools | An hour that never ends | v2.226 |
| Drowned Spires | Slate-green lid, old gold under it | Copper dome and leaning campanile | Pale stone, arches, bells, weed | Just after the rain, long after the flood | v2.227 |
| The Murk | Mother-of-pearl fog, lamps at noon | The great brass horn | Black columns, thatch, rope, iron | Somebody is there | v2.228 |
| Ember Sea | Plum smoke, a coal-orange horizon, black water | The mountain with a face | Black rock, white houses, fire | The ground breathes | v2.229 |
| Sleeping Sea | Always just after sunrise, lilac over shell pink | A four-poster bed as big as a hill, somebody asleep in it, a moon for a lamp | Round stone, blossom, moss, cloth | Don't wake it | v2.231 |
| Frozen Reach | Low gold sun, blue shade | A town in the ribs of a whale, the tower of ice blocks behind it | Ice in slabs, black stone, dark timber | Clean, hard, very old | v2.230 |

All six that came after the Kingdoms followed one recipe: read what the chart says about an island and build exactly that. If a name promises a bell, there is a bell.

## 6. Water, sky and weather
- **Water is quiet:** broad tones, long waves, foam only where something causes it. Foam is torn brush strokes, never cells, lines, dots or a web. Asked for twice; don't bring small pattern back.
- **Clouds are carved** like everything else, and hide sky. No round puffs.
- **A gust is a dark ragged patch** you can steer for.
- **Storms may frighten.**
- Nothing on the water looks like a game marker: no hard rings, no flat discs.
- No outlines and no contour lines on islands.

## 7. Movement
- Slow and heavy for big things, with a small delay in everything that hangs from them.
- Nothing stands quite still: a flag, a breath, a look round.
- People do a job, not a loop. They stop, look at you, go on.
- No bouncing, no popping in. Things arrive, over the horizon or out of the fog.

## 8. The screen
- **Old chart paper:** paper `#efe2c2`, ink `#3b2c1e`, red `#9a2e1f` for danger, gold `#e7c27a` for reward. Letters: IM Fell English. Colours and frames come from `js/ui/house-style.js`.
- **Nothing big in the middle while sailing.** One slip of paper beside the compass, one message at a time, in one look.
- Buttons fade when you leave them alone.
- Icons from the one set (`js/ui/icons.js`): ink on paper, no emoji.

## 9. Words and sound
- **Plain sailing words,** short, dry, kind. A joke may pass by without being pointed at.
- People talk about their own troubles, not about the game.
- Never explain a feeling. Nobody tells the player to let go.
- One line is better than three. Something said is not said again.
- **Music:** pads, a slow harp, one melody; it makes room. Silence is allowed.

## 10. Does it belong? Ten questions
A new thing goes in with ten times yes.
1. Do I know what it is from its shadow?
2. Does it look carved, not assembled from a box and a ball?
3. Are its edges planed, thin and soft, with no line you notice?
4. Has it one main colour, and three tones in grey?
5. Is there one detail that tells who was here?
6. Is something about it crooked, worn or mended?
7. Does it stand in the light like the captain's boat beside it?
8. Could it only be in this sea? (Or is it meant for all of them?)
9. Is it still good at the size you really see it?
10. Is it within its budget (`python3 tools/blender/check.py`)?

## 11. What stays
**Models:** every one is rebuilt in the asset pass (the player, 25 December 2026). What people know them by stays; `ASSET-LIST.md` says what that is.

**Everything else that was approved** is not changed without asking: how the first stretch plays, how the boat sails, the night, the quiet evening with Vane, letting go, the sunsets, the great storm.
