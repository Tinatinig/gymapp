# Stair climber: revolving steps run down and back under her; every foot rides exactly on its own step. Helpers come from Treadmill_Walk.py (same folder).
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from math import sin,cos,pi,radians as rad,atan2
import numpy as np
from Treadmill_Walk import sole,hermite,c1,tray
B,H=.28,.19          # depth and height of one step; two steps pass in a loop
D,A0,ZL,secs=.62,-.27,.47,1.6 # part of the stride a foot is planted; ankle (y) and tread height at landing
BACK,TOP=.30,-.66    # behind BACK a step sinks into the base, before TOP it is still inside the front housing
def step(k,t): # rear edge (y) and top (z) of step k
    y=A0+.057-k*B+2*B*t; z=ZL+k*H-2*H*t
    return (BACK if y>BACK else TOP if y<TOP else y),(z if y>TOP else z-2*(TOP-y)*H/B)
pitch=lambda u:30*max(0,(u-.42)/(D-.42))**2
SW=[(.75,.045,.147,42,8),(.826,-.049,.256,29,0),(.916,-.218,.189,4,0)] # foot in the air: phase, y, height above the landing tread minus its own later drop, pitch, toe bend
def planted(u): p=pitch(u); s,h=sole(A0+2*B*u,p); return s,h-2*H*u,p,max(0,p)
def path(u,SW=SW):
    if u<=D: return planted(u)
    e=1e-4; A,E=planted(D),planted(0); dA=[(x-y)/e for x,y in zip(A,planted(D-e))]; dE=[(y-x)/e for x,y in zip(E,planted(e))]
    return [hermite([(D,A[i],dA[i])]+[(k[0],k[i+1],None) for k in SW]+[(1,E[i],dE[i])],u) for i in range(4)]
def foot(u,sg,SW=SW):
    s,h,p,b=path(u%1,SW); c,q=cos(rad(p)),sin(rad(p)); a=sin(rad(3))*sg; f=-cos(rad(3))
    return dict(foot=(sg*.085,s,ZL+h),toes=(a*c,f*c,-q),sole=(-a*q,-f*q,-c),toebend=max(0,b),knee=(sg*.10,-1,.25))
def pose(u):
    c=c1(u,.02); sd=-2.5*c1(u,.25); r=(.020*c1(u,.36),-.045,1.158-.010*cos(4*pi*(u-.08))); lean=7
    arm=lambda g:dict(hand=(g*.345,-.315,1.352),elbow=(g*.55,.9,-.55),fingers=(-g*.08,-1,-.30),palm=(0,.25,-1),grip=.42)
    return dict(root=r,rot=(lean,-4*c,sd),spine=(0,-sd*1.3,7*c),head=(-3,sd*.3,-3*c),legL=foot(u,1),legR=foot(u+.5,-1),armL=arm(1),armR=arm(-1),act=.85+.15*c1(2*u,.2))
def machine(J,t):
    P=[]; an=atan2(H,B); C=np.array([[1,0,0],[0,cos(an),sin(an)],[0,-sin(an),cos(an)]]) # axes along and square to the staircase
    for k in range(-3,4):
        y,z=step(k,t); P+=[("box",(0,y-B/2,z-.004-.093),(.50,B-.003,.186),"frame"),("box",(0,y-B/2-.012,z-.004),(.47,B-.045,.008),"mark"),("box",(0,y-.0095,z-.004),(.50,.022,.0085),"yel")]
    L=lambda y:ZL+(A0+.057-y)*H/B # line through the step edges
    for x in(-1,1):
        m=-.135; q=np.array((x*.272,m,L(m)-H-.005)); l=(.95)/cos(an)
        P+=[("box",q-C[:,2]*.13,(.036,l,.26),"plate",C),("box",q-C[:,2]*.02+(x*.02,0,0),(.008,l-.04,.018),"yel",C),("box",(x*.272,-.44,.20),(.036,.50,.40),"plate"),
            ("rod",(x*.30,-1.0,.03),(x*.30,.42,.03),.03,"frame"),
            ("rod",(x*.355,-.88,.03),(x*.355,-.76,1.52),.028,"frame"),("rod",(x*.30,-.86,.10),(x*.355,-.86,.10),.025,"frame"),
            ("rod",(x*.355,-.78,1.275),(x*.355,-.17,1.275),.018,"steel"),("rod",(x*.355,-.46,1.275),(x*.355,-.165,1.275),.021,"cable"),("rod",(x*.355,-.80,1.08),(x*.355,-.60,1.27),.014,"steel")]
    P+=[("box",(0,-.80,.41),(.58,.36,.80),"frame"),("box",(0,-.617,.76),(.50,.01,.03),"yel"),("box",(0,.325,.06),(.58,.035,.115),"plate"),("rod",(-.33,.42,.03),(.33,.42,.03),.03,"frame"),("rod",(-.33,-1.0,.03),(.33,-1.0,.03),.03,"frame")]
    c=np.array((0,-.76,1.53)); V=np.array([[1,0,0],[0,cos(rad(28)),-sin(rad(28))],[0,sin(rad(28)),cos(rad(28))]]); v=lambda x,y,z:c+V@np.array((x,y,z))
    return P+[("box",c,(.70,.05,.32),"frame",V),("box",v(0,.028,.04),(.42,.008,.20),"screen",V),*tray(v(0,0,-.16),.70)]
n=round(secs*30) # one key per video frame
EX=dict(primary=["glute_max","quads"],secondary=["hamstrings","calves","glute_med"],secs=secs,flow=.001,machine=machine,cam=(118,9),frame_also=[(0,-1.0,0),(0,.42,0)],
    keys=[(i/n,pose(i/n)) for i in range(n)],belt=(0,2*B,-2*H),
    height=lambda v,t:v[:,2]-np.max([np.where((v[:,1]<y)&(v[:,1]>y-B),z,-9) for y,z in(step(k,t) for k in range(-3,4))],0)) # belt and height: only for checking that no foot slides
