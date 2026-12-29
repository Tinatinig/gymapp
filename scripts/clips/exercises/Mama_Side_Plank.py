# On her left forearm and left knee, both knees bent and stacked. The knee joint is the anchor; roll and side bend are solved so that the shoulder stays over the planted elbow.
def leg(l,r,k=88): return dict(legL={"hip":(0,l,0),"kneeflex":k,"toes":(-1,.1,.02),"sole":(0,1,0)},legR={"hip":(0,r,0),"kneeflex":k,"toes":(-1,.1,.02),"sole":(0,1,0)})
B=dict(anchor=("kneeL",(-.36,-.03,.058)),armL={"hand":(.41,-.25,.05),"elbow":(0,.1,-1),"fingers":(0,-1,0),"palm":(0,0,-1),"grip":.1})
lo=dict(rot=(0,0,60.8),spine=(0,-5.3,0),head=(0,-8,0),**leg(-24.2,11),armR={"hand":(-.03,-.11,.335),"elbow":(.3,.5,1),"fingers":(-.9,-.3,-.2),"palm":(0,.2,-1),"grip":.15},act=.2)
hi=dict(rot=(0,0,70),spine=(0,0,0),head=(0,0,0),**leg(0,-13),armR={"hand":(-.04,-.11,.435),"elbow":(.3,.5,1),"fingers":(-.9,-.3,-.2),"palm":(0,.2,-1),"grip":.15},act=1)
EX=dict(body="mama",base=B,primary=["obliques.L"],secondary=["glute_med.L","side_delts.L"],props=["mat"],mat_at=(.12,.03),mat_size=(1.7,.85),secs=6,cam=(8,9),
 keys=[(0,lo),(.3,hi),(.72,hi),(.96,lo)])
