# left hand on the chair seat, right leg one step back, back flat; the dumbbell in the right hand goes to the hip
B=dict(root=(0,.10,.775),rot=(62,0,0),spine=(0,0,0),head=(-16,0,0),
 legL={"foot":(.20,-.07,.075),"knee":(.42,-1,0),"toes":(.3,-1,0)},legR={"foot":(-.17,.36,.075),"knee":(-.1,-1,0),"toes":(-.15,-1,0)},
 armL={"hand":(.13,-.40,.505),"elbow":(.7,.6,0),"fingers":(0,-1,0),"palm":(0,0,-1),"grip":.1})
down=dict(armR={"sh":(62,8,0),"elbowflex":4,"palm":(1,0,0),"grip":.8,"reach":8},act=.35)
up=dict(armR={"sh":(-12,24,0),"elbowflex":96,"palm":(1,.4,0),"grip":.8,"reach":-16},act=1)
EX=dict(body="mama",base=B,primary=["lats.R","upper_back.R"],secondary=["rear_delts.R","biceps.R"],props=["dumbbell_R"],chair={"at":(.18,-.52),"rot":180},secs=4,cam=(270,17),
 keys=[(0,down),(.06,down),(.4,up),(.52,up),(.95,down)])
