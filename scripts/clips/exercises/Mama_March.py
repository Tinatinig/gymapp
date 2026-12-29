# slow march on the spot: the knee comes up beside the belly, not into it; the opposite arm swings forward
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) and k!="sh" else v for k,v in d.items()}
S=dict(foot=(.10,0,.075),toes=(.12,-1,0),knee=(.25,-1,.1))
U=dict(foot=(.25,-.27,.46),toes=(.25,-1,-.25),knee=(.6,-1,.4))
A=lambda f:{"sh":(f,22,0),"elbowflex":70,"palm":(-1,0,0),"grip":.35}
def P(x,l,r,a,act): return dict(root=(x,0,.868),rot=(0,0,0),spine=(0,0,-a*5),head=(0,0,a*4),legL=l,legR=M(r),armL=A(4-28*a),armR=M(A(4+28*a)),act=act)
two=P(0,S,S,0,.3); left=P(-.045,U,S,1,1); right=P(.045,S,U,-1,1)
EX=dict(body="mama",primary=["hip_flexors","quads"],secondary=["glute_med","calves"],secs=4,cam=(30,8),
 keys=[(0,two),(.22,left),(.28,left),(.5,two),(.72,right),(.78,right)])
