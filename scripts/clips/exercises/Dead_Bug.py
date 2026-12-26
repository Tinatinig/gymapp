S=("shoulders",(0,.44,.108))
K={"hip":(80,3,0),"kneeflex":90,"ankle":5}; O={"hip":(-5,2,0),"kneeflex":4,"ankle":15}
U={"sh":(88,0,0),"elbowflex":4,"grip":.1}; V={"sh":(176,4,0),"elbowflex":4,"grip":.1}
def P(lL,lR,aL,aR,act): return dict(anchor=S,rot=(-101,0,0),spine=(19,0,0),head=(-19,0,0),legL=lL,legR=lR,armL=aL,armR=aR,act=act)
c=P(K,K,U,U,.3); p=P(O,K,U,V,1); q=P(K,O,V,U,1)
EX=dict(primary=["abs"],secondary=["hip_flexors","obliques"],props=["mat"],mat_at=(0,.1),mat_size=(.72,2.15),secs=7,cam=(66,14),
 keys=[(0,c),(.05,c),(.22,p),(.31,p),(.48,c),(.55,c),(.72,q),(.81,q),(.98,c)])
