# Light jog at about 8 km/h: the machine and the helpers of Treadmill_Walk.py (same folder), with a short flight between the steps
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from Treadmill_Walk import make,sway,ss,c1
EX={**make(S=1.6,secs=.7334,D=.37,a0=-.21,width=.06,out=4,pitch=lambda u:-6*(1-ss(u/.06))+50*max(0,(u-.13)/.24)**1.7,
    swing=[(.479,.374,.245,71,14),(.59,.279,.349,73,0),(.741,.018,.289,40,0),(.862,-.185,.165,6,0),(.926,-.230,.116,-3,0)],
    body=lambda u:dict(**sway(u,.822,.034,.16,6,6,-14,25,88,8,side=.010,y=-.01,twist=15,drop=3),act=.85+.15*c1(2*u,.12))),
  "primary":["quads","glute_max","calves"],"secondary":["hamstrings","hip_flexors","glute_med"],"cam":(116,9)}
