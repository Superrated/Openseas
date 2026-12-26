"""Stage 1, the proof: the bell buoy, the hulks of the Maelstrom, an arm of the kraken, the guardian rocks."""
from kit import *
from buoy import buoy


def table(T, u):
    for (a, p), (b, q) in zip(T, T[1:]):
        if u <= b:
            t = (u - a) / (b - a)
            return p + (q - p) * t
    return T[-1][1]


# ------------------------------------------------------------------ hulks
# Her own boat, from an earlier round of the sea: the cream strake with the red line, the red top of the sail, the lamp at the stern.
# age 0: lost last year. .5: grey, half her planks gone. 1: a rib cage with a garden in it. burnt: black, and light through her side.
BEAM = [(0, .74), (.15, .9), (.35, 1.05), (.55, 1.06), (.72, .9), (.86, .6), (.95, .3), (1, .07)]
SHEER = [(0, 1.02), (.2, .86), (.45, .8), (.7, .94), (.9, 1.24), (1, 1.46)]
KEEL = [(0, -.36), (.4, -.5), (.75, -.44), (.92, -.12), (1, .3)]


def side(u, v, s, out=0):
    b, z0, z1 = table(BEAM, u) + out, table(KEEL, u), table(SHEER, u)
    return Vector((s * (.05 + (b - .05) * math.sin(min(1, v) * math.pi / 2) ** .72), -3.3 + 6.6 * u + .16 * v * (u - .5), z0 + (z1 - z0) * v ** 1.35))


def hulk(age, burnt=False):
    M = Model(5 + int(age * 10) + 40 * burnt)
    r = M.rnd
    wood = ['#33261f', '#3d2b20', '#2a201c'] if burnt else [['#99663b', '#a87345', '#8a5a36'], ['#7d705a', '#8a7a60', '#6b604e'], ['#5c6550', '#6b6f56', '#4c5848']][min(2, int(age * 2.4))]
    inner = '#1f1816' if burnt else ['#6b4830', '#544a3c', '#3c4238'][min(2, int(age * 2.4))]
    cream = '#4a3a30' if burnt else ['#e0d3b8', '#b9b09a', '#8f9480'][min(2, int(age * 2.4))]
    red = '#5a2a1e' if burnt else ['#b04a36', '#8d5244', '#6e5a4c'][min(2, int(age * 2.4))]
    N, S = 9, 6
    # which planks are left: whole ones low down, holes that keep together, one side worse than the other
    hole = [(1, .56, .62, .2 + .22 * age), (-1, .3, .8, .1 + .3 * age)] + ([(1, .82, .9, .24), (-1, .72, .4, .26)] if age > .7 or burnt else [])
    def gone(s, u, v):
        return any(s == h[0] and ((u - h[1]) / h[3]) ** 2 + ((v - h[2]) / (h[3] * 2.1)) ** 2 < 1 for h in hole)
    for s in (-1, 1):
        for q in range(S):
            v0, v1 = q / S, (q + 1) / S
            run = []
            def end():
                if len(run) > 1:
                    R = []
                    for i, u in enumerate(run):
                        fray = r.uniform(-.03, .03) if i in (0, len(run) - 1) and 0 < u < 1 else 0
                        lap = .035 * (q % 2)
                        a, b = side(min(1, max(0, u + fray)), v0 + .01, s, lap), side(min(1, max(0, u - fray)), v1 - .012, s, lap + .015)
                        n = Vector((s, 0, 0))
                        R.append([a, b, b - n * .075, a - n * .075])
                    c = red if q == S - 2 else cream if q == S - 1 else wood[(q * 2 + (s > 0)) % 3]
                    M.loft(R, c)
                run.clear()
            for i in range(N + 1):
                u = i / N
                if gone(s, u, (v0 + v1) / 2):
                    if run: run.append(u - .035)
                    end()
                    if i < N and not gone(s, (i + 1) / N, (v0 + v1) / 2): run.append(u + .06)
                else: run.append(u)
            end()
        # ribs, longer than the planks where those are gone
        for i in range(1, 8):
            u = i / 8 - .02
            top = 1.0 + (.12 + .2 * r.random()) * (r.random() < .35 + .5 * age)
            P = [side(u, v, s, -.1) for v in (.05, .4, .75, 1)]
            P.append(P[-1] + Vector((s * .03, 0, (top - 1) * 1.6 + .02)))
            M.beam(P, .075, inner if i % 2 else wood[2], up=(0, 1, 0), end=.055)
    # keel, stem and stern post
    M.beam([(0, -3.35, -.42), (0, -.6, -.56), (0, 1.7, -.5), (0, 2.8, -.16), (0, 3.36, .5), (0, 3.52, 1.62)], .12, wood[2], up=(1, 0, 0), end=.1)
    M.beam([(0, -3.32, -.4), (.02, -3.44, 1.16)], .11, wood[2], up=(1, 0, 0))
    for k, (x, w) in enumerate([(-.5, .3), (-.17, .3), (.17, .3), (.5, .3)]):
        if (age > .4 and k == 2) or (age > .8 and k == 0): continue
        with M.at(x, -3.36, .42 - .06 * abs(x), rx=-.06, ry=r.uniform(-.05, .05)):
            M.box(w, .08, 1.0 - .45 * abs(x) - (.3 * r.random() if age > .4 else 0), wood[k % 3], plane=.015)
    # a deck you look into: boards fore and aft of a hole
    for i in range(13):
        u = .1 + .068 * i
        if .3 < u < .3 + .3 + .25 * age or (age > .6 and r.random() < .45): continue
        w = table(BEAM, u) - .13
        z = table(SHEER, u) - .3
        sag = -.16 * r.random() * (age > .4)
        with M.at(0, -3.3 + 6.6 * u, z + sag, ry=r.uniform(-.05, .05) * (1 + 3 * age), rz=r.uniform(-.04, .04)):
            M.box(2 * w * (1 if r.random() > .3 * age else .6), .36, .07, wood[i % 3], .9, plane=.012)
    # a thwart, and what is still lying about
    with M.at(0, -.2, .42, ry=.03 + .2 * age): M.box(1.85, .3, .09, wood[1], plane=.015)
    # the mast: broken off, splinters up, the rest hanging in its rope
    mh = 2.5 if burnt else [3.9, 2.6, 1.5][min(2, int(age * 2.4))]
    lean = .1 + .12 * age
    top = Vector((lean * mh * .5, .5 - .05 * mh, mh))
    M.beam([(0, .5, -.4), (lean * mh * .22, .5, mh * .5), top], .13, wood[1], n=6, end=.105)
    for a in range(5):
        c = Vector((math.cos(a * 1.256) * .065, math.sin(a * 1.256) * .065, 0))
        M.beam([top + c - Vector((0, 0, .1)), top + c * 1.3 + Vector((0, 0, r.uniform(.12, .5)))], .045, '#c79a66' if age < .3 and not burnt else wood[0], n=3, end=.008)
    if age < .8:
        # the upper half hangs down beside her with a rag of the sail, red at the top
        a, b = top + Vector((.05, -.05, -.25)), Vector((1.75, -1.5, .55 if not burnt else .9))
        M.beam([a, a.lerp(b, .5) + Vector((0, 0, .06)), b], .095, wood[0], n=6, end=.06)
        sail = '#4a382e' if burnt else ['#e6dac0', '#c2b79e'][age > .3]
        def cloth(u, v): return a.lerp(b, .12 + .8 * u) + Vector((-.12 * math.sin(v * 3), -.25 * v, 0)) + Vector((0, 0, -v * (1.15 - .5 * u) * (1 + .3 * math.sin(u * 9))))
        for i in range(4):
            u0, u1 = i / 4, (i + (.94 if i % 2 else .8)) / 4
            R = []
            for v in (0, .45, 1):
                p, q = cloth(u0 + .02 * v, v), cloth(u1 - .05 * v, v * (.8 + .3 * (i % 2)))
                t = Vector((.02, -.03, 0))
                R.append([p, q, q + t, p + t])
            M.loft(R, red if i == 3 else sail, 1 - .06 * (i % 2))
        M.beam([top - Vector((0, 0, .2)), top.lerp(Vector((-.95, -2.2, .95)), .5) - Vector((0, 0, .35)), (-.95, -2.2, .95)], .025, 'rope' if not burnt else 'ropeD', n=3)
    # the lamp at the stern, cold
    M.beam([(.62, -3.15, .9), (.66, -3.3, 1.7), (.5, -3.45, 1.86)], .035, 'iron', n=4)
    if age < .9:
        with M.at(.5, -3.47, 1.62, ry=.25):
            M.turned([(-.17, .1), (-.13, .12), (.1, .09), (.2, .03)], 6, 'iron')
            M.turned([(-.1, .125), (.07, .1)], 6, '#6f7a78')
    if age > .3 and not burnt:
        # weed hanging from the strakes, barnacles low down
        for k in range(int(8 + 12 * age)):
            u, s = r.uniform(.06, .9), r.choice((-1, 1))
            p = side(u, r.uniform(.55, .85), s, .07)
            l = r.uniform(.3, .75)
            M.beam([p, p + Vector((s * .05, .04, -l * .5)), p + Vector((-s * .04, -.03, -l))], .085, 'moss', r.uniform(.6, .95), n=3, end=.02)
    if age > .7:
        # earth has gathered, and something grows
        M.chunk(-.1, -1.5, .3, .72, 1.0, .3, '#6d7d42', n=14)
        M.chunk(.1, 1.5, .35, .5, .7, .26, '#7d8a4a', n=12)
        M.beam([(-.15, -1.5, .5), (-.05, -1.45, 1.05), (.12, -1.4, 1.45)], .07, 'dark', n=5, end=.04)
        for x, y, z, q in ((.1, -1.35, 1.75, .5), (-.28, -1.62, 1.5, .34), (.42, -1.5, 1.45, .3)):
            M.chunk(x, y, z, q, q, q * .72, '#5d7a45', n=12)
    if burnt:
        # still glowing along the edges
        for k in range(16):
            s = r.choice((-1, 1)); p = side(r.uniform(.1, .85), r.uniform(.5, 1), s, .02)
            with M.at(*p, rz=r.uniform(-.3, .3)): M.box(.1, r.uniform(.14, .34), .07, '#ff7a2a', plane=0)
    return M.finish('hulk', shade=.6, reach=.8)


# ------------------------------------------------------------------ an arm of the kraken
# Straight, along +z; the game bends it on thirteen bones, 1.15 m apart (encounters.js: krakenArm). The suckers face the boat (-y).
def arm():
    M = Model(8)
    r, H = M.rnd, 16.4
    skin = ['#6a3350', '#5a2a48', '#743a58', '#4c2440']
    n, L = 9, []
    z = 0.
    while z < H - .15:
        t = z / H
        L.append(z)
        z += .92 - .5 * t
    L.append(H - .04)
    rad = lambda z: 1.42 * (1 - z / H) ** .82 * (1 + .22 * math.exp(-z / 1.3)) + .05
    R = []
    for i, z in enumerate(L):
        q, ring = rad(z), []
        for j in range(n):
            a = TAU * (j + .5 * (i % 2)) / n - math.pi / 2
            c, s = math.cos(a), math.sin(a)
            k = q * (1 + r.uniform(-.045, .045))
            y = s * k
            if y < -.62 * q: y = -.62 * q - .12 * (abs(y) - .62 * q)  # (a flat inside)
            ring.append((c * k * 1.02, y, z + (r.uniform(-.1, .1) * min(1, q) if 0 < i < len(L) - 1 else 0)))
        R.append(ring)
    blot = [(r.uniform(0, H), r.uniform(-.4, 3.5), r.uniform(.5, 1.5)) for _ in range(26)]
    def col(f, i, j):
        c = f.calc_center_median(); q = rad(c.z)
        if c.y < -.45 * q and f.normal.y < -.6: return '#dd9a8c'
        if c.y < -.3 * q and f.normal.y < -.1: return '#a85d68'
        a = math.atan2(c.y, c.x)
        for bz, ba, br in blot:
            if (c.z - bz) ** 2 + ((a - ba) * q * 1.2) ** 2 < (br * (.35 + q * .5)) ** 2: return '#8f4d62' if br < 1 else '#7f4259'
        return '#43203a' if f.normal.y > .82 else skin[(i * 3 + j * 5) % 4]
    M.hide(R, col)
    # a soft hem down both sides, torn here and there
    for s in (-1, 1):
        for i in range(13):
            z0, z1 = .5 + i * .98, .5 + i * .98 + .84
            if z1 > 13.2: break
            a, b = rad(z0), rad(z1)
            w = .3 * a + .06
            M.hull([(s * a * .82, -.42 * a, z0), (s * b * .82, -.42 * b, z1), (s * (a * .95 + w * .6), -.5 * a, z0 + .12), (s * (b * .95 + w * r.uniform(.7, 1.1)), -.52 * b, z0 + .55),
                    (s * a * .85, -.2 * a, z0 + .1), (s * b * .85, -.2 * b, z1 - .1)], '#a85d68', r.uniform(.85, 1))
    # suckers: two rows that lean out, big to small, each a cup with a dark mouth
    z, k = .75, 0
    while z < H - 1.1:
        q = rad(z)
        s = 1 if k % 2 else -1
        u = .34 * q + .02
        with M.at(s * q * .4, -.63 * q - .03, z, rx=math.pi / 2, rz=0):
            m = 7 if q > .5 else 5
            M.turned([(-.1 * u, u * .84), (.42 * u, u), (.58 * u, u * .74)], m, '#f2d2bd', turn=k, caps=False)
            M.turned([(.3 * u, u * .5), (.56 * u, u * .73)], m, '#c27a78', turn=k, caps=False)
            M.turned([(.26 * u, u * .1), (.3 * u, u * .55)], m, '#5a2a3c', turn=k)
        z += u * 1.12 + .03; k += 1
    # scars and warts on the back
    for _ in range(16):
        z = r.uniform(.6, 11); q = rad(z); a = r.uniform(.3, 2.8)
        w = (.1 + .13 * r.random()) * (.5 + q * .6)
        M.chunk(math.cos(a) * q * .97, math.sin(a) * q * .97, z, w, w, w * 1.3, '#a3657a', n=8)
    return M.finish('arm', shade=.5, reach=.9, wet=None)


# ------------------------------------------------------------------ guardian rocks: a face, if you look twice
# For a rock with s = 1; the game makes it bigger. The foot goes down to -2.6, the waterline is z = 0. The face looks to -y.
DARK, MID, PALE, WET, WEED, HOLE = '#45424d', '#5a5763', '#8b8691', '#26242b', '#5d6a3e', '#1e1a26'


def stone(f, i):
    c, n = f.calc_center_median(), f.normal
    if c.z < .1: return WET
    if c.z < .45 and n.z < .75: return '#33313a'
    return PALE if n.z > .7 else MID if n.z > .05 or i % 3 == 0 else DARK


def feet(M, L):
    """a few low blocks at the waterline, where they don't stand in front of the face"""
    for x, y, w, h in L:
        M.chunk(x, y, -.7, w, w * .9, .7 + h, stone, n=12)
    for k in range(7):
        x, y, w, h = L[k % len(L)]
        M.chunk(x + M.rnd.uniform(-.5, .5) * w, y + M.rnd.uniform(-.5, .5) * w, h * .92, w * .5, w * .45, .12, WEED, n=8, k=M.rnd.uniform(.85, 1.15))


def rock_bowed():
    """an old king who has sunk to his moustache"""
    M = Model(21)
    M.hull([(-1.3, -1.0, 1.2), (1.35, -1.0, 1.2), (-1.55, -1.1, -2.6), (1.6, -1.1, -2.6), (-1.6, 1.5, -2.6), (1.6, 1.5, -2.6), (-1.35, 1.3, 1.3), (1.3, 1.35, 1.3), (-1.65, .2, .2), (1.68, .3, .1)], stone)
    M.hull([(-1.45, -1.45, 1.12), (1.5, -1.42, 1.22), (0, -1.72, 1.3), (-1.6, .4, 1.25), (1.62, .4, 1.3), (-1.1, 1.4, 1.35), (1.1, 1.4, 1.4), (-1.42, -1.3, 1.62), (1.42, -1.25, 1.74), (0, -1.5, 1.86),
            (-1.2, -.5, 2.3), (1.15, -.4, 2.45), (-.2, -.9, 2.42), (-.9, .9, 2.3), (.9, .9, 2.4), (.1, .2, 2.75)], stone)
    M.hull([(-.24, -1.25, 1.3), (.24, -1.25, 1.3), (-.4, -1.1, .22), (.42, -1.1, .22), (-.36, -1.78, .3), (.36, -1.78, .3), (0, -2.05, .42), (0, -1.75, 1.2), (0, -1.5, .1)], stone, 1.12)
    for s in (-1, 1):
        with M.at(s * .82, -1.02, .84, rz=s * .1): M.box(.78, .2, .5, HOLE, plane=.03)
        with M.at(s * .82, -1.12, 1.03, rz=s * .1, rx=.3): M.box(.8, .16, .16, MID, plane=.02)
        M.hull([(s * .5, -1.05, .52), (s * 1.35, -.95, .6), (s * .55, -1.5, .22), (s * 1.3, -1.35, .26), (s * .5, -1.3, -.5), (s * 1.5, -1.1, -.5)], stone)
        M.hull([(s * .05, -1.62, .12), (s * .75, -1.62, .02), (s * 1.25, -1.45, -.3), (s * .1, -1.5, -.3), (s * .6, -1.75, -.2), (s * .5, -1.2, .1)], PALE)      # moustache, just awash
        M.hull([(s * 1.5, -.35, 1.2), (s * 1.78, -.2, 1.05), (s * 1.8, .1, .1), (s * 1.55, .15, 1.2), (s * 1.5, -.3, .1), (s * 1.82, -.25, .3)], stone)       # ears
    for x, y, z, q in ((-.5, .1, 2.42, .5), (.55, .5, 2.5, .4)): M.chunk(x, y, z, q, q, .16, WEED, n=9)
    feet(M, [(-2.0, .5, .55, .35), (1.9, 1.0, .6, .5), (.3, 1.9, .8, .7)])
    return M.finish('rock_bowed', shade=.62, reach=.9)


def rock_sleeper():
    """somebody on his back, just awash: brow, nose, lips, chin"""
    M = Model(33)
    R = []
    for x, h, w in [(-2.5, -.1, .7), (-2.15, .8, 1.15), (-1.5, 1.45, 1.35), (-.95, 1.6, 1.35), (-.55, 1.42, 1.25), (-.3, .98, 1.2), (.45, .95, 1.15), (.78, .8, 1.0), (.92, 1.08, .8), (1.08, 1.1, .75), (1.14, .84, .78), (1.22, 1.02, .75), (1.38, .98, .72), (1.5, .66, .78), (1.72, 1.05, .72), (2.02, 1.02, .6), (2.3, .3, .55), (2.45, -.6, .6)]:
        q = M.rnd.uniform(-.04, .04)
        R.append([(x, -w * 1.12, -2.4), (x, -w, min(.1, h * .3)), (x, -w * .72, h * .74), (x, -w * .26, h + q), (x, w * .28, h - q), (x, w * .74, h * .72), (x, w, min(.1, h * .3)), (x, w * 1.12, -2.4)])
    M.loft(R, stone, facet=True)
    M.hull([(-.42, -.16, 1.1), (-.42, .16, 1.1), (.3, -.24, 1.85), (.34, .24, 1.85), (.46, 0, 1.98), (.55, -.36, .85), (.55, .36, .85), (.62, 0, 1.4), (-.1, 0, 1.45)], stone, 1.1)
    for s in (-1, 1):
        with M.at(-.18, s * .58, .98, rx=-s * .5): M.box(.62, .42, .12, HOLE, plane=.02)
        with M.at(-.24, s * .57, 1.05, rx=-s * .5, ry=-.12): M.box(.5, .44, .1, MID, plane=.02)
        M.hull([(-.6, s * 1.22, .75), (-.1, s * 1.3, .8), (-.55, s * 1.45, .1), (0, s * 1.42, .1), (-.3, s * 1.2, .9)], stone)
    for x, y, z, q in ((-1.7, .3, 1.42, .5), (-2.0, -.4, 1.0, .4), (1.85, .1, 1.04, .26)): M.chunk(x, y, z, q, q * .8, .14, WEED, n=9)
    feet(M, [(-2.6, 1.0, .6, .4), (2.9, -.3, .5, .3), (.6, 1.9, .6, .3)])
    return M.finish('rock_sleeper', shade=.62, reach=.9)


def rock_hood():
    """a hooded one, leaning over the water; under the hood nothing"""
    M = Model(47)
    R = []
    for z, a, b, y in [(-2.6, 2.0, 1.8, .3), (.0, 1.8, 1.6, .25), (.7, 1.62, 1.4, .2), (1.25, 1.2, 1.05, .15), (2.2, .8, .7, .2)]:
        R.append([(a * math.cos(TAU * j / 9 + .2) * M.rnd.uniform(.93, 1.07), y + b * math.sin(TAU * j / 9 + .2) * M.rnd.uniform(.93, 1.07), z + M.rnd.uniform(-.1, .1)) for j in range(9)])
    M.loft(R, lambda i, j: WET if i == 0 else ['#33313a', DARK, MID, MID][min(3, i)] if j % 2 else [WET, DARK, MID, PALE][min(3, i)])
    with M.at(0, -.55, 1.9, rx=.1): M.box(1.2, .9, 1.5, HOLE, plane=.1)
    for s in (-1, 1):
        M.hull([(s * .5, -1.32, 2.7), (s * .86, -.4, 2.75), (s * .56, -1.42, 1.1), (s * .92, -1.25, 1.05), (s * 1.12, -.3, 1.0), (s * 1.02, -.95, 1.9), (s * .5, -1.38, 1.9), (s * .9, .4, 2.2), (s * .95, .4, 1.1)], stone)
    M.hull([(-.62, -1.4, 2.5), (.62, -1.4, 2.55), (0, -1.78, 2.86), (-.9, -.5, 2.6), (.9, -.45, 2.65), (-.85, .5, 2.2), (.85, .5, 2.25), (-.45, -.9, 3.2), (.5, -.85, 3.25), (.05, -.3, 3.55), (0, .65, 2.75)], stone)
    M.hull([(-.55, -1.3, 1.12), (.55, -1.3, 1.12), (-1.3, -1.45, .15), (1.3, -1.45, .15), (0, -1.72, .3), (-.9, -.6, 1.15), (.9, -.6, 1.15), (0, -1.45, 1.0)], stone)     # the breast of the cloak
    for s in (-1, 1): M.hull([(s * .1, -1.62, .72), (s * .95, -1.3, .9), (s * .15, -1.95, .42), (s * 1.0, -1.7, .3), (s * .12, -1.6, .2), (s * 1.1, -1.2, .3)], stone, .95)   # folded sleeves
    for x, y, z, q in ((.75, .55, 2.0, .4), (-1.2, .2, 1.1, .4)): M.chunk(x, y, z, q, q, .14, WEED, n=9)
    feet(M, [(-2.0, .8, .6, .45), (2.05, .3, .6, .3), (.6, 2.0, .7, .5)])
    return M.finish('rock_hood', shade=.62, reach=.9)


WATER = {'rock bowed', 'rock sleeper', 'rock hood'}  # (photographed with the sea round them)
MODELS = {
    'bell buoy': ('prop', lambda: buoy('red'), 220),
    'hulk new': ('ship', lambda: hulk(0), 200),
    'hulk grey': ('ship', lambda: hulk(.5), 200),
    'hulk green': ('ship', lambda: hulk(.95), 220),
    'hulk burnt': ('ship', lambda: hulk(.3, True), 180),
    'kraken arm': ('big', arm, 0),
    'rock bowed': ('prop', rock_bowed, 0),
    'rock sleeper': ('prop', rock_sleeper, 0),
    'rock hood': ('prop', rock_hood, 0),
}
TURN = {'kraken arm': .7, 'rock sleeper': .35, 'rock bowed': .4, 'rock hood': .4, 'hulk new': 1.9, 'hulk grey': 1.9, 'hulk green': 1.9, 'hulk burnt': 1.9}
