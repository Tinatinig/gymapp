from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}

G=foot(.18,0,out=12,knee=(.42,-1,.1))
top=dict(root=(0,0,.874),rot=(2,0,0),spine=(0,0,0),head=(0,0,0),legs=G,arms={"sh":(2,10,0),"elbowflex":8,"palm":(-1,.2,0),"grip":.15},act=.15)
low=dict(root=(0,.25,.455),rot=(34,0,0),spine=(2,0,0),head=(-24,0,0),legs=G,arms={"sh":(122,2,0),"elbowflex":8,"palm":(-1,0,-.25),"grip":.1},act=1)
EX=dict(primary=["quads","glute_max"],secondary=["adductors","hamstrings","calves"],secs=3.6,cam=(118,10),
 keys=[(0,top),(.42,low),(.54,low),(.92,top)])
