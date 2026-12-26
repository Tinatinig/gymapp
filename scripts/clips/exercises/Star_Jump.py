from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}

H=.28; SECS=2.2; T0,T1=.25,.49                     # feet off the floor from T0 to T1
up=lambda u:4*H*u*(1-u)                          # free flight: height at the fraction u of the jump
at=lambda u:T0+(T1-T0)*u
F=lambda p,l=0,b=None:foot(.12,0,p,l,b,8,(.28,-1,.1))
def star(a,z): # straight leg opened a degrees, toes pointed
    s,c=sin(rad(a)),cos(rad(a)); return dict(foot=(.092+.812*s,-.02,z-.812*c),knee=(.45*s,-1,0),toes=(.8*s,-.62,-.72*c),sole=(.55*s,.72,-.62),toebend=0)
A=lambda f,a,e=8:{"sh":(f,a,0),"elbowflex":e,"grip":.05}
def P(y,z,rx,legs,arm,act,hd=None): return dict(root=(0,y,z),rot=(rx,0,0),spine=(1,0,0),head=(-rx*.7 if hd is None else hd,0,0),legs=legs,arms=arm,act=act)
low=P(.19,.58,30,F(0),A(48,4,14),1)
Z=.962; sky=lambda u,a,ab:P(-.045,Z+up(u),0,star(a,Z+up(u)),A(4,ab,4),.6)
EX=dict(primary=["quads","glute_max","calves"],secondary=["side_delts","glute_med"],secs=SECS,cam=(25,8),flow=.018,
 keys=[(0,low),(.06,low),(.15,P(.09,.74,18,F(4),A(26,18,10),1)),(.21,P(.0,.90,6,F(26),A(10,42,8),1)),(T0,P(-.05,Z,1,F(55),A(5,66,6),.9)),
  (at(.22),sky(.22,18,100)),(at(.42),sky(.42,34,134)),(at(.58),sky(.58,34,134)),(at(.8),sky(.8,15,98)),(T1,P(-.045,.93,3,F(38),A(8,58,8),.7)),(.56,P(.03,.80,13,F(6),A(22,34,10),.9)),(.66,P(.13,.66,24,F(0),A(40,12,12),1)),(.77,P(.185,.585,30,F(0),A(48,5,14),1)),(.86,low)])
