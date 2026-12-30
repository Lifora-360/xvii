"""Original mountain lake (terrain ray-march) and moon, used by the Body and Garden worlds."""
import numpy as np, math
from numba import njit, prange
from PIL import Image, ImageFilter
@njit(fastmath=True)
def h2(i,j):
    n=(i*374761393+j*668265263)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff
    return ((n^(n>>16))&0xffff)/65535.
@njit(fastmath=True)
def noi(x,y):
    i=math.floor(x);j=math.floor(y);f=x-i;g=y-j;i=int(i);j=int(j)
    u=f*f*f*(f*(f*6-15)+10);v=g*g*g*(g*(g*6-15)+10);du=30*f*f*(f-1)**2;dv=30*g*g*(g-1)**2
    a=h2(i,j);b=h2(i+1,j);c=h2(i,j+1);d=h2(i+1,j+1);k1=b-a;k2=c-a;k4=a-b-c+d
    return a+k1*u+k2*v+k4*u*v,du*(k1+k4*v),dv*(k2+k4*u)
@njit(fastmath=True)
def ter(x,z,o):
    a=0.;b=1.;dx=0.;dz=0.;px=x*.42+3.1;pz=z*.42+8.7
    for _ in range(o):
        n,nx,nz=noi(px,pz);dx+=nx;dz+=nz;a+=b*n/(1+.9*(dx*dx+dz*dz));b*=.5
        px,pz=1.6*px+1.2*pz,-1.2*px+1.6*pz
    # basin in front, range behind, valley in the middle
    t=min(max((z-5.2)/6.5,0.),1.);t=t*t*(3-2*t)
    side=min(abs(x)/7.,1.)
    e=t*(.55+.75*side)+max(0.,(side-.35))*.55*min(max((z-2.)/3.,0.),1.)
    return a*2.35*e-.16+.05*e
@njit(fastmath=True)
def march(ox,oy,oz,dx,dy,dz,mx):
    t=.5
    for _ in range(420):
        x=ox+dx*t;y=oy+dy*t;z=oz+dz*t
        h=y-ter(x,z,8)
        if h<.0009*t: return t
        t+=max(h*.38,.004)
        if t>mx or y>3.6: break
    return -1.
@njit(fastmath=True)
def fbm(x,y):
    s=0.;a=.5
    for _ in range(6): s+=a*noi(x,y)[0];x,y=x*2.03+7.1,y*2.03+3.3;a*=.5
    return s
@njit(fastmath=True)
def sky(dx,dy,dz):
    t=max(dy,0.)
    k=min(t/.55,1.)**.62
    r=.80*(1-k)+.20*k;g=.84*(1-k)+.33*k;b=.88*(1-k)+.52*k
    c=fbm(dx/(t+.22)*1.3+4,dz/(t+.22)*1.1); c=max(0.,min(1.,(c-.47)*3.2))*min(1.,t*7)*.55
    gl=max(0.,-.5*dx+.12*dy+.85*dz)**7*.16
    return r+(.93-r)*c+gl,g+(.94-g)*c+gl*.85,b+(.96-b)*c+gl*.66
@njit(fastmath=True)
def col(ox,oy,oz,dx,dy,dz):
    t=march(ox,oy,oz,dx,dy,dz,26.)
    R,G,B=sky(dx,dy,dz)
    if t<0: return R,G,B
    x=ox+dx*t;y=oy+dy*t;z=oz+dz*t;e=.0012*t+.001
    nx=ter(x-e,z,11)-ter(x+e,z,11);nz=ter(x,z-e,11)-ter(x,z+e,11);ny=2*e
    l=math.sqrt(nx*nx+ny*ny+nz*nz);nx/=l;ny/=l;nz/=l
    lx,ly,lz=-.62,.52,-.59
    d=max(0.,nx*lx+ny*ly+nz*lz)
    sh=1. if d<=0 or march(x+nx*.01,y+.012,z+nz*.01,lx,ly,lz,5.)<0 else .25
    rk=.6+.4*fbm(x*9,z*9+y*14)
    sn=min(max((y+.35*fbm(x*3,z*3)-.62)*3.2,0.),1.)*min(max((ny-.50)*5,0.),1.)
    fr=(1-min(max((y-.25)*4,0.),1.))*min(max((ny-.45)*4,0.),1.)
    r=.25*rk;g=.265*rk;b=.29*rk
    r=r*(1-fr)+.07*fr;g=g*(1-fr)+.10*fr;b=b*(1-fr)+.09*fr
    r=r*(1-sn)+.92*sn;g=g*(1-sn)+.95*sn;b=b*(1-sn)+1.*sn
    q=d*sh;am=.42+.25*ny
    r*=1.45*q+am*.62;g*=1.30*q+am*.76;b*=1.12*q+am*.98
    f=1-math.exp(-(t*.052)**1.7)
    return r*(1-f)+.66*f,g*(1-f)+.74*f,b*(1-f)+.83*f
@njit(parallel=True,fastmath=True)
def render(W,H):
    o=np.zeros((H,W,3),np.float32)
    for j in prange(H):
        for i in range(W):
            u=(i+.5-W/2)/H*1.12;v=(H*.56-j-.5)/H*1.12
            l=math.sqrt(u*u+v*v+1.5*1.5);dx=u/l;dy=v/l;dz=1.5/l
            oy=.20
            if dy<-.0005:
                t=-oy/dy;x=dx*t;z=dz*t
                w=.010*min(1.,1.2/(t+.2))
                rx=dx+w*(noi(x*30,z*7)[0]-.5);ry=-dy+w*2.2*(noi(x*20+9,z*13)[0]-.5)+.0015
                r,g,b=col(x,0.004,z,rx,max(ry,.0006),dz)
                fr=.50+.42*(1-min(1.,-dy*2.6))**2
                o[j,i,0]=r*fr*.80+.010;o[j,i,1]=g*fr*.86+.022;o[j,i,2]=b*fr*.92+.035
            else:
                r,g,b=col(0.,oy,0.,dx,dy,dz);o[j,i,0]=r;o[j,i,1]=g;o[j,i,2]=b
    return o
def trees(im,W,H):
    """layered pines on both banks with their reflection"""
    rng=np.random.default_rng(17);hz=int(H*.56);S=2
    L=np.zeros((hz*S+8,W*S),np.float32);T=np.zeros((hz*S+8,W*S),np.float32)
    def pine(cx,base,h,tone):
        w=h*rng.uniform(.17,.23);n=int(h/2.2)+6
        for y in range(int(h)):
            f=y/h; yy=int(base-h+y)
            if yy<0 or yy>=L.shape[0]: continue
            saw=(f*n)%1
            hw=w*(f**.85)*(.42+.58*saw)*(1+.18*math.sin(y*2.1+cx))+.6
            a=int(cx-hw);b=int(cx+hw)+1;a=max(a,0);b=min(b,L.shape[1])
            if b<=a: continue
            L[yy,a:b]=1;x=np.arange(a,b);side=np.clip(.5-(x-cx)/(2*hw+1),0,1)
            T[yy,a:b]=tone*(.55+.75*side*(1-.5*saw))+rng.uniform(-.03,.03,b-a)+(.16*side*(saw<.25))
    for layer,(num,h0,tone) in enumerate(((330,34,.44),(230,62,.30),(130,120,.19),(46,210,.115))):
        for _ in range(num):
            s=rng.choice([-1,1]);r=rng.random()
            e=(.10+.42*r) if layer<2 else (.30+.22*r if layer==2 else .40+.12*r)
            x=(.5+s*e)*W*S;edge=max(0,(e-.08)/.42)
            pine(x,hz*S+3-layer*0,h0*S*H/1080*(.45+.75*edge)*rng.uniform(.7,1.25),tone)
    f=lambda A:A[:hz*S].reshape(hz,S,W,S).mean((1,3))
    a=f(L);t=f(T)/np.maximum(a,1e-3)
    tc=t[...,None]*np.array([.80,1.0,1.08])
    im[:hz]=im[:hz]*(1-a[...,None])+tc*a[...,None]
    n=min(H-hz,hz);ra=a[::-1][:n].copy();rc=tc[::-1][:n].copy()
    for y in range(n):
        sh=int(2.2*math.sin(y*.55)+1.6*math.sin(y*.21+1)*(1+y/160));ra[y]=np.roll(ra[y],sh);rc[y]=np.roll(rc[y],sh,0)
    k=(ra*np.linspace(.90,.55,n)[:,None])[...,None]
    im[hz:hz+n]=im[hz:hz+n]*(1-k)+(rc*.55+np.array([.012,.022,.03]))*k
    mist=np.exp(-((np.arange(H)-hz)/(H*.016))**2)[:,None,None]*.30
    return im*(1-mist)+np.array([.70,.76,.82])*mist
def moon(n):
    y,x=np.mgrid[0:n,0:n];x=(x+.5)/n*2-1;y=1-(y+.5)/n*2;r=np.sqrt(x*x+y*y);z=np.sqrt(np.clip(1-r*r,0,1))
    rng=np.random.default_rng(3);b=np.zeros((n,n));
    @njit(parallel=True)
    def F(x,y,z,o):
        for j in prange(x.shape[0]):
            for i in range(x.shape[1]): o[j,i]=fbm(x[j,i]*1.5+z[j,i]*.9+11,y[j,i]*1.5+z[j,i]*.7+5)+.25*fbm(x[j,i]*9,y[j,i]*9+z[j,i]*3)
        return o
    m=F(x,y,z,b.copy());alb=.60+.40*np.clip((m-.46)*4,0,1);H=m*.05
    for _ in range(420):
        p=rng.normal(size=3);p/=np.linalg.norm(p);p[2]=abs(p[2]);s=.012+.10*rng.random()**5
        d=np.sqrt((x-p[0])**2+(y-p[1])**2+(z-p[2])**2)/s
        H+=s*.30*np.where(d<1,(d*d-1)*.9,0)+s*.12*np.exp(-((d-1)/.22)**2)
        if s>.05: alb+=.10*np.exp(-(d/2.2)**2)
    gy,gx=np.gradient(H,2/n);nx=x-gx*.9;ny=y+gy*.9;l=np.sqrt(nx*nx+ny*ny+z*z)
    d=np.clip((nx*-.42+ny*.38+z*.82)/l,0,1)**.8
    c=alb*(d*1.02+.02);a=np.clip((1-r)*n/3,0,1)
    rgb=np.stack([c*.98,c*.97,c*.93,a],2);Image.fromarray((rgb.clip(0,1)*255).astype(np.uint8)).save('moon.webp',quality=86)
W,H=1920,1080
im=np.clip(trees(render(W,H).astype(np.float64),W,H),0,1)
im=im*im*(3-2*im)*.45+im*.55
Image.fromarray((im*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2,50,2)).save('lake.webp',quality=80)
moon(420)
