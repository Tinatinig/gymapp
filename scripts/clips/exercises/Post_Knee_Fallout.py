S=("shoulders",(0,.44,.108))
AR={"hand":(.30,.06,.062),"elbow":(1,.4,.1),"fingers":(.1,-1,-.03),"palm":(0,0,-1),"grip":.10}
G=dict(foot=(.09,-.42,.075),knee=(.05,-.3,1),toes=(.08,-1,0),sole=(0,0,-1)); O=dict(foot=(.09,-.42,.088),knee=(1,-.25,.75),toes=(.25,-1,0),sole=(-.6,-.1,-.8))
M=lambda d:{k:(-v[0],v[1],v[2]) for k,v in d.items()}
def P(l,r,act): return dict(anchor=S,rot=(-97,0,0),spine=(12,0,0),head=(-13,0,0),legL=l,legR=M(r),arms=AR,act=act)
c=P(G,G,.2)
EX=dict(primary=["abs","obliques"],secondary=["adductors"],props=["mat"],mat_at=(0,.15),mat_size=(.9,1.95),secs=9,cam=(38,20),
 keys=[(0,c),(.04,c),(.22,P(O,G,1)),(.28,P(O,G,1)),(.46,c),(.54,c),(.72,P(G,O,1)),(.78,P(G,O,1)),(.96,c)])
