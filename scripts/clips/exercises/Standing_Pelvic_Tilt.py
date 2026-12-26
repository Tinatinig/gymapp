G={"foot":(.11,0,.075),"knee":(.08,-1,0),"toes":(.12,-1,0)}
A=dict(root=(0,.03,.868),rot=(10,0,0),spine=(-9,0,0),head=(0,0,0),legs=G,arms={"hand":(.185,.0,.965),"elbow":(1,.7,0),"fingers":(-.35,-1,-.25),"palm":(-1,.2,0),"grip":.15},act=.1)
B={**A,"root":(0,-.005,.868),"rot":(-13,0,0),"spine":(17,0,0),"head":(-4,0,0),"arms":{**A["arms"],"hand":(.185,-.0,.975),"fingers":(-.35,-1,.1)},"act":1}
EX=dict(primary=["abs"],secondary=["glute_max","lower_back"],secs=4,cam=(68,8),keys=[(0,A),(.08,A),(.42,B),(.62,B),(.96,A)])
