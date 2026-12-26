L={"foot":(.17,-.52,.081),"knee":(.08,-1,.3),"toes":(.05,-1,0)}
R={"foot":(-.11,.60,.158),"knee":(-.05,-.6,-1),"toes":(0,-.42,-1),"sole":(0,1,-.42),"toebend":64}
def k(y,z,p,s,h,aL,aR,act): return dict(root=(0,y,z),rot=(p,0,0),spine=(s,0,0),head=(h,0,0),legL=L,legR=R,armL=aL,armR=aR,act=act)
T=dict(armL={"hand":(.075,-.32,.635),"elbow":(-.1,1,.5),"fingers":(-.3,-1,-.1),"palm":(-.2,0,-1),"grip":.15},armR={"hand":(-.015,-.29,.655),"elbow":(-1,.7,0),"fingers":(.5,-1,-.1),"palm":(.2,0,-1),"grip":.15})
F=dict(armL={"hand":(-.01,-.56,.062),"elbow":(-.1,1,.3),"fingers":(-.05,-1,-.03),"palm":(0,0,-1),"grip":.08},armR={"hand":(-.225,-.56,.062),"elbow":(-.6,1,.2),"fingers":(.05,-1,-.03),"palm":(0,0,-1),"grip":.08})
A=k(-.07,.555,15,-4,0,T["armL"],T["armR"],.3)
M=k(-.13,.45,70,15,-16,F["armL"],F["armR"],.6)
B=k(-.17,.395,67,10,-20,F["armL"],F["armR"],1)
EX=dict(primary=["hip_flexors.R","hamstrings.L","adductors"],secondary=["glute_max.L","quads"],props=["mat"],mat_at=(0,0),secs=10,cam=(288,7),keys=[(0,A),(.05,A),(.30,M),(.46,B),(.76,B),(.98,A)])
