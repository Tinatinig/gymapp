S=("shoulders",(0,.44,.108))
AR={"hand":(.27,.04,.062),"elbow":(1,.4,.1),"fingers":(.1,-1,-.03),"palm":(0,0,-1),"grip":.10}
G=dict(foot=(.11,-.42,.075),knee=(.05,-.3,1),toes=(.08,-1,0)); H=dict(foot=(.11,-.60,.080),knee=(.05,-.3,1),toes=(.07,-1,.45)); O=dict(foot=(.11,-.785,.080),knee=(.05,-.3,1),toes=(.10,-.45,.9))
M=lambda d:{k:(-v[0],v[1],v[2]) for k,v in d.items()}
def P(l,r,act): return dict(anchor=S,rot=(-97,0,0),spine=(12,0,0),head=(-13,0,0),legL=l,legR=M(r),arms=AR,act=act)
c=P(G,G,.2)
EX=dict(primary=["abs"],secondary=["hip_flexors","hamstrings"],props=["mat"],mat_at=(0,.05),mat_size=(.72,2.15),secs=10,cam=(66,14),
 keys=[(0,c),(.04,c),(.13,P(H,G,.6)),(.23,P(O,G,1)),(.28,P(O,G,1)),(.38,P(H,G,.6)),(.47,c),(.54,c),(.63,P(G,H,.6)),(.73,P(G,O,1)),(.78,P(G,O,1)),(.88,P(G,H,.6)),(.97,c)])
