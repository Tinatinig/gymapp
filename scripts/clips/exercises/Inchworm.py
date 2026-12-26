# Sagittal two-link solve per sample: feet and hands stay where they step, hips and trunk follow. She travels .85 m forward, then steps back to close the loop.
import math,sys
SECS=11; A=.169; HF=-.50; END=-1.345; STEP=END-HF                      # first and last wrist y; her feet end STEP further on
T0,T1,T2,T3,T4,T5,T6=.5,2.0,4.2,5.0,7.2,8.7,10.6                      # stand | fold | hands out | plank | feet in | rise | step back
s=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u))); mix=lambda a,b,u:a+(b-a)*u
def walk(t,a,b,marks):
    """marks per limb: positions; alternating steps, left first, between times a and b -> (posL,liftL),(posR,liftR)"""
    n=len(marks[0])-1; d=(b-a)/(2*n); out=[]
    for k in(0,1):
        p,l=marks[k][0],0.
        for j in range(n):
            u=(t-a-d*(2*j+k))/d
            if u>0: p=mix(marks[k][j],marks[k][j+1],s(u)); l=math.sin(math.pi*u) if u<1 else 0.
        out.append((p,l))
    return out
MK=([0,-A,-3*A,-5*A],[0,-2*A,-4*A,-5*A])
def link(p,q,a,b,side):   # joint between p and q, a from p and b from q; side +1 = to the up/front side
    dy,dz=q[0]-p[0],q[1]-p[1]; d=min(math.hypot(dy,dz),(a+b)*.999); c=(a*a+d*d-b*b)/(2*a*d); n=math.hypot(dy,dz); y,z=dy/n,dz/n; h=a*math.sqrt(max(0,1-c*c))
    return p[0]+y*a*c+side*z*h,p[1]+z*a*c-side*y*h
def heel(a):              # ankle shift and height as the heel lifts by a (0..1), with the ball of the foot staying put
    th=math.atan2(a,1-.75*a); c,n=math.cos(th),math.sin(th); return .123*c-.044*n-.123,mix(.031,.011,a)+.044*c+.123*n
def pose(t):
    hands=walk(t,T1,T2,MK); feet=walk(t,T3,T4,MK); back=walk(t,T5,T6,([0,2*A,5*A],[0,3.5*A,5*A]))
    fy=[f[0]+b[0] for f,b in zip(feet,back)]; fl=[f[1]*.035+b[1]*.07 for f,b in zip(feet,back)]
    hy=[HF+h[0] for h in hands]; hl=[h[1]*.05 for h in hands]
    out=(t-T1)/(T2-T1); inn=(t-T3)/(T4-T3); e=s(out)*(1-s(inn)) if t<T4 else 0.
    H=mix(HF,END,s(out)); Ay=mix(0,STEP,s(inn))+.07*math.sin(math.pi*min(1,max(0,inn)))
    u=e; lift=s((u-.3)/.65); dy,az=heel(lift); Ay+=dy
    K=mix(.86,.548,s(u))
    hip=link((Ay,az),(H,.055),mix(.775,.812,s(u*2)),K,1)
    sh=link(hip,(H,.055),.455,.45,1); el=math.degrees(math.atan2(hip[0]-sh[0],sh[1]-hip[1])); fx=mix(40,0,s(u*1.3)); pitch=el-4-fx*.45
    sty=(STEP if t>T3 else 0)*(1-s((t-T5)/(T6-T5)))
    g=s((t-T0)/(T1-T0)) if t<T2 else 1-s((t-T4)/(T5-T4))
    hp=(mix(sty,hip[0],g)+.05*math.sin(math.pi*g),mix(.884,hip[1],g)); pit=mix(0,pitch,g); fx=mix(0,fx,g)+22*math.sin(math.pi*g)
    if t>T5: hp=(sty,.884-.75*max(abs(fy[0]-sty),abs(fy[1]-sty))**2)
    q=dict(root=(0,*hp),rot=(pit,0,0),spine=(fx,0,0),head=(mix(0,mix(12,-5,s(u)),g),0,0),act=mix(.15,mix(.45,1,s(u)),g))
    for i,n in enumerate("LR"):
        x=.095*(1-2*i); a=lift; f=fl[i]
        q["leg"+n]={"foot":(x,fy[i]+dy,az+f),"knee":(x*.5,-1,mix(0,-1,g)),"toes":(x*.4*(1-a),mix(-1,-.25,a),mix(0,-1,a)),"sole":(0,mix(0,1,a),mix(-1,-.25,a)),"toebend":76*a}
        hw=(.21*(1-2*i),sty-.02,.89); w=g; X=.18*(1-2*i); p=(mix(hw[0],X,w),mix(hw[1],hy[i],w)-.13*math.sin(math.pi*w),mix(hw[2],.055,w)+.09*math.sin(math.pi*w)+hl[i])
        q["arm"+n]={"hand":p,"elbow":(.35*(1-2*i),1,0),"fingers":(-.05*(1-2*i),mix(-.15,-1,w),mix(-1,0,w)),"palm":(mix(-(1-2*i),0,w),0,mix(0,-1,w)),"grip":.1}
    return q
N=12 if "--sheet" in sys.argv else 110        # the sheet shows twelve exact poses; its in-between frames are straight blends, the video is not
EX=dict(primary=["abs"],secondary=["obliques","hamstrings","front_delts","chest","triceps"],props=[],soft=0.012,secs=SECS,cam=(56,7),flow=.004,
 keys=[(i/N,pose(SECS*i/N)) for i in range(N)])
