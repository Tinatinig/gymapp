from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}

def F(x,p,l=0,b=None): return foot(x,0,p,l,b,10,(.3 if x<.2 else .55,-1,.05))
def P(z,x,p,l,ab,act,b=None,y=-.03): return dict(root=(0,y,z),rot=(2,0,0),spine=(0,0,0),head=(0,0,0),legs=F(x,p,l,b),arms={"sh":(4,ab,0),"elbowflex":10,"grip":.05},act=act)
EX=dict(primary=["calves","side_delts","glute_med"],secondary=["quads","adductors"],secs=1.4,cam=(200,8),flow=.03,
 keys=[(0,P(.845,.075,4,0,10,.7,y=0)),(.08,P(.90,.08,26,0,24,1)),(.14,P(.955,.09,42,0,48,1)),(.25,P(.985,.24,34,.075,92,.8,0)),(.36,P(.865,.40,34,0,138,.9)),(.45,P(.80,.405,8,0,158,.8,y=0)),
  (.55,P(.80,.405,8,0,158,.9,y=0)),(.64,P(.865,.40,36,0,138,1)),(.75,P(.985,.24,34,.075,92,.8,0)),(.86,P(.945,.09,34,0,48,.9)),(.94,P(.868,.075,8,0,18,.8,y=0))])
