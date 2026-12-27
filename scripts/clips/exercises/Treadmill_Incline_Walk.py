# Uphill walk: the gait and the machine of Treadmill_Walk.py (same folder) on a deck tilted 6.5 degrees
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from Treadmill_Walk import make,sway,ss,c1
EX={**make(S=1.05,secs=1.1,D=.63,a0=-.305,G=6.5,z0=.265,pitch=lambda u:-12*(1-ss(u/.09))+50*max(0,(u-.35)/.28)**2,
    swing=[(.717,.248,.198,49,16),(.819,.006,.160,24,3),(.915,-.244,.102,-5,0)],
    body=lambda u:dict(**sway(u,.845,.014,.06,6,5,4,25,24,13,y=-.035,drop=3),act=.88+.12*c1(2*u,.1))),
  "primary":["glute_max","hamstrings","calves"],"secondary":["quads","glute_med","hip_flexors"],"cam":(116,9)}
