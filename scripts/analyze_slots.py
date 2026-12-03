import bpy
from mathutils import Vector
import statistics

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath="/Users/th/async/public/wavy-tray.glb")
meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
o = meshes[0]
mw = o.matrix_world
verts = [mw @ v.co for v in o.data.vertices]
xs = [v.x for v in verts]
ys = [v.y for v in verts]
zs = [v.z for v in verts]
sx, sy, sz = max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs)
max_side = max(sx, sy, sz)
scale = 1.12 / max_side
cx, cy, cz = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, (min(zs) + max(zs)) / 2
print("raw size", sx, sy, sz, "scale", scale)

# Match app: rot x=-0.06 then normalize-ish
from math import cos, sin

rx = -0.06
norm = []
for v in verts:
    x = (v.x - cx) * scale
    y = (v.y - cy) * scale
    z = (v.z - cz) * scale
    # rotate around X
    yr = y * cos(rx) - z * sin(rx)
    zr = y * sin(rx) + z * cos(rx)
    norm.append(Vector((x, yr, zr)))

miny = min(v.y for v in norm)
norm = [Vector((v.x, v.y - miny - 0.02, v.z)) for v in norm]
print(
    "norm bounds",
    min(v.x for v in norm),
    max(v.x for v in norm),
    min(v.y for v in norm),
    max(v.y for v in norm),
    min(v.z for v in norm),
    max(v.z for v in norm),
)

# Front-facing slots: look at verts with high Z (front), cluster by Y
front = [v for v in norm if v.z > 0.05]
print("front verts", len(front))
# Also try: the board face might slope — use verts near surface
# Bin by Y on center strip
strip = [v for v in norm if abs(v.x) < 0.08]
ymin, ymax = min(v.y for v in strip), max(v.y for v in strip)
print("strip y", ymin, ymax, "z", min(v.z for v in strip), max(v.z for v in strip))

bins = 48
profile = []
for i in range(bins):
    a = ymin + (ymax - ymin) * i / bins
    b = ymin + (ymax - ymin) * (i + 1) / bins
    pts = [v for v in strip if a <= v.y < b]
    if len(pts) < 8:
        continue
    zmean = statistics.mean(v.z for v in pts)
    zmax = max(v.z for v in pts)
    profile.append(((a + b) / 2, zmean, zmax, len(pts)))

# Find local maxima in zmax along Y = ridge tops; valleys between = slots
zs = [p[2] for p in profile]
print("--- profile y,zmax ---")
for p in profile:
    print(f"{p[0]:.3f}\t{p[2]:.3f}\t{p[1]:.3f}")

# Detect valleys: zmax local minima
valleys = []
for i in range(1, len(profile) - 1):
    if profile[i][2] < profile[i - 1][2] and profile[i][2] <= profile[i + 1][2]:
        valleys.append(profile[i])
print("VALLEYS", len(valleys))
for v in valleys:
    print(f"slot candidate y={v[0]:.4f} z={v[2]:.4f}")
