from math import sin,cos,radians as rad
import numpy as np
# Seated leg curl, seen from her left. Lever and pivot are on her far (right) side, the weight stack behind her.
H=np.array((0,0,.68)) # between the hip joints
def pose(k,act): return dict(root=tuple(H),rot=(-22,0,0),spine=(6,0,0),head=(8,0,0),
    legs=dict(hip=(68,3,0),kneeflex=k,ankle=-4),
    arms=dict(hand=(.285,.10,.70),elbow=(.35,1,0),fingers=(0,-.55,-.83),palm=(-1,0,0),grip=.95),act=act)
lo,up=pose(8,.1),pose(105,1)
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
    k=(J["kneeL"]+J["kneeR"])/2; a=(J["ankleL"]+J["ankleR"])/2; d=(a-k)/np.linalg.norm(a-k); f=np.array((0,d[2],-d[1])) # f = towards the front of the shins; the roller is behind them
    ang=np.degrees(np.arctan2(-d[1],-d[2])); px=-.27; pv=np.array((px,k[1],k[2])); r=k+d*.355-f*.090
    P=[("box",(0,.01,.535),(.34,.32,.08),"pad"),("box",(0,.235,.98),(.38,.08,.74),"pad",(-14,0,0)),
       ("rod",(0,.30,.98),(0,.36,.03),.03,"frame"),("rod",(0,.36,.05),(0,-.42,.05),.032,"frame"),("rod",(-.27,-.42,.03),(.27,-.42,.03),.03,"frame"),("rod",(0,.36,.05),(0,.60,.05),.03,"frame"),
       ("rod",(0,.02,.05),(0,.02,.50),.035,"frame"),("rod",(0,.0,.47),(px,.0,.47),.025,"frame"),("rod",(px,.0,.47),(px-.03,k[1],k[2]),.025,"frame"),
       ("rod",pv+(-.05,0,0),pv+(-.01,0,0),.085,"plate"),("rod",pv+(-.01,0,0),pv+(.02,0,0),.04,"yel"),
       ("rod",pv,(px,r[1],r[2]),.02,"steel"),("rod",(px-.01,r[1],r[2]),(.23,r[1],r[2]),.013,"steel"),("rod",(-.225,r[1],r[2]),(.225,r[1],r[2]),.05,"pad"),("rod",(.225,r[1],r[2]),(.235,r[1],r[2]),.03,"yel")]
    P+=[("rod",(-.22,-.27,.828),(.20,-.27,.828),.055,"pad"),("rod",(.20,-.27,.828),(.21,-.27,.828),.03,"yel"),("rod",(px-.03,-.27,.828),(-.22,-.27,.828),.016,"steel"),("rod",(px-.03,-.27,.828),(px-.03,-.27,.56),.018,"steel")] # pad that holds the thighs down
    return P+grips(J)+stack(0,.72,.012+max(0,82-ang)/97*.30)
EX=dict(primary=["hamstrings"],secondary=["calves"],secs=3.6,cam=(98,6),machine=machine,frame_also=[(0,.95,1.45),(.27,-.42,0),(.1,.95,0)],
    keys=[(0,lo),(.04,lo),(.42,up),(.54,up),(.96,lo)])
