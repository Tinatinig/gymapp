S=("shoulders",(0,.44,.108))
G=dict(foot=(.11,-.42,.075),knee=(.05,-.3,1),toes=(.08,-1,0))
# b = breath 0..1: left hand on the belly, right hand on the ribs, both ride up with it
def P(b,act):
    return dict(anchor=S,rot=(-97+b,0,0),spine=(12-4*b,0,0),head=(-13+3*b,0,0),legs=G,breath=b,act=act,
     armL=dict(hand=(.135,.185,.212+.022*b),elbow=(1,.5,-.3),fingers=(-1,-.12,.02),palm=(0,0,-1),grip=.15),
     armR=dict(hand=(-.17,.30,.202+.024*b),elbow=(-1,.3,-.4),fingers=(1,-.1,.22),palm=(.2,0,-1),grip=.15))
o,i=P(0,1),P(1,.3)
EX=dict(primary=["abs"],secondary=["obliques"],props=["mat"],mat_at=(0,.15),secs=8,cam=(98,20),
 keys=[(0,o),(.06,o),(.44,i),(.54,i),(.94,o)])
