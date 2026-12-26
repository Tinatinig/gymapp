G={"foot":(.09,.804,.14),"knee":(0,-1,-1),"toes":(0,-.1,-1),"toebend":84}
AR={"hand":(.13,-.69,.05),"elbow":(.2,1,-1),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08}
a=dict(root=(0,.0,.23),rot=(82.5,0,0),spine=(3,0,0),head=(-5,0,0),legs=G,arms=AR,act=.55)
EX=dict(primary=["abs","obliques"],secondary=["obliques","front_delts","glute_max","quads"],props=["mat"],mat_at=(0,.05),mat_size=(.72,2.1),secs=4,cam=(66,5),
 keys=[(0,a),(.5,{**a,"act":1})])
