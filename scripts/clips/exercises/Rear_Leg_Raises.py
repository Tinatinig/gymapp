AR={"hand":(.17,-.43,.055),"elbow":(.35,1,0),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08}
K={"hip":(73,0,0),"kneeflex":89,"ankle":80}
b=dict(root=(0,.0,.445),rot=(73,0,0),spine=(6,0,0),head=(-6,0,0),legL=K,arms=AR)
k0=dict(legR=K,act=.15)
k1=dict(legR={"hip":(-14,0,0),"kneeflex":3,"ankle":15},act=1)
EX=dict(primary=["glute_max.R"],secondary=["hamstrings.R","abs","lower_back"],props=["mat"],mat_at=(0,.15),mat_size=(.72,2.1),secs=4,cam=(242,14),base=b,
 keys=[(0,k0),(.4,k1),(.58,k1),(.95,k0)])
