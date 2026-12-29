# lying on her left side, head on a pillow; the feet stay together and the top (right) knee opens
B=dict(root=(0,0,.189),rot=(12,0,90),spine=(0,0,0),head=(0,0,0),
 legL={"foot":(-.58,.03,.06),"knee":(-.2,-1,-.05),"toes":(-.7,-.7,0),"sole":(-.7,.7,0)},
 armL={"hand":(.62,-.36,.05),"elbow":(-.2,-1,0),"fingers":(.8,-.6,0),"palm":(0,0,1),"grip":.2},
 armR={"hand":(.38,-.28,.06),"elbow":(-.5,-.6,.6),"fingers":(.5,-1,0),"palm":(0,0,-1),"grip":.08})
F=(-.58,.03,.145)
shut=dict(legR={"foot":F,"knee":(-.2,-1,0),"toes":(-.7,-.7,0),"sole":(-.7,.7,0)},act=.2)
wide=dict(legR={"foot":F,"knee":(-.1,-.72,.72),"toes":(-.7,-.68,.2),"sole":(-.7,.7,0)},act=1)
EX=dict(body="mama",base=B,primary=["glute_med.R"],secondary=["glute_max.R"],props=["mat"],mat_at=(.12,-.08),mat_size=(2.0,.9),secs=4,cam=(4,32),
 machine=lambda J,t:[("box",(.76,-.02,.06),(.30,.44,.11),"yel")],
 keys=[(0,shut),(.06,shut),(.42,wide),(.58,wide),(.95,shut)])
