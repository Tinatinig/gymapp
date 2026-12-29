from math import sin,cos,radians as rad
K=(.29,0,.058); A=(.13,.399,.062)  # the left knee and ankle stay where they are
def k(back,rot,spine,head,act):    # back = degrees that the hips travel round the knees
    r=.334; h=(.0924,r*sin(rad(back)),K[2]+r*cos(rad(back)))
    return dict(root=(0,h[1],h[2]),rot=(rot,0,0),spine=(spine,0,0),head=(head,0,0),act=act,
     legs={"foot":A,"knee":tuple(p-q for p,q in zip(K,h)),"toes":(-.12,1,-.2),"sole":(0,.2,1)},
     arms={"hand":(.19,-.49,.055),"elbow":(.5,1,0),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08})
s=k(-2,66,6,-6,.25); e=k(50,72,8,-6,1)
EX=dict(body="mama",primary=["lower_back","glute_max"],secondary=["lats","adductors"],props=["mat"],mat_at=(0,-.08),mat_size=(.85,1.95),secs=7,cam=(66,15),
 keys=[(0,s),(.05,s),(.42,e),(.60,e),(.96,s)])
