L={"foot":(.10,.20,.075),"knee":(.09,-1,0),"toes":(.16,-1,0)}
R={"foot":(-.10,-.20,.075),"knee":(-.06,-1,0),"toes":(-.05,-1,0)}
def arms(l,r,el,f,p): return {"armL":{"hand":l,"elbow":(el[0],el[1],el[2]),"fingers":f,"palm":p,"grip":.18},"armR":{"hand":r,"elbow":(-el[0],el[1],el[2]),"fingers":(-f[0],f[1],f[2]),"palm":(-p[0],p[1],p[2]),"grip":.18}}
A=dict(root=(0,.0,.855),rot=(4,0,0),spine=(-4,0,0),head=(0,0,0),legL=L,legR=R,**arms((.19,.0,.98),(-.19,.0,.98),(1,.7,0),(-.45,-1,-.2),(-1,.3,0)),act=.3)
B={**A,"root":(0,.045,.838),"rot":(102,0,0),"spine":(22,0,0),"head":(8,0,0),**arms((-.025,-.225,.36),(-.175,-.215,.36),(1,.2,.4),(-.12,-.05,-1),(-1,.2,0)),"act":1}
EX=dict(primary=["hamstrings.R"],secondary=["calves.R","glute_max","lower_back"],secs=9,cam=(262,9),keys=[(0,A),(.05,A),(.42,B),(.78,B),(.98,A)])
