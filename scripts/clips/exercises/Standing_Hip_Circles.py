A_={"hand":(.185,.0,1.0),"elbow":(1,.7,0),"fingers":(-.35,-1,-.25),"palm":(-1,.2,0),"grip":.15}
def k(hip,kf,ank,act,z=.882): return dict(root=(-.055,0,z),rot=(0,0,0),spine=(0,3,0),head=(0,0,0),legL={"foot":(.06,0,.075),"knee":(.08,-1,0),"toes":(.12,-1,0)},legR={"hip":hip,"kneeflex":kf,"ankle":ank},armL={**A_,"hand":(.13,0,1.0)},armR={"sh":(8,62,0),"elbowflex":12,"grip":.12},act=act)
EX=dict(primary=["glute_med","hip_flexors.R"],secondary=["glute_max.R"],secs=4,flow=True,cam=(330,9),
 keys=[(0,k((10,2,0),18,0,.25)),(.04,k((10,2,0),18,0,.25)),(.30,k((85,0,0),90,15,.9)),(.54,k((80,48,15),92,15,1)),(.77,k((30,34,8),62,15,.8))])
