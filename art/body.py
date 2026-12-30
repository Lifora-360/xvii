"""Renders the XVII anatomical figure (front + back) from an original 3D model.
Outputs: base (steel), lit (ember) and an id map so the app can light single muscles."""
import numpy as np, sys, math
from numba import njit, prange
from PIL import Image
G=dict(none=0,chest=1,shoulders=2,biceps=3,triceps=4,forearms=5,traps=6,lats=7,midback=8,lowerback=9,abs=10,obliques=11,glutes=12,quads=13,hamstrings=14,calves=15,adductors=16,neck=17)
P=[]
def m(g,a,b,w,d,mir=True,ext=1.0,f=14,k=0):
    """muscle belly from a to b, half width w (sideways), half depth d"""
    for s in ((1,-1) if mir else (1,)):
        A=np.array([a[0]*s,a[1],a[2]],float);B=np.array([b[0]*s,b[1],b[2]],float)
        L=np.linalg.norm(B-A);u=(B-A)/L
        z=np.array([0,0,1.0]); 
        if abs(u[2])>.9: z=np.array([0,1.0,0])
        v=np.cross(z,u);v/=np.linalg.norm(v);n=np.cross(u,v)
        P.append([G[g],*((A+B)/2),*u,*v,*n,L/2*ext,w,d,f,k])
n='none'
# --- core / bones (dark connective steel)
m(n,(0,7.86,.0),(0,6.98,.06),.37,.44,False,1.06,0)
m(n,(0,7.30,.10),(0,6.95,.17),.25,.26,False,1.1,0)
m(n,(0,7.2,-.02),(0,6.35,-.06),.25,.25,False,1.1,16)
m(n,(0,6.75,-.02),(0,5.0,0),.72,.36,False,1.0,0)
m(n,(0,5.7,0),(0,3.95,0),.60,.36,False,1.0,0)
m(n,(0,4.75,-.02),(0,3.9,-.02),.62,.38,False,1.0,0)
m(n,(.86,6.45,0),(1.50,5.02,-.04),.16,.17,True,1.1,0)
m(n,(1.5,5.05,-.04),(1.86,3.85,.08),.115,.10,True,1.12,0)
m(n,(.40,4.3,0),(.50,2.1,.0),.24,.25,True,1.1,0)
m(n,(.50,2.45,.06),(.50,1.85,.08),.17,.17,True,1.05,8)   # knee
m(n,(.50,2.2,0),(.54,.25,-.04),.12,.13,True,1.05,0)
m(n,(.54,.36,-.10),(.62,.08,.42),.17,.13,True,1.12,6)   # foot
m(n,(.53,.30,-.10),(.54,.05,-.20),.12,.12,True,1.2,0)
for i,x in enumerate((.50,.58,.65,.71,.76)): m(n,(x,.10,.40),(x+.02,.05,.62-.045*i),.055-.004*i,.055,True,1.1,0)
# hands
m(n,(1.86,3.90,.08),(1.98,3.42,.14),.15,.075,True,1.1,10)
for i,(x,y,l) in enumerate(((1.88,3.50,.42),(1.97,3.47,.47),(2.05,3.48,.43),(2.12,3.53,.34))):
    m(n,(x,y,.14),(x+.05+.02*i,y-l*.55,.19),.045,.045,True,1.1,0); m(n,(x+.05+.02*i,y-l*.5,.19),(x+.06+.02*i,y-l,.24),.038,.038,True,1.1,0)
m(n,(1.80,3.74,.14),(1.72,3.44,.24),.058,.055,True,1.12,0);m(n,(1.72,3.46,.24),(1.70,3.24,.27),.045,.044,True,1.12,0)
# neck
m('neck',(.24,7.15,-.02),(.06,6.50,.22),.075,.08,True,1.05,8)
m('neck',(.13,7.0,.10),(.07,6.52,.17),.09,.09,True,1.0,8)
# chest: clavicular, sternal, costal fans
m('chest',(.06,6.38,.24),(1.0,6.40,.10),.17,.15,True,1.05,12)
m('chest',(.02,6.14,.28),(1.02,6.30,.12),.22,.20,True,1.08,14)
m('chest',(.02,5.92,.29),(1.0,6.18,.13),.21,.19,True,1.08,14)
m('chest',(.08,5.78,.27),(.92,6.03,.14),.14,.15,True,1.06,12)
# deltoid: front, side, rear
m('shoulders',(.84,6.56,.13),(1.23,5.80,.06),.17,.17,True,1.08,12)
m('shoulders',(.98,6.62,.0),(1.32,5.78,-.02),.19,.19,True,1.08,14)
m('shoulders',(.84,6.52,-.17),(1.25,5.84,-.09),.17,.16,True,1.08,12)
# upper arm
m('biceps',(1.05,6.05,.13),(1.44,5.06,.11),.155,.165,True,1.06,12)
m('biceps',(1.00,5.95,.09),(1.36,5.12,.09),.12,.14,True,1.04,10)
m('forearms',(1.34,5.45,.03),(1.52,4.85,.06),.10,.12,True,1.05,8) # brachialis/brachioradialis root
m('triceps',(1.04,6.12,-.13),(1.38,5.15,-.12),.145,.155,True,1.06,12)
m('triceps',(1.17,6.08,-.11),(1.52,5.30,-.10),.13,.15,True,1.05,12)
m('triceps',(1.27,5.6,-.12),(1.48,5.04,-.12),.13,.09,True,1.0,8)
# forearm
m('forearms',(1.52,5.32,.06),(1.80,4.12,.11),.125,.125,True,1.03,10)
m('forearms',(1.42,5.12,.08),(1.76,4.02,.11),.145,.13,True,1.05,12)
m('forearms',(1.40,5.00,.0),(1.74,4.05,.05),.10,.12,True,1.05,10)
m('forearms',(1.52,5.10,-.07),(1.82,4.05,.0),.125,.115,True,1.05,12)
m('forearms',(1.62,5.02,-.02),(1.88,4.12,.04),.08,.10,True,1.03,8)
# traps
m('traps',(.10,6.98,-.13),(.90,6.52,-.06),.15,.15,True,1.05,12)
m('traps',(.12,6.60,-.28),(.86,6.50,-.20),.16,.12,True,1.03,12)
m('traps',(.07,6.92,-.18),(.10,5.35,-.33),.12,.10,True,1.0,12)
m('traps',(.10,6.30,-.31),(.62,6.42,-.27),.17,.10,True,1.0,12)
m('traps',(.08,5.85,-.33),(.46,6.28,-.30),.14,.08,True,1.0,10)
# mid back: infraspinatus, teres, rhomboid
m('midback',(.44,6.02,-.31),(.98,6.28,-.21),.15,.12,True,1.0,12)
m('midback',(.52,5.80,-.29),(1.00,6.10,-.18),.11,.12,True,1.0,10)
m('midback',(.16,5.72,-.32),(.44,6.14,-.32),.17,.10,True,1.05,10)
# lats
m('lats',(.98,6.02,-.10),(.42,4.92,-.22),.22,.20,True,1.05,18)
m('lats',(.82,5.88,-.18),(.12,4.86,-.27),.27,.15,True,1.08,18)
m('lats',(.90,6.00,.0),(.66,5.05,-.03),.15,.23,True,1.03,12)
# lower back
m('lowerback',(.12,5.40,-.29),(.13,4.42,-.27),.135,.13,True,1.1,12)
m('lowerback',(.30,5.0,-.24),(.24,4.45,-.24),.14,.12,True,1.05,8)
# abs
for y,h,w in((5.58,.135,.175),(5.30,.135,.17),(5.02,.135,.165)):
    m('abs',(.158,y+h,.275),(.153,y-h,.28),w,.125,True,1.12,8,1)
m('abs',(.15,4.90,.27),(.07,4.12,.23),.17,.13,True,1.08,10,1)
# obliques + serratus
m('obliques',(.60,5.40,.09),(.38,4.58,.16),.20,.20,True,1.08,14)
m('obliques',(.55,4.98,.0),(.56,4.48,.03),.13,.24,True,1.05,12)
m('obliques',(.46,5.45,.19),(.33,4.62,.22),.14,.11,True,1.05,10)
for i in range(4): m('obliques',(.80-.05*i,5.82-.17*i,.08),(.54-.04*i,5.62-.16*i,.25),.07,.085,True,1.0,6)
# glutes
m('glutes',(.14,4.46,-.24),(.60,3.92,-.17),.33,.28,True,1.05,20)
m('glutes',(.22,4.08,-.27),(.52,3.90,-.22),.24,.24,True,1.1,18)
m('glutes',(.52,4.72,-.06),(.70,4.18,-.04),.17,.22,True,1.05,12)
# quads
m('quads',(.58,4.42,.12),(.68,3.75,.10),.10,.14,True,1.0,8) # TFL
m('quads',(.46,4.15,.17),(.51,2.38,.16),.155,.17,True,1.02,14)
m('quads',(.64,4.05,.06),(.60,2.40,.10),.19,.22,True,1.04,16)
m('quads',(.35,3.55,.13),(.39,2.24,.13),.155,.17,True,1.04,14)
m('quads',(.55,4.45,.16),(.24,2.6,.12),.055,.06,True,1.0,6) # sartorius
# adductors
m('adductors',(.12,4.02,.05),(.30,2.75,.04),.16,.20,True,1.04,14)
m('adductors',(.16,4.06,.14),(.42,3.35,.13),.10,.10,True,1.0,10)
# hamstrings
m('hamstrings',(.40,3.92,-.15),(.63,2.20,-.12),.15,.18,True,1.03,14)
m('hamstrings',(.34,3.90,-.16),(.38,2.18,-.12),.14,.17,True,1.03,14)
m('hamstrings',(.22,3.80,-.08),(.33,2.30,-.08),.11,.16,True,1.02,10)
# calves
m('calves',(.40,2.22,-.10),(.44,1.20,-.13),.145,.19,True,1.04,14)
m('calves',(.61,2.22,-.10),(.61,1.30,-.12),.135,.18,True,1.04,14)
m('calves',(.52,1.75,-.09),(.54,.60,-.13),.17,.12,True,1.05,10)
m('calves',(.52,1.95,.09),(.60,.75,.05),.085,.10,True,1.04,10)
m('calves',(.67,1.98,.0),(.64,.75,-.02),.075,.13,True,1.04,8)
P=np.array(P)
@njit(fastmath=True)
def sd(P,i,x,y,z):
    q=P[i];X=x-q[1];Y=y-q[2];Z=z-q[3]
    a=(X*q[4]+Y*q[5]+Z*q[6])/q[13];b=(X*q[7]+Y*q[8]+Z*q[9])/q[14];c=(X*q[10]+Y*q[11]+Z*q[12])/q[15]
    # superellipsoid along the belly: fuller middle, tapering tendons
    a2=a*a
    k0=math.sqrt(a2*(.55+.45*a2)+b*b+c*c)
    if k0<1e-6: return -min(q[14],q[15]),a,b,c
    k1=math.sqrt((a/q[13])**2+(b/q[14])**2+(c/q[15])**2)+1e-9
    return k0*(k0-1)/k1,a,b,c
KG=np.array([.022,.13,.12,.05,.05,.045,.09,.07,.09,.05,.045,.06,.12,.05,.06,.045,.06,.04])
@njit(fastmath=True)
def scene(P,x,y,z,fine,K):
    D=np.full(18,1e9);bs=1e9;bi=-1;best=1e9
    for i in range(P.shape[0]):
        q=P[i];r=max(q[13],q[14],q[15])
        X=x-q[1];Y=y-q[2];Z=z-q[3];lb=math.sqrt(X*X+Y*Y+Z*Z)-r*1.02
        if lb>best+.16: continue
        s,a,b,c=sd(P,i,x,y,z)
        if fine and q[16]>0:
            th=math.atan2(c,b);w=max(0.,1-a*a)
            s-=(.0024*math.sin(th*q[16]*2.0+3.*a+1.7*math.sin(a*5+i))+.0015*math.sin(th*q[16]*4.7+a*9+i))*w
        if s<bs: bs=s;bi=i
        if s<best: best=s
        g=int(q[0]);k=KG[g];d=D[g]
        h=max(k-abs(d-s),0.)/k
        D[g]=min(d,s)-h*h*k*.25
    d=1e9;d2=1e9;g=0
    for j in range(18):
        if D[j]<d: d2=d;d=D[j];g=j
        elif D[j]<d2: d2=D[j]
    h=max(K-abs(d-d2),0.)/K
    return d-h*h*K*.25,g,bi,d2-d
@njit(parallel=True,fastmath=True)
def render(P,W,H,side,x0,x1,y0,y1):
    out=np.zeros((H,W,9),np.float32)
    for j in prange(H):
        y=y1-(y1-y0)*(j+.5)/H
        for i in range(W):
            x=(x0+(x1-x0)*(i+.5)/W)*side
            z=1.2;hit=False;g=0;gap=0.
            for _ in range(90):
                s,g,bi,gap=scene(P,x,y,z*side,False,.035)
                if s<.0012: hit=True;break
                z-=s*.85
                if z<-1.0: break
            if not hit: continue
            zz=z*side;e=.0035
            s,g,bi,gap=scene(P,x,y,zz,True,.02)
            nx=scene(P,x+e,y,zz,True,.02)[0]-scene(P,x-e,y,zz,True,.02)[0]
            ny=scene(P,x,y+e,zz,True,.02)[0]-scene(P,x,y-e,zz,True,.02)[0]
            nz=scene(P,x,y,zz+e,True,.02)[0]-scene(P,x,y,zz-e,True,.02)[0]
            l=math.sqrt(nx*nx+ny*ny+nz*nz)+1e-9;nx/=l;ny/=l;nz/=l
            ao=0.;w=1.
            for k in range(1,6):
                t=.035*k*k*.6
                s=scene(P,x+nx*t,y+ny*t,zz+nz*t,False,.02)[0]
                ao+=w*max(0.,t-s);w*=.62
            q=P[bi] if bi>=0 else P[0]
            s_,a,b,c=sd(P,bi,x,y,zz)
            O=out[j,i];O[0]=1;O[1]=nx*side;O[2]=ny;O[3]=nz*side;O[4]=math.exp(-3.4*ao);O[5]=g;O[6]=gap;O[7]=a;O[8]=math.atan2(c,b)*max(q[16],1.)
    return out
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def shade(o):
    nx,ny,nz=o[...,1],o[...,2],o[...,3];ao=o[...,4];crease=smooth(0,.030,o[...,6])
    def lob(l,p):
        l=np.array(l,float);l/=np.linalg.norm(l);h=l+np.array([0,0,1.]);h/=np.linalg.norm(h)
        return np.clip(nx*l[0]+ny*l[1]+nz*l[2],0,1),np.clip(nx*h[0]+ny*h[1]+nz*h[2],0,1)**p
    k,ks=lob((-.45,.75,.6),26);r,rs=lob((.8,.35,.35),18);t,ts=lob((0,1,.15),10);_,tight=lob((-.35,.55,.8),90)
    fres=(1-np.clip(nz,0,1))**3
    occ=ao*(.40+.60*crease)
    col=np.zeros(o.shape[:2]+(3,))
    def add(c,v): col[...]+=np.array(c)[None,None]*v[...,None]
    add((.055,.068,.085),occ);add((.23,.27,.32),(k**1.5)*occ);add((.10,.14,.19),r*occ)
    add((.62,.69,.77),ks*occ*.62);add((.36,.47,.60),rs*occ*.55);add((.9,.95,1.),tight*occ*.6);add((.40,.52,.68),fres*(.25+.75*ao)*.8)
    # bounce from lake
    add((.05,.09,.14),np.clip(-ny,0,1)*occ)
    lit=np.zeros_like(col)
    heat=np.clip(.17+.56*k**1.4+.16*r+.62*ks+.45*tight+.30*fres,0,1.4)*(.25+.75*occ)
    fib=.5+.5*np.sin(o[...,8]*2.6+o[...,7]*4);heat*=.68+.50*fib
    ramp=np.array([[.16,.02,.0],[.62,.10,.01],[.95,.30,.03],[1.,.55,.10],[1.,.80,.36],[1.,.95,.75]]);xs=[0,.25,.5,.78,1.05,1.4]
    for c in range(3): lit[...,c]=np.interp(heat,xs,ramp[:,c])
    lit+=.35*tight[...,None]*occ[...,None]
    return np.clip(col,0,1)**.86,np.clip(lit,0,1)
if __name__=='__main__':
    ss=int(sys.argv[1]);fw=690;fh=1260
    B=[];L=[];I=[]
    for side in(1,-1):
        o=render(P,fw*ss,fh*ss,side,-2.32,2.32,-.2,-.2+1260*4.64/690)
        b,l=shade(o)
        a=o[...,0:1]
        def ds(v): return v.reshape(fh,ss,fw,ss,-1).mean((1,3))
        al=ds(a);B.append(np.concatenate([ds(b*a)/np.maximum(al,1e-4),al],2));L.append(np.concatenate([ds(l*a)/np.maximum(al,1e-4),al],2))
        I.append((o[ss//2::ss,ss//2::ss,5]*o[ss//2::ss,ss//2::ss,0]).astype(np.uint8))
    w=lambda p,A,**k:Image.fromarray((np.concatenate(A,1)*255+.5).astype(np.uint8)).save(p,**k)
    w('base.webp',B,quality=88);w('lit.webp',L,quality=88)
    Image.fromarray(np.concatenate(I,1)*14).resize((fw,fh//2),0).save('ids.png',optimize=True)
    bg=np.full((fh,fw*2,3),(.22,.29,.38))
    X=np.concatenate(B,1);Y=np.concatenate(L,1);id_=np.concatenate(I,1)
    def comp(M,mask): v=np.where(mask[...,None],Y[...,:3],X[...,:3]);return bg*(1-X[...,3:])+v*X[...,3:]
    prev=np.concatenate([comp(0,np.zeros_like(id_,bool)),comp(0,(id_>0)&(id_<17))],1)
    Image.fromarray((prev*255).clip(0,255).astype(np.uint8)).save('/tmp/v/body.png')
