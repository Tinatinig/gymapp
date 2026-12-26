G={"foot":(.11,-.42,.075),"knee":(.05,-.3,1),"toes":(.08,-1,0)}
AR={"hand":(.27,.04,.062),"elbow":(1,.4,.1),"fingers":(.1,-1,-.03),"palm":(0,0,-1),"grip":.10}
S=("shoulders",(0,.44,.108))
G={"foot":(-.09,-.42,.075),"knee":(0,-.3,1),"toes":(-.05,-1,0)}
dn=dict(anchor=S,rot=(-99,0,0),spine=(16,0,0),head=(-19,0,0),legR=G,legL={"hip":(51,0,0),"kneeflex":5,"ankle":10},arms=AR,act=.1)
up=dict(anchor=S,rot=(-124,0,0),spine=(9,0,0),head=(38,0,0),legR=G,legL={"hip":(-6,0,0),"kneeflex":5,"ankle":10},arms=AR,act=1)
EX=dict(primary=["glute_max.R"],secondary=["hamstrings.R","glute_med.R","abs"],props=["mat"],mat_at=(0,.15),secs=4,cam=(298,14),
 keys=[(0,dn),(.38,up),(.58,up),(.94,dn)])
