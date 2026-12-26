import math
G={"foot":(.11,0,.075),"knee":(.15,-1,0),"toes":(.18,-1,0)}
def p(t): # neutral, up, back, down, then glide forward
    a=2*math.pi*t; s,c=math.sin(a),math.cos(a); return dict(arms={"sh":(0,12,0),"elbowflex":10,"shrug":9+17*s,"reach":-9+15*c,"palm":(-1,0,0),"grip":.25},act=.5+.4*s-.1*c)
EX=dict(primary=["traps","upper_back"],secondary=["neck"],secs=4,crop_z=0.8,cam=(148,10),flow=.03,
 base=dict(root=(0,0,.882),rot=(0,0,0),legs=G),keys=[(i/8,p(i/8)) for i in range(8)])
