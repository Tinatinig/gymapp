G={"foot":(.17,-.38,.075),"knee":(.12,-1,.1),"toes":(.12,-1,0)}
dn={"sh":(4,13,0),"elbowflex":10,"grip":.2}
hi={"sh":(0,165,90),"elbowflex":10,"grip":.12}
rest=dict(root=(0,.02,.562),rot=(-2,0,0),spine=(3,0,0),head=(0,0,0),legs=G,arms=dn,act=.25)
def side(s,lean,act): # s=1: leans to her left, right arm over
    a={**hi,"sh":(0,165+.5*lean,90),"elbowflex":10+.5*lean}; b={**dn,"sh":(4,13+.42*lean,0),"elbowflex":10+lean}
    p={**rest,"spine":(3,s*lean,0),"head":(0,s*lean*.4,0),"act":act}; del p["arms"]
    return {**p,"armR":a,"armL":b} if s>0 else {**p,"armL":a,"armR":b}
def half(o,s): return [(o,rest),(o+.13,side(s,3,.5)),(o+.24,side(s,26,1)),(o+.37,side(s,26,1))]
EX=dict(body="mama",primary=["obliques"],secondary=["lats"],chair={"at":(0,.03),"rot":0},secs=10,cam=(18,8),crop_z=.47,keys=half(0,1)+half(.5,-1))
