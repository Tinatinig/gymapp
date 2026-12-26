import math
G={"foot":(.11,0,.075),"knee":(.15,-1,0),"toes":(.18,-1,0)}
def p(t): # small circle: top, front, bottom, back
    a=2*math.pi*t; s,c=.075*math.sin(a),.075*math.cos(a); return dict(arms={"hand":(.158+math.sqrt(.461**2-s*s-c*c),-s,1.352+c),"elbow":(0,.8,-.6),"palm":(0,0,-1),"grip":.12},act=.8+.2*math.cos(a))
EX=dict(primary=["side_delts"],secondary=["front_delts","rear_delts","traps"],secs=2,crop_z=0.55,cam=(28,8),flow=.03,
 base=dict(root=(0,0,.882),rot=(0,0,0),legs=G),keys=[(i/8,p(i/8)) for i in range(8)])
