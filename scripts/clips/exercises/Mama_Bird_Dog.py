AR={"hand":(.17,-.43,.055),"elbow":(.35,1,0),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08}
K={"hip":(73,0,0),"kneeflex":89,"ankle":80}
up={"hand":(.17,-.945,.565),"elbow":(.6,.3,-.6),"fingers":(0,-1,.02),"palm":(-1,0,0),"grip":.08}
back={"hip":(-14,0,0),"kneeflex":3,"ankle":12}
R=lambda a:{k:(-v[0],v[1],v[2]) if isinstance(v,tuple) else v for k,v in a.items()}
b=dict(root=(0,.0,.445),rot=(73,0,0),spine=(6,0,0),head=(-6,0,0),legL=K,legR=K,armL=AR,armR=R(AR),act=.2)
one={**b,"armL":up,"legR":back,"act":1}; two={**b,"armR":R(up),"legL":back,"act":1}
EX=dict(body="mama",primary=["glute_max","lower_back"],secondary=["abs","rear_delts","hamstrings"],props=["mat"],mat_at=(0,-.02),mat_size=(.72,2.1),secs=8,cam=(68,15),
 keys=[(0,b),(.03,b),(.18,one),(.32,one),(.47,b),(.53,b),(.68,two),(.82,two),(.97,b)])
