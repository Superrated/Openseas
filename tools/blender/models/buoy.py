"""A bell buoy, the first model made in Blender. Fits the 'buoy' slot of js/core/meshy.js.
    python3 tools/blender/models/buoy.py out.glb [red|green] [picture.png]
The game's own blinking lamp sits at 2.72 m, inside the lantern on top."""
import sys, math, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent.parent))
from kit import *


def gull(M):
    B = [(-.31, .03, .02), (-.15, .09, .01), (.02, .125, 0), (.15, .1, .02), (.22, .05, .07)]
    M.loft([[(x, w * math.cos(TAU * j / 6), z + .15 + w * .92 * math.sin(TAU * j / 6)) for j in range(6)] for x, w, z in B], 'cream')
    M.loft([[(x, w * math.cos(TAU * j / 6), z + w * math.sin(TAU * j / 6)) for j in range(6)] for x, w, z in [(.1, .055, .33), (.16, .085, .36), (.24, .08, .37), (.29, .04, .36)]], 'white', 1.05)
    M.beam([(.17, 0, .2), (.18, 0, .33)], .065, 'white', n=6)
    M.beam([(.28, 0, .355), (.4, 0, .335)], .03, 'gold', end=.008)
    for s in (-1, 1):
        # a folded wing: deep at the shoulder, a dark tip that crosses the tail
        W = [(.13, .1, .03, .17), (.02, .135, .075, .175), (-.14, .115, .06, .175), (-.28, .055, .03, .165)]
        M.loft([[(x, s * (y - .03), z + h), (x, s * (y + .015), z + h * .5), (x, s * (y + .01), z - h), (x, s * (y - .04), z - h * .8)] for x, y, h, z in W], 'stoneL', 1.1)
        M.loft([[(x, s * (y - .02), z + h), (x, s * (y + .015), z), (x, s * (y - .02), z - h)] for x, y, h, z in [(-.27, .055, .03, .168), (-.42, .015, .008, .16)]], 'ink')
        with M.at(.245, s * .068, .385):
            M.box(.025, .02, .025, 'ink', plane=0)
        M.beam([(.0, s * .05, .06), (.01, s * .05, -.12)], .016, 'ochre', n=3)


def buoy(col='red', lift=0):
    M = Model(10)
    M.M = Matrix.Translation((0, 0, lift))
    main, deep = ('red', 'redD') if col == 'red' else ('buoyG', '#235f42')
    N = 10
    # the float: a dark foot, a weed line, painted staves with one that was replaced
    M.turned([(-.95, .24), (-.62, .7)], N, 'wet')
    M.turned([(-.62, .7), (-.14, 1.0), (-.02, 1.035)], N, deep)
    M.turned([(-.02, 1.05), (.1, 1.065)], N, 'moss', .8)
    M.turned([(.08, 1.03), (.16, 1.06), (.2, 1.13), (.42, 1.11), (.47, 1.03)], N, lambda i, j: 'whiteD' if j in (3, 8) else 'white')
    M.turned([(.45, .99), (.56, .9), (.8, .66), (.86, .6)], N, lambda i, j: 'woodL' if j == 7 and i == 1 else main)
    # iron straps over the seams
    for j in range(0, N, 2):
        with M.at(rz=TAU * j / N):
            M.beam([(1.0, 0, .47), (.92, 0, .585), (.66, 0, .83)], .045, 'iron', up=(0, 1, 0))
    # nails in the new stave
    with M.at(rz=TAU * 7.5 / N):
        for x, z in ((.84, .605), (.68, .765)):
            for y in (-.16, .16):
                with M.at(x, y, z, ry=.8):
                    M.box(.05, .05, .05, 'iron', plane=0)
    # eyes in the band with a grab line slung between them
    E = 5
    for k in range(E):
        a = TAU * (k + .25) / E
        with M.at(rz=a):
            with M.at(1.13, 0, .33):
                M.box(.13, .15, .17, 'iron', plane=.03)
        L = []
        for q in range(5):
            t = q / 4
            b = a + TAU * t / E
            r = 1.17 + .012 * math.sin(math.pi * t)
            L.append((r * math.cos(b), r * math.sin(b), .33 - .2 * math.sin(math.pi * t)))
        M.beam(L, .032, 'rope')
    # weed and barnacles where the water works
    for k in range(9):
        a = M.rnd.uniform(0, TAU)
        with M.at(rz=a):
            l = M.rnd.uniform(.16, .34)
            M.beam([(1.05, 0, .07), (1.05, .03, .07 - l * .5), (.97, -.02, .05 - l)], .06, 'moss', M.rnd.uniform(.6, .95), n=3, end=.015)
    for k in range(7):
        a = 2.2 + M.rnd.uniform(-.5, .5)
        with M.at(rz=a):
            with M.at(1.05, 0, M.rnd.uniform(.03, .15), ry=math.pi / 2):
                M.turned([(0, .05), (.05, .025)], 5, 'bone')
    # deck and cage
    M.turned([(.84, .64), (.88, .68), (.95, .68), (.98, .63)], 8, 'iron', 1.15, turn=TAU / 16)
    for k in range(4):
        with M.at(rz=TAU * k / 4 + TAU / 8):
            M.beam([(.57, 0, .94), (.48, 0, 1.6), (.33, 0, 2.28)], .075, 'iron', up=(0, 1, 0), end=.06)
            with M.at(.57, 0, 1.0):
                M.box(.22, .22, .09, 'iron', .85, plane=.025)
    M.ring(.43, 1.55, .07, .09, 8, 'iron', .9, turn=TAU / 16)
    # the bell on its yoke
    M.beam([(-.4, 0, 2.02), (.4, 0, 2.02)], .06, 'dark')
    M.turned([(1.84, .06), (1.98, .06)], 6, 'iron')
    M.turned([(1.2, .31), (1.24, .36), (1.31, .34), (1.42, .25), (1.66, .2), (1.8, .14), (1.86, .05)], 8, 'gold')
    M.beam([(.02, 0, 1.3), (.05, 0, 1.12)], .03, 'iron')
    M.turned([(1.03, .03), (1.08, .075), (1.14, .03)], 6, 'iron')
    # a roof with a proud edge, and the lantern
    M.turned([(2.2, .3), (2.21, .52), (2.28, .53), (2.44, .3), (2.55, .2)], 8, lambda i, j: 'white' if i >= 2 and j % 4 == 0 else main, turn=TAU / 16)
    M.turned([(2.53, .2), (2.6, .2)], 8, 'iron', turn=TAU / 16)
    M.turned([(2.6, .1), (2.72, .13), (2.84, .1)], 6, 'gold', 1.1)
    for k in range(4):
        with M.at(rz=TAU * k / 4 + TAU / 8):
            M.beam([(.17, 0, 2.58), (.2, 0, 2.72), (.17, 0, 2.88)], .022, 'iron', up=(0, 1, 0))
    M.turned([(2.86, .23), (2.9, .24), (3.0, .1), (3.03, .05)], 8, 'iron', turn=TAU / 16)
    M.turned([(3.02, .03), (3.07, .06), (3.13, .02)], 5, 'gold')
    # somebody lives here
    with M.at(rz=-.95):
        with M.at(.8, 0, .74, rz=.9, s=1.25):
            gull(M)
    return M.finish('buoy_' + col, wet=(-.05, .3))


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    out, col, pic = (sys.argv[1:] + ['red', None][max(0, len(sys.argv) - 2):])[:3]
    fresh()
    ob = buoy(col)
    export(ob, pathlib.Path(out).resolve())
    if pic:
        preview(ob, pathlib.Path(pic).resolve(), turn=.35)
