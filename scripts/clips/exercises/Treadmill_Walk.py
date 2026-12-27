# Treadmill gait, also used by Treadmill_Incline_Walk.py and Treadmill_Run.py (they load this file from the same folder).
# Everything along the belt is measured in deck coordinates: s = along the belt towards her back, h = square to the belt.
from math import sin,cos,pi,radians as rad
import numpy as np
ss=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
c1=lambda u,at=0:cos(2*pi*(u-at))
def sole(s,p):
    """ankle (s,h) of a planted foot: p>0 heel raised about the ball, p<0 toes raised about the heel; s = ankle when flat"""
    a,b=sin(rad(p)),cos(rad(p))
    return (s-.123+.123*b-.044*a,.028+.123*a+.044*b) if p>=0 else (s+.045-.045*b-.071*a,.001-.045*a+.071*b)
def hermite(K,u): # smooth curve through [(u,value,slope or None)]
    m=[k[2] if k[2] is not None else (K[i+1][1]-K[i-1][1])/(K[i+1][0]-K[i-1][0]) for i,k in enumerate(K)]
    for i in range(len(K)-1):
        a,b=K[i],K[i+1]
        if u<=b[0]:
            h=b[0]-a[0]; x=(u-a[0])/h; return a[1]*(1+2*x)*(1-x)**2+m[i]*h*x*(1-x)**2+b[1]*x*x*(3-2*x)+m[i+1]*h*x*x*(x-1)
def tray(b,w): # shelf under the screen, sloping down to her, with the red stop button; b = lower edge of the console
    c,a=cos(rad(14)),sin(rad(14)); V=np.array([[1,0,0],[0,c,a],[0,-a,c]]); v=lambda x,y,z:b+V@np.array((x,y,z))
    return [("box",v(0,.07,0),(w,.17,.035),"frame",V),("rod",v(0,.095,.015),v(0,.095,.048),.040,"red")]+[("rod",v(x,.095,.015),v(x,.095,.028),.022,"yel") for x in(-.2,.2)]
def make(S,secs,D,a0,pitch,swing,body,G=0,z0=.17,marks=5,width=.075,out=5):
    """S belt travel per stride, D part of the stride a foot is planted, a0 = s of the flat ankle at landing, pitch(u) in stance,
    swing = [(u,s,h,pitch,toebend)] for the foot in the air, body(u) = the rest of the pose, G = incline in degrees, u = phase of the LEFT foot (0 = landing)"""
    O=np.array((0,0,z0)); Y=np.array((0,cos(rad(G)),-sin(rad(G)))); N=np.array((0,sin(rad(G)),cos(rad(G)))); X=np.array((1.,0,0)); W=np.stack([X,Y,N],1)
    w=lambda x,s,h:O+X*x+Y*s+N*h
    def planted(u): p=pitch(u); return (*sole(a0+S*u,p),p,max(0,p))
    e=1e-4; A,B=planted(D),planted(0); dA=[(x-y)/e for x,y in zip(A,planted(D-e))]; dB=[(y-x)/e for x,y in zip(B,planted(e))]
    def foot(u,sg):
        u%=1
        s,h,p,b=planted(u) if u<=D else [hermite([(D,A[i],dA[i])]+[(k[0],k[i+1],None) for k in swing]+[(1,B[i],dB[i])],u) for i in range(4)]
        c,q=cos(rad(p)),sin(rad(p)); f=X*sg*sin(rad(out))-Y*cos(rad(out))
        return dict(foot=tuple(w(sg*width,s,h)),toes=tuple(f*c-N*q),sole=tuple(-f*q-N*c),toebend=max(0,b),knee=(sg*.06,-1,.12))
    def pose(u):
        q=body(u); r=q.pop("root"); return {**q,"root":(r[0],r[1],r[2]+z0),"legL":foot(u,1),"legR":foot(u+.5,-1)}
    # belt: a closed loop round two rollers, a whole number of mark spacings long
    r,d,rear=.045,S/marks,.74; k=round((2*1.56+2*pi*r)/d); L=(k*d-2*pi*r)/2; front=rear-L
    def lap(q): # point and turn of the belt surface at distance q
        q%=k*d
        if q<L: return front+q,0,0
        if q<L+pi*r: a=(q-L)/r; return rear+r*sin(a),r*cos(a)-r,a
        if q<2*L+pi*r: return rear-(q-L-pi*r),-2*r,pi
        a=pi+(q-2*L-pi*r)/r; return front+r*sin(a),r*cos(a)-r,a
    def machine(J,t):
        P=[("box",w(0,(front+rear)/2,-r),(.48,L,2*r),"belt",W)]+[("rod",w(-.24,s,-r),w(.24,s,-r),r,"belt") for s in(front,rear)]
        for i in range(k):
            s,h,a=lap(i*d+S*t); T=np.array([[1,0,0],[0,cos(a),sin(a)],[0,-sin(a),cos(a)]]); P.append(("box",w(0,s,h),(.44,.022,.004),"mark",W@T))
        F=w(0,front,0)[1]; top=z0+1.12
        P+=[("box",w(0,front-.10,-.03),(.72,.34,.17),"frame",W),("box",w(0,front+.02,.052),(.50,.03,.012),"yel",W)]
        for x in(-1,1):
            P+=[("box",w(x*.305,(front+rear)/2+.01,-.03),(.11,L+.06,.085),"plate",W),("box",w(x*.305,rear+.045,-.03),(.115,.05,.09),"yel",W),("box",w(x*.362,(front+rear)/2,-.03),(.008,L-.1,.02),"yel",W),
                ("rod",(x*.30,F-.2,.03),(x*.30,rear-.05,.03),.028,"frame"),("rod",(x*.30,rear-.1,.03),w(x*.30,rear-.1,-.06),.03,"frame"),("rod",(x*.30,F+.45,.03),w(x*.30,front+.1,-.06),.024,"steel"),
                ("rod",(x*.41,F-.12,.03),(x*.41,F+.04,top+.02),.03,"frame"),("rod",(x*.29,F-.12,.03),(x*.42,F-.12,.03),.028,"frame"),
                ("rod",(x*.41,F+.02,top-.16),(x*.41,F+.36,top-.18),.019,"steel"),("rod",(x*.41,F+.12,top-.166),(x*.41,F+.37,top-.18),.025,"cable")]
        C=np.array((0,F+.05,top+.05)); V=np.array([[1,0,0],[0,cos(rad(28)),-sin(rad(28))],[0,sin(rad(28)),cos(rad(28))]]); v=lambda x,y,z:C+V@np.array((x,y,z))
        P+=[("box",C,(.80,.05,.34),"frame",V),("box",v(0,.028,.04),(.46,.008,.21),"screen",V),*tray(v(0,0,-.17),.80)]
        return P
    n=round(secs*30) # one key per video frame, so what is computed here is exactly what is shown
    return dict(secs=secs,flow=.001,machine=machine,keys=[(i/n,pose(i/n)) for i in range(n)],frame_also=[(0,front-.3,0),(0,rear+.1,0)],
        belt=tuple(Y*S),height=lambda v,t:(v-O)@N) # the last two are only for checking that no foot slides
def sway(u,z,bob,low,lean,yaw,arm0,arm,bend,bend1,side=.016,y=0,elb=0,twist=10,drop=2.5):
    """trunk and arms: bob twice per stride (lowest at phase low), pelvis and chest turn against each other, arms opposite to the legs"""
    c=c1(u); f=lambda g:dict(sh=(arm0-arm*g,9,-6),elbowflex=bend-bend1*g+elb,palm=(-1,.0,0),grip=.35)
    a=f(c1(u,.02)); b=f(-c1(u,.02)); b["palm"]=(1,0,0); sd=-drop*c1(u,.2)
    return dict(root=(side*c1(u,.31),y,z-bob*cos(4*pi*(u-low))),rot=(lean,-yaw*c,sd),spine=(0,-sd*1.3,twist*c),head=(-lean*.6,sd*.3,-(twist-yaw)*c),armL=a,armR=b)
# relaxed walk at about 3.9 km/h
EX={**make(S=1.15,secs=1.0667,D=.62,a0=-.272,pitch=lambda u:-19*(1-ss(u/.10))+50*max(0,(u-.35)/.27)**2,
    swing=[(.714,.300,.200,55,20),(.825,.029,.154,24,3),(.916,-.209,.106,-9,0)],
    body=lambda u:dict(**sway(u,.852,.014,.05,2,5,2,21,17,9),act=.72+.12*c1(2*u,.1))),
  "primary":["calves","quads","glute_max"],"secondary":["hamstrings","glute_med","hip_flexors"],"cam":(116,9)}
