R={"foot":(-.11,-.808,.078),"knee":(-.02,-.1,1),"toes":(-.03,.05,1),"sole":(0,-1,0)}
L={"foot":(.045,-.30,.066),"knee":(1,-.35,.12),"toes":(-.1,-1,.1),"sole":(-1,.1,-.25)}
def arms(y,z,fz,el=.2): return dict(armL={"hand":(-.055,y,z),"elbow":(1,.4,el),"fingers":(-.15,-1,fz),"palm":(-.5,0,-1),"grip":.2},armR={"hand":(-.185,y,z),"elbow":(-1,.4,el),"fingers":(.15,-1,fz),"palm":(.5,0,-1),"grip":.2})
A=dict(root=(0,0,.105),rot=(0,0,0),spine=(0,0,0),head=(0,0,0),legL=L,legR=R,**arms(-.25,.215,-.25),act=.3)
B=dict(root=(0,0,.105),rot=(44,0,0),spine=(12,0,0),head=(0,0,0),legL=L,legR=R,**arms(-.68,.165,-.2),act=1)
EX=dict(primary=["hamstrings.R"],secondary=["calves.R","lower_back"],props=["mat"],mat_at=(0,-.30),secs=9,cam=(278,12),keys=[(0,A),(.05,A),(.42,B),(.78,B),(.98,A)])
