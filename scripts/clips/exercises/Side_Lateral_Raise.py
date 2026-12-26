G={"foot":(.11,0,.075),"knee":(.15,-1,0),"toes":(.18,-1,0)}
low=dict(arms={"sh":(0,14,0),"elbowflex":14,"palm":(-1,0,0),"grip":.8},act=.35)
top=dict(arms={"sh":(18,86,0),"elbowflex":14,"palm":(0,0,-1),"grip":.8},act=1)
EX=dict(primary=["side_delts"],secondary=["front_delts","traps"],props=["dumbbells"],secs=4,crop_z=0.6,cam=(20,8),base=dict(root=(0,0,.882),rot=(0,0,0),spine=(0,0,0),legs=G),
 keys=[(0,low),(.06,low),(.42,top),(.52,top),(.95,low)])
