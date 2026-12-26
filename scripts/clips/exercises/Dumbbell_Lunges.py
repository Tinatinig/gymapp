from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}
def ARMS(r,p): return {"sh":(p+1,11,0),"elbowflex":5,"fingers":(0,0,-1),"palm":(-1,0,0),"grip":.8}

# one step forward into the lunge and back; right leg steps, left ball of the foot stays put
def P(x,y,z,rx,fr,ba,act): r=(x,y,z); return dict(root=r,rot=(rx,0,0),spine=(0,0,0),head=(-rx,0,0),legR=M(fr),legL=ba,arms=ARMS(r,rx),act=act)
B=lambda p:foot(.10,0,p,out=4,knee=(.06,-1,-.4 if p>30 else 0))
S=foot(.10,0,out=4)
STEP=[(0,P(0,0,.874,1,S,S,.1)),
 (.10,P(.015,-.03,.876,2,foot(.10,-.14,18,.13,0,4),B(3),.15)),
 (.19,P(.015,-.20,.85,3,foot(.10,-.56,-6,.13,0,4),B(16),.25)),
 (.28,P(.005,-.44,.76,4,foot(.10,-.92,-12,.012,0,4),B(38),.5)),
 (.32,P(0,-.49,.68,5,foot(.10,-.92,0,0,0,4),B(48),.7)),
 (.46,P(0,-.545,.49,8,foot(.10,-.92,0,0,0,4),B(66),1)),
 (.58,P(0,-.545,.49,8,foot(.10,-.92,0,0,0,4),B(66),1)),
 (.70,P(0,-.45,.725,5,foot(.10,-.92,0,0,0,4),B(42),.7)),
 (.76,P(.005,-.34,.80,3,foot(.10,-.78,6,.07,0,4),B(28),.4)),
 (.85,P(.015,-.14,.865,2,foot(.10,-.36,14,.13,0,4),B(9),.2)),
 (.94,P(.01,-.01,.876,1,foot(.10,-.03,6,.03,0,4),B(0),.1)),
 (1,P(0,0,.874,1,S,S,.1))]
EX=dict(primary=["quads.R","glute_max.R"],secondary=["hamstrings.R","glute_med.R","adductors.R","forearms"],props=["dumbbells"],secs=4,cam=(248,9),flow=.03,
 keys=[(t*.93,p) for t,p in STEP])
