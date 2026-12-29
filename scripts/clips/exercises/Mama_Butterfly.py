G={"foot":(.080,-.325,.057),"knee":(1,-.12,.16),"toes":(-.05,-1,.12),"sole":(-1,0,-.1)}
H={"elbow":(1,.45,-.1),"fingers":(-.55,-.75,-.45),"palm":(-.3,.1,-1),"grip":.35}
up=dict(root=(0,.05,.105),rot=(0,0,0),spine=(3,0,0),head=(0,0,0),legs=G,arms={**H,"hand":(.14,-.272,.187)},act=.4)
fwd={**up,"rot":(16,0,0),"spine":(9,0,0),"head":(2,0,0),"arms":{**H,"hand":(.145,-.29,.182)},"act":1}
EX=dict(body="mama",primary=["adductors"],secondary=["lower_back"],props=["mat"],mat_at=(0,-.12),mat_size=(1.15,1.3),secs=8,cam=(28,16),
 keys=[(0,up),(.06,up),(.42,fwd),(.68,fwd),(.96,up)])
