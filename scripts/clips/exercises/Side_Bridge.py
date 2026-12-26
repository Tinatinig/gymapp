R={"hand":(-.44,-.22,.06),"elbow":(0,1,-1),"fingers":(.05,-1,0),"palm":(0,0,-1),"grip":.08}
lo=dict(root=(-.035,0,.19),rot=(0,0,-85),spine=(0,34,0),head=(0,8,0),legR={"foot":(.75,.02,.06),"knee":(0,-1,0),"toes":(.1,-1,0),"sole":(1,.1,0)},legL={"foot":(.75,-.01,.15),"knee":(0,-1,0),"toes":(.1,-1,0),"sole":(1,.1,0)},
 armR=R,armL={"hand":(.0,-.06,.38),"elbow":(-.3,.4,1),"fingers":(.8,-.4,-.2),"palm":(0,.2,-1),"grip":.15},act=.2)
hi={**lo,"root":(-.02,0,.32),"rot":(0,0,-77),"spine":(0,0,0),"head":(0,0,0),"armL":{**lo["armL"],"hand":(-.03,-.06,.50)},"act":1,"legL":{**lo["legL"],"foot":(.77,-.01,.15)}}
EX=dict(primary=["obliques.R"],secondary=["glute_med.R","abs","side_delts.R"],props=["mat"],mat_at=(.12,0),mat_size=(2.1,.72),secs=6,cam=(8,6),
 keys=[(0,lo),(.3,hi),(.72,hi),(.96,lo)])
