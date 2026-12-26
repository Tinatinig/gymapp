G={"foot":(.627,-.602,.070),"knee":(.1,-.1,1),"toes":(.02,-.02,1),"sole":(.7,-.7,0)}
def arm(s,y,d,u): return {"hand":(s*.12,y,.062+d*.10+u*.03),"elbow":(s,.6,.3),"fingers":(-s*.12,-1+d*.75,-.03-d*.97),"palm":(0,-d,-1+d),"grip":.08}
# q = how far she is folded; each hand: (y, d = 1 on fingertips .. 0 flat palm, u = lifted)
def k(q,l,r,br=0): return dict(root=(0,0,.105),rot=(6+30*q,0,0),spine=(4+10*q-br,0,0),head=(2*q,0,0),legs=G,armL=arm(1,*l),armR=arm(-1,*r),act=.3+.7*q)
S=(-.24,1,0); R1=(-.42,.8,0); E=(-.63,0,0)
W=[(.05,k(0,S,S)),(.10,k(.28,S,(-.33,.9,1))),(.15,k(.5,S,R1)),(.17,k(.56,S,R1)),(.23,k(.78,(-.43,.6,1),R1)),(.29,k(.93,E,R1)),(.31,k(.96,E,R1)),(.36,k(1,E,(-.53,.4,1))),(.41,k(1,E,E))]
EX=dict(primary=["adductors","hamstrings"],secondary=["lower_back"],props=["mat"],mat_at=(0,-.25),mat_size=(1.5,1.5),secs=10,flow=.015,cam=(18,20),
 keys=[(0,k(0,S,S,.6))]+W+[(.50,k(1,E,E,1)),(.60,k(1,E,E)),(.67,k(1,E,E,1))]+[(round(.73+(.41-t)*.72,3),p) for t,p in reversed(W)])
