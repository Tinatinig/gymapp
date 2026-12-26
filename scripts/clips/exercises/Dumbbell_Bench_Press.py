G={"foot":(.21,-.40,.075),"knee":(.1,-1,.6),"toes":(.2,-1,0)}
P=lambda hand,act:dict(anchor=("shoulders",(0,.44,.549)),rot=(-93,0,0),spine=(6,0,0),head=(-6,0,0),legs=G,act=act,
 arms={"hand":hand,"elbow":(1,-.55,-.35),"fingers":(0,0,1),"palm":(0,-1,0),"grip":.8,"reach":-6})
dn=P((.37,.32,.73),.3); up=P((.18,.42,1.02),1)
EX=dict(primary=["chest"],secondary=["triceps","front_delts"],props=["dumbbells"],bench={"at":(0,.46),"len":1.2},secs=4,zoom=1.05,frame_also=[(-.2,.92,0)],cam=(122,20),
 keys=[(0,dn),(.06,dn),(.44,up),(.56,up)])
