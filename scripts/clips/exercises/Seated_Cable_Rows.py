import numpy as np
V=lambda *a:np.array(a,float)
hold=lambda J,s:J["palm"+s]-J["hd"+s][:,0]*.018 # where the handle lies: across the palm, under the knuckles
def grip(P,f,p): # wrist position and hand direction that put the middle of the palm at P
    f=V(*f)/np.linalg.norm(f); p=V(*p); p=p-f*(p@f); p/=np.linalg.norm(p); return dict(hand=tuple(V(*P)-.085*f-.03*p),fingers=tuple(f),palm=tuple(p))
def wheel(y,z,x=0,r=.05): return [("rod",(x-.014,y,z),(x+.014,y,z),r,"steel"),("rod",(x-.02,y,z),(x+.02,y,z),.016,"yel")]
def stack(y,lift,top): # weight stack between two posts: the upper plates ride up the guide rods with the cable
    P=[("box",(0,y,.03),(.60,.34,.05),"frame"),("box",(0,y,top),(.56,.10,.07),"frame")]
    for s in(-1,1): P+=[("box",(s*.25,y,top/2),(.06,.10,top),"frame"),("rod",(s*.10,y,.05),(s*.10,y,top),.011,"steel")]
    P+=[("box",(0,y,.09+.045*i),(.36,.17,.040),"plate") for i in range(6)]+[("box",(0,y,.36+.045*i+lift),(.36,.17,.040),"plate") for i in range(5)]
    return P+[("rod",(0,y+.08,.54+lift),(0,y+.12,.54+lift),.014,"yel"),("rod",(0,y,.55+lift),(0,y,top-.05),.007,"cable")]
# She faces the tower (-y), feet on the plate; the cable runs level from the pulley to the close handle.
FR=(0,-1.10,.74)
def pose(P,lean,act,elbow,reach):
    return dict(rot=(lean,0,0),head=(-lean*.6,0,0),arms=dict(grip(P,(-.05,-1,.05),(-1,0,0)),elbow=elbow,grip=.95,reach=reach),act=act)
out_=pose((.055,-.57,.76),6,.35,(.35,.2,-1),8)
in_=pose((.055,-.175,.72),-3,1,(.35,1,-.25),-14)
def machine(J,t):
    a,b=hold(J,"L"),hold(J,"R"); c=(a+b)/2; n=c+V(0,-.13,0); d=V(0,0,.055); lift=max(0,np.linalg.norm(n-V(*FR))-.413)
    P=stack(-1.40,lift,1.60)+wheel(-1.12,.69)+wheel(-1.12,1.52)+wheel(-1.40,1.52)
    P+=[("rod",FR,n,.007,"cable"),("rod",(0,-1.17,.69),(0,-1.17,1.52),.007,"cable"),("rod",(0,-1.12,1.57),(0,-1.40,1.57),.007,"cable"),("box",(0,-1.24,1.60),(.07,.36,.06),"frame"),
        ("box",(0,-1.22,.69),(.035,.05,.05),"frame"),("box",(0,-1.24,.40),(.07,.07,.70),"frame")]
    for q in(a,b): P+=[("rod",q-d,q+d,.015,"yel"),("rod",q-d,n,.009,"steel"),("rod",q+d,n,.009,"steel")]
    P+=[("rod",n+V(0,.012,0),n+V(0,-.03,0),.016,"steel"),("box",(0,.05,.325),(.34,.52,.07),"pad"),("box",(0,-.45,.25),(.08,1.50,.07),"frame"),("box",(0,.18,.13),(.07,.07,.22),"frame"),("box",(0,.18,.03),(.5,.07,.05),"frame")]
    for s in(-1,1): P+=[("box",(s*.15,-.850,.42),(.16,.025,.30),"plate",(-8,0,0)),("box",(s*.15,-.868,.42),(.05,.02,.24),"yel",(-8,0,0))]
    return P+[("rod",(-.2,-.89,.34),(.2,-.89,.34),.022,"frame"),("box",(0,-.89,.30),(.07,.05,.10),"frame")]
EX=dict(primary=["lats","upper_back"],secondary=["biceps","rear_delts","traps"],secs=3.8,cam=(128,12),machine=machine,frame_also=[(0,-1.4,1.45),(.2,-1.4,.05),(0,.3,.05)],
 base=dict(root=(0,.03,.455),spine=(0,0,0),legs=dict(foot=(.15,-.745,.37),knee=(.12,0,1),toes=(.12,-.14,1),sole=(0,-1,-.14))),
 keys=[(0,out_),(.06,out_),(.44,in_),(.54,in_),(.96,out_)])
