"""Photoreal product render in Blender Cycles: one still, or a turntable for scroll.

blender -b --factory-startup -P studio.py -- --model thing.glb --out DIR
  --model   a .glb/.gltf/.obj/.fbx file, or a .py file with build() that makes the objects
  --frames  1 for a still, 48 to 90 for a full turn   (default 1)
  --size    1600x900   --samples 128   --elev 18   --lens 85   --fill 0.8 (share of the frame)
  --device  gpu or cpu. The first GPU run ever compiles for several minutes
  --back    strength of the light behind; raise it for flat metal and glass, lower it for matte things
  --bg      hex color for the backdrop, or "none" for transparent
"""
import argparse, math, os, runpy, sys
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument("--model", required=True); ap.add_argument("--out", required=True)
ap.add_argument("--frames", type=int, default=1); ap.add_argument("--size", default="1600x900")
ap.add_argument("--samples", type=int, default=128); ap.add_argument("--elev", type=float, default=18)
ap.add_argument("--lens", type=float, default=85); ap.add_argument("--fill", type=float, default=0.8)
ap.add_argument("--back", type=float, default=10); ap.add_argument("--bg", default="101416"); ap.add_argument("--device", choices=("gpu", "cpu"), default="gpu")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
ext = os.path.splitext(a.model)[1].lower()
if ext == ".py": runpy.run_path(a.model)["build"]()
elif ext in (".glb", ".gltf"): bpy.ops.import_scene.gltf(filepath=a.model)
elif ext == ".obj": bpy.ops.wm.obj_import(filepath=a.model)
elif ext == ".fbx": bpy.ops.import_scene.fbx(filepath=a.model)
else: sys.exit(f"cannot open {ext}")
meshes = [o for o in scene.objects if o.type == "MESH"]
if not meshes: sys.exit("no meshes in the model")
tris = sum(len(p.vertices) - 2 for o in meshes for p in o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons)
print(f"STUDIO triangles: {tris}", flush=True)
if tris < 5000: print("STUDIO WARNING: under 5,000 triangles, this will look low-poly up close")

# Everything turns on one pivot, so the light stays still while the object moves.
pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
lo = Vector(map(min, zip(*pts))); hi = Vector(map(max, zip(*pts)))
mid = (lo + hi) / 2; r = max((p - mid).length for p in pts)
pivot = bpy.data.objects.new("pivot", None); scene.collection.objects.link(pivot); pivot.location = mid
bpy.context.view_layer.update()
for o in scene.objects:
    if o.parent is None and o is not pivot and not o.get("still"):
        w = o.matrix_world.copy(); o.parent = pivot; o.matrix_world = w

def rgb(h): return [((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (0, 2, 4)] + [1]
if a.bg != "none":
    bpy.ops.mesh.primitive_plane_add(size=r * 60, location=(mid.x, mid.y, lo.z - r * 0.002))
    m = bpy.data.materials.new("floor"); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = rgb(a.bg); b.inputs["Roughness"].default_value = 0.42
    bpy.context.object.data.materials.append(m)

# A real studio: soft key, long strip for metal edges, dim fill, and Blender's own HDRI for reflections.
def area(name, loc, sx, sy, watts, tint=(1, 1, 1)):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size = sx * r; l.size_y = sy * r; l.energy = watts * r * r; l.color = tint
    o = bpy.data.objects.new(name, l); scene.collection.objects.link(o); o.location = mid + Vector(loc) * r
    o.rotation_euler = (mid - o.location).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = False
area("key", (-2.2, 1.2, 2.8), 2.4, 2.4, 150, (1, 0.97, 0.93))
area("strip", (2.6, 1.6, 1.5), 0.35, 3.4, 110, (0.93, 0.97, 1))
area("fill", (0.4, -3.4, 1.2), 3, 1.2, 14)
# Behind the object, at the camera's mirror angle: this is what makes flat metal and glass read as bright.
back = math.radians(a.elev + 9)
area("back", (-0.9, 5 * math.cos(back), 5 * math.sin(back)), 2.2, 1.1, a.back)
world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
nt = world.node_tree; bg = next(n for n in nt.nodes if n.type == "BACKGROUND"); bg.inputs["Strength"].default_value = 0.22
hdri = os.path.join(bpy.utils.resource_path("LOCAL"), "datafiles", "studiolights", "world", "studio.exr")
if os.path.exists(hdri):
    env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(hdri); nt.links.new(env.outputs[0], bg.inputs[0])

cam = bpy.data.cameras.new("cam"); cam.lens = a.lens
co = bpy.data.objects.new("cam", cam); scene.collection.objects.link(co); scene.camera = co
w, h = map(int, a.size.split("x"))
dist = (r / a.fill) / math.tan(cam.angle_x / 2); el = math.radians(a.elev)
co.location = mid + Vector((0, -math.cos(el), math.sin(el))) * dist
co.rotation_euler = (mid - co.location).to_track_quat("-Z", "Y").to_euler()
cam.dof.use_dof = True; cam.dof.focus_distance = dist - r * 0.55; cam.dof.aperture_fstop = 5.6 / max(r, 0.01) if r < 1 else 5.6
cam.clip_end = dist * 40

s = scene.render; s.engine = "CYCLES"; s.resolution_x, s.resolution_y = w, h; s.resolution_percentage = 100
s.film_transparent = a.bg == "none"; s.image_settings.file_format = "PNG"; s.image_settings.color_mode = "RGBA" if a.bg == "none" else "RGB"
c = scene.cycles; c.samples = a.samples; c.use_adaptive_sampling = True; c.use_denoising = True; c.max_bounces = 10
scene.view_settings.view_transform = "AgX"
for look in ("AgX - Medium High Contrast", "Medium High Contrast"):
    try: scene.view_settings.look = look; break
    except TypeError: pass
prefs = bpy.context.preferences.addons["cycles"].preferences
for kind in ("METAL", "OPTIX", "CUDA", "HIP") if a.device == "gpu" else ():
    try: prefs.compute_device_type = kind; prefs.get_devices()
    except TypeError: continue
    for d in prefs.devices: d.use = d.type == kind
    if any(d.use for d in prefs.devices): c.device = "GPU"; break

os.makedirs(a.out, exist_ok=True)
for i in range(a.frames):
    pivot.rotation_euler.z = -2 * math.pi * i / a.frames
    s.filepath = os.path.join(a.out, f"{i:03d}.png"); bpy.ops.render.render(write_still=True)
print("STUDIO done:", a.out)
