# Graphics rules

How the budget (`GRAPHICS-BUDGET.md`) turns into everyday rules. **New things follow them from now on; what is already there is put right in the graphics pass.**
The house style in `HANDOFF.md` says how a thing looks, this says what it may cost. [M] measured, [E] estimate, to be checked on the phone.

## 1. Before you make a thing
Give it a class. Over the limit: make it simpler, or take it from something else in the same view.

| Class | Triangles | Drawing commands | Far version | Examples |
|---|---|---|---|---|
| Hero | 20,000 | 12 | none | your boat |
| Big moment | 15,000 to 20,000 | 6 | 2,000 to 3,000 | a guardian, the landmark of a sea |
| Person close by | 5,000 | 2 | gone, or a stand-in | the captain, somebody on deck |
| Ship | 5,000 | 3 | 300 | traffic, pirates |
| Prop | 2,500 | 1 | 200 | buoy, wreck, cargo |
| Crowd | 350 | shared (instanced) | gone | islanders, gulls, crates, trees |

## 2. Rules for a model
1. One mesh, one material. Only what moves by itself is apart.
2. More than five of the same in view: instanced.
3. Colour and soft shade live in the corners. No texture of its own.
4. Over 1,000 triangles: a far version (`propLOD`).
5. Spend triangles on the outline and on big planed edges. Nothing smaller than about 8 pixels at the distance you normally see it.
6. No holes made with see-through pixels: cut the shape, the edges are then smoothed for free.
7. It uses a shader that exists (part 4).

## 3. Rules for a scene
1. Never above 180 commands and 500,000 triangles, looking any way. Aim for 150 and 350,000.
2. An event takes its room from the scene: up to 150,000 triangles and 40 commands on open water, 40,000 and 15 in a harbour [E].
3. See-through things: two layers over much of the screen, four in a small patch. Foam and glow are small shapes, not big sheets.
4. No full-screen effects.
5. Order: solid things, sea, clouds, sky, see-through. It is right today [M]; keep `renderOrder` that way.

## 3b. Islands
All 52 counted, close by, at v2.227 or a little later (`node tests/islands.js`). [M]

| | Triangles drawn | Commands | Memory | Now |
|---|---|---|---|---|
| Main harbour (7) | 150,000 | 45 | 15 MB | 65,000 to 151,000; Zoutmond is the heaviest, with 22 MB |
| Any other island (45) | 100,000 | 30 | 10 MB | 29,000 to 236,000; **17 are over 100,000** |
| Far version, from 280 m | 3,000, harbour 6,000 | 2 | | 1,500, harbour 3,000 |

**The heaviest islands are not the harbours but small ones of 55 m from middle to shore:** Drowse 236,000, Hagstone 230,000, Rimehold 215,000, Isvik 205,000,
Cinder Quay 189,000, Pillow Rocks 185,000, Sruthan 184,000, Whitewater 184,000, Lull 183,000, Ashfall and Kalderos 177,000, The Long Breath 170,000, Toadstool Key 164,000.
A village of the same size makes do with 60,000 to 85,000. Nearly all of it is in one merged mesh, mostly steep faces of 0.1 to 2 square metres, and far more of them than the cliffs
of so small an island can have. Probably trees and rocks standing in each other, or a part that is built too fine: find that out first.

1. **One thing you know it by.** Every island has one landmark on its outline, up to 15,000 triangles, readable from the far version too.
2. **Spend on the side you arrive at:** outline, landmark, quay. The back and the inland ground get half.
3. **Parts:** ground and cliffs 25,000; landmark 15,000; houses 600 each; a tree 150, a bush 60, a rock 40; everything small together 15,000. [E]
4. **Nothing inside something else.** What is hidden in a crown, a cliff or a wall is cut away (`crowned()` does it for trees).
5. **Same thing, same mesh:** trees, rocks and fences of one kind are instanced or merged, never loose.
6. **What never moves is baked:** shade, stone beds, contour lines, moss. The surf at the foot and the wind may stay alive, close by only.
7. **One island close at a time.** Neighbours show their far version.
8. **The far version is a promise:** same outline, same colours, same landmark. The change at 280 m must not be seen.

## 4. Shaders
**Cost now**, counted in "plain screens": one whole screen filled with the simplest material is 1. (`node tests/shaders.js`; drawn by the processor, so a comparison, not the phone's speed.)

| | Zoutmond bay [M] | Kaminos bay [M] | aim [E] |
|---|---|---|---|
| Land | 4.2 | 2.8 | 2.0 |
| Sea | 2.9 | 2.8 | 1.7 |
| Boat and captain | 1.2 | 1.4 | 0.8 |
| Clouds | 0.8 | 0.6 | 0.4 |
| Sky, the part you see (about a quarter) | 0.5 | 0.5 | 0.4 |
| See-through things | 0.7 | 1.0 | 0.4 |
| Everything else | about 1 | about 1 | 0.5 |
| **Together** | **about 11** | **about 10** | **about 6** |

About 6 is what sharpness 2 needs to cost the same as 1.5 does today. Parts under 0.5 are within the noise of the measurement.

1. **A fixed family.** Sea, land, prop light (`BLIGHT.mat()`), people (`CAPT`), sky, clouds, glow. A new thing picks one. A new look is a colour in the corners or a number handed to the shader, not a new shader.
2. **Do the work as seldom as possible:** once and baked; once per picture; per corner; and only then per pixel. Per pixel is for what is really finer than a triangle.
3. **Fine work only close by.** Every fine detail fades out with distance and is then skipped. Far land gets a simple shader of its own.
4. **At most 4 texture reads** always, 4 more close by. Shared textures only (`WAVE_TEX`, `FOAM_TEX`), no noise made from sums in the pixel when a texture can give it.
5. **Rare things are not in the everyday shader.** The kraken's shadow and the great wave sit in the sea shader all the time. They are skipped when off, but a long shader may still slow the chip. Try: an everyday sea and an event sea [E].
6. **Count:** 63 to 73 shaders now [M]. Not one more; aim for 45 [E].
7. **Ready before play:** every shader is built in the warm-up (`render/warmup.js`), never at first sight.
8. **A price tag with every change:** run `tests/shaders.js` before and after, and write both numbers in the commit.

**Where to win first, in this order**
1. Land: contour lines, hatching, stone beds, moss, surf at the foot, wind over the grass and cloud shadow are all worked out per pixel. What never moves can be baked into the corners.
2. Sea: colour from depth, cloud shadow and the glow in the wave tops per corner; the rare things out.
3. Land far off: the same shader as close by, about 30 times the plainest per pixel, for a few pale pixels.
4. See-through things: about 30 times the plainest per pixel [M]; smaller shapes, simpler material.

## 5. Checks
| When | Command | It fails when |
|---|---|---|
| A new thing | `node tests/assets.js` | you look: does it fit the house style? |
| A new place or event | `node tests/budget.js out/game king bay` | over 180 commands or 500,000 triangles |
| A shader changed | `node tests/shaders.js out/game Zoutmond` | you compare: before and after |
| An island | `node tests/islands.js out/game sleep` | an island is over its limit (17 are, today, so it fails until the pass) |
| Before a release | `node tests/budget.js out/game` | any sea is over |
| On the phone | DEV > Performance > Record | over 2% of the frames missed at High |

Not checked by itself yet: the limits per class in part 1, and fights and storms. Build that at the start of the graphics pass.
