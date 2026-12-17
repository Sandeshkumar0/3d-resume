"""Run blender -b -t 2 -P scripts/nameplate.py from the project root."""
import bpy
import math
import os

bpy.ops.wm.read_factory_settings(use_empty=True)

def material(name, color, metal, roughness):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.metallic = metal
    mat.roughness = roughness
    return mat

brass = material("Brushed brass", (0.9, .59, .26), .55, .32)
bronze = material("Oxidized bronze", (.055, .039, .026), .68, .42)

def slab(width, height, depth, offset, finish):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -offset, 0))
    obj = bpy.context.object
    obj.dimensions = (width, depth, height)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel = obj.modifiers.new("Machined edge", 'BEVEL')
    bevel.width = .002
    bevel.segments = 3
    obj.data.materials.append(finish)

slab(.68,.242,.018,0,brass)
slab(.668,.23,.012,.009,bronze)
for caption,z,width in [('SANDESH KUMAR',.032,.558),('THE ARCHITECTURE OF ME',-.049,.49)]:
    bpy.ops.object.text_add(location=(0,-.016,z), rotation=(math.pi/2,0,0))
    obj = bpy.context.object
    obj.data.body = caption
    obj.data.align_x = 'CENTER'
    obj.data.align_y = 'CENTER'
    obj.data.space_character = 1.14
    obj.data.resolution_u = 3
    obj.data.extrude = .012
    obj.data.materials.append(brass)
    bpy.context.view_layer.update()
    obj.scale = (width/obj.dimensions.x,)*3
    bpy.ops.object.convert(target='MESH')
bpy.ops.export_scene.gltf(filepath=os.path.abspath("public/models/plate.glb"),export_apply=True)
