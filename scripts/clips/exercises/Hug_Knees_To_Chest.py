from math import sin,cos,radians as r
S=("shoulders",(0,.44,.108))
def P(rot,flex,hip,ab,knee,hy,hz,kx,act,reach):
    W=hip-rot-90; e=W-knee   # world slope of the thigh and shin; the hands sit on the front of the shins, 9 cm below the knees
    y=hy-.39*cos(r(W))-.09*cos(r(e))+.058*sin(r(e)); z=hz+.39*sin(r(W))+.09*sin(r(e))+.058*cos(r(e))
    return dict(anchor=S,rot=(rot,0,0),spine=(flex,0,0),head=(-20,0,0),act=act,legs={"hip":(hip,ab,0),"kneeflex":knee,"ankle":15},
     arms={"hand":(kx+.055,y,z),"elbow":(1,-.1,-.4),"fingers":(-1,-.15,-.3),"palm":(0,-sin(r(e)),-cos(r(e))),"grip":.3,"reach":reach})
a=P(-101,18,110,7,130,.01,.09,.14,.4,20); b=P(-111,29,124,10,138,.02,.12,.16,1,0)
EX=dict(primary=["lower_back","glute_max"],secondary=[],props=["mat"],mat_at=(0,.25),secs=8,cam=(96,12),
 keys=[(0,a),(.4,b),(.8,b),(.96,a)])
