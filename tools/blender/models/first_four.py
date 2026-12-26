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
    # which planks are left: the top strake makes the outline, so it stays, broken once; below it the holes keep together
    hole = [(1, .55, .55, .13 + .1 * age), (-1, .34, .6, .1 + .14 * age)] + ([(-1, .74, .5, .13)] if age > .7 or burnt else [])
    def gone(s, u, v):
        if v > .8: return s > 0 and abs(u - .57) < .07 + .05 * age
        return any(s == h[0] and ((u - h[1]) / h[3]) ** 2 + ((v - h[2]) / (h[3] * 2.6)) ** 2 < 1 for h in hole)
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
                    edge = '#5a4438' if burnt else '#f3ead4' if q == S - 1 else '#d2a06c' if age < .3 else '#b5ab92'
                    M.loft(R, lambda i, j, c=c: edge if j == 1 else c)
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
            top = 1.0 + .16 * r.random() * (r.random() < .3)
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
    mh = 2.5 if burnt else [3.9, 2.8, .95][min(2, int(age * 2.4))]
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
        # earth has gathered, and a tree has taken the place of the mast: it leans with the wind, its roots hang over the side
        for x, y, z, a, b, c in ((0, -1.3, .34, .74, 1.25, .4), (.05, 1.3, .4, .6, 1.0, .34)): M.chunk(x, y, z, a, b, c, '#66793b', n=18)
        T = [Vector(q) for q in ((-.05, -1.0, .5), (.06, -.95, 1.3), (.34, -.8, 2.1), (.8, -.6, 2.7))]
        M.beam(T, .17, '#6a5240', n=6, end=.08)
        M.beam([T[1], T[1] + Vector((-.35, -.3, .55)), T[1] + Vector((-.55, -.5, 1.05))], .09, '#6a5240', n=5, end=.05)
        for x, y, z, q in ((.95, -.55, 3.05, .95), (.25, -.9, 2.85, .72), (1.55, -.2, 2.75, .62), (.8, .15, 2.6, .55), (-.62, -1.5, 2.5, .6)):
            M.chunk(x, y, z, q, q * 1.05, q * .62, lambda f, i: '#8a9a4c' if f.normal.z > .55 else '#5d7a42' if f.normal.z > -.2 else '#3f5a3a', n=18, sq=.72)
        for a, b in ((-1, -1.5), (1, -1.1), (1, -1.75), (-1, -.7)):
            w = table(BEAM, (b + 3.3) / 6.6)
            M.beam([(a * .1, -1.0, .75), (a * w * .8, b, 1.0), (a * (w + .1), b, .72), (a * (w + .06), b + .1, .1)], .06, '#6a5240', n=4, end=.02)
    if burnt:
        # still glowing along the edges
        for h in hole:
            for a in range(9):
                t = a / 9 * TAU + r.uniform(-.2, .2)
                u, v = h[1] + math.cos(t) * h[3] * 1.05, h[2] + math.sin(t) * h[3] * 2.7
                if .5 < v < 1:
                    p = side(u, v, h[0], .03)
                    with M.at(*p, rx=r.uniform(-.6, .6)): M.box(.09, r.uniform(.12, .3), .07, r.choice(('#ff8a30', '#ff6a20', '#ffb050')), 1.2, plane=0)
        for z in (.9, 1.5, 2.2):
            with M.at(lean * z * .45, .4, z, rz=z): M.box(.29, .1, .16, '#ff7a28', 1.2, plane=0)
    return M.finish('hulk', shade=.62, reach=.8, wet=(-.05, .42))


# ------------------------------------------------------------------ an arm of the kraken
# Straight, along +z; the game bends it on thirteen bones, 1.15 m apart (encounters.js: krakenArm). The suckers face the boat (-y).
def arm():
    M = Model(8)
    r, H = M.rnd, 16.4
    skin = ['#7a3350', '#6a2b4a', '#8a3e58', '#5d2746']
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
    # suckers: two rows that crowd together and change in size, wide cups at the root, beads near the tip; pale, not white
    z, k = .7, 0
    while z < H - .8:
        q = rad(z)
        s = 1 if k % 2 else -1
        u = (.3 * q + .025) * r.uniform(.78, 1.16)
        x = s * q * r.uniform(.36, .5)
        with M.at(x, -.62 * q - .03, z, rx=math.pi / 2 + r.uniform(-.12, .12), ry=s * .3):
            m = 8 if q > .7 else 6 if q > .35 else 5
            M.turned([(-.12 * u, u * 1.06), (.3 * u, u * .94), (.52 * u, u * .98), (.6 * u, u * .72)], m, lambda a, b: ['#c98374', '#dba08c', '#efc3aa'][min(2, a)], turn=k, caps=False)
            M.turned([(.2 * u, u * .3), (.58 * u, u * .72)], m, '#a85a5e', turn=k)
        z += u * .98 + .02; k += 1
    # scars and warts on the back
    for _ in range(16):
        z = r.uniform(.6, 11); q = rad(z); a = r.uniform(.3, 2.8)
        w = (.1 + .13 * r.random()) * (.5 + q * .6)
        M.chunk(math.cos(a) * q * .97, math.sin(a) * q * .97, z, w, w, w * 1.3, '#a3657a', n=8)
    return M.finish('arm', shade=.55, reach=.9, wet=None, rise=(.72, 1.35))


# ------------------------------------------------------------------ guardian rocks: a face, if you look twice
# For a rock with s = 1; the game makes it bigger. The foot goes down to -2.6, the waterline is z = 0. The face looks to -y.
DARK, MID, PALE, WET, WEED, HOLE, LICHEN = '#57525e', '#77717c', '#a9a29f', '#3a3742', '#5f7038', '#231e2b', '#c79a45'


def stone(f, i):
    c, n = f.calc_center_median(), f.normal
    if c.z < .05: return WET
    return PALE if n.z > .62 else MID if n.z > -.05 else DARK


def dress(M, tops, falls, low):
    """what the sea and the birds did to it: lichen and droppings on top, weed hanging at the tide line, small stones at the foot"""
    for x, y, z, q, c in tops: M.chunk(x, y, z, q, q * .85, q * .22, c, n=8)
    for x, y, a, l in falls:
        ux, uy = math.cos(a), math.sin(a)
        for k in range(3):
            o = (k - 1) * .2 + M.rnd.uniform(-.05, .05)
            p = Vector((x - uy * o, y + ux * o, .26 + M.rnd.uniform(0, .14)))
            q = l * M.rnd.uniform(.7, 1.1)
            M.beam([p, p + Vector((ux * .1, uy * .1, -q * .5)), p + Vector((ux * .14, uy * .14, -q))], .1, WEED, M.rnd.uniform(.8, 1.15), n=3, end=.015)
    for x, y, w, h in low: M.chunk(x, y, -.7, w, w * .9, .7 + h, stone, n=13, plane=.05)


def rock_king():
    """a king who has sunk to his moustache; the crown is still on, a little askew"""
    M = Model(21)
    P = .085
    M.hull([(-1.12, -.95, 1.9), (1.12, -.95, 1.9), (-1.42, -1.1, -2.6), (1.42, -1.1, -2.6), (-1.5, 1.4, -2.6), (1.5, 1.4, -2.6), (-1.1, 1.15, 2.0), (1.1, 1.15, 2.0), (-1.4, .2, .5), (1.42, .2, .4)], stone, plane=P)
    with M.at(0, 0, 1.92, rx=-.07, ry=.1):
        M.hull([(-1.28, -1.28, -.12), (1.28, -1.28, -.12), (0, -1.5, -.06), (-1.3, 1.25, 0), (1.3, 1.25, 0), (-1.24, -1.2, .34), (1.24, -1.2, .34), (0, -1.42, .4), (-1.26, 1.2, .36), (1.26, 1.2, .36)], stone, plane=P)      # the band
        for k in range(9):
            a = TAU * k / 9 - math.pi / 2
            h = [1.0, .72, .9, .3, .8, .95, .5, .85, .66][k]
            x, y = 1.1 * math.cos(a), 1.08 * math.sin(a)
            M.hull([(x - .3 * math.sin(a), y + .3 * math.cos(a), .28), (x + .3 * math.sin(a), y - .3 * math.cos(a), .28), (x * .74, y * .74, .28), (x * 1.12, y * 1.12, .28), (x * 1.04, y * 1.04, .3 + h), (x * .92, y * .92, .3 + h * .92)], stone, 1.06, plane=.05)
        M.chunk(0, .1, .42, .85, .85, .5, stone, n=16, plane=.06)
    M.hull([(-.22, -.95, 1.72), (.22, -.95, 1.72), (-.36, -1.0, .52), (.36, -1.0, .52), (-.32, -1.6, .6), (.32, -1.6, .6), (0, -1.86, .72), (0, -1.42, 1.6)], stone, 1.12, plane=.06)
    for s in (-1, 1):
        with M.at(s * .66, -.98, 1.26, rz=s * .12): M.box(.66, .16, .4, HOLE, plane=0)
        with M.at(s * .68, -1.12, 1.52, ry=s * .22, rz=s * .12): M.box(.86, .4, .26, stone, plane=.05)                          # brows, sad
        with M.at(s * .66, -1.06, 1.12, rz=s * .12): M.box(.6, .16, .12, MID, plane=.03)
        M.hull([(s * .42, -1.0, .92), (s * 1.2, -.85, .98), (s * .5, -1.42, .62), (s * 1.18, -1.2, .6), (s * .4, -1.3, -.4), (s * 1.4, -1.05, -.4)], stone, plane=.06)
        M.hull([(s * .02, -1.62, .56), (s * .62, -1.72, .44), (s * 1.3, -1.45, .02), (s * 1.62, -1.2, -.35), (s * .04, -1.4, .1), (s * .7, -1.42, -.2), (s * .3, -1.88, .36), (s * 1.0, -1.3, .32)], PALE, 1.08, plane=.05)   # the moustache floats
    dress(M, [(.5, .4, 2.78, .4, LICHEN), (-1.0, .3, 2.32, .3, '#e6dfcf')], [(1.42, .3, 0, .8), (-1.4, .7, math.pi, .7), (.2, 1.42, 1.57, .9)], [(-1.9, 1.0, .5, .35), (2.0, .5, .55, .5), (1.2, 1.9, .6, .3)])
    return M.finish('rock_king', shade=.66, reach=.9)


def rock_giant():
    """somebody big, asleep on his back in the shallows: a face, a belly, ten toes"""
    M = Model(33)
    P = .06
    R = []
    for x, h, w in [(-2.9, -.2, .5), (-2.68, .62, .82), (-2.2, 1.08, .95), (-1.8, 1.16, .95), (-1.5, 1.0, .9), (-1.32, .7, .88), (-.8, .68, .84), (-.58, .6, .74), (-.48, .84, .56), (-.34, .84, .54), (-.28, .64, .56), (-.22, .78, .54), (-.1, .74, .52), (.0, .5, .56), (.16, .86, .5), (.38, .82, .42), (.6, .1, .4), (.7, -.7, .4)]:
        q = M.rnd.uniform(-.02, .02)
        R.append([(x, -w * 1.12, -2.4), (x, -w, min(.05, h * .3)), (x, -w * .74, h * .74), (x, -w * .26, h + q), (x, w * .28, h - q), (x, w * .74, h * .72), (x, w, min(.05, h * .3)), (x, w * 1.12, -2.4)])
    M.loft(R, stone, facet=True)
    M.hull([(-1.42, -.12, .8), (-1.42, .12, .8), (-.86, -.18, 1.38), (-.84, .18, 1.38), (-.74, 0, 1.5), (-.68, -.27, .6), (-.68, .27, .6), (-.62, 0, 1.05), (-1.15, 0, 1.08)], stone, 1.1, plane=.05)
    for s in (-1, 1):
        with M.at(-1.2, s * .42, .7, rx=-s * .5): M.box(.44, .3, .1, HOLE, plane=0)
        with M.at(-1.25, s * .41, .76, rx=-s * .5, ry=-.1): M.box(.38, .33, .09, MID, plane=0)
        with M.at(-1.55, s * .42, .98, rx=-s * .5, rz=s * .2): M.box(.2, .5, .16, PALE, plane=0)
        M.hull([(-1.5, s * .86, .55), (-1.1, s * .95, .6), (-1.45, s * 1.04, .0), (-1.0, s * 1.02, .0), (-1.3, s * .86, .66)], stone, plane=.04)
        # a hand on the belly's edge, and the feet far away
        with M.at(3.0, s * .42, -.05, rz=s * .16):
            M.hull([(-.35, -.3, -.8), (-.35, .3, -.8), (.4, -.3, -.8), (.4, .3, -.8), (-.12, -.26, .5), (-.12, .26, .5), (.22, -.28, .55), (.22, .28, .5)], stone, plane=.06)
            for k in range(5):
                q = [.17, .12, .115, .105, .09][k]
                M.chunk(.06, -s * (.24 - k * .13), .62 + [.1, .06, .03, -.02, -.08][k], q * 1.15, q, q * 1.35, stone, n=10, k=1.2)
    M.chunk(1.75, 0, -.55, .95, .98, 1.12, stone, n=28, sq=.85, plane=P)
    M.chunk(1.7, -.02, .57, .1, .1, .06, HOLE, n=7)  # (his navel)
    dress(M, [(1.45, .35, .5, .26, LICHEN), (-2.15, -.3, 1.08, .24, LICHEN), (2.0, -.4, .45, .2, '#e6dfcf')], [(-2.45, .72, 1.9, .5), (-1.9, -.9, -1.57, .5)], [(-2.5, 1.35, .4, .25), (.9, 1.35, .42, .3)])
    return M.finish('rock_giant', shade=.64, reach=.8)


def rock_hood():
    """a hooded one who waits, bent over a staff with a dead lantern; under the hood nothing"""
    M = Model(47)
    R = []
    for z, a, b, y in [(-2.6, 1.85, 1.7, .35), (-.1, 1.62, 1.5, .3), (.5, 1.45, 1.32, .26), (1.3, 1.15, 1.02, .2), (2.1, .86, .74, -.02), (2.7, .62, .56, -.3)]:
        ring = []
        for j in range(12):
            t = TAU * j / 12 + .1
            f = (1.09 if j % 2 else .93) if z < 2 else 1 + .03 * (-1) ** j      # folds that run down the cloak
            ring.append((a * f * math.cos(t), y + b * f * math.sin(t), z + M.rnd.uniform(-.06, .06)))
        R.append(ring)
    M.loft(R, lambda i, j: WET if i == 0 else (PALE if j % 4 == 0 else MID) if j % 2 else DARK)
    with M.at(0, -.42, 2.5, rx=.32):
        with M.at(0, -.42, .12): M.box(.92, .5, 1.12, HOLE, plane=.05)
        for s in (-1, 1):
            M.hull([(s * .42, -.86, .72), (s * .76, -.1, .85), (s * .44, -.9, -.6), (s * .74, -.62, -.66), (s * .92, .0, -.6), (s * .82, -.5, .2), (s * .4, -.98, .1), (s * .72, .5, .5), (s * .75, .5, -.4)], stone, plane=.06)
        M.hull([(-.5, -.92, .6), (.5, -.92, .6), (0, -1.32, .84), (-.78, -.1, .72), (.78, -.1, .72), (-.7, .5, .4), (.7, .5, .4), (-.36, -.6, 1.16), (.36, -.6, 1.16), (0, -.1, 1.42), (0, .7, .9), (0, .95, .3)], stone, plane=.07)
    # sleeves that meet round the staff
    for s in (-1, 1):
        M.hull([(s * 1.0, -.35, 1.95), (s * 1.18, -.1, 1.5), (s * .82, -.5, 1.4), (s * .5, -1.4, 1.62), (s * .34, -1.5, 1.2), (s * .62, -1.25, .9), (s * .75, -1.0, 1.75)], stone, plane=.06)
        M.chunk(s * .16 + .08, -1.55, 1.42 + s * .1, .17, .16, .13, PALE, n=10, plane=.02)
    M.beam([(.12, -1.72, -.8), (.06, -1.6, .8), (.08, -1.55, 2.2), (-.06, -1.62, 3.3), (-.3, -1.8, 3.72), (-.62, -1.86, 3.66)], .085, '#6a5038', n=6, end=.05)
    M.beam([(-.62, -1.86, 3.66), (-.64, -1.86, 3.38)], .02, 'iron', n=3)
    with M.at(-.64, -1.86, 3.12, ry=.14):
        M.turned([(-.26, .13), (-.21, .17), (-.17, .13)], 6, 'iron'); M.turned([(-.17, .115), (.12, .13)], 6, '#59615f'); M.turned([(.12, .18), (.2, .12), (.28, .03)], 6, 'iron')
    dress(M, [(.05, .15, 3.1, .3, '#e6dfcf'), (.95, .4, 1.75, .26, LICHEN), (-.9, .75, 1.5, .24, LICHEN)], [(1.5, .5, .1, .7), (-1.45, .8, 2.9, .7), (.2, 1.75, 1.57, .8)], [(-1.9, .6, .5, .4), (1.95, .0, .5, .25), (.8, 2.0, .55, .4)])
    return M.finish('rock_hood', shade=.66, reach=.9)


def farbuoy():
    """the bell buoy from afar: thinned out by itself she fell to pieces"""
    M = Model(3); M.M = Matrix.Translation((0, 0, .42))
    M.turned([(-.6, .7), (-.02, 1.03), (.1, 1.06), (.2, 1.13), (.44, 1.1), (.84, .62), (.96, .62)], 7, lambda i, j: ['redD', 'moss', 'white', 'white', 'red', 'iron'][i])
    for k in range(4):
        with M.at(rz=TAU * k / 4 + TAU / 8): M.beam([(.57, 0, .94), (.33, 0, 2.28)], .1, 'iron', n=3)
    M.turned([(1.2, .36), (1.45, .25), (1.86, .1)], 6, 'gold')
    M.turned([(2.2, .5), (2.3, .5), (2.55, .2)], 7, 'red'); M.turned([(2.55, .14), (2.84, .14)], 5, 'gold'); M.turned([(2.84, .24), (3.06, .05)], 6, 'iron')
    return M.finish('far', rays=24, wet=(-.05, .3))


FARS = {'bell buoy': farbuoy}
WATER = {'rock king', 'rock giant', 'rock hood'}  # (photographed with the sea round them)
MODELS = {
    'bell buoy': ('prop', lambda: buoy('red', .42), 220),
    'hulk new': ('ship', lambda: hulk(0), 200),
    'hulk grey': ('ship', lambda: hulk(.5), 200),
    'hulk green': ('ship', lambda: hulk(.95), 220),
    'hulk burnt': ('ship', lambda: hulk(.3, True), 180),
    'kraken arm': ('big', arm, 0),
    'rock king': ('prop', rock_king, 0),
    'rock giant': ('prop', rock_giant, 0),
    'rock hood': ('prop', rock_hood, 0),
}
TURN = {"kraken arm": .7, "rock giant": .5, "rock king": .45, "rock hood": .5, "hulk new": 1.9, "hulk grey": 1.9, "hulk green": 1.2, "hulk burnt": 1.9}
OVER = {'bell buoy': .4}
LEVELS = {'bell buoy': (-.42, -.3, -.15, 0, .3, .6), 'kraken arm': (0, 1.2, 3, 7, 12)}
