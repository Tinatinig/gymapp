G={"foot":(.10,.43,.062),"knee":(0,-1,-1),"toes":(0,1,-.2),"sole":(0,.2,1)}
AR={"hand":(.17,-.415,.055),"elbow":(.35,1,0),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08,"reach":0}
flat=dict(root=(0,.0,.445),rot=(73,0,0),spine=(6,0,0),head=(-6,0,0),legs=G,arms=AR,act=.2)
cat=dict(root=(0,.015,.445),rot=(6,0,0),spine=(106,0,0),head=(30,0,0),legs=G,arms={**AR,"reach":2},act=1)
EX=dict(primary=["upper_back","lower_back"],secondary=["lats","abs"],props=["mat"],mat_at=(0,-.05),secs=6,cam=(84,16),
 keys=[(0,flat),(.45,cat),(.65,cat),(.93,flat)])
