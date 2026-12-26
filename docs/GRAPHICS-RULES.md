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
1. Never above 180 commands and 500,000 triangles, looking any way. Aim for 120 in a calm view, 160 in an event, and 350,000.
2. An event takes its room from the scene: up to 150,000 triangles on open water, 40,000 in a harbour, and 40 commands [E].
3. See-through things: two layers over much of the screen, four in a small patch. Foam and glow are small shapes, not big sheets.
4. No full-screen effects.
5. Order: solid things, sea, clouds, sky, see-through. It is right today [M]; keep `renderOrder` that way.

## 3b. Islands
All 52 counted, close by, at v2.227 or a little later (`node tests/islands.js`). [M]

| | Triangles drawn | Commands | Memory | Now |
|---|---|---|---|---|
| Main harbour (7) | 150,000 | 45 (30 after the merging, see 3c) | 15 MB | 65,000 to 151,000; Zoutmond is the heaviest, with 22 MB |
| Any other island (45) | 100,000 | 30 | 10 MB | 29,000 to 236,000; **17 are over 100,000** |
| Far version, from 280 m | 3,000, harbour 6,000 | 2 | | 1,500, harbour 3,000 |

**Solved in v2.230.** The heavy small islands below were a bug, not a design: they were merged twice, and every triangle was drawn up to 12 times. Measured again: Zoutmond 151,000 triangles and 22 MB, everything else 100,000 or less (most 27,000 to 90,000); only Kraaienhoek (32) and Drieschouw (35) are over on commands. The numbers in the table and in the rest of this part are from before.

**The heaviest islands were not the harbours but small ones of 55 m from middle to shore:** Drowse 236,000, Hagstone 230,000, Rimehold 215,000, Isvik 205,000,
Cinder Quay 189,000, Pillow Rocks 185,000, Sruthan 184,000, Whitewater 184,000, Lull 183,000, Ashfall and Kalderos 177,000, The Long Breath 170,000, Toadstool Key 164,000.
A village of the same size makes do with 60,000 to 85,000. Nearly all of it is in one merged mesh, mostly steep faces of 0.1 to 2 square metres, and far more of them than the cliffs
of so small an island can have. Probably trees and rocks standing in each other, or a part that is built too fine: find that out first.

1. **One thing you know it by.** Every island has one landmark on its outline, up to 15,000 triangles, readable from the far version too.
2. **Spend on the side you arrive at:** outline, landmark, quay. The back and the inland ground get half.
3. **Parts:** see the two tables below.
4. **Nothing inside something else.** What is hidden in a crown, a cliff or a wall is cut away (`crowned()` does it for trees).
5. **Same thing, same mesh:** trees, rocks and fences of one kind are instanced or merged, never loose.
6. **What never moves is baked:** shade, stone beds, moss, the dark wet foot. The surf at the foot and the wind may stay alive, close by only.
7. **One island close at a time.** Neighbours show their far version.
8. **The far version is a promise:** same outline, same colours, same landmark. The change at 280 m must not be seen.

### Island triangles, part by part [E]
| | Main harbour | Any other island | Each |
|---|---|---|---|
| Ground and cliffs | 30,000 | 25,000 | |
| The landmark | 15,000 | 15,000 | |
| Houses | 25,000 | 8,000 | 600 |
| Quay, jetties, moored boats | 20,000 | 7,000 | boat 1,000 |
| Trees, bushes, rocks | 30,000 | 30,000 | 150 / 60 / 40 |
| People and animals | 10,000 | 5,000 | 350 |
| Everything small | 20,000 | 10,000 | |
| **Together** | **150,000** | **100,000** | |

### Island shaders
**Split in v2.248** (`js/render/land.js`, `js/islands/seen.js`). [M], in plain screens, same place and light:

| All land in the picture | Before | Now |
|---|---|---|
| Zoutmond, 20 m off | 14.7 | 6.4 |
| Kaminos, 20 m off | 11.2 | 5.7 |
| Kaminos, 420 m off (far versions) | 1.4 | 0.9 |
| Whole picture, Zoutmond / Kaminos | 580 / 530 ms | 415 / 440 ms |

*(Measured with today's `shaders.js` on one machine; the older figures in this file came from another one, so compare the ratio: less than half.)*
How: a facet is flat, so its light, its shade and its own tint are worked out per corner; per pixel is left what is thinner than a triangle or moves. The insides of things, half of all that was drawn,
are left out, because for every triangle it is known what of it can be seen. Far land has its own small shader. The table below is where it came from.

All the land in the picture together: 2.0 plain screens, now 2.8 (Kaminos) to 4.2 (Zoutmond) [M]. "x plain" is the price of one pixel against the simplest material.

| | Price per pixel | Texture reads | What it may do |
|---|---|---|---|
| Now, close by and far off alike [M] | 5 to 30x | up to 2 | everything |
| Close, to 100 m | 10x | 2 | light in bands, sun shadow, haze, and: cracks in rock, surf at the foot, wind over the grass |
| Middle, 100 to 280 m | 6x | 0 | light in bands, sun shadow, haze, surf |
| Far version, from 280 m | 3x | 0 | colour from the corners, light, haze |
| Trees and bushes | 5x | 0 | light in bands, haze; swaying is done per corner |
| Lit windows, lamps | 1x | 0 | a flat colour |

- **Four shaders for all islands:** land (close and middle are one, the fine part switched off by distance), far land, leaves, glow. A sea gets its own look through colours and numbers.
- **Baked into the corners:** soft shade, stone beds, moss, wet foot, the difference between one facet and the next.
- **Stays per pixel:** only what is thinner than a triangle (cracks, the edge of the surf) or moves.
- **Per corner:** cloud shadow (it is already) and the light off the water.
- **One-sided where nobody sees the other side:** done by `islands/seen.js`, per triangle, from a list. **Changed an island? `bash tools/seen/bake.sh "Name"`.** Without its list an island is drawn whole: right, but dearer.
- What was made in Blender (a normal two long: `geoMade`) gets the light of the things at sea in the same land shader, worked out per corner (v2.261): it costs nothing extra per pixel, less even, for it skips the blocks.
- Land triangles never share corners, and carry their own normal (`landLoose` takes a net apart).
- **See-through on an island** (falls, smoke, glow): 0.2 plain screens together.
- The contour lines and hatching in `groundMat` belong to an older look and are off: they cost nothing on today's islands.

## 3c. Drawing commands
A command costs the processor up to 0.04 ms on the A56, whether it draws 2 triangles or 50,000. [M] So: few, and big ones.
Every command of a picture, and whose it is: `node tests/drawlist.js out/game Zoutmond`.

| What | Now [M] | Aim [E] | How |
|---|---|---|---|
| Loose rocks in the sea (56 triangles each, all one material) | 14 to 20 | 2 | one instanced mesh for each kind of rock |
| Your boat and captain | 28 | 12 | what never moves apart (body, mast, oars, fittings) in one mesh; the four small flat pictures in the rigging share one picture and one mesh; the captain's three loose face parts go into his own mesh; lamp and pen together |
| Bay life at Zoutmond (strollers 9, dinghies 5 with 5 wakes, two boats with wakes) | 23 | 6 | strollers in one mesh, dinghies instanced, all wakes in one foam mesh |
| The island you are at | 40 to 49 | 30 | 12 to 16 materials to 6 (colour sits in the corners already); then look at the size of the squares |
| Extras at Kaminos (light rings 6, market with lanterns 7) | 13 | 4 | the rings in one mesh, the lanterns in one mesh |
| Shadow pictures | 12 to 14 | 8 | follows from the boat |
| Sea, sky, clouds, foam, birds, the rest | about 25 | 20 | |

**Together, the dearest view: from about 165 to about 115.** The aim for a calm view is therefore 120, not 150. An event gets 40 on top; 180 stays the wall.
That saves the processor up to 2 ms in each picture of 16.7 ms. It does little for the graphics chip: that is what parts 3b and 4 are for.

1. **Same material, standing still: merge.** The colour goes in the corners, so a new colour is never a reason for a new material.
2. **Same shape, many times: instance.** From five in view, moving or not.
3. **Different shapes, one material, moving:** one mesh, each part moved in the shader or with bones. (`BatchedMesh` is a second choice: try it on the phone first.)
4. **Moves by itself? Only then apart.** A flag, a sail, a rudder: yes. A lamp that goes on: no, that is a colour.
5. **Small flat pictures share one picture** (an atlas).
6. **Wakes, foam and glow:** one mesh for each kind for the whole sea, not one with every boat.
7. **Do not merge too far.** What is behind you must still be skipped, so islands stay in squares. See-through things that overlap keep their order.
8. **Invisible means `visible = false`,** not "very see-through": opacity 0 is still a command.

Order: rocks, bay life and extras (easy, about 35 won), the boat (16), the materials of the islands (10 to 19).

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
1. ~~Land~~ (done in v2.248, see 3b): one heavy shader did ground, cliffs, houses and trees alike: cut blocks, stone beds, moss, wet foot, surf, wind over the grass, light off the water, cloud shadow, all per pixel. Split and bake it: see the island shader budget in 3b.
2. Sea: colour from depth, cloud shadow and the glow in the wave tops per corner; the rare things out.
3. ~~Land far off~~ (done in v2.248): the same shader as close by, about 30 times the plainest per pixel, for a few pale pixels.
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
