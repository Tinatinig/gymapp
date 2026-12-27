import numpy as np
V=lambda *a:np.array(a,float)
hold=lambda J,s:J["palm"+s]-J["hd"+s][:,0]*.018 # where the handle lies: across the palm, under the knuckles
def grip(P,f,p): # wrist position and hand direction that put the middle of the palm at P
    f=V(*f)/np.linalg.norm(f); p=V(*p); p=p-f*(p@f); p/=np.linalg.norm(p); return dict(hand=tuple(V(*P)-.085*f-.03*p),fingers=tuple(f),palm=tuple(p))
# Plate-loaded press: each lever turns round a low pivot; the arm behind the pivot carries the plates and rises when she presses.
PV=V(.50,-.185,.36)
def pose(y,act,reach,elbow): return dict(arms=dict(grip((.33,y,.90),(0,-1,.35),(0,-.35,-1)),elbow=elbow,grip=.95,reach=reach),act=act)
back=pose(.015,.4,-8,(.9,.5,-.75))
press=pose(-.36,1,0,(1,.1,-.9))
def machine(J,t):
    P=[]
    for s,k in((1,"L"),(-1,"R")):
        q=hold(J,k); pv=PV*V(s,1,1); e=V(s*.50,q[1],q[2]); u=(e-pv)/np.linalg.norm(e-pv); r=V(0,-u[2],u[1])*-1 # r: square to the lever, backwards
        h=pv+r*.46; o=V(s,0,0)
        P+=[("rod",pv,e,.024,"frame"),("rod",q-o*.075,e+o*.012,.016,"yel"),("rod",pv,h,.024,"frame"),("rod",h,h+o*.20,.018,"steel"),("rod",h+o*.03,h+o*.075,.155,"plate"),("rod",h+o*.08,h+o*.125,.155,"plate"),("rod",h+o*.126,h+o*.14,.045,"yel"),
            ("rod",pv-o*.045,pv+o*.045,.042,"steel"),("rod",pv-o*.04,(s*.46,PV[1],.03),.026,"frame"),("rod",(s*.46,-.40,.03),(s*.46,.55,.03),.028,"frame")]
    return P+SEAT
SEAT=[("box",(0,.12,.395),(.38,.38,.07),"pad"),("box",(0,.283,.86),(.32,.07,.84),"pad",(-2,0,0)),("rod",(0,.35,.03),(0,.35,1.15),.03,"frame"),("rod",(0,.12,.37),(0,.12,.12),.03,"frame"),("rod",(0,.10,.12),(0,.38,.12),.028,"frame"),
    ("rod",(-.46,.36,.03),(.46,.36,.03),.028,"frame"),("rod",(0,.34,.75),(0,.37,.75),.05,"yel")]
EX=dict(primary=["chest"],secondary=["front_delts","triceps"],secs=3.8,cam=(38,10),machine=machine,frame_also=[(.6,.4,.05),(-.5,-.4,.05)],
 base=dict(root=(0,.13,.53),rot=(-4,0,0),spine=(0,0,0),head=(4,0,0),legs=dict(foot=(.17,-.25,.075),knee=(.12,-.6,1),toes=(.22,-1,0))),
 keys=[(0,back),(.06,back),(.42,press),(.52,press),(.95,back)])
