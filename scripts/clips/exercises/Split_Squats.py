from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}
def hips(r,p=0): # hands on the hips, riding with the pelvis
    s,c=sin(rad(p)),cos(rad(p)); y,z=.03,.165
    return {"hand":(.205+r[0],r[1]+y*c-z*s,r[2]+z*c+y*s),"elbow":(1,.55,-.1),"fingers":(-.35,-1,-.55),"palm":(-1,.35,0),"grip":.15}

R=M(foot(.10,-.41,out=4)); L=lambda p:foot(.10,.50,p,out=2,knee=(.05,-1,-.4))
def P(y,z,rx,p,**k): r=(0,y,z); return dict(root=r,rot=(rx,0,0),spine=(0,0,0),head=(-rx,0,0),legR=R,legL=L(p),arms=hips(r,rx),**k)
top=P(.0,.75,2,48,act=.2); low=P(-.035,.49,7,64,act=1)
EX=dict(primary=["quads.R","glute_max.R"],secondary=["hamstrings.R","glute_med.R","adductors.R","calves.R"],secs=3.8,cam=(248,9),
 keys=[(0,top),(.42,low),(.54,low),(.92,top)])
