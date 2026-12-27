from math import sin,cos,radians as rad
import numpy as np
# 45-degree leg press. She leans back at 45 degrees (head +y), the sled runs up a 45-degree rail towards -y.
U=np.array((0,-cos(rad(45)),sin(rad(45)))); N=np.array((0,sin(rad(45)),cos(rad(45)))) # up the rail, and square to it (towards her head)
def pose(s,act): # s = distance from hips to the soles along the rail
    f=np.array((.14,.10,.42))+U*s+N*.10
    return dict(root=(0,.10,.42),rot=(-52,0,0),spine=(10,0,0),head=(10,0,0),
        legs=dict(foot=tuple(f-U*.075+N*-.02),knee=(.25,.35,1),toes=tuple(N+np.array((.18,0,0))),sole=tuple(U)),
        arms=dict(hand=(.315,.13,.50),elbow=(.6,.5,-.6),fingers=(0,-.8,-.6),palm=(-1,0,0),grip=.95),act=act)
top,low=pose(.870,.5),pose(.52,1)
def machine(J,t):
    a=(J["ankleL"]+J["ankleR"])/2; a[0]=0; q=np.array((0,.10,.42)); s=(a-q)@U+.069; c=q+U*s+N*.10
    R=np.array([[1,0,0],[0,N[1],U[1]],[0,N[2],U[2]]]) # local x = across, y = N, z = U
    P=[("box",c+U*.02,(.62,.52,.035),"plate",R),("box",c+U*.05,(.5,.1,.05),"yel",R)]
    w=c+U*.27+N*-.17 # the weight plates sit behind the foot plate, so they do not hide her feet
    P.append(("box",c+U*.12+N*-.16,(.5,.09,.18),"frame",R))
    for x in(-.40,.40):
        P+=[("rod",q+U*-.05+N*-.2+(x,0,0),q+U*1.27+N*-.2+(x,0,0),.022,"steel"),("box",c+U*.03+N*-.2+(x*.95,0,0),(.09,.1,.14),"frame",R),("rod",w+(x*.6,0,0),w+(x*1.42,0,0),.02,"steel"),
            ("rod",w+(x*1.12,0,0),w+(x*1.30,0,0),.125,"plate"),("rod",w+(x*1.31,0,0),w+(x*1.33,0,0),.05,"yel"),
            ("rod",q+U*1.25+N*-.2+(x,0,0),(x,-.95,.03),.025,"frame"),("rod",(x,-.97,.03),(x,.64,.03),.028,"frame")]
    for s,m in(("L",1),("R",-1)): # yellow handles inside her closed hands
        p=J["palm"+s]-J["hd"+s][:,0]*.022; u=J["hd"+s][:,2]; u=u*np.sign(u[2]); P+=[("rod",p-u*.08,p+u*.08,.013,"yel"),("rod",p-u*.08,(m*.2,.08,.27),.014,"frame")]
    b=np.array((0,.42,.55)); d=np.array((0,cos(rad(48)),sin(rad(48))))
    P+=[("box",(0,.411,.538),(.44,.09,.82),"pad",(-43.5,0,0)),("box",(0,.0,.262),(.44,.36,.08),"pad",(12,0,0)),("rod",(0,.6,.72),(0,.62,.03),.035,"frame"),("rod",(-.4,.62,.03),(.4,.62,.03),.028,"frame"),("rod",(0,.02,.24),(0,.02,.03),.035,"frame"),("rod",(-.4,.02,.03),(.4,.02,.03),.028,"frame")]
    return P
EX=dict(primary=["quads","glute_max"],secondary=["hamstrings","adductors","calves"],secs=3.6,cam=(72,11),machine=machine,frame_also=[(.45,-1.0,0),(.45,.7,0),(.4,-.95,1.2)],
 keys=[(0,top),(.06,top),(.46,low),(.54,low),(.96,top)])
