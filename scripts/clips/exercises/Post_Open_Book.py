# rot (a,90,90) = lying on her left side, facing +x, head towards +y; the pelvis is rolled a degrees back from upright: (0 = straight on the side)
def P(roll,spine,head,sh,el,act,palm,**k):
    return dict(root=(0,0,.17),rot=(-roll,90,90),spine=spine,head=head,act=act,
     legL=dict(foot=(.40,-.36,.055),knee=(1,.15,0),toes=(.35,-1,.05),sole=(-1,-.35,0)),legR=dict(foot=(.40,-.36,.155),knee=(1,.15,0),toes=(.35,-1,0),sole=(-1,-.35,0)),
     armL=dict(hand=(.40,.44,.05),elbow=(.2,-1,-.2),fingers=(1,.05,0),palm=(0,0,1),grip=.1),
     armR=dict(sh=sh,elbowflex=el,palm=palm,grip=.1),**k)
a=P(0,(0,-11,0),(0,36,0),(57,-41,0),50,.2,(0,0,-1)); m=P(3,(0,-3,-28),(-4,16,-14),(90,38,0),10,.5,(.7,0,.7)); b=P(8,(-6,9,-60),(32,-2,-30),(120,107,0),20,1,(.3,.1,1))
PIL=[("box",(.02,.72,.053),(.32,.26,.105),"yel")] # pillow
EX=dict(primary=["chest.R","obliques"],secondary=["upper_back","front_delts.R"],props=["mat"],mat_at=(.02,.1),mat_size=(1.25,2.0),secs=9,cam=(76,20),machine=lambda J,t:PIL,
 keys=[(0,a),(.06,a),(.26,m),(.44,b),(.60,b),(.78,m),(.95,a)])
