"""Run blender -b -P scripts/ginger.py from the project root."""
import bpy as b, math, os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.object.armature_add()
rig=b.context.object
b.ops.object.mode_set(mode='EDIT')
bones=rig.data.edit_bones
bones.remove(bones[0])
def bone(name,pos,parent='root'):
    j=bones.new(name)
    j.head=pos
    j.tail=Vector(pos)+Vector((0,0,.05))
    if parent:j.parent=bones[parent]
bone('root',(0,0,0),None)
bone('body',(0,0,.29))
bone('head',(0,-.22,.39),'body')
bone('jaw',(0,-.36,.43),'head')
for i,s in enumerate([-1,1]):
    bone('ear'+str(i),(.092*s,-.29,.566),'head')
    bone('eye'+str(i),(.065*s,-.425,.505),'head')
    for j in range(2):
        n=str(i+2*j)
        bone('leg'+n,(s*.086,.175 if j else -.164,.31))
        bone('paw'+n,(s*.086,.175 if j else -.164,.135),'leg'+n)
for i in range(9):bone('tail'+str(i),(0,.225+i*.057,.31),'body' if not i else 'tail'+str(i-1))
b.ops.object.mode_set(mode='OBJECT')
mats={}
pieces=[]
ginger=(.91,.31,.065);cream=(1,.805,.57);rust=(.47,.105,.018);dark=(.021,.012,.006);pink=(.88,.32,.26)
def shape(name,pos,r,c=ginger,angle=0,cone=False):
    if cone:b.ops.mesh.primitive_cone_add(vertices=12,radius1=1,radius2=.11,depth=2)
    else:b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10)
    o=b.context.object
    o.location=pos;o.scale=r;o.rotation_euler.y=angle
    if c not in mats:
        m=b.data.materials.new(str(c));m.diffuse_color=(*c,1);m.roughness=.86;mats[c]=m
    o.data.materials.append(mats[c])
    for f in o.data.polygons:f.use_smooth=True
    o.vertex_groups.new(name=name).add(list(range(len(o.data.vertices))),1,'REPLACE')
    pieces.append(o)
shape('body',(0,.01,.305),(.14,.306,.144))
shape('body',(0,-.185,.352),(.127,.133,.158),cream)
shape('head',(0,-.295,.485),(.164,.143,.149))
shape('jaw',(0,-.407,.403),(.052,.046,.023),cream)
for i,s in enumerate([-1,1]):
    ear='ear'+str(i);eye='eye'+str(i)
    shape(ear,(s*.112,-.286,.62),(.071,.048,.103),ginger,s*.27,True)
    shape(ear,(s*.113,-.317,.622),(.046,.024,.076),pink,s*.27,True)
    shape(eye,(s*.064,-.421,.505),(.039,.021,.042),dark)
    shape(eye,(s*.064,-.427,.505),(.035,.021,.038),(.44,.57,.133))
    shape(eye,(s*.064,-.436,.505),(.022,.015,.035),dark)
    shape(eye,(s*.064-.009,-.449,.522),(.009,.005,.009),(1,1,1))
    shape('head',(s*.034,-.425,.439),(.054,.039,.038),cream)
    for j in range(3):
        shape('head',(s*.126,-.451,.441-j*.012),(.096,.0014,.0014),cream,s*(j-1)*.17)
        shape('head',(s*(.014+j*.031),-.39+j*.009,.578),(.01,.025,.046),rust,s*(.12+j*.19))
    for j in range(2):
        n=str(i+j*2);y=.175 if j else -.164
        shape('leg'+n,(s*.086,y,.233),(.068,.091 if j else .062,.135))
        shape('paw'+n,(s*.086,y,.097),(.042,.044,.088))
        shape('paw'+n,(s*.086,y-.023,.036),(.05,.073,.036),cream)
    for j in range(5):shape('body',(s*.103,.14-j*.068,.36),(.018,.017,.072),rust,-s*.43)
shape('head',(0,-.465,.457),(.023,.013,.014),pink)
for i in range(9):shape('tail'+str(i),(0,.255+i*.057,.31),(.034,.051,.034),cream if i==8 else rust if i%2 else ginger)
b.ops.object.select_all(action='DESELECT')
for o in pieces:o.select_set(True)
b.context.view_layer.objects.active=pieces[0]
b.ops.object.join()
o=b.context.object
b.ops.object.transform_apply(location=True,rotation=True,scale=True)
o.modifiers.new('Skin','ARMATURE').object=rig
o.parent=rig
b.ops.export_scene.gltf(filepath=os.path.abspath('public/models/ginger.glb'),export_animations=False,export_tangents=False)
