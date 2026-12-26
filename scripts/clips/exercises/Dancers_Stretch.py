L={"foot":(.10,-.81,.078),"knee":(.02,-.1,1),"toes":(.02,.05,1),"sole":(0,-1,0)}
R={"foot":(.20,-.36,.081),"knee":(-.05,-.35,1),"toes":(.12,-1,0)}
A=dict(root=(0,0,.105),rot=(0,0,0),spine=(2,0,0),head=(0,0,0),legL=L,legR=R,armL={"hand":(.125,-.25,.36),"elbow":(1,.4,-.4),"fingers":(-.6,-.8,.05),"palm":(-.4,.8,-.2),"grip":.35},armR={"hand":(-.15,-.27,.38),"elbow":(-1,.4,-.4),"fingers":(.7,-.8,.1),"palm":(.5,.8,-.2),"grip":.35},act=.3)
B={**A,"spine":(-2,0,-44),"head":(0,0,-18),"armL":{"hand":(-.13,-.24,.40),"elbow":(.6,-1,.1),"fingers":(-.5,.6,.2),"palm":(.2,.5,-.3),"grip":.2},"armR":{"hand":(-.28,.17,.128),"elbow":(-.4,1,.2),"fingers":(-.3,.6,-.75),"palm":(0,0,-1),"grip":.08},"act":1}
EX=dict(primary=["glute_max.R","glute_med.R","obliques"],secondary=["lower_back","upper_back"],props=["mat"],mat_at=(0,-.30),secs=9,cam=(318,14),keys=[(0,A),(.05,A),(.40,B),(.80,B),(.98,A)])
