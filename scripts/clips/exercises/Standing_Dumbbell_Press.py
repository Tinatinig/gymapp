G={"foot":(.12,0,.075),"knee":(.15,-1,0),"toes":(.18,-1,0)}
low=dict(arms={"hand":(.28,-.09,1.385),"elbow":(.45,-.45,-1),"fingers":(0,0,1),"palm":(0,-1,0),"grip":.8},act=.35)
top=dict(arms={"hand":(.19,.0,1.837),"elbow":(1,-.4,0),"fingers":(0,0,1),"palm":(0,-1,0),"grip":.8},act=1)
EX=dict(primary=["front_delts","side_delts"],secondary=["triceps","traps","abs"],props=["dumbbells"],secs=4,crop_z=0.55,cam=(18,8),base=dict(root=(0,0,.882),rot=(0,0,0),spine=(0,0,0),legs=G),
 keys=[(0,low),(.06,low),(.42,top),(.52,top),(.95,low)])
