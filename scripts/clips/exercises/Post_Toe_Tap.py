S=("shoulders",(0,.44,.108))
K={"hip":(80,3,0),"kneeflex":90,"ankle":15}; T={"hip":(39.8,3,0),"kneeflex":98,"ankle":46}
AR={"hand":(.27,.04,.062),"elbow":(1,.4,.1),"fingers":(.1,-1,-.03),"palm":(0,0,-1),"grip":.10}
def P(l,r,act): return dict(anchor=S,rot=(-101,0,0),spine=(19,0,0),head=(-19,0,0),legL=l,legR=r,arms=AR,act=act)
c=P(K,K,.4)
EX=dict(primary=["abs"],secondary=["hip_flexors","obliques"],props=["mat"],mat_at=(0,.15),mat_size=(.72,1.95),secs=8,cam=(66,14),
 keys=[(0,c),(.04,c),(.22,P(T,K,1)),(.27,P(T,K,1)),(.45,c),(.54,c),(.72,P(K,T,1)),(.77,P(K,T,1)),(.95,c)])
