"""Every asset of the game, and what the Blender pass does with it.   python3 tools/blender/assets.py  writes docs/ASSET-LIST.md
score: the complete review of v2.220 (- = newer than that review, or never scored). now: triangles / drawing commands, counted at v2.228.
do: REBUILD a new shape. REFINE the same idea, better made. KEEP the look is loved: same shape, only cleaner and cheaper; a new version must win side by side."""
import pathlib
# id | score | triangles now | commands now | class | triangles aim | do | what
RAW = """
# 1 | Proof: four things, judged before anything else is made
bell buoy, red (sea event, world buoy)|8|554|1|prop|2200|REFINE|The test model of 25 December: planks, bell, gull, weed
hulk in the Maelstrom (three ages, one burnt)|5|200-272|1|ship|3000|REBUILD|Ribs and broken strakes, a deck you see into, a hull with a turn in it; each age further gone
kraken arm|8|2130|13|big|3000|REBUILD|One skin on bones, thick to thin, a flat side with suckers, a curl at the tip; no rings
guardian rock|7|224|1|prop|1500|REBUILD|A rock with a face you only half see; three shapes
# 2 | Small things at sea
practice buoy|8|572|4|prop|1500|KEEP|Merge; the light stays apart
regatta buoy, race post, mark buoy|7|387-569|1-4|prop|1500|REFINE|One family with the bell buoy, each its own top so the job reads without colour
fog bell, cold lantern, beacons, hot vent (task things)|8|198-794|2|prop|2000|REFINE|Vent: a real crust, cracks that glow. The others: planed edges, more weight at the foot
crates and barrels adrift|8|1082 for six|6|crowd|180|KEEP|Instanced
bottle, brown jug|8|332|1|prop|500|KEEP|
driftwood|6|182|1|prop|500|REBUILD|A trunk with a root plate and a broken end
kelp|6|266|1|prop|600|REBUILD|Long bent straps with bladders, lying along the water; nothing like a palm leaf
glass float in its net|8|360|1|prop|500|KEEP|
lucky bag|7|126|1|prop|400|REFINE|Folds, a cord, something sticking out
paper lantern house|7|196|2|prop|600|REFINE|Paper that bows between its ribs, an eave that turns up
sandbar with chest|6|564|2|prop|1500|REBUILD|Ripples, a wet edge, a spade somebody forgot
jetty, deck at sea|6|416|1|prop|900|REBUILD|Crooked posts, one plank gone, a rope
lamp post at sea|6|248|2|prop|600|REBUILD|Timber on a stone foot, braces, a real lantern in place of a ball
reef|7|144|1|prop|600|REFINE|Low blades, weed, a white line of shells
Pip's keepsakes: toy boat, bell, mitten, slate, rabbit|8|98-695|1|prop|900|KEEP|Seen very close: softer edges, stitches, wear
Pip's yellow hat|8|132|1|prop|700|REBUILD|A sou'wester: long at the back, turned up in front, a chin strap
her things aboard|-|?|?|prop|300|KEEP|
# 3 | Boats and ships
working boat, trader, toll cutter, fleet boat|8|1723-1985|1|ship|3500|REFINE|One good hull, three characters: load, patches, name board, people who do something
rival boat, ketch|7|1517|7|ship|3500|REFINE|Merge; her racing look: slimmer, higher boom
pirate sloop|7|2387|7|ship|4000|REBUILD|Meaner: raked mast, jagged bulwark, a ram, torn dark sail, three who lean out
trading cog|8|2279|5|ship|4500|REFINE|Fatter, higher ends, cargo you could name
rowing fisherman|9|1175|2|prop|1600|KEEP|
sloop to tow|9|1570|2|ship|2500|KEEP|
ghost ferry|7|2508|4|ship|3500|REBUILD|Long black hull, a lamp on a hook, passengers as shapes behind glass
phantom ship|7|4678|2|ship|2500|REFINE|Half as heavy: outline and torn sails; what is see-through needs no inside
stone barge|7|1184|1|ship|2500|REFINE|Deep in the water, blocks with a mason's mark, a small tired crew
wreck, wreck afloat|7|1926-2284|1-6|ship|3500|REFINE|One clear shape: a bow and a rib cage, not loose bits
Admiral Vane's flagship|8|8490|3|big|12000|REFINE|Gun ports, stern windows that glow, her colours at the top
The Black Galleon|8|11256|4|big|12000|REFINE|Readable inside the black: rims of worn edge, dull red ports, holes with sky behind
children's dinghies, paper boats, model Wren|8|937|1|prop|900|KEEP|Dinghies instanced
far versions of all ships|7|58-100|1|far|300|REBUILD|Made from the new ones: the same sail shape and colours
# 4 | Rock, ice and buildings at sea
loose rocks (world rocks)|7|592|1|prop|900|REFINE|Five shapes, instanced; a wet foot, a pale shoulder, a crack
icebergs, calving berg, ice debris|7|56-274|1-3|prop|2000|REBUILD|Six shapes: table, tooth, arch, ruin, saddle, split; blue in the cracks
floes|7|958|1|crowd|60|KEEP|The new pack ice is good; instanced
lighthouse rock|9|2600|2|big|4500|KEEP|
the old light, all stages|9|1727-3862|1-5|big|5000|KEEP|
floating market|9|13452|15|big|13000|KEEP|Merge: 15 commands to 4; far version 1,500
broken pillar, bell arch|8|1078-2032|3-4|big|3500|REFINE|Chipped edges, one thing carved
spires in the open sea (eight kinds)|-|750-970|2-6|big|2000|REFINE|Merge; made in v2.227
columns, wrecks, signposts of the Murk|-|?|?|prop|1500|REFINE|Made in v2.228
mirage island|7|604|2|prop|900|KEEP|
cauldron raft|9|1350|2|prop|2000|KEEP|
dream isle|6|366|1|big|2500|REBUILD|An island as a child draws it: one hill, one tree, one door
# 5 | Creatures
kraken, head and eyes|8|1808|5|big|5000|REFINE|A brow that frowns, skin with folds; the eyes stay exactly as they are
whale|8|606|1|big|2500|REFINE|Throat grooves, barnacles, a scar; the same bend
dolphin|8|274|1|crowd|350|KEEP|
gull, crow, cormorant|7|53-186|1-4|crowd|150|REFINE|A bent wing, a tail that opens; cormorant from 4 parts to 1
puffin|7|?|?|prop|400|REFINE|
flying fish, butterflies|7|46|1|crowd|60|KEEP|
ducklings, seal, otters, turtle, cat|8|152-704|1-5|prop|800|KEEP|Merge; the seal gets shoulders
toads and their king, hat boat|-|422-466|1-4|prop|800|KEEP|Made in v2.226
sheep on the islet, rower, lamplighter, diver, movers, witch on her broom|-|610-872|2-6|prop|1200|KEEP|Merge; made in v2.226 to v2.228
sea shapes in the dark|7|180-2224|1|far|600|KEEP|Less is more
balloon|-|775|3|prop|1500|REFINE|Merge; ropes, a basket with somebody in it
island animals: deer, rabbit, fox, seal, puffin, crow, chicken, sheep|-|?|?|crowd|250|REFINE|The same hand as the small lives at sea
# 6 | People
Pip, in the water, grown up|9 / 8 / 8|2314-2999|4|person|3500|KEEP|
the mother|6|2317|4|person|3500|REBUILD|One thing of her own that Pip has too: the red kerchief, tied another way; hair that came loose, flour on her hands
Admiral Vane, the Lantern Witch|9|3577, 1842|4|person|4000|KEEP|
seven harbourmasters, the mapmaker|8|2185-3405|4-7|person|3500|REFINE|Hands with a thumb and fingers, clothes with weight; faces as they are
islanders|6|225 each|1 for all|crowd|350|REBUILD|Three builds, eight heads, twelve tops, a job in their hands: no two alike in one view
crews on other boats|7|in the boat|-|crowd|350|REBUILD|The same new islanders, at work
# 7 | Island parts (islands stay put together by code, from these)
trees: round, pine, palm, blossom, autumn, witch, dead|-|?|-|crowd|150|REBUILD|Three of each kind; big clumps, a trunk with a lean; cut out what is hidden. Start of the cure for the 17 heavy islands
bushes, grass, reeds, flowers|-|?|-|crowd|60|REBUILD|
rocks, crags, sea stacks|-|?|-|crowd|40-400|REBUILD|One set for each kind of stone
cliffs: cut stone, basalt, layers, fluted, ledges|-|?|-|land|25000|REFINE|Stay in code; the drum must go: overhangs, bites, a slipped piece
houses, per sea|-|?|-|house|600|REBUILD|Four fronts a sea, deep roofs, shutters, one crooked thing each
Zoutmond's houses (zHouse), quay, castle|10|?|-|house|900|KEEP|Off limits for the look
quays, jetties, stairs, walls, fences|-|?|-|crowd|200|REBUILD|
market stalls, carts, barrels, nets, benches, lanterns, signs|-|?|-|crowd|200|REFINE|
42 small landmarks (landmarks.js: boathouse, menhir, scarecrow, stone hand ...)|-|?|-|prop|1500|REFINE|In groups of ten; the plainest first
houses of the Witch Waters, city of the Drowned Spires, houses of the Murk|-|?|-|house|900|KEEP|New this week; only cheaper
# 8 | Landmarks and wonders
twelve island heroes: giant tree, lighthouse, ruined tower, windmill, boat house, stone circle, observatory, crooked house, whale bones, stranded galleon, sleeping giant, chapel|-|?|-|big|12000|REBUILD|The outline comes first: each known from its shadow alone
capitals: Hush|6|?|-|big|15000|REBUILD|Soft and low, worthy of its name; with its sea in the roadmap
capitals: Kaminos, Frostgard|9|?|-|big|15000|KEEP|
capitals: Zoutmond, Lantern Bight, Aurelis Sunk, Inis Ceo|10 / - / - / -|?|-|big|15000|KEEP|
King's Hand, Leaning Spire, Ember Arch, Giant's Ribs|9|976-2710|1-10|big|6000|KEEP|Leaning Spire from 10 commands to 3
Bell of Saint Brine, Frozen Ship|8|2990-6344|2-3|big|8000|REFINE|
The Black Galleon on the rocks|7|12176|6|big|12000|REBUILD|Broken in two, light through her; from the new Galleon
# 9 | Your boat and the captain, last
the Wren|9|5200|20|hero|15000|KEEP|A planked hull with a turn in it, worn rail, rope that is rope. 28 commands to 12, sail and rigging go on working
the captain|9|2927|4|person|5000|KEEP|Loose parts of his face into one mesh
sails, flags, name, looks you can buy|9|?|-|hero|2000|KEEP|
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
         f'{len(R)} lines: {n("REBUILD")} rebuild, {n("REFINE")} refine, {n("KEEP")} keep the look.', '',
         '- **Rebuild:** a new shape. **Refine:** the same idea, better made. **Keep:** the look is loved. It is only made cleaner and cheaper, and a new version has to win side by side.',
         '- **Score:** the complete review of v2.220; "-" is newer than that, or was never scored. **Now:** triangles / drawing commands; "?" is not counted yet.', '']
    s = 0
    for a in R:
        if a['stage'] != s:
            s = a['stage']
            o += ['', f'## Stage {s}. {a["stage_name"]}', '', '| Asset | Score | Now | Aim | Do | What |', '|---|---|---|---|---|---|']
        f = lambda v: '-'.join(f'{int(x):,}' for x in v.split('-'))
        o.append(f'| {a["name"]} | {a["score"]} | {a["now"]} / {a["commands"]} | {f(a["aim"])} | {a["do"].capitalize()} | {a["what"]} |')
    (here.parent.parent / 'docs' / 'ASSET-LIST.md').write_text('\n'.join(o) + '\n')
    print(len(R), n('REBUILD'), n('REFINE'), n('KEEP'))
