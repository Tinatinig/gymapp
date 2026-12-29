# wide stance, toes out, shallow; palms together in front of the chest
G=dict(foot=(.38,0,.075),toes=(1,-1,0),knee=(1,-1,.1))
def P(y,z,p,act): return dict(root=(0,y,z),rot=(p,0,0),spine=(0,0,0),head=(-p*.5,0,0),legs=G,arms={"hand":(.028,y-.27-.0055*p,z+.36),"elbow":(1,.1,-.45),"fingers":(0,-.35,1),"palm":(-1,0,0),"grip":.05},act=act)
top,low=P(.02,.805,2,.15),P(.07,.615,9,1)
EX=dict(body="mama",primary=["glute_max","quads","adductors"],secondary=["hamstrings","calves"],secs=5,cam=(32,9),
 keys=[(0,top),(.05,top),(.44,low),(.56,low),(.95,top)])
