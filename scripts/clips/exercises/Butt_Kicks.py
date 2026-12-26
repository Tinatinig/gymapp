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
A0,A1=0,-26
def K(y,z,p): s,c=sin(rad(p)),cos(rad(p)); return dict(foot=(X+.01,y,z),toes=(0,-c,-s),sole=(0,s,-c),toebend=0,knee=(.03,-1,-.35))   # free foot behind her
H=[(0,P(.905,S(20),K(.23,.82,146),1,1)),(.10,P(.94,S(36),K(.275,.73,134),.75,.85)),(.17,P(.965,S(48),K(.31,.52,108),.35,.6)),(.25,P(.975,K(.19,.24,68),K(.20,.32,74),0,.5)),
 (.34,P(.95,K(.32,.42,98),S(34),-.45,.6)),(.42,P(.905,K(.285,.70,130),S(18),-.82,.85))]
EX=dict(primary=["hamstrings"],secondary=["calves","quads"],soft=0.015,secs=1,cam=(245,8),flow=.045,keys=H+[(t+.5,flip(p)) for t,p in H])
