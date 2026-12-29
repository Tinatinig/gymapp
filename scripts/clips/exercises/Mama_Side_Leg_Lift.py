# lying on her left side, head on a pillow, bottom knee bent; the straight top (right) leg lifts and lowers
B=dict(root=(0,0,.189),rot=(12,0,90),spine=(0,0,0),head=(0,0,0),
 legL={"foot":(-.52,.02,.06),"knee":(-.1,-1,-.05),"toes":(-.75,-.65,0),"sole":(-.65,.75,0)},
 armL={"hand":(.62,-.36,.05),"elbow":(-.2,-1,0),"fingers":(.8,-.6,0),"palm":(0,0,1),"grip":.2},
 armR={"hand":(.38,-.28,.06),"elbow":(-.5,-.6,.6),"fingers":(.5,-1,0),"palm":(0,0,-1),"grip":.08})
down=dict(legR={"hip":(0,-3,0),"kneeflex":3,"ankle":0},act=.2)
up=dict(legR={"hip":(0,32,0),"kneeflex":2,"ankle":0},act=1)
EX=dict(body="mama",base=B,primary=["glute_med.R"],secondary=["glute_max.R"],props=["mat"],mat_at=(.0,-.05),mat_size=(2.15,.9),secs=4,cam=(4,32),
 machine=lambda J,t:[("box",(.76,-.02,.06),(.30,.44,.11),"yel")],
 keys=[(0,down),(.06,down),(.42,up),(.54,up),(.95,down)])
