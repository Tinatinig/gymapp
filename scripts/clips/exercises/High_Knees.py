from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}

# half a loop: the right knee is up at t=0, the left at t=.5; each support foot lands and pushes off on the ball
X=.085
def P(z,sup,free,a,act,lean=2): return dict(root=(.012,-.035,z),rot=(lean,0,0),spine=(0,0,-4*a),head=(0,0,3*a),legL=sup,legR=M(free),armL=ARM(A0+A1*a),armR=ARM(A0-A1*a),act=act)
def flip(p): x,y,z=p["root"]; s,h=p["spine"],p["head"]; return {**p,"root":(-x,y,z),"spine":(0,0,-s[2]),"head":(0,0,-h[2]),"legL":M(p["legR"]),"legR":M(p["legL"]),"armL":p["armR"],"armR":p["armL"]}
ARM=lambda f:{"sh":(f,15,-4),"elbowflex":92,"palm":(-1,0,0),"grip":.4}
S=lambda p,l=0,b=None:foot(X,.05,p,l,b,3)
A0,A1=4,40
def K(y,z,p=10): s,c=sin(rad(p)),cos(rad(p)); return dict(foot=(X+.01,y,z),toes=(0,-c,-s),sole=(0,s,-c),toebend=0,knee=(.03,-1,.35))   # free foot in the air
H=[(0,P(.905,S(20),K(-.37,.50,8),1,1)),(.10,P(.945,S(38),K(-.36,.45,14),.75,.9)),(.17,P(.975,S(50),K(-.27,.33,22),.35,.7)),(.25,P(.985,K(.03,.24,42),K(-.16,.22,26),0,.6)),
 (.34,P(.955,K(-.07,.33,40),S(34),-.45,.7)),(.42,P(.905,K(-.25,.44,24),S(18),-.82,.9))]
EX=dict(primary=["hip_flexors","quads"],secondary=["calves","abs","glute_max"],soft=0.02,secs=1,cam=(290,8),flow=.045,keys=H+[(t+.5,flip(p)) for t,p in H])
