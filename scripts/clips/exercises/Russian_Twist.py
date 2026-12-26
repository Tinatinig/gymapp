import math
G={"foot":(.11,-.50,.081),"knee":(.02,-.5,1),"toes":(.08,-1,0)}
def k(tw,act,br=0):
    a=math.radians(tw*1.35); r=.27+.06*abs(tw)/38; x,y=r*math.sin(a),-r*math.cos(a)
    c=math.cos(a); d=lambda v:(v[0]*math.cos(a)-v[1]*math.sin(a),v[0]*math.sin(a)+v[1]*math.cos(a),v[2])
    h=lambda s:tuple(q+w for q,w in zip((x,.26+y,.47-.21*(1-c)),d((s*.035,.03,0))))
    arm=lambda s:{"hand":h(s),"elbow":d((s*1,.5,-.7)),"fingers":d((-s*.35,-1,.15)),"palm":d((-s*1,.35,0)),"grip":.55}
    return dict(root=(0,.03,.105),rot=(-36,0,0),spine=(8,0,tw),head=(10,0,0),legs=G,armL=arm(1),armR=arm(-1),act=act)
EX=dict(primary=["obliques","abs"],secondary=["hip_flexors"],props=["mat"],mat_at=(0,-.10),secs=4,flow=.04,cam=(20,16),
 keys=[(0,k(-38,1)),(.06,k(-38,1)),(.17,k(-20,.75)),(.28,k(0,.5)),(.39,k(20,.75)),(.50,k(38,1)),(.56,k(38,1)),(.67,k(20,.75)),(.78,k(0,.5)),(.89,k(-20,.75))])
