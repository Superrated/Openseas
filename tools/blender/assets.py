"""Every asset of the game, and what the Blender pass does with it.   python3 tools/blender/assets.py  writes docs/ASSET-LIST.md
score: the complete review of v2.220 (- = newer than that review, or never scored). now: triangles / drawing commands, counted at v2.228.
everything is rebuilt (the player, 25 December). "Stays:" is what people must still recognise."""
import pathlib
# id | score | triangles now | commands now | class | triangles aim | do | what
RAW = """
# 1 | Proof: four things, judged before anything else is made
bell buoy, red (sea event, world buoy)|8|554|1|prop|2200|REBUILD|The test model of 25 December: planks, bell, gull, weed. **Done (v2.236): the player gives it an 8**
hulk in the Maelstrom (three ages, one burnt)|5|200-272|1|ship|3000|REBUILD|Ribs and broken strakes, a deck you see into, a hull with a turn in it; each age further gone. **Done (v2.236): the player gives it an 8**
kraken arm|8|2130|13|big|3000|REBUILD|One skin on bones, thick to thin, a flat side with suckers, a curl at the tip; no rings. **Done (v2.236): the player gives it an 8**
guardian rock|7|224|1|prop|1500|REBUILD|A rock with a face you only half see; three shapes. **Done (v2.236): the player gives it an 8**
# 2 | Small things at sea
practice buoy|8|572|4|prop|1500|REBUILD|Fatter, planks and a proud rim, a cage for its light. Stays: the light you see from far **Done (v2.238): "looks fine now"**
regatta buoy, race post, mark buoy|7|387-569|1-4|prop|1500|REBUILD|One family with the bell buoy, each its own top so the job reads without colour **Done (v2.238): "looks fine now"**
fog bell, cold lantern, beacons, hot vent (task things)|8|198-794|2|prop|2000|REBUILD|Vent: a real crust, cracks that glow. The others: planed edges, more weight at the foot **Done (v2.238): "looks fine now"**
crates and barrels adrift|8|1082 for six|6|crowd|180|REBUILD|Broken corner, rope, a stamp of where they came from; three kinds, instanced. Stays: the little flags **Done (v2.238): "looks fine now"**
bottle, brown jug|8|332|1|prop|500|REBUILD|Thick glass with a bent neck; the jug with a chipped lip. Stays: green is Pip's, brown is treasure **Done (v2.238): "looks fine now"**
driftwood|6|182|1|prop|500|REBUILD|A trunk with a root plate and a broken end **Done (v2.238): "looks fine now"**
kelp|6|266|1|prop|600|REBUILD|Long bent straps with bladders, lying along the water; nothing like a palm leaf **Done (v2.238): "looks fine now"**
glass float in its net|8|360|1|prop|500|REBUILD|Net with knots, a bubble in the glass. Stays: the colour **Done (v2.238): "looks fine now"**
lucky bag|7|126|1|prop|400|REBUILD|Folds, a cord, something sticking out **Done (v2.238): "looks fine now"**
paper lantern house|7|196|2|prop|600|REBUILD|Paper that bows between its ribs, an eave that turns up **Done (v2.238): "looks fine now"**
sandbar with chest|6|564|2|prop|1500|REBUILD|Ripples, a wet edge, a spade somebody forgot **Done (v2.238): "looks fine now"**
jetty, deck at sea|6|416|1|prop|900|REBUILD|Crooked posts, one plank gone, a rope **Done (v2.238): "looks fine now"**
lamp post at sea|6|248|2|prop|600|REBUILD|Timber on a stone foot, braces, a real lantern in place of a ball **Done (v2.238): "looks fine now"**
reef|7|144|1|prop|600|REBUILD|Low blades, weed, a white line of shells **Done (v2.238): "looks fine now"**
Pip's keepsakes: toy boat, bell, mitten, slate, rabbit|8|98-695|1|prop|900|REBUILD|Seen very close: planed edges, stitches, wear, her initials. Stays: each at a glance, the rabbit's ears **Done (v2.238): "looks fine now"**
Pip's yellow hat|8|132|1|prop|700|REBUILD|A sou'wester: long at the back, turned up in front, a chin strap **Done (v2.238): "looks fine now"**
her things aboard|-|?|?|prop|300|REBUILD|The same as the keepsakes, small **Done (v2.238): "looks fine now"**
# 3 | Boats and ships
working boat, trader, toll cutter, fleet boat|8|1723-1985|1|ship|3500|REBUILD|One good hull, three characters: load, patches, name board, people who do something **Made (v2.239), approved in v2.242 ("good enough")**
rival boat, ketch|7|1517|7|ship|3500|REBUILD|Merge; her racing look: slimmer, higher boom **Made (v2.239), approved in v2.242 ("good enough")**
pirate sloop|7|2387|7|ship|4000|REBUILD|Meaner: raked mast, jagged bulwark, a ram, torn dark sail, three who lean out **Made (v2.239), approved in v2.242 ("good enough")**
trading cog|8|2279|5|ship|4500|REBUILD|Fatter, higher ends, cargo you could name **Made (v2.239), approved in v2.242 ("good enough")**
rowing fisherman|9|1175|2|prop|1600|REBUILD|Clinker boat, a basket of fish, a pipe. Stays: straw hat, red shirt, his patience **Made (v2.239), approved in v2.242 ("good enough")**
sloop to tow|9|1570|2|ship|2500|REBUILD|A broken mast you can see the break of, a bucket in use. Stays: arms in the air **Made (v2.239), approved in v2.242 ("good enough")**
ghost ferry|7|2508|4|ship|3500|REBUILD|Long black hull, a lamp on a hook, passengers as shapes behind glass **Made (v2.239), approved in v2.242 ("good enough")**
phantom ship|7|4678|2|ship|2500|REBUILD|Half as heavy: outline and torn sails; what is see-through needs no inside **Made (v2.239), approved in v2.242 ("good enough")**
stone barge|7|1184|1|ship|2500|REBUILD|Deep in the water, blocks with a mason's mark, a small tired crew **Made (v2.239), approved in v2.242 ("good enough")**
wreck, wreck afloat|7|1926-2284|1-6|ship|3500|REBUILD|One clear shape: a bow and a rib cage, not loose bits **Made (v2.239), approved in v2.242 ("good enough")**
Admiral Vane's flagship|8|8490|3|big|12000|REBUILD|Gun ports, stern windows that glow, her colours at the top **Made (v2.239), approved in v2.242 ("good enough")**
The Black Galleon|8|11256|4|big|12000|REBUILD|Readable inside the black: rims of worn edge, dull red ports, holes with sky behind **Made (v2.239), approved in v2.242 ("good enough")**
children's dinghies, paper boats, model Wren|8|937|1|prop|900|REBUILD|Dinghies too small for who sits in them; instanced. Stays: one bright sail each **Made (v2.239), approved in v2.242 ("good enough")**
far versions of all ships|7|58-100|1|far|300|REBUILD|Made from the new ones: the same sail shape and colours **Made (v2.239), approved in v2.242 ("good enough")**
# 4 | Rock, ice and buildings at sea
loose rocks (world rocks)|7|592|1|prop|900|REBUILD|Five shapes, instanced; a wet foot, a pale shoulder, a crack. **Done (v2.243): "really good"**
icebergs, calving berg, ice debris|7|56-274|1-3|prop|2000|REBUILD|Six shapes: table, tooth, arch, ruin, saddle, split; blue in the cracks. **Done (v2.243): "really good"**
floes|7|958|1|crowd|60|REBUILD|Slabs with a blue break and snow on top, five shapes. Stays: thickness. **Done (v2.243): "really good"**
lighthouse rock|9|2600|2|big|4500|REBUILD|A tower with a waist, a path cut in the rock, washing on the line. Stays: red and white, the cottage. **Made (v2.245), waits for a number**
the old light, all stages|9|1727-3862|1-5|big|5000|REBUILD|Every stage built on the last, scaffolding in between. Stays: blue and white, the story from a mile off. **Made (v2.245), waits for a number**
floating market|9|13452|15|big|13000|REBUILD|Every boat another trade, 15 commands to 4, far version 1,500. Stays: the ring, the awnings, the flagpole. **Made (v2.245), waits for a number**
broken pillar, bell arch|8|1078-2032|3-4|big|3500|REBUILD|Chipped edges, one thing carved. **Made (v2.245), waits for a number**
spires in the open sea (eight kinds)|-|750-970|2-6|big|2000|REBUILD|Eight outlines, each leaning its own way; merged. Stays: bells and arches in open water. **Made (v2.245), waits for a number**
columns, wrecks, signposts of the Murk|-|?|?|prop|1500|REBUILD|Heavier at the foot, thin at the top, where the fog leaves them. Stays: signposts that disagree. **Made (v2.245), waits for a number**
mirage island|7|604|2|prop|900|REBUILD|A place too good to be true: one palm, one peak, upside down in its own haze. Stays: see-through. **Made (v2.245), waits for a number**
cauldron raft|9|1350|2|prop|2000|REBUILD|Logs with bark, a cauldron with a dent, steam. Stays: tiny witch, candles. **Made (v2.245), waits for a number**
dream isle|6|366|1|big|2500|REBUILD|An island as a child draws it: one hill, one tree, one door. **Made (v2.245), waits for a number**
# 5 | Creatures
kraken, head and eyes|8|1808|5|big|5000|REBUILD|A brow that frowns, skin with folds; the eyes stay exactly as they are **Made (v2.254), approved ("good enough", 26 December)**
whale|8|606|1|big|2500|REBUILD|Throat grooves, barnacles, a scar; the same bend **Made (v2.254), approved ("good enough", 26 December)**
dolphin|8|274|1|crowd|350|REBUILD|A smile, a proper beak, a bend in the back. Stays: size and swimming **Made (v2.254), approved ("good enough", 26 December)**
gull, crow, cormorant|7|53-186|1-4|crowd|150|REBUILD|A bent wing, a tail that opens; cormorant from 4 parts to 1 **Made (v2.254), approved ("good enough", 26 December)**
puffin|7|?|?|prop|400|REBUILD|A rounder chest, a beak you laugh at. Stays: that he comes along **Made (v2.254), approved ("good enough", 26 December)**
flying fish, butterflies|7|46|1|crowd|60|REBUILD|A better wing. Stays: next to no triangles **Made (v2.254), approved ("good enough", 26 December)**
ducklings, seal, otters, turtle, cat|8|152-704|1-5|prop|800|REBUILD|The seal gets shoulders, the otters hands. Stays: their habits, the crab on the turtle **Made (v2.254), approved ("good enough", 26 December)**
toads and their king, hat boat|-|422-466|1-4|prop|800|REBUILD|Bellies that hang, a crown too big, a hat with a patch. Stays: who they are **Made (v2.254), approved ("good enough", 26 December)**
sheep on the islet, rower, lamplighter, diver, movers, witch on her broom|-|610-872|2-6|prop|1200|REBUILD|Merged, one posture you never forget each. Stays: the joke **Made (v2.254), approved ("good enough", 26 December)**
sea shapes in the dark|7|180-2224|1|far|600|REBUILD|A better outline only. Stays: how little you see **Made (v2.254), approved ("good enough", 26 December)**
balloon|-|775|3|prop|1500|REBUILD|Merge; ropes, a basket with somebody in it **Made (v2.254), approved ("good enough", 26 December)**
island animals: deer, rabbit, fox, seal, puffin, crow, chicken, sheep|-|?|?|crowd|250|REBUILD|The same hand as the small lives at sea **Made (v2.254), approved ("good enough", 26 December)**
tub, smith, lizard, fisher, penguin, bear, bed, sheep and fence, heron|-|466-1600|3-7|prop|2500|REBUILD|The visitors of the Ember Sea, the Frozen Reach and the Sleeping Sea; one command each. Stays: the joke. **Made (v2.254), approved ("good enough", 26 December)**
# 6 | People
Pip, in the water, grown up|9 / 8 / 8|2314-2999|4|person|3500|REBUILD|Hands with fingers, a dress with folds, a lighter step. Stays: plaits, stripes, bird; three ages of one face **Made (v2.255), "no, redo: low poly chibi"; made again (v2.256), "mostly ok, refine each model"; refined (v2.257), "face too geometrically round"; heads with a hard jaw and chin (v2.258): "worse", taken back (v2.259); of three softer shapes he chose A, smooth skin (v2.260), waiting for a number**
the mother|6|2317|4|person|3500|REBUILD|One thing of her own that Pip has too: the red kerchief, tied another way; hair that came loose, flour on her hands **Made (v2.255), "no, redo: low poly chibi"; made again (v2.256), "mostly ok, refine each model"; refined (v2.257), "face too geometrically round"; heads with a hard jaw and chin (v2.258): "worse", taken back (v2.259); of three softer shapes he chose A, smooth skin (v2.260), waiting for a number**
Admiral Vane, the Lantern Witch|9|3577, 1842|4|person|4000|REBUILD|Vane: a coat with weight, a hand on the hilt. The Witch: cloth that is almost water. Stays: silver braid and tired eyes; no face, two lights **Made (v2.255), "no, redo: low poly chibi"; made again (v2.256), "mostly ok, refine each model"; refined (v2.257), "face too geometrically round"; heads with a hard jaw and chin (v2.258): "worse", taken back (v2.259); of three softer shapes he chose A, smooth skin (v2.260), waiting for a number**
seven harbourmasters, the mapmaker|8|2185-3405|4-7|person|3500|REBUILD|Hands with a thumb and fingers, clothes with weight; faces as they are **Made (v2.255), "no, redo: low poly chibi"; made again (v2.256), "mostly ok, refine each model"; refined (v2.257), "face too geometrically round"; heads with a hard jaw and chin (v2.258): "worse", taken back (v2.259); of three softer shapes he chose A, smooth skin (v2.260), waiting for a number**
islanders|6|225 each|1 for all|crowd|350|REBUILD|Three builds, eight heads, twelve tops, a job in their hands: no two alike in one view **Made (v2.255), "no, redo: low poly chibi"; made again (v2.256), "mostly ok, refine each model"; refined (v2.257), "face too geometrically round"; heads with a hard jaw and chin (v2.258): "worse", taken back (v2.259); of three softer shapes he chose A, smooth skin (v2.260), waiting for a number**
crews on other boats|7|in the boat|-|crowd|350|REBUILD|The same new islanders, at work **Made (v2.255), "no, redo: low poly chibi"; made again (v2.256), "mostly ok, refine each model"; refined (v2.257), "face too geometrically round"; heads with a hard jaw and chin (v2.258): "worse", taken back (v2.259); of three softer shapes he chose A, smooth skin (v2.260), waiting for a number**
# 7 | Island parts (islands stay put together by code, from these)
trees: round, pine, palm, blossom, autumn, witch, dead|-|?|-|crowd|150|REBUILD|Three of each kind; big clumps, a trunk with a lean; cut out what is hidden. Start of the cure for the 17 heavy islands **Made (v2.261, edges v2.262): "good"; witch and dead trees still old**
bushes, grass, reeds, flowers|-|?|-|crowd|60|REBUILD|Clumps with one clear outline, drawn in drifts, never loose blades all over **Made (v2.261, edges v2.262): "good"**
rocks, crags, sea stacks|-|?|-|crowd|40-400|REBUILD|One set for each kind of stone **Made (v2.261, edges v2.262): "good"**
cliffs: cut stone, basalt, layers, fluted, ledges|-|?|-|land|25000|REBUILD|No more drums: overhangs, bites, a slipped piece. Put together in code from blocks made in Blender
houses, per sea|-|?|-|house|600|REBUILD|Four fronts a sea, deep roofs, shutters, one crooked thing each **Kingdoms made (v2.261, edges v2.262): "good"; the other seas have their own: last line**
Zoutmond's houses (zHouse), quay, castle|10|?|-|house|900|REBUILD|Deeper roofs, bent ridges, a quay of real blocks, a castle with one tower too many. Stays: the outline of the town, red roofs, the promenade **Houses made (v2.261, edges v2.262): "good"; quay and castle still old**
quays, jetties, stairs, walls, fences|-|?|-|crowd|200|REBUILD|Real blocks and crooked posts, iron rings, worn steps, weed up to the tide line **Made (v2.261, edges v2.262): "good"**
market stalls, carts, barrels, nets, benches, lanterns, signs|-|?|-|crowd|200|REBUILD|Thick, mended, no two in line; the small things that make a street **Made (v2.261, edges v2.262): "good"**
42 small landmarks (landmarks.js: boathouse, menhir, scarecrow, stone hand ...)|-|?|-|prop|1500|REBUILD|In groups of ten; the plainest first
houses of the Witch Waters, city of the Drowned Spires, houses of the Murk|-|?|-|house|900|REBUILD|The same kit of parts, better cut and cheaper. Stays: hats, arches, thatch
# 8 | Landmarks and wonders
twelve island heroes: giant tree, lighthouse, ruined tower, windmill, boat house, stone circle, observatory, crooked house, whale bones, stranded galleon, sleeping giant, chapel|-|?|-|big|12000|REBUILD|The outline comes first: each known from its shadow alone
capitals: Hush|6|?|-|big|15000|REBUILD|Soft and low, worthy of its name; with its sea in the roadmap
capitals: Kaminos, Frostgard|9|?|-|big|15000|REBUILD|Kaminos: a town that lives on the ribs. Frostgard: slabs with light in them. Stays: volcano, tower of ice
capitals: Zoutmond, Lantern Bight, Aurelis Sunk, Inis Ceo|10 / - / - / -|?|-|big|15000|REBUILD|Put together again from the new parts. Stays: castle, root with lantern, dome and campanile, horn
King's Hand, Leaning Spire, Ember Arch, Giant's Ribs|9|976-2710|1-10|big|6000|REBUILD|Ring, cracks, glow, marrow: seen close they must hold up. Leaning Spire from 10 commands to 3. Stays: each outline
Bell of Saint Brine, Frozen Ship|8|2990-6344|2-3|big|8000|REBUILD|A bell you could stand in, a roof half gone; a ship seen through clear ice. Stays: green roof, ship in the ice
The Black Galleon on the rocks|7|12176|6|big|12000|REBUILD|Broken in two, light through her; from the new Galleon
# 9 | Your boat and the captain, last
the Wren|9|5200|20|hero|15000|REBUILD|A planked hull with a turn in it, worn rail, rope that is rope, 28 commands to 12. Stays: her lines, her colours, how sail and rigging work
the captain|9|2927|4|person|5000|REBUILD|A coat with weight, hands that hold, face in one mesh. Stays: yellow coat, grey beard, anchor cap
sails, flags, name, looks you can buy|9|?|-|hero|2000|REBUILD|Cloth with seams and patches; every look on the new hull. Stays: what people bought
"""
LIM = dict(hero=20000, big=20000, person=5000, ship=5000, prop=2500, crowd=400, house=900, far=6000, land=30000)


def rows():
    st = None
    for l in RAW.strip().split('\n'):
        if l.startswith('#'):
            n, t = l[1:].split('|')
            st = (int(n), t.strip())
            continue
        k = l.split('|')
        assert len(k) == 8, l
        a = dict(zip('name score now commands cls aim do what'.split(), k), stage=st[0], stage_name=st[1])
        assert int(a['aim'].split('-')[-1]) <= LIM[a['cls']], l
        yield a


if __name__ == '__main__':
    R, here = list(rows()), pathlib.Path(__file__).parent
    n = lambda d: sum(a['do'] == d for a in R)
    o = ['# Every asset, and what happens to it', '', '*Made by `tools/blender/assets.py`: change it there. How the pass works: `ASSET-PASS.md`.*', '',
         f'{len(R)} lines. **Everything is rebuilt, also what scored 9 or 10** (the player, 25 December 2026).', '',
         '- **Stays:** what people must still recognise. The rest may change.',
         '- **Score:** the complete review of v2.220; "-" is newer than that, or was never scored. **Now:** triangles / drawing commands; "?" is not counted yet.', '']
    s = 0
    for a in R:
        if a['stage'] != s:
            s = a['stage']
            o += ['', f'## Stage {s}. {a["stage_name"]}', '', '| Asset | Score | Now | Aim | What it becomes |', '|---|---|---|---|---|']
        f = lambda v: '-'.join(f'{int(x):,}' for x in v.split('-'))
        o.append(f'| {a["name"]} | {a["score"]} | {a["now"]} / {a["commands"]} | {f(a["aim"])} | {a["what"]} |')
    (here.parent.parent / 'docs' / 'ASSET-LIST.md').write_text('\n'.join(o) + '\n')
    print(len(R), n('REBUILD'))
