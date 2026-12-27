from math import sin,cos,radians as rad
import numpy as np
# 45-degree back extension bench. Legs stay fixed on the slope, the trunk turns round the hip joints just above the hip pad.
D=np.array((0,-cos(rad(45)),sin(rad(45)))); N=np.array((0,-sin(rad(45)),-cos(rad(45)))) # up the slope, and square to it (the way her front faces)
H=np.array((0,0,.93)); A=H-D*.803 # hips, ankles
def pose(p,sp,hd,act): return dict(root=tuple(H),rot=(p,0,0),spine=(sp,0,0),head=(hd,0,0),
    legs=dict(foot=(.105,A[1],A[2]),knee=(.12,N[1],N[2]),toes=(.12,N[1],N[2]),sole=tuple(-D)),
    arms=dict(sh=(38,2,-62),elbowflex=128,grip=.12),act=act)
up,low=pose(45,2,0,1),pose(112,12,4,.25)
S=np.stack([(1,0,0),D,np.cross((1,0,0),D)],1) # local y = up the slope
def machine(J,t):
    pad=H-D*.172+N*.149; ft=A-D*.083+N*.05; ro=A+D*.085-N*.080; r0=ft+N*.05-D*.02; r1=pad+N*.075+D*.06
    P=[("box",pad,(.38,.25,.07),"pad",S),("box",pad+N*.045,(.30,.20,.02),"yel",S),("rod",r0,r1,.032,"frame"),("rod",pad+N*.04,pad+N*.08,.03,"frame"),
       ("box",ft,(.44,.024,.30),"plate",S),("rod",ro+(-.21,0,0),ro+(.21,0,0),.05,"pad"),("rod",ro+(.21,0,0),ro+(.22,0,0),.03,"yel"),("rod",ro+(-.22,0,0),ro+(-.21,0,0),.03,"yel"),
       ("rod",ro,ro+N*.25,.014,"steel"),
       ("rod",(0,.88,.04),(0,-.42,.04),.032,"frame"),("rod",(-.30,.88,.035),(.30,.88,.035),.03,"frame"),("rod",(-.30,-.42,.035),(.30,-.42,.035),.03,"frame"),
       ("rod",(0,r0[1],r0[2]),(0,r0[1],.04),.03,"frame"),("rod",(0,r1[1]+.04,r1[2]-.04),(0,r1[1]+.04,.04),.035,"frame")]
    for m in(-1,1): P+=[("rod",pad+N*.075+(0,0,0),pad+N*.075+(m*.25,0,0),.014,"steel"),("rod",pad+N*.075+(m*.25,0,0),pad+N*.075+D*.10+(m*.25,0,0),.016,"yel")] # handles to climb in and out
    return P
EX=dict(primary=["lower_back","glute_max","hamstrings"],secs=4,cam=(115,13),machine=machine,frame_also=[(.3,.9,0),(.3,-.42,0),(-.3,.9,0)],
    keys=[(0,low),(.04,low),(.42,up),(.55,up),(.96,low)])
