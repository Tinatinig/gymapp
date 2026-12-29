"""Makes char.blend: the faceless clothed mannequin with one map per muscle. With "-- --mama": char_mama.blend, the same woman pregnant. See README.md."""
import bpy,bmesh,numpy as np,math,os,sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree
def di(p,k):
    for n in list(sys.modules):
        if n.endswith(p): return getattr(sys.modules[n],k)
HS=di("mpfb.services.humanservice","HumanService"); TS=di("mpfb.services.targetservice","TargetService")
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
m=TS.get_default_macro_info_dict()
m.update(gender=0.0,age=0.5,muscle=1.0,weight=0.42,proportions=1.0,height=0.55,cupsize=0.4,firmness=0.9)
b=HS.create_human(macro_detail_dict=m)
for t,w in dict([("buttocks-volume-incr",.55),("stomach-tone-incr",.9),("torso-muscle-dorsi-incr",.45),("torso-muscle-pectoral-incr",.3),("measure-waist-circ-decr",.35),("measure-shoulder-dist-decr",.5)]+[(f"{s}-{x}",w) for s in "lr" for x,w in [("upperleg-muscle-incr",.6),("lowerleg-muscle-incr",.5),("upperarm-muscle-incr",.45),("upperarm-shoulder-muscle-incr",.35)]]).items():
    TS.load_target(b,TS.target_full_path(t),weight=w)
r=HS.add_builtin_rig(b,"default")
MAMA="--mama" in sys.argv
if MAMA: # after the rig, so that the skeleton stays the same and poses transfer
    for t in("stomach-tone-incr","measure-waist-circ-decr"): b.data.shape_keys.key_blocks[t].value=0
    TS.load_target(b,TS.target_full_path("stomach-pregnant-incr"),weight=.5)
C=bpy.context; D=bpy.data
body=D.objects["Human"]; rig=D.objects["Human.rig"]
def sel(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o
sel(body)
body.shape_key_add(name="mix",from_mix=True)
for k in list(body.data.shape_keys.key_blocks)[:-1]: body.shape_key_remove(k)
body.shape_key_remove(body.data.shape_keys.key_blocks[0])
for m in list(body.modifiers): body.modifiers.remove(m)
zmin=None
gi={g.name:g.index for g in body.vertex_groups}
def W(me,names):
    s={gi[n] for n in names if n in gi}; return np.array([sum(g.weight for g in v.groups if g.group in s) for v in me.vertices])
isbody=W(body.data,["body"])
co=np.array([v.co for v in body.data.vertices]); zmin=co[isbody>.5][:,2].min(); print("zmin",zmin)
footn=[n for n in gi if n.startswith(("foot","toe"))]; wf=W(body.data,footn)
# --- shoes: taken from the feet before they are cut away
shoe=body.copy(); shoe.data=body.data.copy(); C.collection.objects.link(shoe); shoe.name="Shoes"
bm=bmesh.new(); bm.from_mesh(shoe.data); bm.verts.ensure_lookup_table()
bmesh.ops.delete(bm,geom=[v for v in bm.verts if isbody[v.index]<.5 or v.co.z>.115 or wf[v.index]<.02],context='VERTS')
bm.normal_update()
for v in bm.verts: v.co+=v.normal*.011
bm.to_mesh(shoe.data); bm.free(); sel(shoe)
for g in list(shoe.vertex_groups): shoe.vertex_groups.remove(g)
def mod(o,t,**k):
    m=o.modifiers.new(t,t)
    for a,b in k.items(): setattr(m,a,b)
    sel(o); bpy.ops.object.modifier_apply(modifier=m.name)
mod(shoe,'SOLIDIFY',thickness=-.012); mod(shoe,'REMESH',mode='VOXEL',voxel_size=.007); mod(shoe,'SMOOTH',factor=.5,iterations=14)
for v in shoe.data.vertices: v.co.z=min(v.co.z,.102)
sv=np.array([v.co for v in shoe.data.vertices]); lo=sv[:,2].min()
for v in shoe.data.vertices:
    if v.co.z<zmin+.016: v.co.z=zmin-.004+max(0,(v.co.z-lo))*.25
ty=rig.data.bones["toe2-1.L"].head_local.y+.004
for s in "LR":
    a=shoe.vertex_groups.new(name=f"foot.{s}"); b=shoe.vertex_groups.new(name=f"toe2-1.{s}"); c=shoe.vertex_groups.new(name=f"lowerleg02.{s}")
    for v in shoe.data.vertices:
        if (v.co.x>0)!=(s=="L"): continue
        t=min(1,max(0,(ty+.012-v.co.y)/.024)); u=min(1,max(0,(v.co.z-.085)/.05))
        a.add([v.index],(1-t)*(1-u),'REPLACE'); b.add([v.index],t*(1-u),'REPLACE'); c.add([v.index],u,'REPLACE')
for p in shoe.data.polygons: p.use_smooth=True
# --- body: keep skin only, without head and feet
co=np.array([v.co for v in body.data.vertices])
kill=(isbody<.5)|((wf>.6)&(co[:,2]<.07))
bm=bmesh.new(); bm.from_mesh(body.data); bm.verts.ensure_lookup_table()
bmesh.ops.delete(bm,geom=[v for v in bm.verts if kill[v.index]],context='VERTS')
# clean cut below the chin, then the rim runs up inside the head
bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,-.07,1.435),plane_no=(0,-.48,.877),clear_outer=True)
for off,sc_ in((.022,.97),(.03,.90)):
    rim=[e for e in bm.edges if e.is_boundary and min(v.co.z for v in e.verts)>1.40]; ne=bmesh.ops.extrude_edge_only(bm,edges=rim)["geom"]; nv=[g for g in ne if isinstance(g,bmesh.types.BMVert)]
    c=sum((v.co for v in nv),Vector())/len(nv)
    for v in nv: d=v.co-c; v.co=c+d*sc_+Vector((0,-off*.35,off))
bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(body.data); bm.free()
gen=W(body.data,["genitals","nipple","nippleTip"])
mod(body,'SUBSURF',levels=1)
me=body.data; n=len(me.vertices); co=np.array([v.co for v in me.vertices]); no=np.array([v.normal for v in me.vertices])
arm=W(me,[g for g in gi if g[:-2] in("upperarm01","upperarm02","lowerarm01","lowerarm02","wrist") or g.startswith(("finger","metacarpal"))])
hand=W(me,[g for g in gi if g[:-2]=="wrist" or g.startswith(("finger","metacarpal"))])
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
ax=np.abs(co[:,0]); y=co[:,1]; z=co[:,2]
# clothes as signed fields (positive inside), metres
shorts=np.where(arm+hand>.3,-.02,np.minimum(1.005-z, z-(.715+.12*(ax-.10))))
top=np.minimum(z-1.135, np.where(arm>.5,-.02,.108+.35*np.clip(1.30-z,0,1)-ax))
neck=np.where(y<-.02, np.hypot(ax/.074,np.minimum(z-1.375,0)/.085)-1, np.hypot(ax/.074,np.minimum(z-1.385,0)/.10)-1)*.07
top=np.minimum(top,neck)
E=np.array([e.vertices[:] for e in me.edges]); deg=np.bincount(E.ravel(),minlength=n)[:,None]
def lap(p,w,it):
    for _ in range(it):
        s=np.zeros_like(p); np.add.at(s,E[:,0],p[E[:,1]]); np.add.at(s,E[:,1],p[E[:,0]]); p=p+(s/deg-p)*w[:,None]*.6
    return p
bust=ss(0,.02,top)*ss(-.03,-.07,y); seat=ss(0,.02,shorts)*(ss(.055,.02,ax))
crotch=ss(.05,.02,ax)*ss(.86,.83,z)*ss(.74,.77,z)
co=lap(co,np.clip(seat*.8+crotch,0,1),45); 
ar=np.zeros(n)
for p in me.polygons: ar[list(p.vertices)]+=p.area
for _ in range(2): # even smoothing by distance: the mesh is far denser at the tip than around it
    idx=np.where(bust>.01)[0]; near=np.where((co[:,1]<-.02)&(co[:,2]>1.08)&(co[:,2]<1.40)&(arm<.3))[0]; new=co.copy()
    for i in idx:
        w=ar[near]*np.exp(-((co[near]-co[i])**2).sum(1)/(2*.021**2)); new[i]+=bust[i]*((w@co[near])/w.sum()-co[i])
    co=new
co=lap(co,ss(1.38,1.42,co[:,2])*.5*ss(1.475,1.46,co[:,2]),6)
if MAMA: # the MPFB belly is low and narrow: round it out to an ellipsoid, and keep the thighs from pulling it
    c=np.array((0,-.085,1.05)); rr=np.array((.138,.178,.150)); q=(co-c)/rr; g=1/np.maximum(np.linalg.norm(q,axis=1),1e-6)
    out=.05*np.logaddexp(0,(g-1)/.05)*ss(.045,-.05,co[:,1])*(1-ss(.1,.5,arm))*ss(1.25,1.15,co[:,2])*ss(.84,.92,co[:,2])
    new=co+(co-c)*out[:,None]; belly=ss(.004,.03,np.linalg.norm(new-co,axis=1)); co=lap(new,belly*.8,20)
    leg={gi[k] for k in gi if k.startswith("upperleg")}; sp5=body.vertex_groups["spine05"]
    for i in np.where(belly>0)[0]:
        for g in[g for g in me.vertices[i].groups if g.group in leg]: w=g.weight*belly[i]; g.weight-=w; sp5.add([int(i)],w,'ADD')
# --- muscles: polylines near the skin, radius, limb
M={
"glute_max":([(.035,.075,.965),(.085,.085,.885),(.135,.05,.825)],.084,0),
"glute_med":([(.105,.05,1.0),(.155,.01,.92)],.05,0),
"quads":([(.125,-.115,.79),(.135,-.125,.67),(.135,-.10,.545)],.078,0),
"hamstrings":([(.095,.045,.775),(.115,.02,.66),(.135,.0,.53)],.062,0),
"adductors":([(.035,-.05,.79),(.055,-.05,.62)],.045,0),
"calves":([(.15,.03,.43),(.152,.03,.30)],.055,0),
"hip_flexors":([(.10,-.09,.955),(.09,-.12,.84)],.036,0),
"abs":([(.033,-.10,1.17),(.033,-.10,1.03),(.030,-.10,.975)],.043,0),
"obliques":([(.115,-.05,1.12),(.115,-.06,.98)],.052,0),
"lower_back":([(.032,.05,1.10),(.035,.06,.975)],.036,0),
"lats":([(.125,.05,1.25),(.10,.05,1.14),(.05,.05,1.04)],.062,0),
"upper_back":([(.07,.08,1.31),(.065,.08,1.20)],.05,0),
"traps":([(.035,.02,1.43),(.10,.02,1.365),(.03,.08,1.33),(.02,.08,1.20)],.038,0),
"chest":([(.035,-.11,1.27),(.09,-.12,1.27),(.14,-.07,1.29)],.062,0),
"front_delts":([(.165,-.075,1.32),(.235,-.065,1.225)],.040,2),
"side_delts":([(.19,-.02,1.355),(.262,-.02,1.24)],.040,2),
"rear_delts":([(.17,.045,1.32),(.235,.03,1.23)],.040,2),
"biceps":([(.245,-.075,1.205),(.315,-.075,1.12)],.038,1),
"triceps":([(.25,.03,1.215),(.325,.02,1.13)],.042,1),
"forearms":([(.35,-.05,1.09),(.415,-.13,1.03)],.060,1),
"neck":([(.035,-.045,1.46),(.03,-.03,1.40)],.038,0)}
BELLY=("abs","obliques","hip_flexors")
if MAMA: # more points, so that the lines follow the curve of the belly
    M["abs"]=([(.042,0,q) for q in np.linspace(1.17,.91,9)],.054,0); M["obliques"]=([(.108,0,q) for q in np.linspace(1.12,.97,6)],.052,0)
me.vertices.foreach_set("co",co.ravel()); me.update()
no=np.array([v.normal for v in me.vertices]); bvh=BVHTree.FromPolygons([Vector(c) for c in co],[p.vertices[:] for p in me.polygons])
mc=co.copy(); mc[:,0]=np.abs(mc[:,0]); mn=no.copy(); mn[:,0]*=np.sign(co[:,0]+1e-9)
bulge=np.zeros(n); names=list(M); masks={}
def attr(name,a):
    t=me.attributes.new(name,'FLOAT','POINT'); t.data.foreach_set("value",a.astype(np.float32))
for k,(pts,r,limb) in M.items():
    P=[]; N=[]
    for p in pts:
        h=bvh.ray_cast(Vector((p[0],-1,p[2])),Vector((0,1,0))) if MAMA and k in BELLY else bvh.find_nearest(Vector(p)); P.append(np.array(h[0])); N.append(np.array(h[1]))
    d=np.full(n,9.)
    for a,b in zip(P,P[1:]):
        ab=b-a; t=np.clip(((mc-a)@ab)/(ab@ab),0,1); d=np.minimum(d,np.linalg.norm(mc-(a+t[:,None]*ab),axis=1))
    lim=1.0 if limb==2 else ss(.35,.65,arm) if limb==1 else 1-ss(.35,.75,arm)
    face=ss(-.35,.1,mn@(np.mean(N,0)/np.linalg.norm(np.mean(N,0)))) if k!="forearms" else 1.
    m=(1-ss(.60*r,1.0*r,d))*lim*face*(1-hand)
    axis=P[-1]-P[0]; axis/=np.linalg.norm(axis); per=np.cross(axis,np.mean(N,0)); per/=np.linalg.norm(per)
    attr("m_"+k,m); attr("f_"+k,(mc-P[0])@per)
    amp=.0035 if k in("neck","hip_flexors","glute_max","chest") else 0 if MAMA and k in BELLY else .0085
    bulge=np.maximum(bulge,amp*(1-ss(0,1.0*r,d))*lim*face)
    if k=="abs" and not MAMA: # six-pack grooves
        zz=mc[:,2]; g=sum(np.exp(-((zz-q)/.007)**2) for q in(1.135,1.075,1.015)); bulge-=.004*g*m
    print(k,"verts",int((m>.5).sum()))
bulge*=1-.8*ss(0,.02,top)
line=np.exp(-(ax/.007)**2)*((y<-.03)&(not MAMA)&(z>.93)&(z<1.16)|(y>.0)&(z>1.0)&(z<1.33))
co=co+no*(bulge-.004*line+.0035*ss(-.002,.004,shorts)+.0035*ss(-.002,.004,top))[:,None]
co=lap(co,np.full(n,.35),2)
me.vertices.foreach_set("co",co.ravel()); me.update()
attr("shorts",shorts); attr("top",top)
for x in("hot","warm","fib"): attr(x,np.zeros(n))
for p in me.polygons: p.use_smooth=True
# --- head, eyes, hair
def ball(name,loc,sc,rot=(0,0,0),seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=loc,rotation=rot); o=C.object; o.scale=sc; o.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    for p in o.data.polygons: p.use_smooth=True
    return o
hc=np.array((0,-.040,1.565)); head=ball("Head",hc,(.076,.092,.112),seg=128)
for v in head.data.vertices:
    t=max(0,(hc[2]-v.co.z)/.112); v.co.x*=1-.22*t*t; v.co.y=hc[1]+(v.co.y-hc[1])*(1-.12*t)-.008*t
eyes=[]
for s in(-1,1):
    e=ball("Eye",(s*.029,-.1255,1.572),(.0105,.006,.0175),seg=24); eyes.append(e)
hv=np.array([v.co for v in head.data.vertices]); hd=(hv-np.array((0,-.082,1.60)))@np.array((0,.86,.51))
for v,h in zip(head.data.vertices,hd): v.co=Vector(hc)+(v.co-Vector(hc))*(1+.055*float(ss(-.001,.010,h)))
t=head.data.attributes.new("hair",'FLOAT','POINT'); t.data.foreach_set("value",hd.astype(np.float32))
bun=ball("Bun",(0,.030,1.695),(.040,.040,.036)); tie=None
bpy.ops.mesh.primitive_torus_add(location=(0,.016,1.668),rotation=(-.45,0,0),major_radius=.026,minor_radius=.008); tie=C.object; tie.name="Tie"
for p in tie.data.polygons: p.use_smooth=True
for o in[head,bun,tie]+eyes:
    g=o.vertex_groups.new(name="head"); g.add(range(len(o.data.vertices)),1,'REPLACE')
for o in[head,bun,tie,shoe,body]+eyes:
    for m in list(o.modifiers): o.modifiers.remove(m)
    o.parent=rig; a=o.modifiers.new("Arm",'ARMATURE'); a.object=rig
body.modifiers["Arm"].use_deform_preserve_volume=True
c=body.modifiers.new("Fix",'CORRECTIVE_SMOOTH'); c.iterations=12; c.factor=.5; c.use_only_smooth=False; c.smooth_type='LENGTH_WEIGHTED'
# --- materials
def rgb(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4))+(1,)
def mat(name,col,rough=.55,emit=0):
    m=D.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value=rgb(col); b.inputs["Roughness"].default_value=rough
    if emit: b.inputs["Emission Color"].default_value=rgb(col); b.inputs["Emission Strength"].default_value=emit
    return m
SK,CL,TR="6e666d","2d2030","f6b93b"
B=mat("Body",SK,.5); t=B.node_tree; N=t.nodes; L=t.links; bs=N["Principled BSDF"]
def at(a): x=N.new("ShaderNodeAttribute"); x.attribute_name=a; return x.outputs["Fac"]
def ma(op,a,b=None,c=None):
    x=N.new("ShaderNodeMath"); x.operation=op; x.use_clamp=op!='SINE' and op!='MAXIMUM'
    for i,v in enumerate((a,b,c)):
        if v is None: continue
        if isinstance(v,(int,float)): x.inputs[i].default_value=v
        else: L.new(v,x.inputs[i])
    return x.outputs[0]
def mix(f,a,b):
    x=N.new("ShaderNodeMix"); x.data_type='RGBA'; L.new(f,x.inputs[0])
    for i,v in((6,a),(7,b)):
        if isinstance(v,tuple): x.inputs[i].default_value=v
        else: L.new(v,x.inputs[i])
    return x.outputs[2]
f=ma('MAXIMUM',at("shorts"),at("top")); cloth=ma('GREATER_THAN',f,0); trim=ma('MULTIPLY',cloth,ma('LESS_THAN',f,.008))
base=mix(trim,mix(cloth,rgb(SK),rgb(CL)),rgb(TR))
act=N.new("ShaderNodeValue"); act.name="Act"; act.outputs[0].default_value=1
sn=N.new("ShaderNodeMath"); sn.operation='SINE'; mu=N.new("ShaderNodeMath"); mu.operation='MULTIPLY'; L.new(at("fib"),mu.inputs[0]); mu.inputs[1].default_value=900; L.new(mu.outputs[0],sn.inputs[0])
fibre=ma('MULTIPLY_ADD',sn.outputs[0],.5,.5)
red=mix(fibre,rgb("c81e1e"),rgb("ff5a3c"))
hot=ma('MULTIPLY',at("hot"),act.outputs[0]); warm=ma('MULTIPLY',at("warm"),ma('MULTIPLY',act.outputs[0],.55))
base=mix(warm,base,rgb("e8894a")); base=mix(ma('MULTIPLY',hot,.95),base,red); L.new(base,bs.inputs["Base Color"])
L.new(mix(hot,rgb("e8894a"),red),bs.inputs["Emission Color"]); em=N.new("ShaderNodeMath"); em.operation='MULTIPLY_ADD'; L.new(hot,em.inputs[0]); em.inputs[1].default_value=.75
L.new(ma('MULTIPLY',warm,.25),em.inputs[2]); L.new(em.outputs[0],bs.inputs["Emission Strength"])
def setm(o,m): o.data.materials.clear(); o.data.materials.append(m)
setm(body,B); skin=mat("Skin",SK,.5); setm(head,skin); ey=mat("EyeGlow","ffffff",.4,3); [setm(e,ey) for e in eyes]
hm=mat("HairM","2a1a22",.45); N=skin.node_tree.nodes; L=skin.node_tree.links; L.new(mix(ma('GREATER_THAN',at('hair'),0),rgb(SK),rgb('2a1a22')),N['Principled BSDF'].inputs['Base Color']); setm(bun,hm); setm(tie,mat("TieM",TR))
sm=mat("ShoeM","f7f1ea",.5); setm(shoe,sm); N=sm.node_tree.nodes; L=sm.node_tree.links
t=shoe.data.attributes.new("sz",'FLOAT','POINT'); t.data.foreach_set("value",np.array([v.co.z-zmin for v in shoe.data.vertices],np.float32))
hz=at("sz"); L.new(mix(ma('GREATER_THAN',hz,.021),rgb("fbf7f2"),mix(ma('GREATER_THAN',hz,.029),rgb(TR),mix(ma('GREATER_THAN',hz,.092),rgb("3a2a3d"),rgb(TR)))),N["Principled BSDF"].inputs["Base Color"])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),"char_mama.blend" if MAMA else "char.blend"))
