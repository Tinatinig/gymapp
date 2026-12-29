# sits down lightly on the chair and stands up again; the arms come forward as she sits back
G=dict(foot=(.19,0,.075),toes=(.3,-1,0),knee=(.5,-1,.1))
top=dict(root=(0,0,.866),rot=(2,0,0),spine=(0,0,0),head=(0,0,0),legs=G,arms={"sh":(4,16,0),"elbowflex":10,"palm":(-1,.2,0),"grip":.15},act=.15)
sit=dict(root=(0,.29,.535),rot=(24,0,0),spine=(0,0,0),head=(-16,0,0),legs=G,arms={"sh":(110,6,0),"elbowflex":8,"palm":(-1,0,-.25),"grip":.1},act=1)
EX=dict(body="mama",primary=["quads","glute_max"],secondary=["hamstrings","adductors"],chair={"at":(0,.32)},secs=5,cam=(62,10),
 keys=[(0,top),(.05,top),(.44,sit),(.56,sit),(.95,top)])
