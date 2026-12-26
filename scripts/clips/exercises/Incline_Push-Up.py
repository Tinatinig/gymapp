G={"hip":(0,0,0),"kneeflex":3,"toes":(0,-.45,-1),"toebend":66}
AR={"hand":(.25,-.42,.495),"elbow":(.8,1,0),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08}
top=dict(anchor=("ankleL",(.09,.585,.14)),rot=(48.5,0,0),spine=(0,0,0),head=(-4,0,0),legs=G,arms=AR,act=.2)
low=dict(anchor=("ankleL",(.09,.575,.142)),rot=(66,0,0),spine=(0,0,0),head=(-8,0,0),legs={**G,"toes":(0,-.25,-1),"toebend":76},arms={**AR,"elbow":(.5,.6,1)},act=1)
EX=dict(primary=["chest","triceps"],secondary=["front_delts","abs"],props=[],bench={"at":(0,-.54),"rot":90},secs=3.5,cam=(62,10),
 keys=[(0,top),(.45,low),(.52,low),(.95,top)])
