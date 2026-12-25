# Graphics budget: Galaxy A56, High, 60 fps

Made 25 December 2026 at v2.226, for the full graphics pass that comes after the roadmap work.
**[M]** measured (on the A56, or counted in the game), **[S]** from a source, **[E]** my estimate: check it on the phone first.

## The short version
| per picture, dearest view | now (v2.226) | aim | never above |
|---|---|---|---|
| Triangles, shadow pictures included | 336,000 at Drowse, 254,000 in the dearest main harbour [M] | 350,000 [E] | 500,000 [E] |
| Drawing commands, shadow pictures included | 169 [M] | 120 calm, 160 in an event [E] | 180 [E] |
| Sharpness on High | starts at 1.5 | 2 | |
| Graphics chip | not known | 11 ms [E] | 14 ms [E] |
| Game code with handing over commands | 5.7 ms (v2.211) [M] | 7 ms [E] | 9 ms [E] |

**Spend triangles, save commands, and earn the sharpness by making each pixel cheaper.**

## The phone
- Exynos 1580: 1 Cortex-A720 at 2.9 GHz, 3 at 2.6, 4 Cortex-A520 at 1.95. The game and three.js run mostly on one core. [S1]
- Xclipse 540 at up to 1.3 GHz, 2 WGP / 4 CU, AMD RDNA (RDNA 3 according to S1, "probably RDNA 2" according to S2). [S1, S2]
- Screen 1080 x 2340, 120 Hz; the game holds itself to 60. 8 GB of memory. [S3]
- 3DMark stress tests keep 95 to 99% of their speed, but the outside reaches 48 to 49 °C. [S3] So no big allowance for heat; a quarter of the frame stays free instead.
- GFXBench offscreen: Manhattan 3.1 (1080p) 85 fps, Aztec Ruins Normal (1080p) 65, Aztec Ruins High (1440p) 26. Genshin at its highest detail: 47 fps. [S3]
- **It draws straight to memory (immediate mode), not in tiles like most phones.** [S4] So painting over the same pixel, see-through layers and smooth edges probably cost
  more here than usual phone advice says. [E]

## Why these numbers
- **Pixels are the limit.** On this A56, switching off sea, sky, islands or boat won nothing clear; only sharpness did: 2 missed 9 to 11% of the frames, 1.5 missed 3%, 1 missed none (v2.199). [M]
  Sharpness 2 is 1.78 times the pixels of 1.5, so for the same work a pixel must cost about 44% less. Nobody knows yet how v2.226 does.
- It should be possible: Aztec Normal is about 135 million pixels a second; sharpness 2 (about 1.2 million pixels) at 60 fps is about 72 million. [E] But that is a native benchmark, not a browser.
- **Commands are nearly used up.** v2.192 spent 6.5 ms on about 160 of them: at most 0.04 ms each. [M] 180 is about 7 ms, and the game's own work comes on top.
- **Triangles have room.** Up to 350,000 were drawn near islands before v2.195, and hiding the islands won nothing clear later. [M] 500,000 has never been tried.

## Where it goes (main harbour, the dearest view)
| | now, Zoutmond [M] | aim: triangles | never above: commands (what we aim for: `GRAPHICS-RULES.md`, 3c) |
|---|---|---|---|
| Sea | 71,000 / 2 | 75,000 | 3 |
| Sky and clouds | | 10,000 | 8 |
| Your boat and captain | 8,500 / 30 | 25,000 | 12 |
| The island you are at | with the next two: about 163,000 / 93 | 150,000 (not a main harbour: 100,000) | 45 |
| Other islands | | 35,000 | 25 |
| Ships, people, animals | | 35,000 | 30 |
| Foam, spray, lights | | 5,000 | 10 |
| Shadow pictures | 7,600 / 12 | 15,000 | 12 |
| **Together** | | **350,000** | **145** |

On open water (now about 110,000 / 116) an event may take what the island leaves: up to 150,000 triangles and 40 commands.

## Per thing
| | close | far version | from |
|---|---|---|---|
| Your boat | 20,000 | | |
| The captain | 5,000 | | |
| A guardian | 20,000 | 3,000 | 250 m |
| The landmark of a sea | 15,000 | 2,000 | 300 m |
| A ship | 5,000 | 300 | 120 m |
| A house | 600 | in the island's far mesh | |
| Buoy, wreckage, cargo | 2,500 | 200 | 80 m |
| An islander | 350 | gone | 120 m |
| A far island | | 3,000, harbour 6,000 | |

One mesh and one material per thing; what stands in numbers is instanced. A triangle smaller than about 8 pixels is wasted. All [E].

## Pixel rules
1. No full-screen passes (bloom, depth of field, and so on).
2. Solid things first, near before far; the sky last (it is).
3. At most two see-through layers over most of the screen, four in a small patch.
4. Work out per corner what need not be per pixel: this is what the spare triangles are for.
5. Shadow and shade baked into the corners, as in `tools/blender/kit.py`: it costs nothing per pixel.
6. Few new shaders: there are 63 to 73 already. [M]

The everyday rules, and the budget per shader, are in `GRAPHICS-RULES.md`.

## Order of the graphics pass
1. One recording on the phone first (DEV > Performance), v2.226 or later, at sharpness 1.5 and 2, smooth edges on and off; and one harbour filled up to 500,000 triangles. That turns every [E] above into [M].
2. Make pixels cheaper until sharpness 2 misses under 2%.
3. Commands from 165 to about 115: `GRAPHICS-RULES.md`, part 3c.
4. Bring the 17 heavy small islands under 100,000: that frees up to 130,000 triangles right where the picture is dearest.
5. Then spend the triangles: boat and captain, landmarks, guardians, ships.

Check with `node tests/budget.js out/game` (8 minutes, all seas; or `king,ember bay`). It counts, it does not time: only the phone can tell the speed.
It visits main harbours and open water; the other islands are in `node tests/islands.js`. It looks at calm moments; fights, storms and big events are not counted yet.

## Sources
- S1 https://www.gsmarena.com/exynos_1580_unveiled_with_cortexa720_cores_double_the_gpu_hardware-news-65051.php
- S2 https://www.notebookcheck.net/Samsung-Xclipse-540-Benchmarks-and-Specs.1006191.0.html and https://www.notebookcheck.net/Samsung-Exynos-1580-Processor-Benchmarks-and-Specs.1006192.0.html
- S3 https://www.notebookcheck.net/Loads-of-innovations-in-the-premium-mid-range-Samsung-Galaxy-A56-5G-review.1020512.0.html
- S4 https://dev.vulkan.org/user/pages/09.events/vulkanised-2023/vulkanised_2023_battle_tested_optimisations_for_mobile_v2.pdf
- Measured on the A56: `HANDOFF.md`, Performance
