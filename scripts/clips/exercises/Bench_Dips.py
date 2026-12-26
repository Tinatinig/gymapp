G={"foot":(.11,-.53,.075),"knee":(.1,-1,.6),"toes":(.1,-1,0)}
A={"hand":(.215,.12,.479),"elbow":(.12,1,.2),"fingers":(.05,-1,-.06),"palm":(0,0,-1),"grip":.12}
up=dict(root=(0,-.125,.443),rot=(-4,0,0),spine=(0,0,0),head=(4,0,0),legs=G,arms=A,act=.45)
dn=dict(root=(0,-.135,.26),rot=(2,0,0),spine=(0,0,0),head=(0,0,0),legs=G,arms=A,act=1)
EX=dict(primary=["triceps"],secondary=["chest","front_delts"],bench={"at":(0,.18),"rot":90,"len":.95,"w":.30},secs=3.5,cam=(104,12),frame_also=[(.4,.36,0),(-.4,.36,0)],
 keys=[(0,up),(.07,up),(.46,dn),(.54,dn),(.96,up)])
