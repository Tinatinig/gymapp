import numpy as np
V=lambda *a:np.array(a,float)
def grip(P,f,p): # wrist position and hand direction that put the middle of the palm at P
    f=V(*f)/np.linalg.norm(f); p=V(*p); p=p-f*(p@f); p/=np.linalg.norm(p); return dict(hand=tuple(V(*P)-.085*f-.03*p),fingers=tuple(f),palm=tuple(p))
def wheel(y,z,x=0,r=.05): return [("rod",(x-.014,y,z),(x+.014,y,z),r,"steel"),("rod",(x-.02,y,z),(x+.02,y,z),.016,"yel")]
def stack(y,lift,top): # weight stack between two posts: the upper plates ride up the guide rods with the cable
    P=[("box",(0,y,.03),(.60,.34,.05),"frame"),("box",(0,y,top),(.56,.10,.07),"frame")]
    for s in(-1,1): P+=[("box",(s*.25,y,top/2),(.06,.10,top),"frame"),("rod",(s*.10,y,.05),(s*.10,y,top),.011,"steel")]
    P+=[("box",(0,y,.09+.045*i),(.36,.17,.040),"plate") for i in range(6)]+[("box",(0,y,.36+.045*i+lift),(.36,.17,.040),"plate") for i in range(5)]
    return P+[("rod",(0,y+.08,.54+lift),(0,y+.12,.54+lift),.014,"yel"),("rod",(0,y,.55+lift),(0,y,top-.05),.007,"cable")]
# She faces the tower and holds its bar; the left ankle pulls the cable of the low pulley straight back.
FR=(.10,-.60,.17)
def pose(hip,bend,act): return dict(legL=dict(hip=(hip,3,2),kneeflex=bend,ankle=-9),act=act)
front=pose(35,28,.35)
back=pose(-7,14,1)
def machine(J,t):
    a,k=J["ankleL"],J["kneeL"]; u=(k-a)/np.linalg.norm(k-a); c=a+u*.055; f=V(0,-1,0)-u*(-u[1]); f/=np.linalg.norm(f); d=c+f*.075; lift=max(0,np.linalg.norm(d-V(*FR))-L0)
    P=stack(-.95,lift,1.75)+wheel(-.65,.12,.10)+wheel(-.95,1.68)+wheel(-.65,1.68,.10)
    P+=[("rod",c-u*.028,c+u*.028,.056,"pad"),("rod",c+f*.045,d,.012,"steel"),("rod",FR,d,.007,"cable"),("rod",(.10,-.70,.12),(.10,-.70,1.68),.007,"cable"),("rod",(.10,-.65,1.73),(0,-.95,1.73),.007,"cable"),
        ("box",(.05,-.80,1.76),(.16,.36,.05),"frame"),("box",(.10,-.76,.05),(.07,.30,.05),"frame"),("box",(.10,-.76,.12),(.05,.12,.10),"frame"),
        ("rod",(-.27,-.482,1.077),(.27,-.482,1.077),.017,"yel")]
    for s in(-1,1): P+=[("rod",(s*.25,-.482,1.077),(s*.25,-.95,1.08),.018,"frame")]
    return P
L0=.62
EX=dict(primary=["glute_max.L"],secondary=["hamstrings.L","glute_med.R","abs"],secs=3.6,cam=(118,9),machine=machine,frame_also=[(0,-.95,1.7),(.25,-.95,.05)],
 base=dict(root=(0,.07,.882),rot=(20,0,0),spine=(0,0,0),head=(-12,0,0),legR=dict(foot=(-.09,.04,.075),knee=(-.1,-1,0),toes=(-.12,-1,0)),
  arms=dict(grip((.18,-.50,1.08),(0,-1,.15),(0,-.15,-1)),elbow=(.6,.2,-1),grip=.95)),
 keys=[(0,front),(.05,front),(.42,back),(.54,back),(.96,front)])
