"""NET WEIGHT — Greta, and Hans's kit (syringe, culture dish), built in Blender with Part 1's helpers.

    blender -b --factory-startup --python net-weight/tools/make_net.py
    python net-weight/tools/crunch_net.py
greta: same part names as the other rigs.  kit: parts syringe, dish.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'hanging-weight', 'tools', 'make_assets.py')
code = open(SRC, encoding='utf-8').read()
head = code[:code.index('# ------------------------------------------------------------------ THE GRADER')]
ns = {'__file__': os.path.join(HERE, 'make_assets.py'), '__name__': 'helpers'}
exec(compile(head, SRC, 'exec'), ns)
globals().update(ns)
MAT['cardi'] = material('M_cardi', lambda nt: grime(nt, rgb(nt, (0.32, 0.08, 0.1)), (0.12, 0.03, 0.04), 16.0, 0.5))
MAT['skirt'] = material('M_skirt', lambda nt: grime(nt, rgb(nt, (0.1, 0.1, 0.12)), (0.04, 0.04, 0.05), 12.0, 0.5))
MAT['gface'] = material('M_gface', lambda nt: mix(nt, ramp(nt, math(nt, 'MAXIMUM', blob(nt, (-0.055, -0.2, 1.6), 0.036), blob(nt, (0.055, -0.2, 1.6), 0.036)), [(0.0, 0.0), (0.3, 1.0)]),
                                                 mix(nt, noise(nt, objco(nt), 9.0), rgb(nt, (0.6, 0.42, 0.34)), rgb(nt, (0.72, 0.54, 0.44))), rgb(nt, (0.03, 0.02, 0.02))))
MAT['ghair'] = material('M_ghair', lambda nt: mix(nt, noise(nt, objco(nt), 20.0), rgb(nt, (0.2, 0.12, 0.06)), rgb(nt, (0.34, 0.22, 0.1))))
MAT['shoe'] = material('M_shoe', lambda nt: rgb(nt, (0.03, 0.025, 0.02)))
g = Asset('greta', ['cardi', 'skirt', 'gface', 'ghair', 'shoe'])
hips = g.part('hips', (0, 0, 0.9))
g.loft(hips, 'skirt', [(0.55, 0.2, 0.15, 0, 0), (0.78, 0.18, 0.13, 0, 0), (0.98, 0.165, 0.12, 0, 0)], 8, pi / 8)
torso = g.part('torso', (0, 0, 0.94))
g.loft(torso, 'cardi', [(0.93, 0.17, 0.12, 0, 0), (1.12, 0.165, 0.125, 0, 0), (1.32, 0.19, 0.13, 0, -0.01), (1.44, 0.195, 0.12, 0, -0.02), (1.5, 0.08, 0.07, 0, -0.03)], 8, pi / 8)
head = g.part('head', (0, -0.03, 1.5))
g.loft(head, 'gface', [(1.48, 0.055, 0.06, 0, -0.03), (1.54, 0.09, 0.1, 0, -0.035), (1.62, 0.1, 0.11, 0, -0.035), (1.68, 0.09, 0.1, 0, -0.03)], 8, pi / 8)
g.loft(head, 'ghair', [(1.6, 0.108, 0.1, 0, 0.0), (1.68, 0.105, 0.115, 0, -0.02), (1.75, 0.07, 0.08, 0, -0.01)], 8, pi / 8, 0.1)
g.loft(head, 'ghair', [(1.66, 0.05, 0.05, 0, 0.1), (1.72, 0.065, 0.065, 0, 0.11), (1.78, 0.03, 0.03, 0, 0.1)], 6, 0.2, 0.1)     # bun
for sx, nm in ((-1, 'R'), (1, 'L')):
    x = sx * 0.24
    ua = g.part('uarm' + nm, (x, -0.02, 1.42))
    g.loft(ua, 'cardi', [(1.13, 0.045, 0.045, x, -0.02), (1.28, 0.054, 0.052, x, -0.02), (1.43, 0.06, 0.056, x - sx * 0.012, -0.02)], 6)
    fa = g.part('farm' + nm, (x, -0.02, 1.14))
    g.loft(fa, 'cardi', [(0.95, 0.04, 0.04, x, -0.02), (1.15, 0.047, 0.047, x, -0.02)], 6)
    g.loft(fa, 'gface', [(0.84, 0.03, 0.038, x, -0.03), (0.9, 0.036, 0.044, x, -0.03), (0.96, 0.04, 0.04, x, -0.02)], 6)
    lx = sx * 0.085
    th = g.part('thigh' + nm, (lx, 0, 0.9))
    g.loft(th, 'skirt', [(0.47, 0.058, 0.062, lx, 0), (0.7, 0.07, 0.074, lx, 0), (0.9, 0.078, 0.08, lx, 0)], 6)
    sh = g.part('shin' + nm, (lx, 0, 0.48))
    g.loft(sh, 'gface', [(0.1, 0.04, 0.044, lx, 0.004), (0.5, 0.055, 0.058, lx, 0)], 6)
    g.box(sh, 'shoe', (lx, -0.05, 0.04), (0.1, 0.25, 0.08))
g.finish(); unwrap(g.ob, 0.025); bake(g.ob, 256, 'greta'); export(g)

MAT['steel2'] = material('M_steel2', lambda nt: grime(nt, rgb(nt, (0.7, 0.72, 0.74)), (0.3, 0.3, 0.3), 14.0, 0.4))
MAT['serum'] = material('M_serum', lambda nt: mix(nt, noise(nt, objco(nt), 30.0), rgb(nt, (0.5, 0.75, 0.2)), rgb(nt, (0.8, 0.95, 0.4))))
MAT['agar'] = material('M_agar', lambda nt: mix(nt, ramp(nt, noise(nt, objco(nt), 18.0, 3.0), [(0.5, 0.0), (0.6, 1.0)]), rgb(nt, (0.6, 0.45, 0.2)), rgb(nt, (0.75, 0.9, 0.5))))
k = Asset('kit', ['steel2', 'serum', 'agar'])
sy = k.part('syringe', (0, 0, 0))
k.loft(sy, 'serum', [(0, 0.03, 0.03, 0, 0), (0.2, 0.03, 0.03, 0, 0)], 6)
k.loft(sy, 'steel2', [(0.2, 0.012, 0.012, 0, 0), (0.24, 0.006, 0.006, 0, 0), (0.36, 0.003, 0.003, 0, 0)], 4)
k.loft(sy, 'steel2', [(-0.12, 0.012, 0.012, 0, 0), (0, 0.012, 0.012, 0, 0)], 4); k.box(sy, 'steel2', (0, 0, -0.125), (0.09, 0.09, 0.012))
di = k.part('dish', (2, 0, 0))
k.loft(di, 'steel2', [(0, 0.13, 0.13, 2, 0), (0.035, 0.14, 0.14, 2, 0)], 10)
k.loft(di, 'agar', [(0.03, 0.12, 0.12, 2, 0), (0.045, 0.12, 0.12, 2, 0)], 10)
k.finish(); unwrap(k.ob, 0.03); bake(k.ob, 128, 'kit'); export(k)
print('NET DONE')
