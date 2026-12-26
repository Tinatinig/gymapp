G={"foot":(.11,-.42,.075),"knee":(.05,-.3,1),"toes":(.08,-1,0)}
AR={"hand":(.27,.04,.062),"elbow":(1,.4,.1),"fingers":(.1,-1,-.03),"palm":(0,0,-1),"grip":.10}
dn=dict(anchor=("shoulders",(0,.44,.108)),rot=(-99,0,0),spine=(16,0,0),head=(-19,0,0),legs=G,arms=AR,act=.1)
up=dict(anchor=("shoulders",(0,.44,.108)),rot=(-124,0,0),spine=(9,0,0),head=(38,0,0),legs=G,arms=AR,act=1)
EX=dict(primary=["glute_max"],secondary=["hamstrings","lower_back"],props=["mat"],mat_at=(0,.15),secs=3.6,cam=(62,14),
 keys=[(0,dn),(.36,up),(.58,up),(.94,dn)])
