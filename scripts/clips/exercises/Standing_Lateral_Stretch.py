G={"foot":(.11,0,.075),"knee":(.08,-1,0),"toes":(.12,-1,0)}
up=dict(root=(0,0,.885),rot=(0,0,0),spine=(0,0,0),head=(0,0,0),legs=G,armL={"hand":(.225,-.03,.86),"elbow":(.5,1,0),"fingers":(-.05,-.1,-1),"palm":(-1,0,0),"grip":.12},armR={"sh":(0,167,90),"elbowflex":8,"palm":(1,0,-.1),"grip":.1},act=.3)
side={**up,"root":(-.025,0,.884),"spine":(0,28,0),"head":(0,10,0),"armL":{**up["armL"],"hand":(.245,-.03,.772)},"armR":{"sh":(0,172,90),"elbowflex":16,"palm":(.7,0,-.7),"grip":.1},"act":1}
EX=dict(primary=["obliques.R","lats.R"],secondary=["lower_back"],secs=8,cam=(316,8),keys=[(0,up),(.06,up),(.40,side),(.78,side),(.98,up)])
