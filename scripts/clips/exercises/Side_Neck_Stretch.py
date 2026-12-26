G={"foot":(.11,0,.075),"knee":(.08,-1,0),"toes":(.12,-1,0)}
A=dict(root=(0,0,.885),rot=(0,0,0),spine=(0,0,0),head=(0,0,0),legs=G,armL={"sh":(0,8,0),"elbowflex":8,"grip":.2},armR={"hand":(-.05,-.02,1.745),"elbow":(-1,-.1,.2),"fingers":(1,0,-.42),"palm":(-.42,0,-1),"grip":.12},act=.3)
B={**A,"head":(0,-35,0),"armR":{**A["armR"],"hand":(-.13,-.02,1.68),"fingers":(1,0,-.1),"palm":(-.1,0,-1)},"act":1}
EX=dict(primary=["neck.L","traps.L"],secondary=[],secs=8,crop_z=0.95,cam=(15,8),keys=[(0,A),(.06,A),(.38,B),(.78,B),(.98,A)])
