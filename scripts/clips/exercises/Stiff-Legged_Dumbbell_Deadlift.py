G={"foot":(.11,0,.075),"knee":(.15,-1,0),"toes":(.18,-1,0)}
def A(f): return {"sh":(f,3,0),"elbowflex":4,"palm":(0,1,0),"grip":.8}
top=dict(root=(0,.0,.879),rot=(0,0,0),spine=(0,0,0),head=(0,0,0),arms=A(19),act=.35)
low=dict(root=(0,.21,.838),rot=(80,0,0),spine=(0,0,0),head=(-18,0,0),arms=A(65),act=1)
EX=dict(primary=["hamstrings","glute_max"],secondary=["lower_back","upper_back","forearms"],props=["dumbbells"],secs=4.5,cam=(112,10),base=dict(legs=G),
 keys=[(0,top),(.07,top),(.5,low),(.57,low)])
