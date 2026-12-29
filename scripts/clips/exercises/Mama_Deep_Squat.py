# birth-preparation hold: heels down, knees wide, hands resting on the chair seat; the hips sink a little on the breath out
G=dict(foot=(.30,0,.075),toes=(.9,-1,0),knee=(1,-.75,.5))
AR={"hand":(.14,-.405,.50),"elbow":(.7,.5,-.6),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08}
def P(z,p,f,br,act): return dict(breath=br,root=(0,.19,z),rot=(p,0,0),spine=(f,0,0),head=(-p*.5,0,0),legs=G,arms=AR,act=act)
a,b=P(.33,25,-4,1,.55),P(.295,24,4,0,1)
EX=dict(body="mama",primary=["adductors","glute_max"],secondary=["quads","lower_back"],chair={"at":(0,-.535),"rot":180},secs=6,cam=(60,10),
 keys=[(0,a),(.08,a),(.46,b),(.58,b)])
