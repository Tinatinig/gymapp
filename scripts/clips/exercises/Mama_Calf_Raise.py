from math import sin,cos,radians as rad
# both heels rise, the balls of the feet stay put; her left hand rests on the chair back
def foot(x,p):
    s,c=sin(rad(p)),cos(rad(p)); return dict(foot=(x,-.123+.123*c-.044*s,.031+.123*s+.044*c),toes=(0,-c,-s),sole=(0,s,-c),toebend=p,knee=(.05,-1,.05))
C={"hand":(.315,-.10,.965),"elbow":(.4,1,-.2),"fingers":(.35,-1,-.12),"palm":(0,0,-1),"grip":.35}
def P(p,act):
    s,c=sin(rad(p)),cos(rad(p)); y=-.123+.123*c-.044*s; z=.808+.031+.123*s+.044*c
    return dict(root=(0,y,z),rot=(0,0,0),spine=(0,0,0),head=(0,0,0),legs=foot(.10,p),armL=C,armR={"hand":(-.222,y+.045,z+.165),"elbow":(-1,.55,-.1),"fingers":(.35,-1,-.55),"palm":(1,.35,0),"grip":.15},act=act)
EX=dict(body="mama",primary=["calves"],secondary=["glute_max"],chair={"at":(.54,-.12),"rot":90},secs=4,cam=(232,9),
 keys=[(0,P(0,.2)),(.06,P(0,.2)),(.42,P(36,1)),(.58,P(36,1)),(.95,P(0,.2))])
