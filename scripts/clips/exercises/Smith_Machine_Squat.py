# Smith machine squat: the bar lies on the upper back and can only move straight up and down on its two guide rods
from math import sin,cos,atan2,radians as rad
import numpy as np
YB,OFF=.06,(.108,.040) # the bar's fixed y; bar relative to the shoulder line in the frame of the chest (behind, above)
def rot(p,v): s,c=sin(rad(p)),cos(rad(p)); return np.array((v[0]*c-v[1]*s,v[0]*s+v[1]*c)) # tips (y,z) forward by p degrees
G=dict(foot=(.165,-.10,.075),knee=(.36,-1,.1),toes=(.28,-1,0))
def pose(lean,hip,head,act): # hip = height of the hips
    zb=hip+rot(lean,(-.005,.44))[1]+rot(lean,OFF)[1]; s=np.array((YB,zb))-rot(lean,OFF)
    return dict(anchor=("shoulders",(0,*s)),rot=(lean,0,0),spine=(0,0,0),head=(head,0,0),legs=G,act=act,
        arms=dict(hand=(.335,YB+.052,zb-.078),elbow=(.35,.55,-1),fingers=(0,-.28,1),palm=(0,-1,-.28),grip=.8))
top,low=pose(4,.869,-2,.4),pose(21,.458,-12,1)
def machine(J,t):
    a=(J["shoulders"]-J["chest"])[1:]; p=np.degrees(atan2(a[1],a[0])-atan2(.062,-.009)); z=J["shoulders"][2]+rot(p,OFF)[1]; b=lambda x:(x,YB,z)
    P=[("rod",b(-.96),b(.96),.0145,"steel"),("rod",b(-.20),b(.20),.022,"cable")]
    for x in(-1,1):
        g=lambda d,h:(x*.60,YB+d,h)
        P+=[("rod",g(0,.06),g(0,1.90),.016,"steel"),("box",b(x*.60),(.07,.07,.13),"yel"),("rod",b(x*.72),b(x*.765),.20,"plate"),("rod",b(x*.767),b(x*.80),.15,"plate"),("rod",b(x*.80),b(x*.815),.045,"yel"),
            ("box",g(0,.80),(.075,.09,.045),"red"),("box",g(.42,.97),(.07,.07,1.88),"frame"),("box",g(.17,1.91),(.07,.58,.07),"frame"),("box",g(.05,.035),(.07,1.05,.07),"frame")]
        P+=[("rod",g(.36,h),g(.42,h),.012,"steel") for h in(.7,.95,1.2,1.45)]
    return P+[("box",(0,YB+.42,1.91),(1.27,.07,.07),"frame"),("box",(0,YB+.42,.035),(1.27,.07,.07),"frame")]
EX=dict(primary=["quads","glute_max"],secondary=["hamstrings","adductors","abs"],secs=3.6,cam=(58,8),machine=machine,frame_also=[(.6,.5,1.9),(-.6,-.4,0)],
 keys=[(0,top),(.04,top),(.46,low),(.54,low),(.94,top)])
