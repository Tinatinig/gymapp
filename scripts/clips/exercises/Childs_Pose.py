L={"foot":(.08,.43,.062),"knee":(.25,-1,-.3),"toes":(-.1,1,-.2),"sole":(0,.2,1)}
AR={"elbow":(1,.5,.2),"palm":(0,0,-1),"grip":.08}
s=dict(root=(0,.33,.27),rot=(4,0,0),spine=(0,0,0),head=(0,0,0),legs=L,arms={**AR,"hand":(.14,.17,.32),"fingers":(0,-1,-.4)},act=.15)
f=dict(root=(0,.34,.265),rot=(78,0,0),spine=(32,0,0),head=(-8,0,0),legs=L,arms={**AR,"hand":(.17,-.565,.05),"fingers":(-.05,-1,0)},act=1)
f2={**f,"arms":{**f["arms"],"hand":(.17,-.58,.05)}}
EX=dict(primary=["lats","lower_back","glute_max"],secondary=["upper_back"],props=["mat"],mat_at=(0,-.1),secs=10,cam=(110,16),
 keys=[(0,s),(.04,s),(.36,f),(.72,f2),(.97,s)])
