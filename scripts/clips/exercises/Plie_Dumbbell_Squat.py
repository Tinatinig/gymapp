from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}

G=foot(.38,0,out=45,knee=(1,-1,.1))
def arms(y,z): return {"hand":(.04,y,z),"elbow":(.6,.5,-.3),"fingers":(-.12,-.1,-1),"palm":(-1,0,0),"grip":.3}
top=dict(root=(0,.02,.808),rot=(3,0,0),spine=(0,0,0),head=(0,0,0),legs=G,arms=arms(-.19,.84),act=.15)
low=dict(root=(0,.09,.52),rot=(12,0,0),spine=(-2,0,0),head=(-6,0,0),legs=G,arms=arms(-.19,.55),act=1)
EX=dict(primary=["glute_max","quads","adductors"],secondary=["hamstrings","calves"],props=["dumbbell_both"],secs=4,cam=(35,9),
 keys=[(0,top),(.42,low),(.55,low),(.92,top)])
