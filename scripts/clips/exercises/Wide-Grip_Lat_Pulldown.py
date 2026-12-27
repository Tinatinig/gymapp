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
# She faces the tower (-y); the bar hangs on a straight cable from the front pulley.
FR=(0,-.17,1.92)
def pose(P,lean,f,elbow,act,**k):
    return dict(rot=(-lean,0,0),head=(k.get("h",0),0,0),arms=dict(grip(P,f,(0,-1,.0)),elbow=elbow,grip=.95,reach=k.get("reach",0)),act=act)
top=pose((.42,-.13,1.44),8,(.2,-.1,1),(.9,-.3,-.4),.35,h=-2)
low=pose((.42,-.125,.935),17,(.2,-.25,1),(.55,.45,-1),1,h=4,reach=-8)
def machine(J,t):
    c=(hold(J,"L")+hold(J,"R"))/2; x=J["palmL"][0]; h=c+V(0,0,.09); lift=max(0,1.522-h[2])
    P=stack(-.95,lift,1.98)+wheel(-.22,1.90)+wheel(-.95,1.90)
    P+=[("box",(0,-.56,1.99),(.08,.86,.07),"frame"),("rod",(0,-.22,1.95),(0,-.95,1.95),.007,"cable"),("rod",FR,h,.007,"cable")]
    P+=[("rod",h,c+V(0,0,.024),.018,"yel"),("rod",c+V(-x+.12,0,.024),c+V(x-.12,0,.024),.014,"steel")]
    for s in(-1,1): P+=[("rod",c+V(s*(x-.12),0,.024),c+V(s*(x+.12),0,-.024),.014,"steel")]
    P+=[("box",(0,.02,.395),(.36,.36,.07),"pad"),("rod",(0,.02,.37),(0,.02,.03),.03,"frame"),("box",(0,-.35,.03),(.07,1.05,.05),"frame"),("box",(0,.17,.03),(.5,.07,.05),"frame"),
        ("box",(0,-.30,.34),(.05,.05,.62),"frame"),("rod",(-.27,-.30,.655),(.27,-.30,.655),.016,"steel")]
    for s in(-1,1): P+=[("rod",(s*.05,-.30,.655),(s*.25,-.30,.655),.052,"pad")]
    return P
EX=dict(primary=["lats"],secondary=["biceps","upper_back","rear_delts"],secs=4,cam=(152,9),machine=machine,frame_also=[(0,-.3,1.95),(.3,-.95,.1)],
 base=dict(root=(0,0,.53),spine=(0,0,0),legs=dict(foot=(.15,-.36,.075),knee=(.05,-.6,1),toes=(.2,-1,0))),
 keys=[(0,top),(.06,top),(.44,low),(.54,low),(.96,top)])
