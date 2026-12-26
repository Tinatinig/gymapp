G={"foot":(.11,0,.075),"knee":(.08,-1,0),"toes":(.12,-1,0)}
def arms(y,z,palm,el,fz=.1): return {f"arm{s}":{"hand":(g*.088,y+g*.005,z),"elbow":(g*el[0],el[1],el[2]),"fingers":(-g,0,fz),"palm":palm,"grip":.42} for s,g in(("L",1),("R",-1))}
A=dict(root=(0,0,.885),rot=(0,0,0),spine=(0,0,0),head=(0,0,0),legs=G,**arms(-.35,1.17,(0,-1,.0),(1,.2,-.4)),act=.3)
B={**A,**arms(-.03,1.845,(0,0,1),(1,-.4,0),0),"act":1}
EX=dict(primary=["lats"],secondary=["triceps","upper_back","forearms"],secs=7,crop_z=0.7,cam=(128,8),keys=[(0,A),(.05,A),(.42,B),(.78,B),(.98,A)])
