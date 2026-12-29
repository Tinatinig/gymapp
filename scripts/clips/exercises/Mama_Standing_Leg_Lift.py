# her left hand on the chair back, the right leg lifts to the side, the trunk stays upright
r=(.04,0,.884)
C={"hand":(.375,-.10,.965),"elbow":(.3,1,-.3),"fingers":(.35,-1,-.12),"palm":(0,0,-1),"grip":.35}
W={"hand":(r[0]-.222,r[1]+.045,r[2]+.165),"elbow":(-1,.55,-.1),"fingers":(.35,-1,-.55),"palm":(1,.35,0),"grip":.15}
B=dict(root=r,rot=(0,0,0),spine=(0,0,0),head=(0,0,0),legL=dict(foot=(.115,.01,.075),toes=(.05,-1,0),knee=(.1,-1,.05)),armL=C,armR=W)
down=dict(legR={"hip":(10,4,0),"kneeflex":22,"ankle":-8},act=.15); up=dict(legR={"hip":(0,32,0),"kneeflex":3,"ankle":0},act=1)
EX=dict(body="mama",base=B,primary=["glute_med.R"],secondary=["glute_max.R"],chair={"at":(.60,-.12),"rot":90},secs=4.5,cam=(325,9),
 keys=[(0,down),(.05,down),(.42,up),(.56,up),(.95,down)])
