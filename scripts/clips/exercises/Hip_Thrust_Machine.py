# Hip thrust machine: her back pad, the padded hip bar and its lever all turn round one axis behind the shoulder blades; the far end of the lever pulls the weight stack up
from math import sin,cos,pi,radians as rad
import numpy as np
Q=np.array((.30,.40)); BACK=(.137,1.20) # the axis (y,z); where it sits behind her when she stands (y,z of the rest pose)
def rot(p,v): s,c=sin(rad(p)),cos(rad(p)); return np.array((v[0]*c-v[1]*s,v[0]*s+v[1]*c))
at=lambda p,y,z:Q+rot(p,(y-BACK[0],z-BACK[1])) # a point of the standing body when the trunk is turned by p round the axis
LOW,TOP=-57,-90
def turn(t): # trunk angle: up, short squeeze, down slower
    ss=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x))); return LOW+(TOP-LOW)*(ss((t-.04)/.36)-ss((t-.52)/.42))
BAR=(-.155,.935) # hip bar, rest pose
def pose(t):
    p=turn(t); u=(p-LOW)/(TOP-LOW); b=at(p,*BAR); f=rot(p,(-.15,-1)); n=rot(p,(1,-.15)); w=b-f*.085-n*.036 # fingers over the bar, palm towards her
    return dict(root=(0,*at(p,0,.872)),rot=(p,0,0),spine=(0,0,0),head=(14+18*u,0,0),legs=dict(foot=(.15,-.42,.105),knee=(.12,-.6,1),toes=(.16,-1,0)),
        arms=dict(hand=(.31,*w),elbow=(1,.25,-.55),fingers=(0,*f),palm=(0,*n),grip=.75),act=.3+.7*u)
def machine(J,t):
    p=turn(t); s,c=sin(rad(p)),cos(rad(p)); R=np.array([[1,0,0],[0,c,-s],[0,s,c]]); V=lambda x,q:(x,q[0],q[1]); b=at(p,*BAR); e=Q+rot(p-TOP,(.58,-.09)); e0=Q+rot(LOW-TOP,(.58,-.09)); up=e0[1]-e[1]
    P=[("box",V(0,Q+rot(p,(-.003,.02))),(.46,.085,.34),"pad",R),("rod",V(-.44,Q),V(.44,Q),.024,"steel"),("rod",V(-.235,b),V(.235,b),.048,"pad"),("rod",V(-.385,b),V(.385,b),.017,"steel"),("rod",V(-.385,e),V(.385,e),.02,"steel")]
    for x in(-1,1):
        P+=[("rod",V(x*.385,Q),V(x*.385,b),.020,"yel"),("rod",V(x*.385,Q),V(x*.385,e),.022,"yel"),("rod",V(x*.37,Q),V(x*.40,Q),.045,"plate"),("box",(x*.45,Q[0],.21),(.05,.08,.42),"frame"),
            ("rod",(x*.45,-.60,.03),(x*.45,1.16,.03),.03,"frame"),("rod",(x*.12,1.06,.05),(x*.12,1.06,1.36),.011,"steel"),("box",(x*.20,1.06,.70),(.05,.07,1.36),"frame")]
    P+=[("box",(0,-.46,.012),(.86,.44,.036),"plate"),("box",(0,-.665,.017),(.86,.02,.045),"yel"),("rod",(-.45,1.06,.03),(.45,1.06,.03),.03,"frame"),("box",(0,1.06,1.37),(.45,.09,.06),"frame"),
        ("rod",(-.02,.90,1.33),(.02,.90,1.33),.045,"plate"),("rod",(-.02,1.04,1.33),(.02,1.04,1.33),.03,"plate"),("box",(0,.96,1.37),(.05,.18,.03),"frame"),
        ("rod",(0,e[0],e[1]),(0,.86,1.33),.005,"cable"),("rod",(0,.90,1.374),(0,1.06,1.36),.005,"cable"),("rod",(0,1.06,.50+up),(0,1.06,1.33),.005,"cable")]
    P+=[("box",(0,1.06,.075+.045*i),(.32,.11,.040),"plate") for i in range(4)]+[("box",(0,1.06,.29+.045*i+up),(.32,.11,.040),"plate") for i in range(5)]+[("box",(0,1.003,.29+up),(.05,.02,.02),"yel")]
    return P
EX=dict(primary=["glute_max"],secondary=["hamstrings","quads","glute_med"],secs=3.4,flow=.02,cam=(66,5),machine=machine,frame_also=[(0,-.68,0),(0,1.12,1.4)],
 keys=[(i/24,pose(i/24)) for i in range(24)])
