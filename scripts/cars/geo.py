import numpy as np, numba as nb
from scipy.interpolate import CubicSpline
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
def spl(pts):
    p=sorted(pts);x=np.array([a[0] for a in p],float);y=np.array([a[1] for a in p],float)
    c=CubicSpline(x,y,bc_type='natural');d0,d1=c(x[0],1),c(x[-1],1)
    def f(t):
        t=np.asarray(t,float);r=c(np.clip(t,x[0],x[-1]))
        return r+np.where(t<x[0],(t-x[0])*d0,0)+np.where(t>x[-1],(t-x[-1])*d1,0)
    return f
def smax(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k
    return np.maximum(a,b)+h*h*h*k/6
def smin(a,b,k): return -smax(-a,-b,k)
def ss(a,b,t):
    t=np.clip((t-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10)
def softplus(t,s): return s*np.logaddexp(0,t/s)
def rpoly(pts,n=7):
    """closed polygon, each point (u,v[,radius]) -> dense polyline with rounded corners"""
    P=[(np.array(p[:2],float),(p[2] if len(p)>2 else 0.)) for p in pts];o=[]
    for i,(p,r) in enumerate(P):
        a=P[i-1][0]-p;b=P[(i+1)%len(P)][0]-p;la,lb=np.linalg.norm(a),np.linalg.norm(b)
        if r<=0: o.append(p);continue
        ang=np.arccos(np.clip(a@b/la/lb,-1,1));t=min(r/max(np.tan(ang/2),1e-6),la*.49,lb*.49)
        A=p+a/la*t;B=p+b/lb*t
        for q in np.linspace(0,1,n): o.append((1-q)**2*A+2*q*(1-q)*p+q*q*B)
    return np.array(o)
def cpoly(pts,n=10):
    """closed smooth (Catmull-Rom) curve through points"""
    P=np.array(pts,float);N=len(P);o=[]
    for i in range(N):
        a,b,c,d=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
@nb.njit(parallel=True,fastmath=True,cache=True)
def _sd(u,v,P):
    n=len(u);m=len(P);o=np.empty(n)
    for i in nb.prange(n):
        x=u[i];y=v[i];best=1e18;ins=False;j=m-1
        for k in range(m):
            ax,ay=P[j,0],P[j,1];bx,by=P[k,0],P[k,1];ex,ey=bx-ax,by-ay;wx,wy=x-ax,y-ay
            l=ex*ex+ey*ey;t=0. if l<1e-18 else min(1.,max(0.,(wx*ex+wy*ey)/l))
            dx=wx-ex*t;dy=wy-ey*t;d=dx*dx+dy*dy
            if d<best: best=d
            if (ay>y)!=(by>y) and x<(bx-ax)*(y-ay)/(by-ay)+ax: ins=not ins
            j=k
        o[i]=-np.sqrt(best) if ins else np.sqrt(best)
    return o
def sd2(u,v,P):
    u,v=np.broadcast_arrays(np.asarray(u,float),np.asarray(v,float));return _sd(u.ravel(),v.ravel(),P).reshape(u.shape)
def hf(f,a,b,c,e=.002):
    """height field a = f(b,c) as an approximate distance"""
    g=f(b,c);return (a-g)/np.sqrt(1+((f(b+e,c)-f(b-e,c))/(2*e))**2+((f(b,c+e)-f(b,c-e))/(2*e))**2)
def rbox(p,c,h,r):
    q=[np.abs(p[i]-c[i])-(h[i]-r) for i in range(3)]
    return np.sqrt(sum(np.maximum(a,0)**2 for a in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def grad(D,p,e=.0012):
    g=np.empty_like(p)
    for i in range(3):
        a=p.copy();b=p.copy();a[:,i]+=e;b[:,i]-=e;g[:,i]=D(a[:,0],a[:,1],a[:,2])-D(b[:,0],b[:,1],b[:,2])
    return g/(2*e)
def snap(D,p,it=3,lock=None,mx=.01):
    for _ in range(it):
        d=D(p[:,0],p[:,1],p[:,2]);g=grad(D,p);s=(d/np.maximum((g*g).sum(1),.09))[:,None]*g
        l=np.linalg.norm(s,axis=1,keepdims=True);s*=np.minimum(1,mx/np.maximum(l,1e-9))
        if lock is not None: s[lock]*=[0,1,1]
        p=p-s
    return p
def mesh(D,lo,hi,h,half=True):
    lo=np.array(lo,float);hi=np.array(hi,float)
    ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)]
    V=np.concatenate([np.broadcast_to(D(ax[0][:,None,None],ax[1][None,:,None],ax[2][None,None,k:k+64]),(len(ax[0]),len(ax[1]),len(ax[2][k:k+64]))).astype(np.float32) for k in range(0,len(ax[2]),64)],2)
    v,f,_,_=marching_cubes(V,0.);v=v*h+lo;f=f[:,::-1].astype(np.int64)
    if half:                             # keep x>=0, close exactly on the centre line
        keep=(v[f][:,:,0].mean(1)>-1e-6);f=f[keep]
        u,i=np.unique(f,return_inverse=True);v=v[u];f=i.reshape(-1,3);v[np.abs(v[:,0])<h*.35,0]=0
    v=snap(D,v,3,(v[:,0]==0) if half else None)
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);c=v[f].mean(1);g=grad(D,c)
    if ((n*g).sum(1)>0).mean()<.5: f=f[:,::-1]
    return v,f,(V,lo,h)
def split(D,v,f,lab,sf,mask=None,eps=.18):
    """cut the mesh along sf(p)=0. lab: per face label carried along"""
    s=sf(v)
    act=np.ones(len(f),bool) if mask is None else mask(v[f].mean(1))
    # slide nearly-on vertices onto the line so no slivers appear
    E=np.linalg.norm(v[f[:,0]]-v[f[:,1]],axis=1);el=np.full(len(v),1.);np.minimum.at(el,f.ravel(),np.repeat(E,3))
    near=np.zeros(len(v),bool);near[f[act].ravel()]=True;near&=(np.abs(s)<eps*el)&(np.abs(s)>0)
    if near.any():
        q=v[near];mid=q[:,0]==0
        for _ in range(3):
            g=grad(lambda x,y,z:sf(np.stack([x,y,z],1)),q);nn=grad(D,q);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
            g-=(g*nn).sum(1,keepdims=True)*nn;l2=np.maximum((g*g).sum(1,keepdims=True),.05);st=sf(q)[:,None]*g/l2
            l=np.linalg.norm(st,axis=1,keepdims=True);st*=np.minimum(1,.008/np.maximum(l,1e-9));st[mid,0]=0;q=q-st
        q=snap(D,q,1,mid);v=v.copy();v[near]=q;s=s.copy();s[near]=0
    sg=np.sign(s);F=sg[f];cross=act&((F.max(1)>0)&(F.min(1)<0));keep=f[~cross];kl=lab[~cross];C=f[cross];cl=lab[cross]
    if len(C)==0: return v,f,lab
    S=sg[C]
    e=np.concatenate([C[:,[0,1]],C[:,[1,2]],C[:,[2,0]]]);es=np.sort(e,1);cr=(sg[es[:,0]]*sg[es[:,1]]<0)
    # neighbours outside the mask share these edges too: split them as well
    U=np.unique(es[cr],axis=0);nvm=len(v)+1;keyU=U[:,0]*nvm+U[:,1]
    a,b=v[U[:,0]],v[U[:,1]];lo=np.zeros(len(U));hi=np.ones(len(U));sa=s[U[:,0]]
    for _ in range(12):
        m=(lo+hi)/2;sm=sf(a+(b-a)*m[:,None]);same=np.sign(sm)==np.sign(sa);lo=np.where(same,m,lo);hi=np.where(same,hi,m)
    pn=a+(b-a)*((lo+hi)/2)[:,None];pn=snap(D,pn,1,pn[:,0]==0,mx=.003);base=len(v);v=np.concatenate([v,pn])
    def look(i,j):
        k=np.minimum(i,j)*nvm+np.maximum(i,j);p=np.searchsorted(keyU,k);p=np.minimum(p,len(keyU)-1);return np.where(keyU[p]==k,p+base,-1)
    allf=np.concatenate([keep,C]);al=np.concatenate([kl,cl])
    m=np.stack([look(allf[:,0],allf[:,1]),look(allf[:,1],allf[:,2]),look(allf[:,2],allf[:,0])],1);nc=(m>=0).sum(1)
    o=[allf[nc==0]];ol=[al[nc==0]]
    for r in range(3):
        i,j,k=r,(r+1)%3,(r+2)%3
        q=(nc==1)&(m[:,r]>=0);t=allf[q];x=m[q,r];o+= [np.stack([t[:,i],x,t[:,k]],1),np.stack([x,t[:,j],t[:,k]],1)];ol+=[al[q]]*2
        q=(nc==2)&(m[:,r]>=0)&(m[:,j]>=0);t=allf[q];x,y=m[q,r],m[q,j]    # edges ij and jk cut: corner j alone
        o+=[np.stack([x,t[:,j],y],1),np.stack([t[:,i],x,y],1),np.stack([t[:,i],y,t[:,k]],1)];ol+=[al[q]]*3
    q=nc==3
    if q.any():
        t=allf[q];x,y,z=m[q].T;o+=[np.stack([t[:,0],x,z],1),np.stack([x,t[:,1],y],1),np.stack([z,y,t[:,2]],1),np.stack([x,y,z],1)];ol+=[al[q]]*4
    return v,np.concatenate(o),np.concatenate(ol)
def ao(vol,p,n,R=.55,N=72,seed=1,ground=True):
    """fraction of the cosine-weighted hemisphere that is open, marched through the field volume"""
    V,lo,h=vol;rng=np.random.default_rng(seed);k=np.arange(N)+.5;ph=np.pi*(1+5**.5)*k;r=np.sqrt(k/N);dz=np.sqrt(1-r*r)
    t=np.where(np.abs(n[:,1:2])<.9,[[0,1,0]],[[1,0,0]]);a=np.cross(t,n);a/=np.linalg.norm(a,axis=1,keepdims=True);b=np.cross(n,a);occ=np.zeros(len(p))
    st=np.array([.018,.035,.06,.1,.16,.24,.36,.5])*R/.5
    for i in range(N):
        d=a*(r[i]*np.cos(ph[i]))+b*(r[i]*np.sin(ph[i]))+n*dz[i];hit=np.zeros(len(p))
        for s in st:
            q=p+n*.004+d*s;q[:,0]=np.abs(q[:,0]);c=((q-lo)/h).T;x=map_coordinates(V,c,order=1,mode='constant',cval=1.)
            w=np.clip(-x/.004,0,1)*(1-.55*s/R)
            if ground: w=np.maximum(w,(q[:,1]<0)*.8*(1-.6*s/R))
            hit=np.maximum(hit,w)
        occ+=hit
    return 1-occ/N
