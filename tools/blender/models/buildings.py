"""Stage 4, second half: what people have built at sea. The lighthouses, the old light at Zoutmond in all its pieces, the floating market, the witch's raft.
Here: z up, the front is -y; the game: y up, the front is +z, so (x, y, z) here is (x, z, -y) there. Lamps, beams and the brew are put in by the game: their places are fixed."""
from kit import *
from small_things import rod, coil, cord, pennant
from ships import Hull, sailor, sail, gull, cat, hen, lantern, box_, cask
from rocks import block, WETS, LOW, MID, TOP, WEED

LIME, LIMED = '#e9dfca', '#d3c6ab'        # whitewash, and where the salt has been at it
GRASS, GRASSD = '#7d8f4a', '#65793f'
SLATE, TILE, TILED = 'slate', '#a8482f', '#8c3b28'


# ------------------------------------------------------------------ parts of buildings (sunken.py uses them too)
def poly(M, P, y0, y1, col, k=1.0, plane=0):
    """a flat shape [(x, z), ...] in the plane of a wall, from y0 (front) to y1"""
    M.loft([[(x, y0, z) for x, z in P], [(x, y1, z) for x, z in P]], col, k, plane=plane)


def arch(w, h, m=4, x=0, z=0):
    """the outline of an opening with a round head, from its left foot over the top to its right foot"""
    r = w / 2
    return [(x - r, z)] + [(x - r * math.cos(math.pi * k / m), z + h - r + r * math.sin(math.pi * k / m)) for k in range(m + 1)] + [(x + r, z)]


def window(M, w, h, frame, pane='#2f3b44', m=4, out=.14, t=.16, sill=True, flat=False):
    """a deep window in a wall that faces -y, its foot at the origin: a frame that stands out and a dark (or lit) pane inside it"""
    I = [(-w / 2, 0), (-w / 2, h), (w / 2, h), (w / 2, 0)] if flat else arch(w, h, m)
    c = (0, h * .45); O = [(x + (t if x > c[0] + .01 else -t if x < c[0] - .01 else 0), z if z < .01 else z + t * (1 if flat else max(0, (z - h + w / 2) / (w / 2)))) for x, z in I]
    M.loft([[(a, -out, b), (p, -out, q), (p, .1, q), (a, .1, b)] for (a, b), (p, q) in zip(I, O)], frame)
    poly(M, I, -.03, .1, pane)
    if sill:
        with M.at(0, -out * .9, -.08): M.box(w + t * 3, out * 2.4, .16, frame, .94, plane=.04)


EDGE = .3      # the shaved edge of everything big that is built at sea: as wide as on the ice, which is as big and seen from as far (rocks.py)


def openwall(M, x0, x1, z0, z1, d, L, col, y=0, plane=EDGE):
    """a wall in one piece with openings that start at its foot. L: [(middle, wide, high, steps), ...] from left to right"""
    P = [(x0, z0), (x0, z1), (x1, z1), (x1, z0)]
    for x, w, h, m in L[::-1]: P += arch(w, h, m, x, z0)[::-1]
    Q = [P[0]]
    for p in P[1:]:
        if math.dist(p, Q[-1]) > 1e-3: Q.append(p)
    M.loft([[(x, y - d / 2, z) for x, z in Q], [(x, y + d / 2, z) for x, z in Q]], col, plane=plane, crisp=.6)


def archwall(M, w, z0, z1, d, ow, oh, col, m=4, y=0, plane=EDGE): openwall(M, -w / 2, w / 2, z0, z1, d, [(0, ow, oh, m)], col, y, plane)


RT = TAU / 32       # (round towers have 16 sides, one of them straight in front)


def shaft(M, S, n, col, turn=0, cham=0, plane=EDGE, crisp=.45):
    """a tower: S = [(z, half width), ...]. n 4: square with planed corners, else so many sides"""
    def ring(z, r):
        if n == 4 and not cham: return [(x * r, y * r, z) for x, y in ((1, -1), (1, 1), (-1, 1), (-1, -1))]
        if n == 4:
            c = r * cham
            return [(x * r - (x * c if q else 0), y * r - (0 if q else y * c), z) for x, y, o in ((1, -1, 1), (1, 1, 0), (-1, 1, 1), (-1, -1, 0)) for q in ((1, 0) if o else (0, 1))]
        return [(r * math.cos(turn + TAU * j / n), r * math.sin(turn + TAU * j / n), z) for j in range(n)]
    M.loft([ring(z, r) for z, r in S], col, plane=plane, crisp=crisp, round=n != 4)


def roof2(M, w, d, z, h, col, over=.4, t=.26, sag=.18, hip=0, k=4):
    """a gable roof, the ridge along y, and the ridge is tired"""
    for s in (-1, 1):
        for i in range(2):      # two broad courses of tiles, one over the other
            u0, u1 = i / 2, (i + 1) / 2; R = []
            for q in range(k + 1):
                v = q / k; y = (v - .5) * (d + 2 * over); dip = sag * math.sin(math.pi * v) * -1
                def p(u, up): x = (w / 2 + over) * (1 - u); return (s * x, y, z - .3 * over + (h + .3 * over) * u + dip * u + up)
                R.append([p(u0, .0), p(u0, t), p(min(1, u1 + .0), t * .82), p(u1, 0)])
            M.loft(R, col if callable(col) else (lambda a, j, i=i: col), 1 - .07 * i, plane=EDGE * .5, crisp=.6)
    R = [[(x, (q / k - .5) * (d + 2 * over + .1), z + h + b - sag * math.sin(math.pi * q / k)) for x, b in ((-.2, .08), (0, .38), (.2, .08), (0, -.05))] for q in range(k + 1)]
    M.loft(R, col if not callable(col) else TILED, .82)


def house(M, w, d, h, rh, wall=LIME, roof=TILE, door='#4a6a74', trim='#a89a80', lit='#ffd58c', chim=(.24, .2), roofed=True, foot=True, side=True, sag=.18):
    """front (-y) is the gable; walls lean in a little"""
    if foot: M.box(w + .4, d + .4, .7, 'stone', plane=.12)
    P = lambda q, z: [(sx * w / 2 * q, sy * d / 2 * q, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    M.loft([P(1.04, -.1), P(1.0, h * .4), P(.97, h)], wall, plane=EDGE * .7, crisp=.6)
    if roofed or foot is None:
        for s in (-1, 1): poly(M, [(-w / 2 * .97, h - .02), (w / 2 * .97, h - .02), (0, h + rh - .1)], s * d / 2 * .97 - .12, s * d / 2 * .97 + .12, wall)
    with M.at(-w * .16, -d / 2 * 1.02, .3): window(M, .95, 1.75, trim, door, flat=True, out=.12, sill=False)
    with M.at(w * .26, -d / 2, h * .42): window(M, .62, .8, trim, lit, flat=True, out=.12)
    if roofed: 
        with M.at(0, -d / 2 * .97 - .1, h + rh * .22): window(M, .5, .62, trim, '#33414a', flat=True, out=.1, t=.12)
    if side:
        for s in (-1, 1):
            with M.at(s * w / 2, d * .08, h * .42, rz=s * math.pi / 2): window(M, .7, .85, trim, lit if s > 0 else '#33414a', flat=True, out=.12)
    if roofed:
        roof2(M, w, d, h, rh, roof, sag=sag)
        with M.at(w * chim[0], d * chim[1], h + rh * .5, ry=-.05):
            M.box(.7, .7, rh * 1.35, 'stone', plane=.06)
            with M.at(0, 0, rh * .68): M.box(.94, .94, .2, 'stoneD', plane=.05)
            with M.at(0, 0, rh * .68 + .28): M.turned([(-.2, .22), (.2, .18)], 6, '#a5553a')


def jetty(M, y0, l, w, z, rz=0, x=0, gap=None):
    """crooked posts and boards, one gone; runs from y0 to the front"""
    n = round(l / .62)
    with M.at(x, 0, 0, rz=rz):
        for i in range(n):
            if i == gap: continue
            with M.at(M.rnd.uniform(-.1, .1), y0 - (i + .5) * l / n, z, rz=M.rnd.uniform(-.05, .05)): M.box(w, .54, .17, ('wood', 'woodL', 'woodM')[i * 2 % 3], plane=.05)
        for s in (-1, 1):
            rod(M, (s * w * .36, y0, z - .2), (s * w * .36, y0 - l, z - .2), .13, 'dark', n=4)
            for q in range(round(l / 3) + 1):
                y = y0 - .3 - q * (l - .5) / max(1, round(l / 3)); t = z + (.95 if (q + s) % 2 else .5)
                M.beam([(s * w * .5, y, -3), (s * w * .5 + .06 * s, y, 0), (s * w * .5 + M.rnd.uniform(-.1, .1), y, t)], .2, 'woodM', n=6, end=.17)


def turf(M, x, y, z, rx, ry, n=11, h=.35, c=GRASS, jit=.1):
    """grass that hangs over the edge of the rock"""
    q = [1 + M.rnd.uniform(-jit, jit) for _ in range(n)]
    R = [[(x + rx * k * q[j] * math.cos(TAU * j / n), y + ry * k * q[j] * math.sin(TAU * j / n), z + b + (M.rnd.uniform(-.06, .06) if b > 0 else 0)) for j in range(n)] for k, b in ((.98, -.3), (1.03, .02), (.92, h * .75), (.6, h))]
    M.loft(R, lambda i, j: GRASSD if i == 0 else c)


def stonec(f, i):
    z, n = f.calc_center_median().z, f.normal.z
    return WETS if z < .15 else TOP if n > .55 else MID if n > .06 or z > -1 else LOW


def steps(M, n, x, y0, z0, dy, dz, w, c='stoneL'):
    for i in range(n):
        with M.at(x + M.rnd.uniform(-.06, .06), y0 + i * dy, z0 + i * dz, rz=M.rnd.uniform(-.04, .04)): M.box(w, abs(dy) * 1.5, abs(dz) * 1.7, c if i % 2 else 'stone', plane=.06)


def rail(M, r, z, h, n, c='iron', w=.075, turn=0):
    for k in range(n): a = TAU * k / n + turn; rod(M, (r * math.cos(a), r * math.sin(a), z), (r * math.cos(a), r * math.sin(a), z + h), w, c, n=4)
    M.ring(r - .09, z + h, .18, .13, max(8, n), c, turn=turn)


def washing(M, a, b, L):
    a, b = Vector(a), Vector(b); d = (b - a); u = d.normalized(); P = [a + d * t - Vector((0, 0, .35 * math.sin(math.pi * t))) for t in (0, .33, .67, 1)]
    M.beam(P, .04, 'rope', n=3)
    for t, w, l, c in L:
        p = a + d * t - Vector((0, 0, .35 * math.sin(math.pi * t))); s = Vector((-u.y, u.x, 0)) * .22
        M.loft([[p + u * q * w / 2 + s * o + Vector((0, 0, -z)) + s * e * .13 for q, e in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, o in ((-.05, 0), (l * .5, .5), (l, 1.6))], c)


def lamproom(M, z, r, h, n, roofc, trim='iron', roofr=1.45, knob='gold', tall=1.0):
    """the cage round the lamp (the game puts the light in it) and the cap on it"""
    lamproom_iron(M, z, r, h, n, trim); lamproom_cap(M, z + h, r, 16, roofc, roofr, knob, tall)


def lamproom_iron(M, z, r, h, n, trim='iron'):
    M.turned([(z - .1, r + .3), (z + .38, r + .26), (z + .42, r + .05)], max(8, n), trim)
    for k in range(n): a = TAU * (k + .5) / n; rod(M, (r * 1.08 * math.cos(a), r * 1.08 * math.sin(a), z + .3), (r * 1.08 * math.cos(a), r * 1.08 * math.sin(a), z + h + .1), .1, trim, n=4)


def lamproom_cap(M, z, r, n, c, k=1.45, knob='gold', tall=1.0):
    M.turned([(z - .05, r * 1.18), (z + .02, r * k), (z + .26, r * k), (z + .3, r * k * .93)], n, 'iron' if c != 'iron' else 'slate')
    M.turned([(z + .26, r * k * .95), (z + .95 * tall, r * .82), (z + 1.75 * tall, r * .3), (z + 1.95 * tall, r * .2)], n, c, plane=EDGE * .8, crisp=.4)
    M.chunk(0, 0, z + 2.1 * tall, .3, .3, .3, knob, n=12, sq=1)


# ------------------------------------------------------------------ the lighthouse. The lamp hangs at 17, 1.5 across
def lighthouse():
    M = Model(201); c = stonec
    block(M, -.6, .6, -4, 6.9, 8.9, 7.9, c, 8, .84, turn=.3, plane=.3, jit=.07)
    block(M, 5.6, .2, -4, 6.5, 5.6, 5.4, c, 7, .8, turn=.1, plane=.28, jit=.08)
    block(M, -5.6, 4.4, -4, 9.3, 4.2, 4.0, c, 6, .62, (-.3, .4), .2, .3, (.22, -.1)); block(M, -8.7, .6, -4, 6.6, 3.2, 3.4, c, 6, .66, turn=.6, plane=.25, slope=(.15, 0))
    block(M, -4.4, -6.4, -4, 5.4, 3.6, 2.7, c, 6, .72, turn=.2, plane=.22, slope=(.02, .1)); block(M, 3.8, -6.2, -4, 5.0, 3.0, 2.4, c, 6, .7, turn=.5, plane=.22)
    block(M, 10.6, -4.2, -4, 5.4, 1.9, 1.8, c, 5, .55, turn=.4, plane=.2, slope=(-.2, 0)); block(M, -10.4, -4.9, -4, 4.9, 1.7, 1.6, c, 5, .6, plane=.2)
    turf(M, -.4, .3, 2.75, 6.9, 5.6, 12); turf(M, 6.0, .3, 2.45, 4.0, 3.7, 9)
    jetty(M, -7.2, 6.2, 2.1, .8, rz=-.07, gap=6); steps(M, 6, .1, -8.0, .95, .74, .36, 1.8)
    # the tower: broad in the foot, a waist, and shoulders under the gallery
    M.turned([(2.4, 3.75), (3.15, 3.65), (3.35, 3.2)], 16, 'stone', plane=EDGE, turn=RT)
    B = [(3.2, 3.02), (4.6, 2.66), (6.0, 2.42), (8.5, 2.16), (11.0, 2.02), (13.3, 2.06), (14.5, 2.2), (15.1, 2.42)]
    M.turned(B, 16, lambda i, j: 'red' if i in (2, 4) else LIME, plane=EDGE, turn=RT)
    with M.at(0, -2.86, 3.3): window(M, 1.15, 2.0, 'stoneL', '#4a6a74', out=.34, t=.24, sill=False)
    for z, r in ((9.3, 2.16), (13.45, 2.24)):
        with M.at(.0, -r * .97, z, rz=0): window(M, .62, 1.05, 'stoneL', out=.2, t=.15)
    for a, z, r in ((1.75, 6.8, 2.34), (-1.4, 11.2, 2.02)):
        with M.at(rz=a), M.at(0, -r * .97, z): window(M, .6, .95, 'stoneL', out=.2, t=.15)
    for k in range(8):
        with M.at(rz=TAU * (k + .5) / 8): M.hull([(x, y, z) for x in (-.17, .17) for y, z in ((-2.0, 14.1), (-2.2, 15.2), (-2.85, 15.2), (-2.75, 14.95))], 'stone')
    M.turned([(15.05, 2.7), (15.15, 3.0), (15.5, 3.0), (15.56, 1.8)], 16, 'slate', plane=EDGE * .6, turn=RT)
    rail(M, 2.82, 15.5, .95, 9); lamproom(M, 15.6, 1.56, 2.6, 6, 'red')
    with M.at(.08, 0, 20.4, ry=.07): rod(M, (0, 0, 0), (0, 0, 1.1), .06, 'iron', n=4); pennant(M, 0, -.02, .85, 1.3, .5, 'red')
    # the keeper's cottage leans against the hill, and it is Monday
    with M.at(6.2, .9, 2.75, rz=-.16): house(M, 3.6, 4.0, 2.3, 1.9, chim=(.22, .26))
    M.beam([(9.1, -3.3, 1.6), (9.2, -3.4, 4.6)], .13, 'woodM', n=5)
    washing(M, (7.3, -1.5, 4.7), (9.2, -3.4, 4.5), [(.24, .62, .95, 'cream'), (.52, .6, .8, 'red'), (.8, .5, 1.05, 'navy')])
    sailor(M, 2.5, -4.2, 2.95, rz=math.pi - .3, coat='navy', hat='cap', hatc='#8a3f2e', beard='#cfc6b6', stand=True, s=1.15)
    with M.at(-3.0, -6.7, 1.62, rz=.9, rx=.12):      # his boat, keel up on the ledge
        M.hull([(-1.5, -.62, 0), (-1.5, .62, 0), (.6, -.72, 0), (.6, .72, 0), (1.9, 0, 0), (-1.45, -.36, .55), (-1.45, .36, .55), (.5, -.4, .62), (.5, .4, .62), (1.5, 0, .4)], 'teal'); rod(M, (-1.5, 0, .6), (1.4, 0, .58), .09, 'cream', n=4)
    gull(M, -6.0, 4.6, 5.0, rz=2.4, s=1.6)
    for x, y, q in ((-7.2, -5.6, .5), (2.4, -8.2, .45), (11.3, -2.4, .45)): M.chunk(x, y, .15, q, q * .8, .28, WEED, n=9)
    return M.finish('lighthouse', shade=.55, reach=1.5, rays=72, wet=(.0, .55), rise=(.9, 1.1))


def lighthouse_far():
    M = Model(202)
    for x, y, z, rx, ry, h in ((-.6, .6, -2, 8.2, 7.4, 4.9), (5.6, .2, -2, 5.3, 5.1, 4.5), (-5.9, 4.7, -2, 3.7, 3.6, 7.0)): block(M, x, y, z, h, rx, ry, lambda f, i: GRASS if f.normal.z > .6 else LOW if f.calc_center_median().z < .8 else MID, 6, .84, plane=0, jit=.05)
    M.turned([(2.7, 3.2), (6, 2.42), (8.5, 2.16), (11, 2.02), (13.3, 2.06), (15.1, 2.6), (15.5, 2.9)], 10, lambda i, j: 'red' if i in (1, 3) else 'slate' if i == 5 else LIME)
    M.turned([(15.5, 1.3), (18.2, 1.3)], 6, '#e8c98a'); M.turned([(18.1, 2.2), (18.4, 2.2), (20.3, .2)], 7, 'red')
    with M.at(6.2, .9, 2.75, rz=-.16): M.box(3.6, 4.0, 4.6, LIME, plane=0); M.hull([(-2.1, -2.3, 2.1), (2.1, -2.3, 2.1), (-2.1, 2.3, 2.1), (2.1, 2.3, 2.1), (0, -2.3, 4.3), (0, 2.3, 4.2)], TILE)
    return M.finish('lighthouse_far', shade=.4, reach=1.5, rays=48, wet=(0, .5), rise=(.9, 1.1))


# ------------------------------------------------------------------ the old light: one piece for everything that is paid for (play/big-light.js puts them together). Round, blue and white; the lamp at 25.9
OT = [(3.3, 3.9), (4.4, 3.52), (6.6, 3.2), (9.4, 2.92), (12.4, 2.7), (15.6, 2.54), (18.8, 2.46), (21.6, 2.5), (22.7, 2.64), (23.3, 2.86)]
OLD, OLDL, OLDD = '#a89f8d', '#beb5a2', '#8c8373'


def ot(z):
    for (a, r), (b, q) in zip(OT, OT[1:]):
        if z <= b: return r + (q - r) * (z - a) / (b - a)
    return OT[-1][1]


def piece(M, name, wet=None, reach=1.2): return M.finish(name, shade=.55, reach=reach, rays=64, wet=wet, rise=(.92, 1.08))


def old_rock():
    M = Model(210); c = stonec
    block(M, 0, .3, -5, 7.9, 10.8, 9.6, c, 9, .84, turn=.2, plane=.32, jit=.07); block(M, 7.4, 3.4, -5, 8.6, 5.2, 4.8, c, 7, .74, turn=.4, plane=.3, slope=(-.12, 0))
    block(M, -8.0, 4.4, -5, 9.6, 4.3, 4.2, c, 6, .64, (-.3, .3), .1, .3, (.22, -.12)); block(M, -6.4, -6.2, -5, 6.7, 4.2, 3.2, c, 6, .72, turn=.4, plane=.25, slope=(.05, .12))
    block(M, 5.6, -6.8, -5, 6.1, 3.6, 2.8, c, 6, .7, turn=.2, plane=.25); block(M, 12.2, -2.2, -5, 6.3, 2.2, 2.2, c, 5, .55, plane=.2, slope=(-.25, 0)); block(M, -12, -2.2, -5, 5.9, 1.9, 1.9, c, 5, .6, turn=.5, plane=.2)
    turf(M, 0, .4, 2.75, 8.6, 7.2, 13); turf(M, 7.0, 2.8, 3.2, 3.6, 3.3, 9)
    for x, y, q in ((-8.4, -7.6, .55), (3.2, -9.2, .5), (12.6, .2, .5)): M.chunk(x, y, .2, q, q * .8, .3, WEED, n=9)
    return M.finish('old_rock', shade=.55, reach=1.8, rays=72, wet=(.0, .6), rise=(.9, 1.1))


def old_rock_far():
    M = Model(211)
    for x, y, z, rx, ry, h in ((0, .3, -2, 10, 9, 5.0), (7.4, 3.4, -2, 4.9, 4.5, 5.6), (-8.3, 4.7, -2, 3.8, 3.8, 6.6)): block(M, x, y, z, h, rx, ry, lambda f, i: GRASS if f.normal.z > .6 else LOW if f.calc_center_median().z < .8 else MID, 7, .84, plane=0, jit=.05)
    return M.finish('old_rock_far', shade=.4, reach=1.5, rays=48, wet=(0, .5), rise=(.9, 1.1))


def wedge(M, a0, a1, r0, r1, z0, z1, col, tip=0, plane=.1):
    """one stone of a round wall"""
    M.hull([(r * math.cos(a), r * math.sin(a), z + (tip if z == z1 and a == a1 else 0)) for a in (a0, a1) for r in (r0, r1) for z in (z0, z1)], col, plane=plane)


def old_ruin():
    """a broken tooth: high on one side, the doorway still standing, and inside it something has begun to grow"""
    M = Model(212); H = [12.4, 10.4, 7.4, 5.0, 3.9, 4.1, 6.4, 9.8]; r = M.rnd
    for k in range(8):
        a, b = TAU * (k + .06) / 8, TAU * (k + 1.0) / 8
        if k == 5: continue             # (the door, in front)
        z, i = 2.7, 0
        while z < H[k] - .3:
            h = min(H[k] - z, 1.35 if i % 2 else 1.1); m = (a + b) / 2 + (.12 if i % 2 else -.12)
            for p, q in ((a, m), (m, b)):
                if z + h > H[k] - .2 and q == b and k in (0, 2, 6): continue
                wedge(M, p + .012, q - .012, 2.75, ot(z + .5) + r.uniform(-.03, .1), z, z + h, OLDL if (i + k) % 4 == 0 else OLD if (i * 3 + k) % 5 else OLDD, r.uniform(-.1, .3) if z + h > H[k] - .2 else 0)
            z += h + .02; i += 1
    with M.at(rz=TAU * 5.5 / 8 + math.pi / 2):
        for s in (-1, 1):
            with M.at(s * 1.15, -3.2, 4.1): M.box(.55, .9, 2.8, OLDL, plane=.1)
        with M.at(.08, -3.2, 5.75, ry=.07): M.box(3.2, 1.0, .6, OLDL, plane=.12)
    # a tree in it, bent by the wind
    M.beam([(.3, .4, 2.9), (.5, .3, 5.2), (.6, -.4, 7.6), (.0, -1.2, 8.9)], .26, 'dark', n=6, end=.12)
    for x, y, z, s in ((.5, -.6, 9.0, 1.1), (-.5, -1.4, 9.5, 1.4), (-1.6, -1.7, 9.1, .95)): M.chunk(x, y, z, s, s * .9, s * .62, GRASSD if s < 1.1 else GRASS, n=14, sq=.8)
    return piece(M, 'old_ruin', (2.9, 3.7))


def stones(k):
    def f():
        M = Model(213 + k); r = M.rnd
        L = ([(-5.2, -3.4, 1.5), (-6.4, -2.0, 1.2), (4.6, -4.4, 1.6), (3.6, -5.5, 1.1)], [(6.6, 1.6, 1.7), (5.6, -1.6, 1.4), (-4.6, 4.6, 1.5), (-2.2, -5.4, 1.35), (-1.2, -6.0, 1.0)])[k]
        for x, y, s in L:
            with M.at(x, y, 3.0 + s * .22, rz=r.uniform(0, 3), rx=r.uniform(-.2, .2), ry=r.uniform(-.15, .15)): M.box(s, s * .74, s * .62, r.choice((OLD, OLDL, OLDD)), plane=.2)
        if k: M.chunk(-1.6, -6.3, 3.0, .5, .4, .2, 'moss', n=9)
        return piece(M, 'stones', (2.9, 3.5))
    return f


def old_gulls():
    M = Model(215)
    gull(M, 2.7, .9, 12.3, rz=1.9, s=1.9); gull(M, -4.9, -3.4, 3.95, rz=2.7, s=1.8); gull(M, 4.4, -4.4, 4.1, rz=3.6, s=1.7); gull(M, .9, -3.0, 6.35, rz=3.0, s=1.6)
    M.turned([(9.1, .75), (9.4, .8), (9.5, .5)], 8, '#7a6243') if False else None
    return piece(M, 'old_gulls')


def old_foot():
    """a jetty, a path, and the first clean course"""
    M = Model(216)
    jetty(M, -9.0, 7.6, 2.5, .95, rz=.05, gap=8); steps(M, 7, .1, -9.7, 1.1, .82, .33, 2.0)
    M.turned([(2.6, 4.5), (3.3, 4.4), (3.5, 3.9)], 16, 'stone', plane=EDGE, turn=RT)
    return piece(M, 'old_foot', (-.05, .5))


def course(z0, z1, name, bare=True):
    """a stretch of the new wall, still bare stone"""
    def f():
        M = Model(int(217 + z0)); n = max(1, round((z1 - z0) / 1.5)); r = M.rnd
        for i in range(n):
            a, b = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n
            M.turned([(a + .02, ot(a + .1) + .02), (a + .1, ot(a) + .07), (b - .08, ot(b) + .07), (b, ot(b) + .02)], 16, lambda q, j, i=i: LIMED if (i + j * 3) % 7 else 'stoneL', plane=EDGE, turn=RT)
        M.ring(2.0, z1 - .12, ot(z1) - 2.0, .2, 16, 'stoneL', turn=RT)
        if z0 < 4: 
            with M.at(rz=TAU * 5.5 / 8 + math.pi / 2), M.at(0, -3.76, 3.5): window(M, 1.5, 2.5, 'stoneL', '#3a3430', out=.4, t=.3, sill=False)
        return piece(M, name, (3.3, 4.4) if z0 < 4 else None)
    return f


def old_scaffold(k):
    """poles, boards, ropes; the mason is having a look at it"""
    def f():
        M = Model(221 + k); z0, z1 = ((2.8, 8.6), (8.2, 14.0))[k]; R = 4.9 - .3 * k
        A = [TAU * (q + .5) / 6 + .25 for q in range(6)]; P = lambda q, z, r=R: (r * math.cos(A[q % 6]), r * math.sin(A[q % 6]), z)
        for q in range(6): M.beam([P(q, z0, R + .1), P(q, z1 + (.9 if q % 2 else .3))], .17, 'woodM' if q % 2 else 'wood', n=5, end=.14)
        for q in range(6):
            if (q + k) % 6 == 2: continue
            a, b = Vector(P(q, z1 - .7, R - .45)), Vector(P(q + 1, z1 - .7, R - .45)); m = (a + b) / 2
            with M.at(*m, rz=math.atan2(b.y - a.y, b.x - a.x)): M.box((b - a).length + .7, 1.15, .18, 'woodL' if q % 2 else 'wood', plane=.05)
            if q % 2: rod(M, P(q, z0 + .6), P(q + 1, z1 - 1.0), .1, 'dark', n=4)
        for q in range(6): coil(M, .24, z1 - .7, .07, 'rope', n=6, k=3) if False else None
        if k == 0:
            sailor(M, *Vector(P(3.98 % 6 if False else 4, 0, R - .7)).xy, z1 - .6, rz=math.atan2(-P(4, 0)[0], P(4, 0)[1]) + math.pi, coat='ochre', hat='cap', hatc='#6a5a4a', stand=True, s=1.15)
            for x, y, z, a in ((6.3, -3.4, 3.35, .3), (7.4, -2.6, 3.35, .7), (6.8, -3.0, 4.1, .1)):
                with M.at(x, y, z, rz=a): M.box(1.3, .95, .7, 'stoneL', plane=.12)
        else:
            rod(M, P(5, z1 + .2), P(5, z1 + 2.6), .16, 'wood', n=5); a = Vector(P(5, z1 + 2.5)); o = a * 1.3; o.z = a.z + .5; b = a * .6; b.z = a.z - .2
            rod(M, b, o, .14, 'woodM', n=5); rod(M, o, (o.x, o.y, z1 - 2.6), .05, 'rope', n=3)
            with M.at(o.x, o.y, z1 - 3.0, rz=.4): M.box(1.1, .85, .75, 'stoneL', plane=.12)
        return piece(M, 'old_scaffold', (2.8, 3.4) if not k else None)
    return f


def old_stair():
    """a wooden stair that climbs round the outside"""
    M = Model(224); n = 26
    for i in range(n):
        a = -2.2 + i * .185; z = 3.6 + i * .43; r = ot(z) + .62
        with M.at(r * math.cos(a), r * math.sin(a), z, rz=a): M.box(1.25, .72, .17, 'woodL' if i % 2 else 'wood', plane=0)
        if i % 5 == 2: q = r + .5; rod(M, (q * math.cos(a), q * math.sin(a), z - .1), ((q - 1) * math.cos(a), (q - 1) * math.sin(a), z - 1.5), .1, 'dark', n=4)
    M.beam([((ot(3.6 + i * .43) + 1.18) * math.cos(-2.2 + i * .185), (ot(3.6 + i * .43) + 1.18) * math.sin(-2.2 + i * .185), 4.65 + i * .43) for i in range(0, n, 3)], .09, 'rope', n=4)
    for i in range(0, n, 3): a = -2.2 + i * .185; z = 3.6 + i * .43; q = ot(z) + 1.18; rod(M, (q * math.cos(a), q * math.sin(a), z), (q * math.cos(a), q * math.sin(a), z + 1.12), .08, 'woodM', n=4)
    return piece(M, 'old_stair')


BLUE_ = '#3a6a94'
def old_tower():
    M = Model(225)
    M.turned(OT, 16, lambda i, j: BLUE_ if i in (2, 5) else LIME, plane=EDGE, turn=RT)
    with M.at(rz=TAU * 5.5 / 8 + math.pi / 2):
        with M.at(0, -3.7, 3.5): window(M, 1.4, 2.4, 'stoneL', '#7d4a34', out=.42, t=.3, sill=False)
        for z in (10.6, 17.0):
            with M.at(0, -ot(z) * .97, z): window(M, .8, 1.35, 'stoneL', out=.24, t=.19)
    for q, z in ((7.5, 7.6), (3.5, 8.6), (1.5, 13.4), (7.5, 14.2), (3.5, 19.4)):
        with M.at(rz=TAU * q / 8 + math.pi / 2), M.at(0, -ot(z) * .97, z): window(M, .75, 1.25, 'stoneL', out=.24, t=.18)
    for k in range(8):
        with M.at(rz=TAU * k / 8): M.hull([(x, y, z) for x in (-.22, .22) for y, z in ((-2.4, 21.9), (-2.7, 23.5), (-3.5, 23.5), (-3.35, 23.15))], 'stone')
    M.turned([(23.3, 3.3), (23.42, 3.62), (23.85, 3.62), (23.95, 2.0)], 16, 'slate', plane=EDGE * .6, turn=RT)
    M.chunk(-3.6, -1.6, 3.2, .7, .6, .5, GRASSD, n=12); M.chunk(3.8, -1.4, 3.15, .5, .5, .4, GRASS, n=12)
    return piece(M, 'old_tower', (3.3, 4.2))


def old_tower_far():
    M = Model(226)
    M.turned([OT[i] for i in (0, 2, 3, 5, 6, 8)] + [(23.4, 3.3), (23.9, 3.5)], 10, lambda i, j: BLUE_ if i in (1, 3) else 'slate' if i > 5 else LIME)
    return M.finish('f', shade=.4, reach=1.5, rays=40, wet=None, rise=(.92, 1.08))


def old_flag():
    M = Model(227); M.beam([(.9, .6, 23.9), (.95, .6, 27.6)], .11, 'woodM', n=5); pennant(M, .95, .55, 27.0, 2.6, 1.0, 'red')
    for x, y in ((-1.2, -.6), (-.5, -1.3)): 
        with M.at(x, y, 24.25, rz=x): M.box(.9, .65, .55, 'stoneL', plane=.1)
    return piece(M, 'old_flag')


def old_iron():
    M = Model(228); rail(M, 3.42, 23.85, 1.05, 12, w=.085); lamproom_iron(M, 24.0, 1.78, 3.2, 8); M.ring(1.75, 27.25, .32, .2, 8, 'iron')
    return piece(M, 'old_iron')


def old_crates():
    """the panes, in straw"""
    M = Model(229)
    for x, y, z, a in ((-2.2, -5.7, 3.7, .2), (-3.7, -5.0, 3.7, -.3), (-2.9, -5.4, 4.75, .5)): box_(M, x, y, z, 1.25, .9, 1.0, a)
    for x, y, z in ((-2.0, -5.7, 4.25), (-3.8, -5.0, 4.25), (-2.9, -5.4, 5.3)): M.chunk(x, y, z, .5, .36, .18, '#d9b860', n=10)
    with M.at(-1.3, -6.0, 3.65, ry=.35, rz=.3): M.box(.1, 1.0, 1.15, '#8fc3cf', plane=.02)
    return piece(M, 'old_crates', (3.0, 3.5))


def old_roof(): M = Model(230); lamproom_cap(M, 27.2, 1.78, 16, BLUE_, 1.48, tall=1.12); return piece(M, 'old_roof')
def old_roof_far(): M = Model(231); M.turned([(23.9, 1.6), (27.2, 1.6)], 6, '#cfe0dc'); M.turned([(27.2, 2.6), (27.5, 2.6), (29.4, .3)], 8, BLUE_); return M.finish('f', shade=.3, wet=None, rise=(.95, 1.05))


HP = dict(x=7.0, y=2.0, z=3.4, rz=-.2)
def old_house(k):
    def f():
        M = Model(232 + k)
        with M.at(**HP):
            if k == 0: house(M, 4.4, 4.8, 2.7, 2.3, roof='#a04a30', door='#c0432f', roofed=False, foot=None)
            else:
                roof2(M, 4.4, 4.8, 2.7, 2.3, '#a04a30', sag=.24)
                with M.at(1.1, 1.2, 4.0, ry=-.06):
                    M.box(.85, .85, 3.2, 'stone', plane=.08)
                    with M.at(0, 0, 1.6): M.box(1.12, 1.12, .22, 'stoneD', plane=.06)
                    with M.at(0, 0, 1.9): M.turned([(-.2, .27), (.26, .21)], 6, '#a5553a')
                rod(M, (-1.7, -2.6, 0), (-1.7, -2.6, 1.0), .1, 'wood', n=4)
                with M.at(-.4, -2.95, .22): M.box(1.5, .5, .1, 'woodL', plane=.03); 
                for q in (-1, .2): 
                    with M.at(q, -2.95, -.05): M.box(.12, .4, .5, 'woodM', plane=0)
        return piece(M, 'old_house', (3.2, 4.0))
    return f


def old_house_far():
    M = Model(235)
    with M.at(**HP): M.box(4.4, 4.8, 5.4, LIME, plane=0); M.hull([(-2.6, -2.8, 2.5), (2.6, -2.8, 2.5), (-2.6, 2.8, 2.5), (2.6, 2.8, 2.5), (0, -2.8, 5.1), (0, 2.8, 5.0)], '#a04a30')
    return M.finish('f', shade=.3, wet=None, rise=(.95, 1.05))


def old_frame():
    M = Model(236)
    with M.at(-6.4, -2.6, 2.8, rz=.25):
        for s in (-1, 1):
            M.beam([(s * 1.75, 0, 0), (s * 1.35, 0, 4.4)], .24, 'wood', n=6, end=.2); rod(M, (s * 1.6, -.9, .1), (s * 1.42, 0, 2.6), .13, 'woodM', n=4); rod(M, (s * 1.6, .9, .1), (s * 1.42, 0, 2.6), .13, 'woodM', n=4)
        with M.at(0, 0, 4.35, ry=-.03): M.box(4.1, .5, .42, 'woodM', plane=.08)
        for s in (-1, 1): M.hull([(s * 0, -.75, 5.35), (0, .75, 5.35), (s * 2.3, -.95, 4.6), (s * 2.3, .95, 4.6), (0, -.75, 5.55), (0, .75, 5.55), (s * 2.35, -.95, 4.78), (s * 2.35, .95, 4.78)], SLATE)
    return piece(M, 'old_frame', (2.8, 3.4))


def bell(M, z, s=1.0, c='#cf9a3c', d='#a8772c', n=10):
    """hung at z, 2 high for s 1"""
    with M.at(0, 0, z, s=s):
        M.turned([(-1.8, .98), (-1.74, 1.14), (-1.52, 1.12), (-1.44, .98)], n, d); M.turned([(-1.46, .98), (-1.05, .74), (-.6, .6), (-.32, .5), (-.12, .24)], n, c); M.turned([(-.68, .66), (-.56, .63)], n, d)
        M.beam([(-.17, 0, -.16), (-.15, 0, .1), (.15, 0, .1), (.17, 0, -.16)], .085, d, n=4); M.chunk(0, 0, -1.86, .2, .2, .22, 'iron', n=10, sq=1)


def old_bell():
    M = Model(237)
    with M.at(-6.4, -2.6, 2.8, rz=.25): bell(M, 4.05, 1.05); rod(M, (0, 0, 2.05), (.12, -.1, .7), .06, 'rope', n=4)
    return piece(M, 'old_bell')


def old_oil(k):
    def f():
        M = Model(238 + k)
        for x, y, z in (((3.6, -4.4, 3.55), (4.6, -3.9, 3.55)), ((5.6, -4.4, 3.55), (4.1, -4.2, 4.5), (5.2, -4.2, 4.5), (4.6, -4.2, 5.45), (6.2, -3.2, 3.55)))[k]: cask(M, x, y, z, 1.22, '#8a5a34')
        if not k: 
            with M.at(3.2, -5.4, 3.3): M.turned([(-.3, .3), (.1, .34), (.3, .12), (.5, .12)], 7, '#b5693a')
        return piece(M, 'old_oil', (3.0, 3.5))
    return f


def old_garden():
    """cabbages behind a fence of driftwood, and one sunflower that thinks big"""
    M = Model(240)
    with M.at(3.3, -6.0, 3.0, rz=.35):
        for q in range(7): x = -2.2 + q * .72; M.beam([(x, -.9, -.2), (x + .05 * (-1) ** q, -.92, .8 + .18 * (q * 5 % 3))], .1, ('#a99c88', 'woodL')[q % 2], n=4)
        rod(M, (-2.3, -.86, .5), (2.2, -.86, .56), .07, '#a99c88', n=4)
        for q, c in enumerate(('#6f9a56', '#86a85e', '#6f9a56', '#86a85e')): M.chunk(-1.7 + q * .95, -.1, .2, .4, .4, .34, c, n=14, sq=.9); M.chunk(-1.7 + q * .95, -.1, .5, .22, .22, .2, '#b9cf8a', n=9)
        for x, h in ((-1.9, 1.9), (1.7, 2.7)):
            M.beam([(x, .9, 0), (x + .05, .88, h * .6), (x + .1, .75, h)], .08, GRASSD, n=4)
            with M.at(x + .1, .66, h, rx=1.2): M.turned([(-.06, .5), (.05, .56), (.09, .3)], 9, 'gold'); M.turned([(.05, .27), (.17, .22)], 8, 'dark')
            M.chunk(x + .3, .85, h * .5, .28, .2, .07, GRASS, n=8)
        for q in range(4): M.chunk(-.9 + q * .55, .75, .3, .24, .22, .26, ('red', '#d97a5a')[q % 2], n=10)
    return piece(M, 'old_garden', (3.0, 3.4))


def old_wren():
    """gold, tail up, and it does turn round"""
    M = Model(241); rod(M, (0, 0, 29.3), (0, 0, 31.0), .09, 'iron', n=5)
    for a in (0, 1.571):
        with M.at(0, 0, 30.2, rz=a + .4): M.box(1.9, .1, .1, 'iron', plane=0)
    P = lambda L, t, c='gold': poly(M, [(x * 1.25, z * 1.25 + 31.55) for x, z in L], -t, t, c, plane=.05)
    P([(-.5, 0), (-.3, -.32), (.12, -.42), (.5, -.24), (.62, .12), (.4, .38), (0, .32)], .2); P([(-.3, .04), (-.46, -.12), (-.95, .52), (-.74, .7)], .1); P([(.3, .24), (.45, .56), (.78, .54), (.88, .24), (.6, .0)], .19); P([(.84, .42), (1.18, .32), (.84, .24)], .08, 'ochre')
    poly(M, [(-.42, 31.75), (.2, 31.8), (.34, 31.55), (-.15, 31.42)], -.3, .3, 'ochre')
    return piece(M, 'old_wren')


# ------------------------------------------------------------------ the floating market: seven boats, seven trades, seven ways to keep the sun off. x outward, the bow +y
PURP, COPPER, BASKET = '#7a5a86', '#b06a3c', '#b98a4e'


def stallboat(M, c, stripe='cream', low='#6a3a2c', L=7.8, b=1.75, free=.92):
    H = Hull(L, b, free, .6, bow=.7, stern=.45, full=.5, taper=.14, deck=.5); H.build(M, top=c, mid=c, low=low, stripe=stripe, N=9, D=3, ribs=False, lap=0); return H


def awning(M, z0, z1, y0, y1, c, d='cream', x0=-1.7, x1=1.95, sagz=.38, n=6, drop=.42, wave=0):
    """striped, sagging, with a deep fringe on the side of the customers"""
    sail(M, (x0, y0, z0), (x0, y1, z0 + wave), (x1, y1, z1 + wave), (x1, y0, z1), (0, 0, -sagz), 2, n, lambda i, j: d if j % 2 else c, edge=0, t=.04)
    for j in range(n):
        a, b = y0 + (y1 - y0) * j / n, y0 + (y1 - y0) * (j + 1) / n; za, zb = z1 + wave * j / n - .03, z1 + wave * (j + 1) / n - .03
        M.hull([(x1 + o, y, z) for o in (-.03, .05) for y, z in ((a, za), (b, zb), (a + .06, za - drop * .6), (b - .06, zb - drop * .6), ((a + b) / 2, (za + zb) / 2 - drop))], d if j % 2 else c)


def poles(M, L, c='woodM', w=.1):
    for x, y, z in L: M.beam([(x, y, .5), (x, y, z)], w, c, n=5)


def counter(M, y0, y1, x=.95, z=1.3, c='woodL', w=.95):
    with M.at(x, (y0 + y1) / 2, z): M.box(w, y1 - y0, .13, c, plane=.04)
    with M.at(x, (y0 + y1) / 2, z - .42): M.box(w * .8, (y1 - y0) * .95, .74, 'wood', plane=0)


def heap(M, x, y, z, c, r=.42, n=5, s=.17, basket=BASKET):
    M.turned([(-.14, r * .72), (.12, r), (.17, r * .92)], 8, basket) if False else None
    with M.at(x, y, z):
        M.turned([(0, r * .74), (.24, r), (.3, r * .9)], 8, basket)
        for k in range(n): a = TAU * k / n; M.chunk(r * .52 * math.cos(a), r * .52 * math.sin(a), .33, s, s, s, c, n=9, sq=1)
        M.chunk(0, 0, .33 + s * .95, s, s, s, c, n=9, sq=1)


def fish(M, x, y, z, l, c='#7f9aa8', b='#dfe0d2', rx=0, ry=0, rz=0):
    """head to +x"""
    with M.at(x, y, z, rx=rx, ry=ry, rz=rz, s=l):
        R = [[(X, w * math.cos(TAU * (j + .5) / 6), h * math.sin(TAU * (j + .5) / 6)) for j in range(6)] for X, w, h in ((-.36, .02, .04), (-.12, .1, .16), (.16, .13, .2), (.38, .08, .13), (.5, .02, .04))]
        M.loft(R, lambda i, j: b if j in (3, 4) else c); M.hull([(-.32, -.02, 0), (-.32, .02, 0), (-.56, -.02, .2), (-.56, .02, .2), (-.48, 0, 0)], c); M.hull([(-.32, -.02, 0), (-.32, .02, 0), (-.56, -.02, -.2), (-.56, .02, -.2), (-.48, 0, 0)], c)
        for s in (-1, 1): M.chunk(.34, s * .085, .05, .03, .025, .035, 'ink', n=6, sq=1)
        M.hull([(-.06, 0, .15), (.18, 0, .19), (-.1, 0, .3), (.02, .02, .2), (.02, -.02, .2)], c, .85)


def seller(M, y=.0, x=-.35, **o): sailor(M, x, y, .52, rz=-math.pi / 2 + o.pop('turn', 0), stand=True, arms=o.pop('arms', lambda q: (q * .3, .52, .26)), **o)


def m_fish():
    M = Model(251); stallboat(M, '#3f6f86'); poles(M, [(-1.5, -2.2, 3.5), (-1.5, 2.2, 3.5), (1.5, -2.2, 3.05), (1.5, 2.2, 3.05)])
    awning(M, 3.6, 3.05, -2.5, 2.5, '#3a6a94'); counter(M, -1.9, 1.7)
    for k, y in enumerate((-1.45, -.75, -.05, .65)): fish(M, .98, y, 1.5, .95, ('#7f9aa8', '#b5705c')[k == 2], rz=.1 * (-1) ** k, rx=1.45)
    fish(M, 1.5, 3.15, 2.5, 2.1, '#6f8f9f', ry=math.pi / 2 + .1, rz=.3); rod(M, (.2, 3.0, .8), (1.6, 3.2, 3.9), .11, 'woodM', n=5)      # the one that did not get away
    heap(M, -.9, -2.2, .55, '#c9d3d2', n=5); seller(M, .2, coat='teal', hat='straw', beard='#c9c0b0'); cat(M, .9, 2.3, .95, rz=-1.0, s=1.15)
    return stallfin(M)


def m_fruit():
    M = Model(252); stallboat(M, '#7c8a48', low='#5a3a2c')
    M.beam([(-.3, .1, .5), (-.18, .1, 3.0), (.05, .1, 4.6)], .13, 'woodM', n=6)
    with M.at(.05, .1, 4.45, ry=.13):       # a parasol as big as the boat
        for k in range(10):
            P = [[(r * math.cos(TAU * (k + q) / 10), r * math.sin(TAU * (k + q) / 10) * 1.12, z + o) for q, o in ((0, 0), (1, 0), (1, -.07), (0, -.07))] for r, z in ((.05, .45), (1.4, .12), (2.65, -.72))]
            M.loft(P, 'ochre' if k % 2 else 'cream')
        M.chunk(0, 0, .52, .14, .14, .2, 'red', n=8, sq=1)
    counter(M, -2.2, 2.2, w=1.05)
    for y, c in ((-1.75, '#d9742f'), (-.85, 'red'), (.05, '#8fa04a'), (.95, '#d9742f'), (1.8, '#8a4a6a')): heap(M, 1.0, y, 1.36, c)
    for y in (-2.6, 2.9): heap(M, -.6, y, .55, '#c9a040' if y < 0 else '#8fa04a', r=.55, s=.23)
    seller(M, -.8, coat='#a8452f', hat='scarf', hatc='#e0b050')
    return stallfin(M)


def m_cloth():
    M = Model(253); stallboat(M, '#8a4a3a', 'ochre')
    # hoops with a cloth over them, and rolls that stand like organ pipes
    n = 7; W = [(1.75 * math.cos(math.pi * q / n), .72 + 2.75 * math.sin(math.pi * q / n) ** .8) for q in range(n + 1)]
    for s, e in ((0, 1),):
        for i in range(4):
            y0, y1 = -2.3 + i * .95, -2.3 + (i + 1) * .95
            M.loft([[(x * o, y, .5 + (z - .5) * o) for y, o in ((y0, 1), (y1, 1), (y1, .965), (y0, .965))] for x, z in W[1:] ], 'teal' if i % 2 else 'cream')
    for y in (-2.3, 1.5): M.beam([(x, y, z) for x, z in W], .09, 'woodM', n=4)
    for k, (c, h) in enumerate((('red', 1.9), ('ochre', 2.3), ('navy', 1.7), (PURP, 2.15), ('teal', 1.8))):
        with M.at(.1 + .38 * (k % 2), 1.95 + .36 * k, .5, ry=.06 * (-1) ** k, rx=.05): M.turned([(0, .24), (h, .24)], 7, c); M.turned([(h - .02, .1), (h + .12, .1)], 5, 'woodL')
    counter(M, -1.9, 1.2)
    for k, c in enumerate(('red', 'cream', PURP, 'ochre')):
        with M.at(.95, -1.5 + k * .78, 1.48 + .06 * (k % 2)): M.box(.75, .66, .26 + .12 * (k % 2), c, plane=.08)
    M.loft([[(1.3 + o, y, z) for y, o in ((-1.05, 0), (-.35, 0), (-.35, .07), (-1.05, .07))] for z, _ in ((1.42, 0), (.95, 0), (.5, 0))], 'red')
    seller(M, -.4, coat=PURP, hat='scarf', hatc='red')
    return stallfin(M)


def m_baker():
    M = Model(254); stallboat(M, '#a9603a', low='#5f3527')
    with M.at(-.45, 1.35, .5):              # a hut with an oven in it; the chimney is the tallest thing aboard
        M.box(2.0, 2.4, 3.2, '#c9a070', plane=.06)
        with M.at(0, 0, 1.55, rz=0): roof2(M, 2.0, 2.4, 0, 1.0, TILE, over=.28, sag=.1, k=3)
        with M.at(-.45, .5, 2.4, ry=.08): M.box(.62, .62, 2.6, '#9a5a42', plane=.06); 
        with M.at(-.36, .5, 3.7, ry=.08): M.box(.84, .84, .22, 'stoneD', plane=.05)
        with M.at(1.0, 0, .35, rz=math.pi / 2): window(M, 1.0, .95, '#9a5a42', '#f09a4a', out=.16, t=.2)
    poles(M, [(1.55, -2.5, 2.7), (-1.4, -2.5, 3.2)]); awning(M, 3.2, 2.7, -2.7, .1, TILE, '#ead7ac', n=4)
    counter(M, -2.4, -.1)
    for y, a in ((-2.0, .3), (-1.45, -.2), (-.9, .2), (-.4, .1)): M.chunk(.95, y, 1.52, .36, .2, .18, '#c98a44', n=12, sq=.9)
    M.chunk(.8, -1.2, 1.8, .34, .2, .17, '#b97a38', n=12, sq=.9)
    with M.at(1.9, -2.7, 2.2, rx=0, rz=1.571):         # his sign: a pretzel nobody can miss
        M.beam([(.62 * math.sin(t) * (1 + .25 * math.cos(2 * t)), 0, .1 + .5 * math.cos(t) - .22 * abs(math.sin(2 * t))) for t in [TAU * i / 12 for i in range(13)]], .12, '#b0702f', n=5); M.beam([(-.4, -.04, -.35), (.0, -.06, .0), (.4, -.04, -.35)], .1, '#b0702f', n=4)
    rod(M, (1.5, -2.55, 2.75), (2.0, -2.75, 2.95), .07, 'woodM', n=4)
    seller(M, -1.3, coat='cream', hat='cap', hatc='cream', hair='#a85a30')
    return stallfin(M)


def m_pots():
    M = Model(255); stallboat(M, '#5a5560', COPPER)
    poles(M, [(-1.4, -2.3, 3.9), (-1.4, 2.3, 3.9), (1.45, -2.3, 3.0), (1.45, 2.3, 3.0)]); awning(M, 4.0, 3.0, -2.5, 2.5, PURP, n=5, wave=.3)
    rod(M, (1.42, -2.5, 2.62), (1.42, 2.5, 2.72), .07, 'woodM', n=4)
    for y, r in ((-1.8, .34), (-.95, .44), (0, .3), (.9, .46), (1.75, .34)):        # pans in a row
        with M.at(1.45, y, 2.6 - r * 1.5): 
            rod(M, (0, 0, r * .8), (0, 0, r * 1.5), .05, 'iron', n=4)
            with M.at(ry=math.pi / 2): M.turned([(-.05, r), (.1, r), (.12, r * .7)], 9, COPPER if r < .4 else 'iron')
    counter(M, -1.9, 1.9, z=1.1)
    for y, s in ((-1.4, 1.0), (-.3, 1.25), (.9, .95)):
        with M.at(.95, y, 1.17, s=s): M.turned([(0, .22), (.1, .34), (.3, .32), (.42, .18), (.46, .2)], 8, COPPER); M.chunk(0, 0, .52, .07, .07, .08, 'dark', n=6); M.beam([(0, .28, .2), (0, .5, .3), (0, .58, .45)], .06, COPPER, n=4); M.beam([(0, -.16, .4), (0, 0, .78), (0, .16, .4)], .04, 'iron', n=4)
    with M.at(-.5, 2.9, .55): M.turned([(0, .4), (.15, .62), (.55, .66), (.75, .56), (.8, .62)], 9, 'iron')
    seller(M, .3, coat='#6a4a3a', hat='cap', hatc='#3a3d45', beard='#3a2f28')
    return stallfin(M)


def m_birds():
    """flowers and birds, under a roof of leaves"""
    M = Model(256); stallboat(M, '#b98a45', low='#6a4a2c')
    poles(M, [(-1.3, -1.9, 3.3), (-1.3, 1.9, 3.3), (1.3, -1.9, 3.3), (1.3, 1.9, 3.3)])
    for a, b in (((-1.3, -2.1, 3.3), (-1.3, 2.1, 3.3)), ((1.3, -2.1, 3.3), (1.3, 2.1, 3.3)), ((-1.5, -1.9, 3.3), (1.5, -1.9, 3.3)), ((-1.5, 1.9, 3.3), (1.5, 1.9, 3.3))): rod(M, a, b, .09, 'woodM', n=4)
    for x, y, s in ((-.9, -1.4, 1.0), (.3, -.7, 1.15), (-.7, .4, 1.1), (.8, 1.2, 1.05), (-.8, 1.7, .85), (1.1, -1.7, .8)): M.chunk(x, y, 3.55, s, s, .5, GRASS if s > 1 else GRASSD, n=14, sq=.8)
    for x, y, c in ((1.5, -1.0, 'red'), (1.75, .2, '#d98aa0'), (1.6, 1.5, 'red'), (.2, -1.9, '#d98aa0'), (1.2, .7, 'cream'), (.6, -.4, 'red')): M.chunk(x, y, 3.65, .26, .26, .22, c, n=9)
    for y, h, c in ((-1.0, 2.3, 'gold'), (.95, 2.15, 'red')):       # cages
        with M.at(1.25, y, h): 
            M.turned([(-.45, .42), (-.36, .42)], 8, 'woodL')
            for k in range(6): a = TAU * k / 6; M.beam([(.38 * math.cos(a), .38 * math.sin(a), -.4), (.38 * math.cos(a), .38 * math.sin(a), .2), (0, 0, .55)], .035, 'iron', n=3)
            M.chunk(0, 0, -.12, .14, .2, .16, c, n=9, sq=1); M.chunk(0, .13, .08, .11, .11, .11, c, n=8, sq=1); rod(M, (0, 0, .5), (0, 0, 1.0), .04, 'iron', n=3)
    counter(M, -1.9, 1.9, z=1.1)
    for k, y in enumerate((-1.55, -.8, -.05, .7, 1.45)):
        M.turned([(1.16, .2), (1.5, .27)], 7, '#a5553a', turn=0) if False else None
        with M.at(1.0, y, 1.16): M.turned([(0, .2), (.32, .28)], 7, '#a5553a'); M.chunk(0, 0, .5, .32, .32, .26, GRASS, n=10); M.chunk(.12, .05, .7, .17, .17, .15, ('red', '#d98aa0', 'cream', PURP, 'gold')[k], n=8)
    with M.at(.1, 3.15, 1.0): M.chunk(0, 0, .4, .3, .34, .36, 'red', n=14, sq=1); M.chunk(.06, .1, .88, .22, .24, .22, 'red', n=12, sq=1); M.hull([(.2, .22, .95), (.2, .1, .95), (.45, .2, .8), (.22, .16, .72)], 'ink'); M.beam([(0, -.2, .3), (-.05, -.5, -.3)], .11, 'blue', n=4, end=.05)
    seller(M, .0, coat='#4f7a4c', hat='straw')
    return stallfin(M)


def m_lamps():
    M = Model(257); stallboat(M, '#4a4f6a', 'gold', low='#3a2f38')
    M.beam([(-.6, .6, .5), (-.6, .6, 4.0), (-.45, .6, 5.6)], .14, 'woodM', n=6)
    poles(M, [(-1.4, -2.2, 3.3), (1.45, -2.2, 2.9)]); awning(M, 3.4, 2.9, -2.4, .4, 'navy', '#d9b85c', n=4)
    for z, l in ((5.0, 1.1), (3.9, 1.6)):           # a tree of lanterns
        for s in (-1, 1): rod(M, (-.5, .6, z), (-.5 + .25 * s, .6 + s * l, z + .1), .07, 'woodM', n=4); lantern(M, -.5 + .25 * s, .6 + s * l, z - .38, 1.9 if z > 4.5 else 2.2, '#ffd98a' if s > 0 else '#f3a45c')
    lantern(M, -.45, .6, 6.0, 2.6)
    counter(M, -2.1, 1.9)
    for y, s, c in ((-1.7, 1.7, '#ffd98a'), (-.9, 2.2, '#9fd8c0'), (0, 1.7, '#f3a45c'), (.9, 2.3, '#ffd98a'), (1.6, 1.6, '#f3a45c')): lantern(M, .98, y, 1.36 + .2 * s, s, c)
    seller(M, -.9, coat='#7a4f86', hat='hood', hatc='#4a3a5a', hair='#cfc6b6')
    return stallfin(M)


def stallfin(M): return M.finish('stall', shade=.55, reach=.9, rays=56, wet=(-.02, .22), rise=(.9, 1.1))


def m_raft(k):
    """between two boats: a raft and a plank, with what there was no room for"""
    def f():
        M = Model(260 + k)
        for q in range(-2, 3): M.beam([(-1.75, q * .56, .06), (1.75 + .15 * (q % 2), q * .56, .06)], .29, ('wood', 'woodM')[q % 2], n=6)
        for x in (-1.1, 1.1): 
            with M.at(x, 0, .38): M.box(.22, 2.9, .12, 'dark', plane=.03)
        with M.at(2.75, .1, .62, ry=-.08, rz=.05): M.box(3.5, .8, .13, 'woodL', plane=.04)
        if k == 0: box_(M, .2, .3, .95, 1.1, 1.1, .95, .3); box_(M, .1, .35, 1.75, .8, .8, .65, -.2, c='#c9a070')
        else: cask(M, .3, -.35, .95, 1.15); cask(M, -.6, .5, .95, 1.05); M.chunk(.55, .65, .7, .45, .4, .32, '#cbb68c', n=12)
        return stallfin(M)
    return f


def m_middle():
    """a round deck, a mast from some old ship, and the man who says where everybody lies"""
    M = Model(263)
    for q in range(-5, 6): 
        l = math.sqrt(max(0, 27 - q * q * .92))
        with M.at(.06 * (q % 3), q * .92, .12 + .02 * (q % 2)): M.box(l * 2, .88, .34, ('wood', 'woodL', 'woodM')[q % 3], plane=.06)
    M.beam([(0, 0, 0), (.08, 0, 6), (0, 0, 13.2)], .32, 'wood', n=8, end=.17)
    for z in (1.1, 4.6, 9.4): M.turned([(z, .37 - .012 * z), (z + .3, .37 - .012 * z)], 8, 'rope')
    M.chunk(0, 0, 13.45, .4, .4, .42, 'gold', n=16, sq=1)
    for k, c in enumerate(('red', 'ochre', 'teal', PURP, '#7c8a48')): pennant(M, .02, -.12, 12.4 - k * 1.3, 2.5 - .18 * k, .95, c, split=k % 2 == 0)
    for i in range(7):
        a = TAU * (i + .5) / 7; c, s = math.cos(a), math.sin(a); M.beam([(0, 0, 11), (c * 5, s * 5, 5.6), (c * 10.4, s * 10.4, 3.6)], .055, 'rope', n=3)
        for t, col in ((.3, 'red'), (.55, 'cream'), (.8, 'ochre')):     # small flags on every rope
            u = t * 2; p = Vector((0, 0, 11)).lerp(Vector((c * 5, s * 5, 5.6)), u) if u < 1 else Vector((c * 5, s * 5, 5.6)).lerp(Vector((c * 10.4, s * 10.4, 3.6)), u - 1); d = Vector((c, s, -.4)) * .34
            M.hull([p - d + Vector((0, 0, .0)), p + d - Vector((0, 0, .3)), p + Vector((0, 0, -.95)), p - d + Vector((-s * .04, c * .04, 0)), p + d + Vector((-s * .04, c * .04, -.3)), p + Vector((-s * .04, c * .04, -.95))], col)
    with M.at(1.5, -1.9, .3): M.box(1.1, .9, .75, 'woodM', plane=.07)
    sailor(M, 1.5, -1.9, .68, rz=math.pi - .4, coat='redD', hat='tricorn', hatc='navy', beard='#d9d2c4', stand=True, s=1.2, arms=lambda q: (q * .42, .3, .92 if q > 0 else .2))
    with M.at(-2.1, -1.6, .3): M.turned([(0, .75), (.75, .75), (.85, .95), (.95, .95)], 9, 'wood')         # a table, and two who have nowhere to be
    sailor(M, -3.2, -1.9, .85, rz=-1.3, coat='#5b7f63', hat='scarf', hatc='#8a4a6a'); cask(M, -3.2, -1.9, .72, .85); sailor(M, -1.4, -2.9, .85, rz=.5, coat='#5a6a86', hat='straw'); cask(M, -1.4, -2.9, .72, .85)
    with M.at(-2.1, -1.6, 1.27): M.turned([(0, .14), (.26, .16)], 7, 'stoneL')
    hen(M, 2.9, .6, .3, rz=2.2, s=1.5, c='#c9793f'); hen(M, 3.5, -.6, .3, rz=.8, s=1.4)
    return stallfin(M)


STALLC = (('#3f6f86', '#3a6a94'), ('#7c8a48', 'ochre'), ('#8a4a3a', 'teal'), ('#a9603a', TILE), ('#5a5560', PURP), ('#b98a45', GRASS), ('#4a4f6a', 'navy'))
def market_far():
    M = Model(264)
    for i, (h, c) in enumerate(STALLC):
        with M.at(rz=-TAU * i / 7), M.at(12, 0, 0):
            M.loft([[(w * x * 1.75, y, z) for x, z in ((-1, s), (-.7, -.3), (.7, -.3), (1, s))] for y, w, s in ((3.9, .1, 1.6), (2.4, .8, 1.15), (-.5, 1, .95), (-3.9, .8, 1.35))], lambda a, j, h=h: 'wood' if j == 3 else h)
            if i == 1: M.turned([(3.6, 2.7), (4.8, .1)], 7, c); rod(M, (0, 0, .8), (0, 0, 4), .15, 'woodM', n=4)
            elif i == 2: M.loft([[(1.7 * math.cos(math.pi * q / 4), y, .8 + 2.5 * math.sin(math.pi * q / 4)) for q in range(5)] for y in (-2.3, 1.5)], c)
            elif i == 3: M.hull([(x, y, z) for x in (-1.6, .7) for y in (0, 2.8) for z in (.8, 3)], '#c9a070'); M.hull([(-1.8, -.1, 2.9), (.9, -.1, 2.9), (-1.8, 2.9, 2.9), (.9, 2.9, 2.9), (-.45, -.1, 4.1), (-.45, 2.9, 4.1)], c)
            else:
                M.hull([(-1.7, -2.5, 3.6), (-1.7, 2.4, 3.6), (1.95, 2.4, 3.05), (1.95, -2.5, 3.05), (-1.7, -2.5, 3.4), (-1.7, 2.4, 3.4), (1.95, 2.4, 2.7), (1.95, -2.5, 2.7)], c)
                for y in (-2.2, 2.2): rod(M, (1.4, y, .8), (1.4, y, 3), .12, 'woodM', n=4); rod(M, (-1.4, y, .8), (-1.4, y, 3.4), .12, 'woodM', n=4)
                M.hull([(x, y, z) for x in (.5, 1.4) for y in (-1.9, 1.9) for z in (.8, 1.5)], 'woodL')
    M.turned([(-.1, 5.2), (.3, 5.0)], 9, 'wood'); M.beam([(0, 0, 0), (0, 0, 13.4)], .3, 'wood', n=5, end=.16); M.chunk(0, 0, 13.5, .45, .45, .45, 'gold', n=8, sq=1)
    for k, c in enumerate(('red', 'ochre', 'teal', PURP, '#7c8a48')): z = 12.4 - k * 1.3; M.hull([(o, y, z + q) for o in (-.03, .03) for y, q in ((-.1, .45), (-.1, -.45), (-2.4, -.1))], c)
    return M.finish('market_far', shade=.45, reach=1.5, rays=48, wet=(0, .3), rise=(.9, 1.1))


# ------------------------------------------------------------------ the witch's raft. The brew lies at 1.32, .85 across
def raft():
    M = Model(270); r = M.rnd
    for i in range(-3, 4):
        x = i * .66; a, b = 2.2 + r.uniform(-.1, .45), 2.2 + r.uniform(-.1, .4); w = .35 + .04 * (i % 2)
        M.beam([(x, -a, 0), (x + .03, 0, .02), (x, b, 0)], w, ('#6f523a', '#7d5e42', '#644a35')[i % 3], n=7)
        for y in (-a - .01, b + .01): 
            with M.at(x, y, 0, rx=math.pi / 2): M.turned([(-.03, w * .8), (.03, w * .8)], 7, '#c29a68')
    for y in (-1.6, 1.6): M.beam([(-2.45, y, .4), (0, y + .06, .42), (2.5, y - .04, .4)], .16, 'dark', n=6)
    for y in (-1.6, 1.6):
        for x in (-1.95, 1.95): 
            for o in (-.1, .1): 
                with M.at(x + o, y, .38): M.box(.13, .46, .46, 'rope', plane=.05)
    # a hearth of stones, coals, and a pot that was made for a much bigger witch
    for k in range(7): a = TAU * k / 7; M.chunk(.92 * math.cos(a), .92 * math.sin(a), .42, .3, .26, .2, 'stoneD' if k % 2 else 'stone', n=10)
    for k in range(5): a = TAU * (k + .4) / 5; M.chunk(.45 * math.cos(a), .45 * math.sin(a), .4, .24, .22, .16, ('#f2843a', '#ffb050')[k % 2], n=8, k=1.25)
    P = [(.52, .4), (.62, .78), (.86, 1.1), (1.08, 1.16), (1.24, 1.0), (1.3, 1.02), (1.36, 1.2), (1.46, 1.2), (1.48, 1.0), (1.26, .93)]; n = 11
    def dent(a): return 1 - .13 * math.exp(-((a - 4.2) / .42) ** 2)
    M.loft([[(q * dent(TAU * j / n) * math.cos(TAU * j / n), q * dent(TAU * j / n) * math.sin(TAU * j / n), z) for j in range(n)] for z, q in P], lambda i, j: '#4a4d57' if i in (5, 6, 7) else '#3a3c45')
    for k in range(3): a = TAU * k / 3 + .5; M.beam([(.8 * math.cos(a), .8 * math.sin(a), .75), (1.0 * math.cos(a), 1.0 * math.sin(a), .3)], .13, '#3a3c45', n=5, end=.1)
    for s in (-1, 1): M.beam([(s * 1.02, -.28, 1.24), (s * 1.42, -.26, 1.2), (s * 1.42, .26, 1.2), (s * 1.02, .28, 1.24)], .07, 'iron', n=4)
    # candles: they have been burning on that corner for years
    for x, y, h, q in ((1.75, -1.35, .75, .2), (2.05, -.9, .45, .17), (-1.95, 1.5, .55, .19), (-1.6, 1.8, .3, .17)):
        M.turned([(.38, q * 1.7), (.46, q * 1.15), (.42 + h, q), (.46 + h, q * .7)], 7, 'bone', turn=0) if False else None
        with M.at(x, y, 0): M.turned([(.34, q * 1.75), (.46, q * 1.1), (.46 + h, q), (.5 + h, q * .6)], 7, 'bone'); M.turned([(.5 + h, .05), (.6 + h, .1), (.86 + h, .015)], 5, '#ffc25e', 1.35)
    # the witch: on a stool on a book on a box, so that she can reach
    with M.at(-1.62, -.2, 0):
        with M.at(0, 0, .62): M.box(.8, .7, .5, 'woodM', plane=.05)
        with M.at(.02, .03, .95, rz=.25): M.box(.6, .5, .16, 'redD', plane=.03)
        sailor(M, 0, 0, 1.06, rz=-math.pi / 2, s=.82, fine=False, coat='#5f4270', hat='none', hair='#c9c4b4', skin='#a9b483', legs='#3a3346', arms=lambda q: (q * .2, .55, .52))
        with M.at(.03, 0, 1.06 + 1.42 * .82 * 1.2 * .86, rz=-math.pi / 2):      # the hat, larger than she is
            M.turned([(-.03, .56), (.02, .62), (.07, .6)], 9, '#463354'); M.loft([[(dx + q * math.cos(TAU * j / 8), dy + q * math.sin(TAU * j / 8), z) for j in range(8)] for z, q, dx, dy in ((.04, .36, 0, 0), (.36, .27, .02, -.02), (.66, .18, .08, -.08), (.86, .1, .24, -.16), (.84, .02, .44, -.2))], '#523c62'); M.turned([(.06, .375), (.17, .345)], 8, '#b5793a')
    M.beam([(-1.0, -.2, 1.62), (-.2, -.1, 1.95), (.42, .05, 1.2)], .07, 'woodL', n=5)
    # a broom for a mast; a lamp of glow worms on it; and the cat who does the steering
    M.beam([(-1.9, 1.35, .3), (-1.86, 1.35, 1.9), (-1.7, 1.3, 3.3)], .085, 'wood', n=5)
    with M.at(-1.69, 1.3, 3.25, ry=.1): M.turned([(-.05, .12), (.15, .16), (.75, .36), (.8, .2)], 8, '#b9924e'); M.turned([(.08, .17), (.18, .19)], 8, 'red')
    rod(M, (-1.8, 1.32, 2.75), (-1.15, 1.05, 2.8), .05, 'woodM', n=4); lantern(M, -1.12, 1.04, 2.36, 1.5, '#b8f0a0')
    cat(M, 1.75, 1.6, .5, rz=2.6, s=1.15, c='#38343e', belly='#4a4552', eye='#d9e07a')
    with M.at(1.1, 1.7, .36): M.turned([(0, .2), (.3, .22), (.42, .12), (.5, .13)], 7, 'glass'); 

    return M.finish('raft', shade=.55, reach=.8, rays=80, wet=(-.05, .2), rise=(.88, 1.1))


OL = {'rock': old_rock, 'ruin': old_ruin, 'gulls': old_gulls, 'stones a': stones(0), 'stones b': stones(1), 'foot': old_foot, 'wall a': course(3.4, 7.2, 'w'), 'wall b': course(7.2, 11.4, 'w'), 'wall c': course(11.4, 15.4, 'w'),
      'scaffold a': old_scaffold(0), 'scaffold b': old_scaffold(1), 'stair': old_stair, 'tower': old_tower, 'flag': old_flag, 'iron': old_iron, 'crates': old_crates, 'cap': old_roof, 'house': old_house(0), 'roof': old_house(1),
      'frame': old_frame, 'bell': old_bell, 'oil a': old_oil(0), 'oil b': old_oil(1), 'garden': old_garden, 'wren': old_wren}
MODELS = {'lighthouse': ('ship', lighthouse, 0), **{'old ' + k: ('ship' if k == 'ruin' else 'prop', f, 0) for k, f in OL.items()},
          **{'market ' + k: ('ship' if k == 'middle' else 'prop', f, 0) for k, f in dict(fish=m_fish, fruit=m_fruit, cloth=m_cloth, baker=m_baker, pots=m_pots, birds=m_birds, lamps=m_lamps, middle=m_middle).items()},
          'market raft a': ('prop', m_raft(0), 0), 'market raft b': ('prop', m_raft(1), 0), 'market far': ('prop', market_far, 0), 'cauldron raft': ('prop', raft, 0)}
FARS = {'lighthouse': lighthouse_far, 'old rock': old_rock_far, 'old tower': old_tower_far, 'old cap': old_roof_far, 'old roof': old_house_far}
LEVELS = {k: None for k in MODELS}
LEVELS.update({'lighthouse': (-.6, 0, .6), 'old rock': (-.6, 0, .6), 'cauldron raft': (-.3, 0, .3), **{'market ' + k: (-.3, 0, .3) for k in ('fish', 'fruit', 'cloth', 'baker', 'pots', 'birds', 'lamps')}})
