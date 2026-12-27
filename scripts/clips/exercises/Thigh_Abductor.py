from math import sin,cos,radians as rad
import numpy as np
# Seated hip abduction: the pads lie outside the knees, the legs open. Each lever turns round an upright axis under the hip joint, the weight stack is behind her.
H=np.array((0,0,.68)) # between the hip joints
def pose(a,act): return dict(root=tuple(H),rot=(-22,0,0),spine=(6,0,0),head=(8,0,0),
    legs=dict(hip=(68,a,0),kneeflex=88,ankle=0),
    arms=dict(hand=(.30,.19,.69),elbow=(.35,1,0),fingers=(0,-.55,-.83),palm=(-1,0,0),grip=.95),act=act)
start,end=pose(6,.1),pose(42,1)
def stack(x,y,lift,n=5): # weight tower facing the camera side: the upper n plates ride up with the cable
    P=[("box",(x,y,.03),(.30,.50,.06),"frame"),("box",(x,y,1.50),(.16,.50,.06),"frame"),("rod",(x,y-.02,1.44),(x,y+.02,1.44),.05,"yel")]
    for s in(-1,1): P+=[("rod",(x,y+s*.22,.05),(x,y+s*.22,1.48),.022,"frame"),("rod",(x,y+s*.10,.05),(x,y+s*.10,1.48),.010,"steel")]
    for i in range(12): P.append(("box",(x,y,.085+i*.046+(lift if i>=12-n else 0)),(.17,.34,.040),"plate"))
    z=.085+(12-n)*.046+lift
    return P+[("rod",(x+.07,y,z),(x+.13,y,z),.012,"yel"),("rod",(x,y,.59+lift),(x,y,1.41),.007,"cable")]
def grips(J,z=.50): # yellow handles inside her closed hands
    P=[]
    for s,m in(("L",1),("R",-1)):
        p=J["palm"+s]-J["hd"+s][:,0]*.022; u=J["hd"+s][:,2]; u=u*np.sign(u[2]); P+=[("rod",p-u*.08,p+u*.07,.013,"yel"),("rod",p-u*.08,(m*.19,p[1]-.03,z),.014,"frame")]
    return P
def machine(J,t):
    P=[("box",(0,.01,.535),(.34,.32,.08),"pad"),("box",(0,.235,.98),(.38,.08,.74),"pad",(-14,0,0)),
       ("rod",(0,.30,.98),(0,.36,.03),.03,"frame"),("rod",(0,.36,.05),(0,-.30,.05),.032,"frame"),("rod",(-.27,-.30,.03),(.27,-.30,.03),.03,"frame"),("rod",(0,.36,.05),(0,.60,.05),.03,"frame"),
       ("rod",(0,.02,.05),(0,.02,.50),.035,"frame"),("box",(0,0,.462),(.30,.10,.05),"frame")]
    for s,m in(("L",1),("R",-1)):
        h,k,a,e=J["hip"+s],J["knee"+s],J["ankle"+s],J["toe"+s]; u=k-h; u[2]=0; u/=np.linalg.norm(u); o=np.array((u[1]*-m,u[0]*m,0)); w=o*1 # u = along the thigh, w = to the side where the pad is
        piv=np.array((h[0],h[1],.44)); c=k-u*.045+w*.092; R=np.stack([w,u,(0,0,1)],1) if np.linalg.det(np.stack([w,u,(0,0,1)],1))>0 else np.stack([-w,u,(0,0,1)],1)
        g=a+u*.055; g[2]=a[2]-.092; q=c+w*.02; q[2]=.44; f=g.copy(); f[2]-=.03
        P+=[("rod",piv-(0,0,.03),piv+(0,0,.03),.045,"plate"),("rod",piv-(0,0,.045),piv-(0,0,.03),.028,"yel"),("rod",piv,q,.020,"steel"),("rod",q,(q[0],q[1],k[2]),.018,"steel"),
            ("box",c,(.05,.20,.17),"pad",R),("box",c+w*.031,(.012,.17,.14),"yel",R),
            ("rod",(q[0],q[1],.46),(q[0],q[1],f[2]),.014,"steel"),("rod",(q[0],q[1],f[2]),f,.014,"steel"),("box",g-(0,0,.012),(.10,.25,.024),"plate",R)]
    x=np.degrees(np.arctan2(J["kneeL"][0]-J["hipL"][0],J["hipL"][1]-J["kneeL"][1])) # opening of one leg
    return P+grips(J)+stack(0,.72,.012+(x-6)/36*.26)
EX=dict(primary=["glute_med"],secondary=["glute_max"],secs=3.6,cam=(68,20),machine=machine,frame_also=[(0,.95,1.45),(.27,-.42,0),(.1,.95,0)],
    keys=[(0,start),(.04,start),(.42,end),(.54,end),(.96,start)])
