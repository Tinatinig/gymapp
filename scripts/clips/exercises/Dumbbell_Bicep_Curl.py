G={"foot":(.11,0,.075),"knee":(.15,-1,0),"toes":(.18,-1,0)}
low=dict(arms={"sh":(8,15,0),"elbowflex":6,"palm":(0,-1,0),"grip":.8},act=.35)
top=dict(arms={"sh":(8,11,0),"elbowflex":133,"palm":(0,.7,.7),"grip":.8},act=1)
EX=dict(primary=["biceps"],secondary=["forearms","front_delts"],props=["dumbbells"],secs=3.5,crop_z=0.6,cam=(40,8),base=dict(root=(0,0,.882),rot=(0,0,0),spine=(0,0,0),legs=G),
 keys=[(0,low),(.06,low),(.4,top),(.52,top),(.95,low)])
