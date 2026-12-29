# step out to her left, close, step out to her right, close; the arms open with the wide step
def M(d): return {k:(-v[0],v[1],v[2]) if isinstance(v,tuple) and k!="sh" else v for k,v in d.items()}
F=lambda x,z=.075:dict(foot=(x,0,z),toes=(.12,-1,0),knee=(.25,-1,.1))
D=.20
A=lambda o:{"sh":(24-14*o,14+36*o,0),"elbowflex":62-34*o,"palm":(-1,.2,0),"grip":.2}
def P(x,z,l,r,o,act): return dict(root=(x,0,z),rot=(2+4*o,0,0),spine=(0,0,0),head=(-2*o,0,0),legL=F(*l),legR=M(F(-r[0],*r[1:])),arms=A(o),act=act)
def flip(p): return {**p,"root":(-p["root"][0],)+p["root"][1:],"legL":M(p["legR"]),"legR":M(p["legL"])}
H=[(0,P(-D,.866,(-D+.09,),(-D-.09,),0,.35)),(.03,P(-D,.866,(-D+.09,),(-D-.09,),0,.35)),(.12,P(-D+.05,.862,(.09,.135),(-D-.09,),.5,.8)),(.21,P(0,.825,(D+.09,),(-D-.09,),1,1)),(.26,P(.02,.825,(D+.09,),(-D-.09,),1,1)),(.36,P(D-.06,.862,(D+.09,),(-.09,.135),.5,.8)),(.46,P(D,.866,(D+.09,),(D-.09,),0,.35))]
EX=dict(body="mama",primary=["glute_med","quads"],secondary=["glute_max","adductors"],secs=5,flow=.025,cam=(20,8),
 keys=H+[(t+.5,flip(p)) for t,p in H])
