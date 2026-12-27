import numpy as np
V=lambda *a:np.array(a,float)
hold=lambda J,s:J["palm"+s]-J["hd"+s][:,0]*.018 # where the handle lies: across the palm, under the knuckles
def wheel(y,z,x=0,r=.05): return [("rod",(x-.014,y,z),(x+.014,y,z),r,"steel"),("rod",(x-.02,y,z),(x+.02,y,z),.016,"yel")]
def stack(y,lift,top): # weight stack between two posts: the upper plates ride up the guide rods with the cable
    P=[("box",(0,y,.03),(.60,.34,.05),"frame"),("box",(0,y,top),(.56,.10,.07),"frame")]
    for s in(-1,1): P+=[("box",(s*.25,y,top/2),(.06,.10,top),"frame"),("rod",(s*.10,y,.05),(s*.10,y,top),.011,"steel")]
    P+=[("box",(0,y,.09+.045*i),(.36,.17,.040),"plate") for i in range(6)]+[("box",(0,y,.36+.045*i+lift),(.36,.17,.040),"plate") for i in range(5)]
    return P+[("rod",(0,y+.08,.54+lift),(0,y+.12,.54+lift),.014,"yel"),("rod",(0,y,.55+lift),(0,y,top-.05),.007,"cable")]
# Joint angles for the arms, so the elbows stay fixed at the sides while the forearms swing down.
FR=(0,-.40,1.93)
def pose(bend,palm,act): return dict(arms=dict(sh=(30,3,0),elbowflex=bend,palm=palm,grip=.95),act=act)
up=pose(105,(0,-.3,-1),.35)
down=pose(6,(0,1,.05),1)
def machine(J,t):
    a,b=hold(J,"L"),hold(J,"R"); c=(a+b)/2; w=(a-b)[0]/2; h=c+V(0,-.015,.07); lift=max(0,np.linalg.norm(h-V(*FR))-L0)
    P=stack(-.95,lift,1.99)+wheel(-.45,1.91)+wheel(-.95,1.91)
    P+=[("box",(0,-.68,2.0),(.08,.62,.07),"frame"),("rod",(0,-.45,1.96),(0,-.95,1.96),.007,"cable"),("rod",FR,h,.007,"cable"),("rod",h+V(0,0,.02),c,.014,"steel"),("rod",c-V(w+.09,0,0),c+V(w+.09,0,0),.015,"steel")]
    for s in(-1,1): P+=[("rod",c+V(s*(w+.09),0,0),c+V(s*(w+.105),0,0),.024,"yel")]
    return P
L0=.68
EX=dict(primary=["triceps"],secondary=["forearms","abs"],secs=3.6,cam=(122,9),machine=machine,crop_z=.45,frame_also=[(0,-.5,1.98),(.25,-.95,.5)],
 base=dict(root=(0,.04,.862),rot=(10,0,0),spine=(3,0,0),head=(-8,0,0),legs=dict(foot=(.13,.01,.075),knee=(.15,-1,0),toes=(.18,-1,0))),
 keys=[(0,up),(.06,up),(.42,down),(.54,down),(.96,up)])
