from math import sin,cos,radians as rad
def foot(x,y,p=0,lift=0,bend=None,out=8,knee=None):
    """LEFT foot: x,y = ankle when flat; p = heel raised p degrees about the ball of the foot, which stays put"""
    s,c=sin(rad(p)),cos(rad(p)); a,b=sin(rad(out)),-cos(rad(out)); k=.123-(.123*c-.044*s)
    return dict(foot=(x+a*k,y+b*k,.031+.123*s+.044*c+lift),toes=(a*c,b*c,-s),sole=(-a*s,-b*s,-c),toebend=p if bend is None else bend,knee=knee or (a*1.3,b,.05))
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in d.items()}
def hips(r,p=0): # hands on the hips, riding with the pelvis
    s,c=sin(rad(p)),cos(rad(p)); y,z=.03,.165
    return {"hand":(.205+r[0],r[1]+y*c-z*s,r[2]+z*c+y*s),"elbow":(1,.55,-.1),"fingers":(-.35,-1,-.55),"palm":(-1,.35,0),"grip":.15}

r=(.04,0,.884); L=foot(.115,.01,out=3)
C={"hand":(.375,-.10,.965),"elbow":(.3,1,-.3),"fingers":(.35,-1,-.12),"palm":(0,0,-1),"grip":.35}
B=dict(root=r,rot=(0,0,0),spine=(0,0,0),head=(0,0,0),legL=L,armL=C,armR=M(hips((-r[0],r[1],r[2]))))
down=dict(legR={"hip":(13,3,0),"kneeflex":26,"ankle":-8},act=.15); up=dict(legR={"hip":(-4,36,0),"kneeflex":2,"ankle":4},act=1)
EX=dict(base=B,primary=["glute_med.R"],secondary=["glute_max.R"],chair={"at":(.60,-.12),"rot":90},secs=3.6,cam=(205,9),
 keys=[(0,down),(.08,down),(.42,up),(.56,up),(.94,down)])
