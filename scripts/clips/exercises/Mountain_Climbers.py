AR={"hand":(.18,-.42,.055),"elbow":(.35,1,0),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08}
b=dict(root=(0,.0,.46),rot=(78.5,0,0),spine=(2,0,0),head=(-5,0,0),arms=AR)
def leg(y,z,x,kn,to,tb): return {"foot":(x,y,z),"knee":kn,"toes":to,"toebend":tb}
back=leg(.745,.14,.09,(.1,-1,-1),(0,-.3,-1),74)
front=leg(.07,.20,.10,(.15,-1,.3),(0,.35,-1),10)
fwd=leg(.42,.25,.11,(.35,-1,-.6),(0,.5,-1),20)    # passing, both feet off the floor
mir=lambda g:{**g,**{k:(-g[k][0],*g[k][1:]) for k in("foot","knee")}}
f=lambda l,r:dict(legL=l,legR=mir(r),act=1)
EX=dict(primary=["abs","obliques"],secondary=["front_delts","quads","obliques"],props=[],soft=0.015,secs=1.9,cam=(62,8),base=b,flow=.03,
 keys=[(0,f(back,front)),(.18,f(back,front)),(.27,f(fwd,fwd)),(.36,f(front,back)),(.68,f(front,back)),(.77,f(fwd,fwd)),(.86,f(back,front))])
