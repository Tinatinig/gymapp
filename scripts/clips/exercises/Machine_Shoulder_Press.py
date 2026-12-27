import numpy as np
V=lambda *a:np.array(a,float)
hold=lambda J,s:J["palm"+s]-J["hd"+s][:,0]*.018 # where the handle lies: across the palm, under the knuckles
def grip(P,f,p): # wrist position and hand direction that put the middle of the palm at P
    f=V(*f)/np.linalg.norm(f); p=V(*p); p=p-f*(p@f); p/=np.linalg.norm(p); return dict(hand=tuple(V(*P)-.085*f-.03*p),fingers=tuple(f),palm=tuple(p))
# Plate-loaded press: the levers turn round a pivot behind her, the plates sit on the levers and rise with the handles.
PV=V(.47,.72,1.30)
def pose(P,act,elbow): return dict(arms=dict(grip(P,(0,-.12,1),(0,-1,-.12)),elbow=elbow,grip=.95),act=act)
low=pose((.30,.07,1.15),.4,(.8,-.35,-1))
top=pose((.25,.10,1.55),1,(1,-.3,-.2))
def machine(J,t):
    P=[]
    for s,k in((1,"L"),(-1,"R")):
        q=hold(J,k); pv=PV*V(s,1,1); o=V(s,0,0); e=V(s*.47,q[1],q[2]); h=pv+(e-pv)*.42
        P+=[("rod",pv,e,.024,"frame"),("rod",V(s*.20,q[1],q[2]),e+o*.012,.016,"yel"),("rod",h,h+o*.19,.018,"steel"),("rod",h+o*.03,h+o*.075,.15,"plate"),("rod",h+o*.08,h+o*.125,.15,"plate"),("rod",h+o*.126,h+o*.14,.045,"yel"),
            ("rod",pv-o*.045,pv+o*.045,.042,"steel"),("rod",(s*.40,.72,.03),(s*.40,.72,1.30),.028,"frame"),("rod",(s*.40,-.30,.03),(s*.40,.80,.03),.028,"frame")]
    return P+SEAT
SEAT=[("rod",(-.47,.72,1.30),(.47,.72,1.30),.026,"frame"),("box",(0,.12,.395),(.38,.38,.07),"pad"),("box",(0,.272,.84),(.30,.07,.80),"pad",(0,0,0)),("rod",(0,.335,.03),(0,.335,1.12),.03,"frame"),("rod",(0,.12,.37),(0,.12,.12),.03,"frame"),("rod",(0,.10,.12),(0,.38,.12),.028,"frame"),
    ("rod",(-.40,.36,.03),(.40,.36,.03),.028,"frame"),("rod",(-.40,.72,.03),(.40,.72,.03),.028,"frame"),("rod",(0,.36,1.05),(0,.72,1.05),.026,"frame"),("rod",(-.40,.72,1.05),(.40,.72,1.05),.026,"frame")]
EX=dict(primary=["front_delts","side_delts"],secondary=["triceps","traps"],secs=3.8,cam=(32,9),machine=machine,frame_also=[(.45,.75,.05),(.62,.4,1.6)],
 base=dict(root=(0,.13,.53),rot=(-4,0,0),spine=(0,0,0),head=(4,0,0),legs=dict(foot=(.17,-.25,.075),knee=(.12,-.6,1),toes=(.22,-1,0))),
 keys=[(0,low),(.06,low),(.42,top),(.52,top),(.95,low)])
