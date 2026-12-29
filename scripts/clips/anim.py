"""Pose engine. blender -b --python anim.py -- <exercise.py> [--sheet | --strip | --motion | --still max | --video] --out DIR
World: floor z=0, metres. She faces -Y; her LEFT is +X. Up is +Z. See README.md."""
import bpy,sys,math,json,os,importlib.util
import numpy as np
from mathutils import Matrix,Vector,Quaternion
A=sys.argv[sys.argv.index("--")+1:]; EX=os.path.abspath(A[0]); mode=A[1]; OUT=A[A.index("--out")+1]; HERE=os.path.dirname(os.path.abspath(__file__))
sp=importlib.util.spec_from_file_location("ex",EX); ex=importlib.util.module_from_spec(sp); sp.loader.exec_module(ex); X=ex.EX
bpy.ops.wm.open_mainfile(filepath=HERE+("/char_mama.blend" if X.get("body")=="mama" else "/char.blend")); D=bpy.data; sc=bpy.context.scene
rig=D.objects["Human.rig"]; body=D.objects["Human"]; rig.matrix_world=Matrix()
B={b.name:b for b in rig.data.bones}
H=lambda n:np.array(B[n].head_local); T=lambda n:np.array(B[n].tail_local)
nz=lambda v:np.asarray(v,float)/max(np.linalg.norm(v),1e-9)
rad=math.radians
def R(axis,deg):
    x,y,z=nz(axis); c,s=math.cos(rad(deg)),math.sin(rad(deg)); K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]); return np.eye(3)+s*K+(1-c)*K@K
def F(d,h):
    d=nz(d); h=np.asarray(h,float); h=h-d*(h@d)
    if np.linalg.norm(h)<1e-3: h=np.cross(d,(1,0,0) if abs(d[0])<.9 else (0,1,0)) # opposite directions cancel halfway
    h=nz(h); return np.stack([d,h,np.cross(d,h)],1)
def arc(a,b):
    a,b=nz(a),nz(b); v=np.cross(a,b); s=np.linalg.norm(v); c=a@b
    if s<1e-6: return np.eye(3) if c>0 else R(np.cross(a,(1,0,0)) if abs(a[0])<.9 else np.cross(a,(0,1,0)),180)
    return R(v,math.degrees(math.atan2(s,c)))
def slerp(a,b,t): return np.array(Matrix(a.tolist()).to_quaternion().slerp(Matrix(b.tolist()).to_quaternion(),t).to_matrix())
XX,YY,ZZ=np.eye(3)
order=[]
def walk(b):
    order.append(b.name)
    for c in b.children: walk(c)
walk(B["root"])
FING=[[f"finger{i}-{j}" for j in(1,2,3)] for i in range(1,6)]
palm0={}
for s,sg in(("L",1),("R",-1)):
    w=H("wrist."+s); n=nz(np.cross(H("finger2-1."+s)-w,H("finger5-1."+s)-w)); palm0[s]=n if n@np.array((-sg,0,-1))>0 else -n
def lerp(a,b,t):
    if isinstance(a,dict): return {k:lerp(a.get(k,b.get(k)),b.get(k,a.get(k)),t) for k in {**a,**b}}
    if a is None: return b
    if isinstance(a,(tuple,list)): return tuple(lerp(x,y,t) for x,y in zip(a,b))
    if isinstance(a,(int,float)): return a+(b-a)*t
    return a if t<.5 else b
def mirror(limb):
    m=dict(limb)
    for k in("foot","hand","knee","elbow","toes","sole","fingers","palm"):
        if k in m: m[k]=(-m[k][0],m[k][1],m[k][2])
    return m
def norm(p):
    p=dict(p)
    for k in("leg","arm"):
        if k+"s" in p: v=p.pop(k+"s"); p.setdefault(k+"L",v); p.setdefault(k+"R",mirror(v))
    return p
def solve(p):
    """pose dict -> {bone:(3x3 world delta rotation, head position)}, joints"""
    if "anchor" in p: # ("shoulders",(x,y,z)): put that joint there and let the pelvis follow
        k,tgt=p["anchor"]; q={**p,"root":(0,0,0)}; q.pop("anchor"); _,J=solve(q); return solve({**q,"root":tuple(np.array(tgt)-J[k])})
    out={}; J={}
    pit,yaw,rol=p.get("rot",(0,0,0)); Rp=R(ZZ,yaw)@R(XX,pit)@R(YY,rol)
    hip0=(H("upperleg01.L")+H("upperleg01.R"))/2; pos=np.array(p["root"],float)
    place=lambda Rm,ref,at,q: at+Rm@(q-ref)
    out["root"]=(Rp,place(Rp,hip0,pos,H("root")))
    for s in "LR": out["pelvis."+s]=(Rp,place(Rp,hip0,pos,H("pelvis."+s)))
    # spine: flex + = curl forward, side + = lean to her left, twist + = turn to her left
    fl,sd,tw=p.get("spine",(0,0,0)); Rc=Rp; at=place(Rp,hip0,pos,H("spine05")); share=(.15,.25,.25,.2,.15); up=p.get("chest",0)
    for n,w in zip(("spine05","spine04","spine03","spine02","spine01"),share):
        Rc=Rc@R(ZZ,tw*w)@R(YY,sd*w)@R(XX,fl*w); out[n]=(Rc,at); nxt=T(n); at=at+Rc@(nxt-H(n))
    Rch=Rc; chest_at=lambda q: out["spine01"][1]+Rch@(q-H("spine01"))
    for s in "LR": out["breast."+s]=(out["spine02"][0],out["spine02"][1]+out["spine02"][0]@(H("breast."+s)-H("spine02")))
    hf,hs,ht=p.get("head",(0,0,0)); Rn=Rch; at=chest_at(H("neck01"))
    for n,w in zip(("neck01","neck02","neck03","head"),(.25,.25,.25,.25)):
        Rn=Rn@R(ZZ,ht*w)@R(YY,hs*w)@R(XX,hf*w); out[n]=(Rn,at); at=at+Rn@(T(n)-H(n))
    J["head"]=out["head"][1]+Rn@np.array((0,0,.06)); J["crown"]=out["head"][1]+Rn@np.array((0,.05,.21)); J["pelvis"]=pos; J["shoulders"]=chest_at((H("upperarm01.L")+H("upperarm01.R"))/2); J["chest"]=chest_at(H("spine01"))
    def two(a,tgt,pole,l1,l2):
        v=np.asarray(tgt,float)-a; d=np.linalg.norm(v); over=d-(l1+l2)*.9995; L_=l1+l2; q=X.get('soft',0)*L_; d2=min(max(d if not q or d<L_-2*q else L_-2*q+2*q*(1-math.exp(-(d-L_+2*q)/(2*q))),abs(l1-l2)+.02),L_*.9995); u=nz(v)
        k=np.asarray(pole,float); k=nz(k-u*(k@u)); c=(l1*l1+d2*d2-l2*l2)/(2*l1*d2); c=min(1,max(-1,c)); e=a+l1*(u*c+k*math.sqrt(1-c*c)); return e,a+u*d2,over
    for s,sg in(("L",1),("R",-1)):
        # ---- leg
        g=p["leg"+s]; hp=place(Rp,hip0,pos,H("upperleg01."+s)); kn0,an0=H("lowerleg01."+s),H("foot."+s); l1=np.linalg.norm(kn0-H("upperleg01."+s)); l2=np.linalg.norm(an0-kn0)
        if "hip" in g:
            f,a,r=g["hip"]; Rl=Rp@R(XX,-f)@R(YY,-sg*a)@R(ZZ,sg*r); u=Rl@-ZZ; hin=Rl@XX; k=hp+u*l1; sh=R(hin,g.get("kneeflex",0))@u; an=k+sh*l2; pole=Rl@-YY
        else:
            pole=np.array(g.get("knee",(0,-1,0)),float); k,an,ov=two(hp,g["foot"],pole,l1,l2); J["over_leg"+s]=ov; u=nz(k-hp); sh=nz(an-k); hin=np.cross(u,-pole)
            if np.linalg.norm(k-hp-u*((k-hp)@u))>.0: pass
        h0=XX; D1=F(u,hin)@F(kn0-H("upperleg01."+s),h0).T; D2=F(sh,hin)@F(an0-kn0,h0).T
        sw=arc(Rp@nz(kn0-H("upperleg01."+s)),u)@Rp
        out["upperleg01."+s]=(slerp(sw,D1,.5),hp); out["upperleg02."+s]=(D1,hp+D1@(H("upperleg02."+s)-H("upperleg01."+s)))
        out["lowerleg01."+s]=(D2,k); out["lowerleg02."+s]=(D2,k+D2@(H("lowerleg02."+s)-kn0))
        ft0=nz((T("foot."+s)-an0)*(1,1,0)) ; 
        if "toes" in g: td=nz(g["toes"]); so=np.array(g.get("sole",(0,0,-1)),float); fh=np.cross(td,so); D3=F(td,-fh)@F((0,-1,0),-np.cross((0,-1,0),(0,0,-1))).T
        else: D3=D2@R(XX,g.get("ankle",0)) # + = point the toes
        out["foot."+s]=(D3,an); toe=D3@R(XX,-g.get("toebend",0))
        for n in order:
            if n.startswith("toe") and n.endswith("."+s):
                b=B[n]; out[n]=(toe,None)
        J["hip"+s],J["knee"+s],J["ankle"+s]=hp,k,an; J["toe"+s]=an+D3@(H("toe2-1."+s)-an0)+toe@(T("toe2-3."+s)-H("toe2-1."+s))
        J["kneeang"+s]=math.degrees(math.acos(min(1,max(-1,u@sh))))
        # ---- arm
        g=p["arm"+s]; el0,wr0=H("lowerarm01."+s),H("wrist."+s); sh0=H("upperarm01."+s); L1=np.linalg.norm(el0-sh0); L2=np.linalg.norm(wr0-el0)
        sh_rest=chest_at(sh0)
        if "sh" in g:
            f,a,r=g["sh"]; Ra=Rch@R(XX,-f)@R(YY,-sg*a)@R(ZZ,sg*r); ud=Ra@-ZZ; pole=Ra@YY
        else: pole=np.array(g.get("elbow",(0,1,0)),float); ud=nz(np.array(g["hand"],float)-sh_rest)
        loc=Rch.T@ud; lift=max(0,(math.degrees(math.asin(min(1,max(-1,loc[2]))))+20)/110)*28+g.get("shrug",0); fwd=-loc[1]*12*(1-abs(loc[2]))+g.get("reach",0)
        Rc1=Rch@R(YY,-sg*lift)@R(ZZ,-sg*fwd); cl=chest_at(H("clavicle."+s)); out["clavicle."+s]=(Rc1,cl); so=cl+Rc1@(H("shoulder01."+s)-H("clavicle."+s)); out["shoulder01."+s]=(Rc1,so)
        a0=so+Rc1@(sh0-H("shoulder01."+s))
        hin0=nz(np.cross(el0-sh0,wr0-el0))
        if "sh" in g: hin=np.cross(ud,-pole); e=a0+ud*L1; fd=R(hin,g.get("elbowflex",0))@ud; wr=e+fd*L2
        else: e,wr,ov=two(a0,g["hand"],pole,L1,L2); J["over_arm"+s]=ov; ud=nz(e-a0); fd=nz(wr-e); hin=np.cross(ud,-pole)
        D1=F(ud,hin)@F(el0-sh0,hin0).T; D2=F(fd,hin)@F(wr0-el0,hin0).T; sw=arc(Rc1@nz(el0-sh0),ud)@Rc1
        f0=nz(H("finger3-1."+s)-wr0); p0=palm0[s]
        if "fingers" in g: hd=F(g["fingers"],g.get("palm",(0,0,-1)))@F(f0,p0).T
        else:  # hand in line with the forearm; palm chosen, or neutral
            hd=F(fd,g["palm"])@F(f0,p0).T if "palm" in g else F(fd,D2@p0)@F(f0,p0).T
        if '_hd'+s in p: hd=p['_hd'+s]
        J['raw'+s]=hd
        fore2=F(fd,hd@p0)@F(wr0-el0,p0).T if abs(fd@(hd@p0))<.95 else D2
        out["upperarm01."+s]=(slerp(sw,D1,.5),a0); out["upperarm02."+s]=(D1,a0+D1@(H("upperarm02."+s)-sh0))
        out["lowerarm01."+s]=(slerp(D2,fore2,.25),e); out["lowerarm02."+s]=(slerp(D2,fore2,.75),e+D2@(H("lowerarm02."+s)-el0)); out["wrist."+s]=(hd,wr)
        cu=g.get("grip",.15); ax=np.cross(f0,p0)
        for i,fn in enumerate(FING):
            acc=np.eye(3)
            for j,n in enumerate(fn):
                if n+"."+s not in B: continue
                c=(8+34*max(0,cu-.4),30+45*max(0,cu-.4),25+60*max(0,cu-.4))[j]*cu if i==0 else (72,88,60)[j]*cu; acc=acc@R(ax if i else nz(ax+.9*p0),c); out[n+"."+s]=(hd@acc,None)
        J["shoulder"+s],J["elbow"+s],J["wrist"+s]=a0,e,wr; J["palm"+s]=wr+hd@(f0*.085+p0*.030); J["tip"+s]=wr+hd@(f0*.17); J["hd"+s]=hd@np.stack([f0,p0,np.cross(f0,p0)],1)
        J["elbang"+s]=math.degrees(math.acos(min(1,max(-1,ud@fd))))
    return out,J
rest={n:B[n].matrix_local.copy() for n in order}
def apply(out,frame=None):
    W={}
    for n in order:
        b=B[n]; pb=rig.pose.bones[n]; par=b.parent.name if b.parent else None
        rm=np.array(rest[n])[:3,:3]
        if n in out:
            Rm,hd=out[n]
            if hd is None: hd=np.array(W[par]@(rest[par].inverted()@b.head_local))
            M=Matrix((Rm@rm).tolist()).to_4x4(); M.translation=Vector(np.asarray(hd,float).tolist())
        else: M=W[par]@(rest[par].inverted()@rest[n])
        W[n]=M; base=(W[par]@rest[par].inverted()@rest[n]) if par else rest[n]
        pb.rotation_mode='QUATERNION'; pb.matrix_basis=base.inverted()@M
        if frame is not None:
            if n in prevq and prevq[n].dot(pb.rotation_quaternion)<0: pb.rotation_quaternion.negate()
            prevq[n]=pb.rotation_quaternion.copy()
            pb.keyframe_insert("rotation_quaternion",frame=frame); pb.keyframe_insert("location",frame=frame)
prevq={}
# ---- timeline
keys=[(k[0],norm(k[1])) for k in X["keys"]]
base=norm(X.get("base",{})); keys=[(t,{**base,**p}) for t,p in keys]
secs=X.get("secs",3); FPS=30; N=round(secs*FPS)
ease=lambda t:t*t*(3-2*t)
T_=X.get("travel",0) # walking: she moves this far towards -y per loop; the view goes along and the floor slides under her
def shift(p,dy):
    if not T_: return p
    mv=lambda v:(v[0],v[1]+dy,v[2]); q={**p,"root":mv(p["root"])}
    for k in("legL","legR","armL","armR"): q[k]={a:mv(v) if a in("foot","hand") else v for a,v in p[k].items()}
    return q
def at(t): return shift(at0(t),T_*t)
def at0(t):
    if X.get("flow"): # constant motion without stops at the keys (circles, jogging, punches): a moving average of straight lines
        w=X["flow"] if X["flow"] is not True else .05; q=raw(t-w,lambda u:u)
        for i in range(1,9): q=lerp(q,raw(t-w+w*i/4,lambda u:u),1/(i+1))
        return q
    return raw(t,ease)
def raw(t,ease):
    lap=math.floor(t); t%=1
    for (a,p),(b,q) in zip(keys,keys[1:]+[(1,shift(keys[0][1],-T_))]):
        if a<=t<=b: 
            pose=lerp(p,q,ease((t-a)/(b-a)) if b>a else 0); break
    br=math.sin(2*math.pi*t*max(1,round(secs/3.5)))*(0 if X.get('flow') else 1); s=pose.get("spine",(0,0,0)); return shift({**pose,"spine":(s[0]-br*.6,s[1],s[2])},-T_*lap)
# ---- muscles
me=body.data; n=len(me.vertices); arr=lambda k:(lambda a:(me.attributes[k].data.foreach_get("value",a),a)[1])(np.zeros(n,np.float32))
hot=np.zeros(n,np.float32); warm=hot.copy(); fib=hot.copy(); vx=np.zeros(n*3,np.float32); me.vertices.foreach_get("co",vx); vx=vx[::3]
def msk(k):
    side=1.
    if k[-2:] in(".L",".R"): side=np.clip(vx*(1 if k[-1]=="L" else -1)/.01+.5,0,1); k=k[:-2]
    return arr("m_"+k)*side,arr("f_"+k)
for k in X["primary"]:
    m,f=msk(k); fib=np.where(m>hot,f,fib); hot=np.maximum(hot,m)
for k in X.get("secondary",[]):
    m,f=msk(k); warm=np.maximum(warm,m)
for k,a in(("hot",hot),("warm",warm*(1-hot)),("fib",fib)): me.attributes[k].data.foreach_set("value",a.astype(np.float32))
brk=None
if any("breath" in p for _,p in keys): # breath 0..1: the ribs and belly widen, as a shape key made here so that the .blend files need nothing
    body.shape_key_add(name="rest"); brk=body.shape_key_add(name="breath"); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); co=np.zeros(n*3,np.float32); me.vertices.foreach_get("co",co); co=co.reshape(-1,3)
    ga={g.index for g in body.vertex_groups if g.name.startswith(("upperarm","lowerarm","wrist","finger","metacarpal"))}; wa=np.array([sum(g.weight for g in v.groups if g.group in ga) for v in me.vertices])
    w_=.022*ss(.95,1.10,co[:,2])*ss(1.36,1.24,co[:,2])*ss(.07,.0,co[:,1])*ss(.4,.1,wa); d_=co*(1,1,0); d_/=np.maximum(np.linalg.norm(d_,axis=1),.02)[:,None]; brk.data.foreach_set("co",(co+d_*w_[:,None]).astype(np.float32).ravel())
def put_breath(p,frame=None):
    if brk:
        brk.value=p.get("breath",0)
        if frame is not None: brk.keyframe_insert("value",frame=frame)
SKIP={"body","nipple","genitals","ears","scalp","lips","fingernails","toenails"}
actn=D.materials["Body"].node_tree.nodes["Act"].outputs[0]; act=lambda p:.35+.65*p.get("act",1)
def frames(): # the poses of all frames; hand turns are averaged over a few frames so that a palm never flips at once
    P=[at(i/N) for i in range(N)]; raw_=[solve(p)[1] for p in P]; w=X.get("hand_smooth",5)
    for s in "LR":
        Q=[Matrix(j["raw"+s].tolist()).to_quaternion() for j in raw_]
        for i in range(N):
            acc=Quaternion((0,0,0,0))
            for k in range(-w,w+1):
                q=Q[(i+k)%N].copy(); g=math.exp(-(k/(w*.5))**2/2)
                if q.dot(Q[i])<0: q.negate()
                acc=Quaternion([a+b*g for a,b in zip(acc,q)])
            P[i]["_hd"+s]=np.array(acc.normalized().to_matrix())
    return P
# ---- set
def rgb(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4))+(1,)
def mat(name,col,rough=.6,metal=0):
    m=D.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value=rgb(col); b.inputs["Roughness"].default_value=rough; b.inputs["Metallic"].default_value=metal; return m
def finish(o,m,bev=0):
    o.data.materials.clear(); o.data.materials.append(m)
    if bev: x=o.modifiers.new("b",'BEVEL'); x.width=bev; x.segments=4
    for p in o.data.polygons: p.use_smooth=bool(bev)
    return o
def box(sz,loc,m,bev=.008,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=[rad(a) for a in rot]); o=bpy.context.object; o.scale=sz; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return finish(o,m,bev)
def cyl(r,d,loc,rot,m,bev=0,v=32):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=v); return finish(bpy.context.object,m,bev)
WALL,YEL,DARK=mat("Wall","38b1e6",.9),mat("Yel","f6b93b",.5),mat("Dark","2f2a33",.55)
fl=box((14,14,.02),(0,0,-.017),mat("Floor","e9c08a",.55),0); nt=fl.data.materials[0].node_tree; N_=nt.nodes; L_=nt.links
tc=N_.new("ShaderNodeTexCoord"); br=N_.new("ShaderNodeTexBrick"); br.inputs["Color1"].default_value=rgb("d9a468"); br.inputs["Color2"].default_value=rgb("cf985a"); br.inputs["Mortar"].default_value=rgb("ab7743")
br.inputs["Scale"].default_value=1; br.inputs["Mortar Size"].default_value=.003; br.inputs["Brick Width"].default_value=1.6; br.inputs["Row Height"].default_value=.13; L_.new(tc.outputs["Object"],br.inputs["Vector"]); L_.new(br.outputs["Color"],N_["Principled BSDF"].inputs["Base Color"])
if T_: br.inputs["Color2"].default_value=br.inputs["Color1"].default_value # identical planks, so the sliding floor loops (T_ must be a multiple of .26)
def put_floor(t,frame=None):
    if T_:
        fl.location.y=T_*t
        if frame is not None: fl.keyframe_insert("location",frame=frame)
props=X.get("props",[]); yaw=X.get("yaw",0)
matm=mat("Mat",X.get("matcolor","4b3a55"),.85)
if "mat" in props:
    c=X.get("mat_at",(0,0)); L=X.get("mat_size",(.72,1.95)); box((L[0],L[1],.012),(c[0],c[1],0),matm,.005)   # top at z=.006
    box((L[0]-.05,.012,.0125),(c[0],c[1]-L[1]/2+.05,.0003),YEL,0); box((L[0]-.05,.012,.0125),(c[0],c[1]+L[1]/2-.05,.0003),YEL,0)
def bench(b):  # {"at":(x,y),"len":1.2,"w":.30,"h":.44,"rot":0}
    x,y=b.get("at",(0,0)); l,w,h=b.get("len",1.2),b.get("w",.30),b.get("h",.44); e=D.objects.new("bench",None); sc.collection.objects.link(e); ps=[box((w,l,.07),(0,0,h-.035),DARK,.025),box((w*.55,l*.9,.03),(0,0,h-.085),YEL,.005)]
    for s in(-1,1): ps+=[box((.045,.045,h-.09),(0,s*l*.36,(h-.09)/2),DARK,.006),box((w*1.35,.05,.04),(0,s*l*.36,.012),DARK,.008)]
    for o in ps: o.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,rad(b.get("rot",0)))
def chair(b):  # seat with a back on its +Y side
    x,y=b.get("at",(0,0)); h=b.get("h",.45); e=D.objects.new("chair",None); sc.collection.objects.link(e); ps=[box((.44,.42,.05),(0,0,h-.025),YEL,.015),box((.42,.035,.26),(0,.2,h+.33),YEL,.015)]
    for a in(-.18,.18):
        ps+=[box((.035,.035,h-.05),(a,-.17,(h-.05)/2),DARK,.006),box((.035,.035,h+.42),(a,.2,(h+.42)/2),DARK,.006)]
    for o in ps: o.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,rad(b.get("rot",0)))
if "bench" in X: bench(X["bench"])
if "chair" in X: chair(X["chair"])
bells=[]
def bell(where,r=.050,l=.20):
    e=D.objects.new("bell",None); sc.collection.objects.link(e); ps=[cyl(.014,l,(0,0,0),(0,0,0),mat("Steel","c9ced6",.3,.8))]
    for s in(-1,1): ps+=[cyl(r,.052,(0,0,s*(l/2-.016)),(0,0,0),DARK,.008,40),cyl(r*.62,.006,(0,0,s*(l/2+.012)),(0,0,0),YEL,.002)]
    for o in ps: o.parent=e
    e.rotation_mode='QUATERNION'; bells.append((where,e))
if "dumbbells" in props: bell("L"); bell("R")
for w in("L","R","both"):   # "dumbbell_both": one upright bell between the palms
    if "dumbbell_"+w in props: bell(w,*((.062,.22) if w=="both" else ()))
def put_bells(J,frame=None):
    for w,e in bells:
        if w=="both": a=(J["palmL"]+J["palmR"])/2; m=nz(X["bell_axis"]) if "bell_axis" in X else nz(J["head"]-J["pelvis"]) if 0 else ZZ; q=Matrix(arc(ZZ,m).tolist()).to_quaternion()
        else: a=J["palm"+w]; q=Matrix(arc(ZZ,J["hd"+w][:,2]).tolist()).to_quaternion()
        if frame is not None and e.name in prevq and prevq[e.name].dot(q)<0: q.negate()
        prevq[e.name]=q.copy(); e.location=a.tolist(); e.rotation_quaternion=q
        if frame is not None: e.keyframe_insert("location",frame=frame); e.keyframe_insert("rotation_quaternion",frame=frame)
# ---- machines: EX["machine"]=f(J,t) returns the same list of parts for every moment, placed from her joints J and the time t (0..1):
#   ("box",centre,(x,y,z) size,colour[,turn]) turn = (rx,ry,rz) degrees or a 3x3 matrix, ("rod",from,to,radius,colour): a tube whose length may change
MATS={}; mach=[]
COL=dict(frame=("3a3541",.5,0),pad=("2b2630",.75,0),yel=("f6b93b",.5,0),steel=("c9ced6",.3,.8),belt=("25212a",.9,0),mark=("55505c",.9,0),plate=("4a4552",.55,.2),cable=("1b181f",.5,0),screen=("7fd6ff",.4,0),red=("e2574c",.5,0))
def put_machine(J,t,frame=None):
    if "machine" not in X: return
    for i,q in enumerate(X["machine"](J,t%1)):
        c=q[4] if q[0]=="rod" else q[3]
        if c not in MATS: MATS[c]=mat("M_"+c,*COL[c])
        if q[0]=="rod":
            a,b=np.array(q[1],float),np.array(q[2],float); l=np.linalg.norm(b-a); at_=(a+b)/2; Rm=arc(ZZ,b-a)
            if i==len(mach): mach.append((cyl(q[3],l,(0,0,0),(0,0,0),MATS[c],min(.006,q[3]*.3),28),l))
            sc_=(1,1,l/mach[i][1])
        else:
            at_=np.array(q[1],float); u=q[4] if len(q)>4 else (0,0,0); Rm=np.array(u) if np.shape(u)==(3,3) else R(ZZ,u[2])@R(YY,u[1])@R(XX,u[0])
            if i==len(mach): mach.append((box(q[2],(0,0,0),MATS[c],min(.02,min(q[2])*.3)),1))
            sc_=(1,1,1)
        o=mach[i][0]; o.rotation_mode='QUATERNION'; o.location=at_.tolist(); o.rotation_quaternion=Matrix(Rm.tolist()).to_quaternion(); o.scale=sc_
        if frame is not None:
            for k in("location","rotation_quaternion","scale"): o.keyframe_insert(k,frame=frame)
# ---- camera: az 0 = in front of her world -Y side, 90 = from her left (+X), 180 = behind
sols=[solve(at(i/24)) for i in range(24)]
pts=np.array([J[k] for _,J in sols for k in J if isinstance(J[k],np.ndarray) and J[k].shape==(3,)]+[tuple(e) for e in X.get("frame_also",[])])
if "crop_z" in X: pts[:,2]=np.maximum(pts[:,2],X["crop_z"]) # closer framing: nothing below this height is needed
az,el=X.get("cam",(90,10)); az,el=rad(az),rad(el); cd=np.array([math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)])
rt=nz(np.cross(ZZ,cd)); up=np.cross(cd,rt); lens=X.get("lens",60); fx=18/lens; fy=fx*9/16; m=X.get("zoom",1)
px,py,pd=pts@rt,pts@up,pts@cd; pad=.10
def fit(cx,cy,d): return max(np.max((abs(px-cx)+pad)/(d-pd)/fx),np.max((abs(py-cy)+pad)/(d-pd)/fy))
cx,cy=(px.min()+px.max())/2,(py.min()+py.max())/2; d=1.5+pd.max()
for _ in range(60):
    d2=d; 
    while fit(cx,cy,d2)>.94*m: d2*=1.01
    d=d2; sx,sy=(px-cx)/(d-pd),(py-cy)/(d-pd); cx+=(sx.max()+sx.min())/2*(d-pd.mean()); cy+=(sy.max()+sy.min())/2*(d-pd.mean())
cam=D.objects.new("cam",D.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=lens; cam.data.sensor_width=36
C=cx*rt+cy*up+d*cd; cam.location=C.tolist(); cam.rotation_euler=Matrix(np.stack([rt,up,cd],1).tolist()).to_euler()
# backdrop: a wall square to the view, behind everything
flat=nz(-cd*(1,1,0)); wd=2.6; wc=np.array([pts[:,0].mean(),pts[:,1].mean(),0])+flat*wd; za=math.degrees(math.atan2(flat[1],flat[0]))-90+X.get("wall_turn",14)
box((16,.05,6),(wc[0],wc[1],2.98),WALL,0,(0,0,za)); w2=wc-flat*.04; box((16,.05,.09),(w2[0],w2[1],.03),DARK,0,(0,0,za)); box((16,.052,.014),(w2[0],w2[1],.082),YEL,0,(0,0,za))
def light(t,loc,to,e,size,col=(1,1,1)):
    o=D.objects.new("l",D.lights.new("l",t)); sc.collection.objects.link(o); o.data.energy=e; o.data.color=col; o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if t=='AREA': o.data.size=size
    else: o.data.angle=size
mid=(pts.min(0)+pts.max(0))/2; P=lambda r,u,f:(mid+rt*r+ZZ*u+cd*(1,1,0)*f).tolist()
light('SUN',P(-1.6,3.2,2.2),mid.tolist(),2.5,rad(5),(1,.97,.92)); light('AREA',P(2.6,1.6,1.4),mid.tolist(),45,2,(.85,.93,1)); light('AREA',P(1.2,2.2,-1.9),mid.tolist(),110,1.2)
w=D.worlds.new("w"); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes["Background"]; bg.inputs[0].default_value=(.80,.88,1,1); bg.inputs[1].default_value=.5
r=sc.render; r.engine='BLENDER_EEVEE'; sc.eevee.taa_render_samples=X.get("samples",24); sc.view_settings.view_transform='Standard'; r.resolution_x,r.resolution_y=960,540; r.fps=FPS
sc.eevee.use_fast_gi=True; sc.eevee.use_raytracing=False
name=os.path.splitext(os.path.basename(EX))[0]; os.makedirs(OUT,exist_ok=True)
gn={g.index:g.name for g in body.vertex_groups}; dom=[gn.get(max(v.groups,key=lambda g:g.weight if not gn[g.group][0].isupper() and gn[g.group] not in SKIP else 0).group,'') if v.groups else '' for v in me.vertices] if mode=='--sheet' else []
def part(*pre): return np.array([d.startswith(pre) for d in dom]) if dom else None
PART={"trunk":part("spine","root","pelvis","breast","clavicle","shoulder"),"thighs":part("upperleg"),"shins":part("lowerleg"),"arms":part("upperarm","lowerarm"),"hands":part("wrist","finger","metacarpal")}
def check():
    dg=bpy.context.evaluated_depsgraph_get(); bad=[]
    for t,_ in keys+[((keys[i][0]+(keys[i+1][0] if i+1<len(keys) else 1))/2,0) for i in range(len(keys))]:
        o,J=solve(at(t)); apply(o); bpy.context.view_layer.update(); msg=[]
        for ob in("Human","Shoes","Bun","Head"):
            e=D.objects[ob].evaluated_get(dg); v=np.zeros(len(e.data.vertices)*3,np.float32); e.data.vertices.foreach_get("co",v); v=v.reshape(-1,3); lo=v[v[:,2].argmin()]; msg.append(f"{ob} min z {lo[2]:+.3f} at ({lo[0]:.2f},{lo[1]:.2f})")
            if ob=="Human":
                for nm,sel_ in PART.items(): q=v[sel_]; lo=q[q[:,2].argmin()]; msg.append(f"{nm} {lo[2]:+.3f} at ({lo[0]:.2f},{lo[1]:.2f})")
        for k in J:
            if k.startswith("over_") and J[k]>.004: msg.append(f"OUT OF REACH {k[5:]} by {J[k]*100:.1f} cm")
        print(f"[t={t:.2f}] "+"; ".join(msg)+" | "+" ".join(f"{k}={J[k]:.0f}" for k in J if "ang" in k)+" | "+" ".join(f"{k}=({J[k][0]:.2f},{J[k][1]:.2f},{J[k][2]:.2f})" for k in("shoulderL","hipL","kneeL","ankleL","toeL","elbowL","wristL","palmL","head")))
if mode=="--motion": # every frame: joint speed, sudden jumps, hand flips, floor contact
    P_=frames(); fr=[solve(p)[1] for p in P_]; ks=[k for k in fr[0] if isinstance(fr[0][k],np.ndarray) and not k.startswith('raw')]; out=[]
    for k in ks:
        a=np.array([f[k] for f in fr]).reshape(N,-1); d=np.linalg.norm(np.roll(a,-1,0)-a,axis=1); j=np.linalg.norm(np.roll(a,-1,0)-2*a+np.roll(a,1,0),axis=1); i=int(j.argmax()); lim=.25 if k.startswith("hd") else .035
        if j[i]>lim: out.append(f"{k} jolt {j[i]:.3f} at t={i/N:.2f} (max speed {d.max():.3f})")
    ov=max((f[k],k) for f in fr for k in f if k.startswith("over_")) if any(k.startswith("over_") for k in fr[0]) else (0,"")
    dg=bpy.context.evaluated_depsgraph_get(); low=(9,"",0)
    for i in range(0,N,max(1,N//30)):
        apply(solve(P_[i])[0]); bpy.context.view_layer.update()
        for ob in("Human","Shoes","Bun","Head"):
            e=D.objects[ob].evaluated_get(dg); v=np.zeros(len(e.data.vertices)*3,np.float32); e.data.vertices.foreach_get("co",v); low=min(low,(float(v[2::3].min()),ob,i/N))
    print("MOTION",name,"|","low %.3f %s t=%.2f"%low,"" if low[0]>-.04 else "TOO LOW","| reach %.3f %s"%ov,"|","; ".join(out) or "smooth"); sys.exit()
if mode in("--sheet","--still","--strip"):
    if mode=="--sheet": check()
    ts=[max((at(i/60).get("act",1),-abs(i-30),i/60) for i in range(60))[2] if A[2]=="max" else float(A[2])] if mode=="--still" else sorted({k[0] for k in keys}|{(keys[i][0]+(keys[i+1][0] if i+1<len(keys) else 1))/2 for i in range(len(keys))})
    if mode=="--strip": ts=[i/5 for i in range(5)]; mode="--sheet"; strip=5
    fs=[]
    if mode=="--sheet": r.resolution_percentage=60; sc.eevee.taa_render_samples=8
    r.image_settings.file_format='JPEG' if mode=="--still" else 'PNG'; r.image_settings.quality=86
    for i,t in enumerate(ts):
        o,J=solve(at(t)); apply(o); put_bells(J); put_machine(J,t); put_floor(t); put_breath(at(t)); actn.default_value=act(at(t)); r.filepath=f"{OUT}/{name}"+(".jpg" if mode=="--still" else f"_s{i}.png"); bpy.ops.render.render(write_still=True); fs.append(r.filepath)
    if mode=="--sheet":
        ims=[]
        for f in fs:
            i=D.images.load(f); w_,h_=i.size; ims.append(np.array(i.pixels[:]).reshape(h_,w_,4)); os.remove(f)
        cols=globals().get("strip") or (2 if len(ims)<5 else 3); rows=-(-len(ims)//cols); Mo=np.ones((rows*h_,cols*w_,4))
        for k,i in enumerate(ims): q=rows-1-k//cols; Mo[q*h_:(q+1)*h_,(k%cols)*w_:(k%cols+1)*w_]=i
        im=D.images.new("o",cols*w_,rows*h_); im.pixels=Mo.ravel(); im.filepath_raw=f"{OUT}/{name}_{"strip" if "strip" in globals() else "sheet"}.png"; im.file_format='PNG'; im.save(); print("SHEET",im.filepath_raw,"times",[round(t,2) for t in ts])
else:
    P_=frames()
    for i in range(N):
        p=P_[i]; o,J=solve(p); apply(o,i+1); put_bells(J,i+1); put_machine(J,i/N,i+1); put_floor(i/N,i+1); put_breath(p,i+1); actn.default_value=act(p); actn.keyframe_insert("default_value",frame=i+1)
    sc.frame_start,sc.frame_end=1,N; s=r.image_settings; s.media_type='VIDEO'; s.file_format='FFMPEG'; r.ffmpeg.format='MPEG4'; r.ffmpeg.codec='H264'; r.ffmpeg.constant_rate_factor='MEDIUM'; r.ffmpeg.audio_codec='NONE'; r.ffmpeg.gopsize=30
    r.filepath=f"{OUT}/{name}.mp4"; r.use_file_extension=False; bpy.ops.render.render(animation=True); print("VIDEO",r.filepath,N,"frames")
