# rot (-90+a,90,90) = lying on her back with the pelvis rolled a degrees to her left about the long axis
S=("shoulders",(0,.44,.115))
AR={"hand":(-.60,.46,.055),"elbow":(0,1,.2),"fingers":(-1,.05,-.03),"palm":(0,0,1),"grip":.12}
o=dict(anchor=S,rot=(-90,90,90),spine=(4,0,0),head=(-4,0,0),armR=AR,act=.35,
 legL={"hip":(2,2,5),"kneeflex":4,"ankle":15},legR={"hip":(90,0,0),"kneeflex":95,"ankle":15},
 armL={"hand":(.58,.36,.055),"elbow":(0,1,.2),"fingers":(1,-.2,-.03),"palm":(0,0,-1),"grip":.12})
i=dict(anchor=S,rot=(-32,90,98),spine=(4,0,-58),head=(-4,0,-40),armR=AR,act=1,
 legL={"hip":(1,2,-50),"kneeflex":6,"ankle":15},legR={"hip":(88,-38,0),"kneeflex":92,"ankle":15},
 armL={"hand":(.385,.11,.225),"elbow":(1,.5,.1),"fingers":(-.45,-1,-.2),"palm":(0,0,-1),"grip":.15})
EX=dict(primary=["glute_med.R","glute_max.R","lower_back"],secondary=["obliques.R","chest.R"],props=["mat"],mat_at=(0,.1),mat_size=(1.0,2.0),secs=9,cam=(324,19),
 keys=[(0,o),(.4,i),(.8,i),(.96,o)])
