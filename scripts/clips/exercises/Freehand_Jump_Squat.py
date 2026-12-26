from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}

H=.22; SECS=2.0; T0,T1=.25,.46                     # feet off the floor from T0 to T1
up=lambda u:4*H*u*(1-u)                          # free flight: height at the fraction u of the jump
at=lambda u:T0+(T1-T0)*u
F=lambda p,l=0,b=None:foot(.18,0,p,l,b,10,(.36,-1,.1))
A=lambda f,e=15:{"sh":(f,9,0),"elbowflex":e,"palm":(-1,0,-.2),"grip":.2}
def P(y,z,rx,legs,arm,act,**k): return dict(root=(0,y,z),rot=(rx,0,0),spine=(1,0,0),head=(-rx*.7,0,0),legs=legs,arms=arm,act=act)
low=P(.24,.47,36,F(0),A(85,25),1)
air=lambda u,rx=0:P(-.055,.955+up(u),rx,F(55,up(u),0),A(-28+8*u,12),.45)
EX=dict(primary=["quads","glute_max"],secondary=["calves","hamstrings"],secs=SECS,cam=(118,10),flow=.022,
 keys=[(0,low),(.07,low),(.15,P(.11,.68,22,F(4),A(35,20),1)),(.21,P(.0,.88,8,F(24),A(-12,14),1)),(T0,P(-.055,.955,1,F(55),A(-28,12),.8)),
  (at(.2),air(.2)),(at(.5),air(.5)),(at(.8),air(.8)),(T1,P(-.045,.93,3,F(38),A(-10,12),.6)),(.53,P(.04,.78,14,F(6),A(22,18),.85)),(.62,P(.15,.60,27,F(0),A(58,22),1)),(.74,P(.235,.48,35,F(0),A(82,25),1)),(.84,low)])
