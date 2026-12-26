G={"foot":(.11,-.42,.075),"knee":(.05,-.3,1),"toes":(.08,-1,0)}
from mathutils import Matrix,Vector
from math import radians as r
V=lambda p,f,tw,v:tuple(Matrix.Rotation(r(p),3,"X")@Matrix.Rotation(r(tw),3,"Z")@Matrix.Rotation(r(f),3,"X")@Vector(v))  # direction carried by the chest
HB=lambda p,f,tw=0:{s:{"sh":(8,112,84),"elbowflex":123,"grip":.12,"fingers":V(p,f,tw,(-g,.12,.3)),"palm":V(p,f,tw,(-g*.3,-1,0))} for s,g in(("armL",1),("armR",-1))}  # fingertips behind the ears
Z=(0,.01,.092)
dn=dict(root=Z,rot=(-99,0,0),spine=(18,0,0),head=(0,0,0),legs=G,act=.1,**HB(-99,18))
up=dict(root=Z,rot=(-104,0,0),spine=(44,0,0),head=(10,0,0),legs=G,act=1,**HB(-104,44))
EX=dict(primary=["abs"],secondary=["obliques"],props=["mat"],mat_at=(0,.15),secs=3.5,cam=(66,14),
 keys=[(0,dn),(.05,dn),(.42,up),(.54,up),(.95,dn)])
