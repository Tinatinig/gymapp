AR={"hand":(.27,.04,.062),"elbow":(1,.4,.1),"fingers":(.1,-1,-.03),"palm":(0,0,-1),"grip":.10}
S=("shoulders",(0,.44,.108))
hi={"hip":(64,0,0),"kneeflex":5,"ankle":30}; lo={"hip":(14,0,0),"kneeflex":5,"ankle":30}
P=lambda L,R:dict(anchor=S,rot=(-101,0,0),spine=(19,0,0),head=(-20,0,0),legL=L,legR=R,arms=AR,act=1)
EX=dict(primary=["abs","hip_flexors"],secondary=["quads","adductors"],props=["mat"],mat_at=(0,0),mat_size=(.72,2.05),secs=3,cam=(66,14),
 keys=[(0,P(lo,hi)),(.06,P(lo,hi)),(.5,P(hi,lo)),(.56,P(hi,lo))])
