G={"foot":(.11,0,.075),"knee":(.15,-1,0),"toes":(.18,-1,0)}
B=dict(root=(0,.17,.81),rot=(64,0,0),spine=(0,0,0),head=(-14,0,0),legs=G)
down=dict(B,arms={"sh":(64,10,0),"elbowflex":4,"palm":(-1,0,0),"grip":.8,"reach":8},act=.35)
up=dict(B,arms={"sh":(-32,33,0),"elbowflex":113,"palm":(-1,.45,0),"grip":.8,"reach":-16},act=1)
EX=dict(primary=["lats","upper_back"],secondary=["rear_delts","biceps","lower_back","forearms"],props=["dumbbells"],secs=3.5,cam=(104,30),
 keys=[(0,down),(.06,down),(.4,up),(.52,up),(.95,down)])
