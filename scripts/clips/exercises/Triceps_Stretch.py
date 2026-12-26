G={"foot":(.11,0,.075),"knee":(.08,-1,0),"toes":(.12,-1,0)}
A=dict(root=(0,0,.885),rot=(0,0,0),spine=(0,0,0),head=(7,5,0),legs=G,armR={"sh":(162,11,-22),"elbowflex":134,"grip":.12},armL={"hand":(-.10,-.075,1.712),"elbow":(1,0,.6),"fingers":(-1,.1,-.45),"palm":(-.45,0,-1),"grip":.35,"shrug":10},act=.35)
B={**A,"armR":{"sh":(170,8,-24),"elbowflex":138,"grip":.12},"armL":{**A["armL"],"hand":(-.09,-.05,1.725)},"act":1}
up={"sh":(168,6,0),"elbowflex":25,"grip":.12}
S0={**A,"head":(0,0,0),"armR":up,"armL":{"hand":(.27,-.03,.88),"elbow":(1,.6,0),"fingers":(0,-.15,-1),"palm":(-1,0,0),"grip":.2,"shrug":0},"act":.1}
M={**A,"head":(3,2,0),"armR":{**A["armR"],"elbowflex":120},"armL":{"hand":(.33,-.27,1.42),"elbow":(1,-.2,-.6),"fingers":(-.4,-.3,1),"palm":(-1,0,-.2),"grip":.2,"shrug":4},"act":.3}
EX=dict(primary=["triceps.R"],secondary=["lats.R"],secs=8,crop_z=0.75,cam=(312,8),keys=[(0,S0),(.04,S0),(.19,M),(.31,A),(.44,B),(.76,B),(.87,M),(.98,S0)])
