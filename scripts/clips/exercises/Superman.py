b=dict(root=(0,.05,.105),rot=(90,0,0))
AR={"elbow":(1,.2,.3),"fingers":(-.05,-1,0),"palm":(0,0,-1),"grip":.08}
d=dict(spine=(0,0,0),head=(-4,0,0),legs={"hip":(4.5,2,0),"kneeflex":2,"ankle":76},arms={**AR,"hand":(.19,-.915,.055)},act=.1)
u=dict(spine=(-15,0,0),head=(-4,0,0),legs={"hip":(-8,2,0),"kneeflex":3,"ankle":60},arms={**AR,"hand":(.19,-.89,.20),"fingers":(-.05,-1,.15)},act=1)
EX=dict(primary=["lower_back","glute_max"],secondary=["hamstrings","upper_back","rear_delts"],props=["mat"],mat_at=(0,.0),mat_size=(.72,2.2),secs=6,cam=(112,16),base=b,
 keys=[(0,d),(.33,u),(.68,u),(.95,d)])
