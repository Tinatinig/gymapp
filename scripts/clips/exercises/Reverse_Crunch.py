AR={"hand":(.27,.04,.062),"elbow":(1,.4,.1),"fingers":(.1,-1,-.03),"palm":(0,0,-1),"grip":.10}
S=("shoulders",(0,.44,.108))
leg=lambda h,k:{"hip":(h,2,0),"kneeflex":k,"ankle":20}
dn=dict(anchor=S,rot=(-101,0,0),spine=(19,0,0),head=(-20,0,0),legs=leg(79,90),arms=AR,act=.3)
up=dict(anchor=S,rot=(-134,0,0),spine=(48,0,0),head=(-16,0,0),legs=leg(90,98),arms=AR,act=1)
EX=dict(primary=["abs"],secondary=["hip_flexors","obliques"],props=["mat"],mat_at=(0,.2),secs=4,cam=(92,16),
 keys=[(0,dn),(.06,dn),(.42,up),(.54,up),(.97,dn)])
