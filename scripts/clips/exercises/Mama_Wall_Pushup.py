from math import sin,cos,radians as rad
# the body stays one straight line and turns about the ankles; the palms stay on the wall
G=dict(foot=(.11,0,.075),toes=(.08,-1,0),knee=(.1,-1,0))
AR={"hand":(.235,-.62,1.24),"elbow":(.75,.45,-1),"fingers":(-.05,0,1),"palm":(0,-1,0),"grip":.06}
def lean(p,act): return dict(root=(0,-.807*sin(rad(p)),.075+.807*cos(rad(p))),rot=(p,0,0),spine=(0,0,0),head=(-3,0,0),legs=G,arms=AR,act=act)
top,low=lean(6.7,.2),lean(19,1)
EX=dict(body="mama",primary=["chest","triceps"],secondary=["front_delts"],secs=4,cam=(94,8),frame_also=[(0,-.72,1.75)],
 machine=lambda J,t:[("box",(0,-.70,1.0),(1.1,.06,2.0),"pad"),("box",(0,-.70,2.01),(1.12,.08,.03),"yel")],
 keys=[(0,top),(.04,top),(.45,low),(.53,low),(.95,top)])
