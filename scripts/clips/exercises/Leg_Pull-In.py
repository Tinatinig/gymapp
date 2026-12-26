AR={"hand":(.27,.04,.062),"elbow":(1,.4,.1),"fingers":(.1,-1,-.03),"palm":(0,0,-1),"grip":.10}
S=("shoulders",(0,.44,.108))
P=lambda leg,act:dict(anchor=S,rot=(-101,0,0),spine=(19,0,0),head=(-19,0,0),legs=leg,arms=AR,act=act)
o=P({"hip":(3,0,0),"kneeflex":5,"ankle":25},.6); i=P({"hip":(104,3,0),"kneeflex":120,"ankle":20},1)
EX=dict(primary=["abs","hip_flexors"],secondary=["quads"],props=["mat"],mat_at=(0,0),mat_size=(.72,2.05),secs=4,cam=(66,14),
 keys=[(0,o),(.07,o),(.45,i),(.56,i)])
