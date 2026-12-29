from mathutils import Matrix,Vector
from math import radians as r
def P(rot,flex,head,sh,el,act):
    q=Matrix.Rotation(r(rot+flex+head),3,"X"); V=lambda *v:tuple(q@Vector(v)) # directions carried by the head
    A={s:{"sh":sh,"elbowflex":el,"grip":.12,"fingers":V(-g,.25,.3),"palm":V(-g*.4,-1,0)} for s,g in(("armL",1),("armR",-1))}
    return dict(root=(0,.02,.53),rot=(rot,0,0),spine=(flex,0,0),head=(head,0,0),legs=dict(foot=(.13,-.40,.075),knee=(.1,-1,.6),toes=(.12,-1,0)),act=act,**A)
a=P(2,14,6,(-36,133,143),132,.3); b=P(-2,-12,-8,(24,118,82),133,1)
EX=dict(primary=["chest"],secondary=["front_delts","upper_back"],chair={"at":(0,0),"rot":0},secs=7,cam=(38,9),crop_z=.5,
 keys=[(0,a),(.06,a),(.42,b),(.62,b),(.96,a)])
