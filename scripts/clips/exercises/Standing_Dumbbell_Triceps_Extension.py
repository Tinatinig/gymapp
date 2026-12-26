import math
G={"foot":(.11,0,.075),"knee":(.15,-1,0),"toes":(.18,-1,0)}
def p(b): # upper arms stay beside the head; only the forearms swing, by b degrees from straight up
    e=(.150,-.015,1.646); s,c=math.sin(math.radians(b)),math.cos(math.radians(b)); k=.183
    return dict(arms={"hand":(.045,e[1]+k*s,e[2]+k*c),"elbow":(.25,-.6*max(.3,c)-.15,.25+s),"fingers":(-.05,s+.8*max(c,0),max(c,-.25)),"palm":(-1,0,0),"grip":.55},act=1-.6*b/118)
q=lambda u:u*u*(3-2*u); n=8
EX=dict(primary=["triceps"],secondary=["forearms","abs"],props=["dumbbell_both"],secs=4,crop_z=0.6,cam=(125,8),flow=.02,base=dict(root=(0,0,.882),rot=(0,0,0),spine=(0,0,0),head=(5,0,0),legs=G),
 keys=[(.06+.42*i/n,p(4+112*q(i/n))) for i in range(n+1)]+[(.57+.40*i/n,p(116-112*q(i/n))) for i in range(n+1)])
EX["keys"].insert(0,(0,p(4)))
