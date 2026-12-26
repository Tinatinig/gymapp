from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}
def hips(r,p=0): # hands on the hips, riding with the pelvis
    s,c=sin(rad(p)),cos(rad(p)); y,z=.03,.165
    return {"hand":(.205+r[0],r[1]+y*c-z*s,r[2]+z*c+y*s),"elbow":(1,.55,-.1),"fingers":(-.35,-1,-.55),"palm":(-1,.35,0),"grip":.15}
ARMS=hips
# Half a loop: up from the lunge on the front (right) leg, the rear (left) foot swings past it into the next lunge.
STEP=.91 # distance between the feet; two steps make the loop
def P(x,y,z,rx,L,R,act): r=(x,y,z); return dict(root=r,rot=(rx,0,0),spine=(0,0,0),head=(-rx,0,0),legL=L,legR=M(R),arms=ARMS(r,rx),act=act)
F=lambda p=0:foot(.10,-STEP,p,out=4,knee=(.06,-1,-.4 if p>30 else 0)) # planted foot
B=lambda p:foot(.10,0,p,out=4,knee=(.06,-1,-.4 if p>30 else 0))
W=lambda y,p,lift,b=0:foot(.10,y,p,lift,b,4)
HALF=[(0,P(0,-.54,.49,8,B(66),F(),1)),
 (.12,P(0,-.54,.49,8,B(66),F(),1)),
 (.28,P(-.005,-.66,.69,7,B(50),F(),.8)),
 (.42,P(-.012,-.84,.83,4,W(-.30,42,.08,10),F(),.45)),
 (.53,P(-.016,-.97,.868,2,W(-.93,14,.15),F(),.2)),
 (.66,P(-.014,-1.14,.85,3,W(-1.50,-6,.13),F(12),.25)),
 (.79,P(-.005,-1.35,.755,4,W(-2*STEP,-12,.012),F(38),.5)),
 (.84,P(0,-1.39,.68,5,W(-2*STEP,0,0),F(48),.7))]
def flip(p): # the same with the legs swapped, one step further on
    mv=lambda v:(-v[0],v[1]-STEP,v[2]); leg=lambda g:{**M(g),"foot":mv(g["foot"])}; q=P(-p["root"][0],p["root"][1]-STEP,p["root"][2],p["rot"][0],leg(p["legR"]),B(0),p["act"]); q["legR"]=leg(p["legL"]); return q
EX=dict(primary=["quads","glute_max"],secondary=["hamstrings","glute_med","adductors","calves"],secs=5.2,cam=(248,9),flow=.018,travel=2*STEP,
 keys=[(t/2,p) for t,p in HALF]+[(.5+t/2,flip(p)) for t,p in HALF])
