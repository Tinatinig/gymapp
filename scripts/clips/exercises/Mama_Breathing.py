G={"foot":(.17,-.38,.075),"knee":(.12,-1,.1),"toes":(.12,-1,0)}
# hands on the sides of the lower belly; o = how far the breath moves them out
def k(b,act):
    o=.010*b
    return dict(root=(0,.03,.562),rot=(-3,0,0),spine=(3-3*b,0,0),head=(2-4*b,0,0),legs=G,breath=b,act=act,
     arms={"hand":(.186+o,-.050,.742),"elbow":(1,.45,-.25),"fingers":(-.42,-.75,-.5),"palm":(-.85,.25,.35),"grip":.18})
EX=dict(body="mama",primary=["obliques"],secondary=["abs"],chair={"at":(0,.03),"rot":0},secs=8,cam=(30,9),crop_z=.62,
 keys=[(0,k(0,1)),(.06,k(0,1)),(.44,k(1,.35)),(.54,k(1,.35)),(.94,k(0,1))])
