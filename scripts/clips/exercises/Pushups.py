G={"hip":(0,0,0),"kneeflex":3,"toes":(0,-.25,-1),"toebend":76}
AR={"hand":(.25,-.37,.055),"elbow":(.8,1,0),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08}
top=dict(anchor=("ankleL",(.09,.785,.14)),rot=(72,0,0),spine=(0,0,0),head=(-4,0,0),legs=G,arms=AR,act=.2)
low=dict(anchor=("ankleL",(.09,.755,.145)),rot=(84.5,0,0),spine=(0,0,0),head=(-8,0,0),legs={**G,"toes":(0,-.05,-1),"toebend":87},arms={**AR,"elbow":(.5,.6,1)},act=1)
EX=dict(primary=["chest","triceps"],secondary=["front_delts","abs"],props=[],secs=3.5,cam=(62,10),
 keys=[(0,top),(.45,low),(.52,low),(.95,top)])
