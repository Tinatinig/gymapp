# sitting tall on the chair, arms beside the body; both dumbbells curl up together
low=dict(arms={"sh":(2,16,0),"elbowflex":8,"palm":(0,-1,0),"grip":.8},act=.35)
top=dict(arms={"sh":(8,13,0),"elbowflex":130,"palm":(0,.7,.7),"grip":.8},act=1)
EX=dict(body="mama",primary=["biceps"],secondary=["forearms"],props=["dumbbells"],chair={"at":(0,.07)},secs=4,crop_z=.46,cam=(40,9),
 base=dict(root=(0,.09,.535),rot=(-3,0,0),spine=(0,0,0),head=(3,0,0),legs=dict(foot=(.17,-.29,.075),knee=(.3,-1,.6),toes=(.25,-1,0))),
 keys=[(0,low),(.06,low),(.4,top),(.52,top),(.95,low)])
