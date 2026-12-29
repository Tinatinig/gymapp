# sitting tall on the chair, back against the rest; two light dumbbells from shoulder height to overhead
low=dict(arms={"hand":(.28,.03,1.03),"elbow":(.45,-.45,-1),"fingers":(0,0,1),"palm":(0,-1,0),"grip":.8},act=.35)
top=dict(arms={"hand":(.20,.10,1.475),"elbow":(1,-.4,0),"fingers":(0,0,1),"palm":(0,-1,0),"grip":.8},act=1)
EX=dict(body="mama",primary=["front_delts","side_delts"],secondary=["triceps","traps"],props=["dumbbells"],chair={"at":(0,.07)},secs=4.5,crop_z=.46,cam=(35,9),
 base=dict(root=(0,.09,.535),rot=(-3,0,0),spine=(0,0,0),head=(3,0,0),legs=dict(foot=(.17,-.29,.075),knee=(.3,-1,.6),toes=(.25,-1,0))),
 keys=[(0,low),(.06,low),(.42,top),(.52,top),(.95,low)])
