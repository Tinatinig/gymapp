G={"foot":(.19,.0,.075),"knee":(.45,-1,.1),"toes":(.32,-1,0)}
top=dict(root=(0,.0,.872),rot=(2,0,0),spine=(0,0,0),head=(0,0,0),legs=G,arms={"hand":(.045,-.235,1.20),"elbow":(.35,.25,-1),"fingers":(-.1,-.35,1),"palm":(-1,0,0),"grip":.25},act=.15)
low=dict(root=(0,.25,.43),rot=(34,0,0),spine=(2,0,0),head=(-22,0,0),legs=G,arms={"hand":(.045,-.225,.68),"elbow":(.35,.1,-1),"fingers":(-.1,-.35,1),"palm":(-1,0,0),"grip":.25},act=1)
EX=dict(primary=["glute_max","quads"],secondary=["adductors","abs"],props=["dumbbell_both"],secs=3.4,cam=(118,10),
 keys=[(0,top),(.42,low),(.54,low),(.92,top)])
