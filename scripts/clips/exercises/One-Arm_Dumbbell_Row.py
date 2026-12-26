B=dict(root=(0,.10,.868),rot=(77,0,0),spine=(0,0,0),head=(-10,0,0),
 legL={"foot":(.13,.50,.51),"knee":(0,-1,-.3),"toes":(0,1,-.12),"sole":(0,0,1)},
 legR={"foot":(-.19,.12,.075),"knee":(-.2,-1,0),"toes":(-.15,-1,0)},
 armL={"hand":(.15,-.36,.50),"elbow":(.6,.5,0),"fingers":(0,-1,0),"palm":(0,0,-1),"grip":.1})
down=dict(B,armR={"sh":(77,9,0),"elbowflex":4,"palm":(1,0,0),"grip":.8,"reach":8},act=.35)
up=dict(B,armR={"sh":(-19,24,0),"elbowflex":106,"palm":(1,.4,0),"grip":.8,"reach":-16},act=1)
EX=dict(primary=["lats.R","upper_back.R"],secondary=["rear_delts.R","biceps.R","forearms.R"],props=["dumbbell_R"],bench={"at":(.14,.08),"len":1.25,"w":.28},secs=3.5,cam=(262,30),
 keys=[(0,down),(.06,down),(.4,up),(.52,up),(.95,down)])
