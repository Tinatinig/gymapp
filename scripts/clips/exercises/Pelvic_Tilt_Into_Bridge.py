G={"foot":(.11,-.42,.075),"knee":(.05,-.3,1),"toes":(.08,-1,0)}
AR={"hand":(.27,.04,.062),"elbow":(1,.4,.1),"fingers":(.1,-1,-.03),"palm":(0,0,-1),"grip":.10}
S=("shoulders",(0,.44,.108))
def P(rot,flex,head,act): return dict(anchor=S,rot=(rot,0,0),spine=(flex,0,0),head=(head,0,0),legs=G,arms=AR,act=act)
flat=P(-94,8,-7,.1); tilt=P(-106,25,-9,.4); half=P(-124,32,12,.7); up=P(-124,9,38,1)
EX=dict(primary=["glute_max","abs"],secondary=["hamstrings","lower_back"],props=["mat"],mat_at=(0,.15),secs=7,cam=(66,13),
 keys=[(0,flat),(.13,tilt),(.18,tilt),(.31,half),(.45,up),(.57,up),(.72,half),(.86,tilt),(.97,flat)])
