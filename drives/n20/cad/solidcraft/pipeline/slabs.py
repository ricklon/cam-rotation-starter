# Each prismatic tool body (planar faces, plus cylinders along the axis) -> slabs along the one axis all its faces
# are parallel or perpendicular to: the section outline of each slab (mm, world), for native extrudes.
# Straight edges come out as {'line': [p, q]}, arcs as {'arc': [start, mid, end]}, full circles as
# {'circle': [centre, radius]}. (Before 2026-12-03 it wrote bare [p, q] pairs, as in v22/slabs.json; convert26.js reads both.)
import adsk.core, adsk.fusion, os, json
D = r'C:\Users\rickr\AppData\Local\Temp\claude\D--OneDrive-Documents-GitHub-cam-rotation-starter\1521e62a-56d0-44ea-9b68-dde3664e7231\scratchpad\sc\v22'
AX = {'X': (1, 0, 0), 'Y': (0, 1, 0), 'Z': (0, 0, 1)}

def P(p): return [round(p.x * 10, 5), round(p.y * 10, 5), round(p.z * 10, 5)]

def dot(v, a): return v.x * a[0] + v.y * a[1] + v.z * a[2]

def run(_context: str):
    tb = adsk.fusion.TemporaryBRepManager.get()
    out = {}
    for f in sorted(os.listdir(D)):
        if not f.endswith('.smt'):
            continue
        b = tb.createFromFile(os.path.join(D, f)).item(0)
        res = None
        for name, a in AX.items():
            hs, ok = set(), True
            for fc in b.faces:
                g = fc.geometry
                gt = g.objectType.split('::')[-1]
                if gt == 'Plane':
                    d = dot(g.normal, a)
                    if abs(abs(d) - 1) < 1e-6:
                        hs.add(round(dot(g.origin, a) * 10, 5))
                    elif abs(d) > 1e-6:
                        ok = False
                elif gt == 'Cylinder':
                    if abs(abs(dot(g.axis, a)) - 1) > 1e-6:
                        ok = False
                else:
                    ok = False
                if not ok:
                    break
            if ok:
                res = (name, a, sorted(hs))
                break
        if not res:
            print(f, 'not prismatic on X/Y/Z')
            continue
        name, a, hs = res
        slabs = []
        for h0, h1 in zip(hs, hs[1:]):
            mid = (h0 + h1) / 20.0  # cm
            pl = adsk.core.Plane.create(adsk.core.Point3D.create(a[0] * mid, a[1] * mid, a[2] * mid), adsk.core.Vector3D.create(*a))
            w = tb.planeIntersection(b, pl)
            segs = []
            if w:
                for e in w.edges:
                    g = e.geometry
                    gt = g.objectType.split('::')[-1]
                    if gt == 'Line3D':
                        segs.append({'line': [P(e.startVertex.geometry), P(e.endVertex.geometry)]})
                    elif gt == 'Circle3D':
                        segs.append({'circle': [P(g.center), round(g.radius * 10, 5)]})
                    elif gt == 'Arc3D':
                        ev = e.evaluator
                        ok_, t0, t1 = ev.getParameterExtents()
                        ok_, pm = ev.getPointAtParameter((t0 + t1) / 2)
                        segs.append({'arc': [P(e.startVertex.geometry), P(pm), P(e.endVertex.geometry)]})
                    else:
                        raise Exception('%s: section edge %s' % (f, gt))
            slabs.append({'h0': h0, 'h1': h1, 'segs': segs})
        out[f] = {'axis': name, 'vol': b.volume * 1000, 'slabs': slabs}
        print(f, name, 'heights', hs, 'segs per slab', [len(s['segs']) for s in slabs])
    json.dump(out, open(os.path.join(D, 'slabs.json'), 'w'), indent=1)
