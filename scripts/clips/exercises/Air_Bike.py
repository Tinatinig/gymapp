from mathutils import Matrix,Vector
from math import radians as r
V=lambda p,f,tw,v:tuple(Matrix.Rotation(r(p),3,"X")@Matrix.Rotation(r(tw),3,"Z")@Matrix.Rotation(r(f),3,"X")@Vector(v))  # direction carried by the chest
HB=lambda p,f,tw=0:{s:{"sh":(8,112,84),"elbowflex":123,"grip":.12,"fingers":V(p,f,tw,(-g,.12,.3)),"palm":V(p,f,tw,(-g*.3,-1,0))} for s,g in(("armL",1),("armR",-1))}  # fingertips behind the ears
P=lambda tw,L,R,act:dict(root=(0,.01,.097),rot=(-101,0,0),spine=(45,0,tw),head=(8,0,0),legL=L,legR=R,act=act,**HB(-101,45,tw))
B={"hip":(98,0,0),"kneeflex":108,"ankle":20}; M={"hip":(56,0,0),"kneeflex":62,"ankle":25}; O={"hip":(12,0,0),"kneeflex":5,"ankle":30}
a=P(-30,O,B,1); m=P(0,M,M,.7); l=P(30,B,O,1)
EX=dict(primary=["obliques","abs"],secondary=["hip_flexors"],props=["mat"],mat_at=(0,0),mat_size=(.72,2.05),secs=4,cam=(66,16),
 keys=[(0,a),(.08,a),(.5,l),(.58,l)])
