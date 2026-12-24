import sys,json,subprocess,numpy as np
from geo import *
L=dict(paint=0,glass=1,gloss=2,satin=3,gap=4,lens=5,redlens=6,drl=7,tail=8,rev=9,metal=10,plate=11,inner=12,seat=13,mirror=14,liner=15,amber=16,tyre=20,rimd=21,rimb=22,hub=23,disc=24,cal=25)
class Coupe:
    name='coupe';F=2.30;B=-2.34;zf=1.35;zb=-1.35;r=.375;rc=.375
    Yc=[(2.34,.560),(2.1,.655),(1.7,.742),(1.25,.808),(.8,.860),(.3,.90),(-.5,.93),(-1.4,.955),(-1.9,.952),(-2.3,.965),(-2.4,.97)]
    Ys=[(2.34,.585),(2.1,.70),(1.75,.806),(1.35,.868),(.85,.872),(.2,.876),(-.5,.905),(-1.15,.965),(-1.6,.975),(-2.0,.955),(-2.36,.93)]
    Xp=[(2.34,.86),(2.0,.945),(1.35,.985),(.7,.945),(0,.925),(-.6,.95),(-1.35,1.022),(-1.9,1.0),(-2.36,.93)]
    Fy=[(.10,.09),(.22,.012),(.36,.0),(.50,.018),(.60,.055),(.70,.15),(.80,.34)]
    By=[(.10,.26),(.25,.12),(.38,.045),(.52,.02),(.66,.03),(.78,.055),(.88,.035),(.95,.0),(1.02,-.01)]
    Yr=[(1.05,.742),(.8,.862),(.42,1.042),(.1,1.166),(-.16,1.236),(-.48,1.264),(-.85,1.243),(-1.25,1.168),(-1.65,1.056),(-2.0,.955),(-2.35,.85)]
    Xg=[(1.1,.52),(.8,.66),(.45,.775),(0,.822),(-.5,.822),(-1.0,.765),(-1.5,.655),(-2.0,.52),(-2.4,.42)]
    lean=.40;ytop=1.264;belt=[(.9,.885),(.2,.897),(-.5,.928),(-1.05,.985)]
    ym=.56;ff=.030;fr=.040;kS=.085;floor=.145;line=(.735,.045)
    planF=(.30,.17);planB=(.13,.11);cavz=(.72,-1.35)
    scoop=.020;ycowl=.885;hdr=-.02;yk=0;ycab=.77;zcab=-2.02;zhole=1.2;ztail=0;rear=None;mz=.40;seat=-.30;dy=0;half2=None
    def __init__(s):
        for k in ('Yc','Ys','Xp','Fy','By','Yr','Xg','belt'): setattr(s,'_'+k,spl(getattr(s,k)))
        s.polys()
    # --- main surfaces
    def X(s,y,z):
        Xp=s._Xp(z);y1=s._Ys(z);lo=np.maximum(s.ym-y,0)/.36;up=np.maximum(y-s.ym,0)/.34
        x=Xp-.075*lo**2.6-.085*up**2.4
        yl=s.line[0]+s.line[1]*(-z)/1.5;m=ss(1.75,.95,z)*ss(-2.25,-1.75,z)
        x=x-m*(.30*softplus(y-yl,.0055)-.0*y)+m*.018*ss(yl-.22,yl,y)
        door=np.exp(-((z-.02)/.82)**6)
        x=x-door*s.scoop*np.exp(-((y-.43-.05*(-z))/.135)**2)+door*.022*np.exp(-((y-.235)/.06)**2)
        for za,h in((s.zf,s.ff),(s.zb,s.fr)):
            rho=np.sqrt((z-za)**2+(y-s.rc)**2);x=x+h*np.exp(-((rho-s.r-.05)/.15)**2)*ss(-.05,.25,y-.08)
        return x
    def Y(s,x,z):
        c=s._Yc(z);h=s._Ys(z);w=ss(.30,.86,x/s._Xp(z));y=c+(h-c)*w
        fr=ss(.75,1.1,z)*ss(2.35,2.0,z)
        return y+fr*(.012*ss(.47,.40,x-.05*(1.6-z))-.010*np.exp(-((x-.60+.02*(z-1.5))/.10)**2))+.006*(1-(x/.8)**2)*ss(-1.7,-2.0,z)
    def Z1(s,x,y): u=np.abs(x)/.95;return s.F-s.planF[0]*u**2.2-s.planF[1]*u**7-s._Fy(y)
    def Z0(s,x,y): u=np.abs(x)/.98;return s.B+s.planB[0]*u**2.3+s.planB[1]*u**8+s._By(y)
    def XG(s,y,z): q=y-.88;return s._Xg(z)-s.lean*q-.30*q*q
    def YG(s,x,z): return s._Yr(z+.20*x*x*ss(-.5,.3,z)-.16*x*x*ss(-.7,-1.5,z))-.065*(np.abs(x)/.62)**2.4
    def lower(s,x,y,z):
        side=hf(s.X,x,y,z);top=hf(s.Y,y,x,z)
        fz=s.floor+.05*ss(-1.65,s.B-.05,z)+.05*ss(1.75,2.3,z)
        k=s.kS-.03*ss(-.2,-1.2,z)
        d=smax(side,top,k)
        fr=(z-s.Z1(x,y))/1.12;d=smax(d,fr,.10);bk=(s.Z0(x,y)-z)/1.03;d=smax(d,bk,.045)
        return smax(d,fz-y,.05)
    def cab(s,x,y,z):
        side=hf(s.XG,x,y,z);top=hf(s.YG,y,x,z)
        d=smax(side,top,.075)
        if s.rear: d=smax(d,(s.rear[0]+(y-.95)*s.rear[1]-.10*(x/.7)**2-z)*.9,.09)
        if s.yk: d=d+6*np.maximum(0,s.yk-y)**2
        return np.maximum(np.maximum(d,s.ycab-y),np.maximum(z-1.2,s.zcab-z))
    def d0(s,x,y,z): x=np.abs(x);return smin(s.lower(x,y,z),s.cab(x,y,z),.035)
    def gaps(s,S_,T_,side,ntop,full):
        o=[('door',S_,side,lambda q:q[:,1]<s._belt(q[:,2])+.02),('bonnet',T_,ntop,lambda q:(q[:,2]>.70)&(q[:,1]>.6)),('hatch',T_,ntop,lambda q:(q[:,2]<-.9)&(q[:,1]>.70)),('fbump',S_,lambda q:(q[:,2]>1.6)&(np.abs(q[:,0])>.55)),('rbump',S_,lambda q:q[:,2]<-1.6)]
        return o+[('fuel',S_,side),('handle',S_,side)] if full else o
    # --- regions
    def polys(s):
        A=s.r+.040;s.A=A;s.hole=dict(lamp=(1,.075,.012),grille=(1,.10,.01),intake=(1,.10,.01),tail=(-1,.05,.004),nplate=(-1,.026,.02),rvent=(-1,.06,.01),diff=(-1,.045,.004))
        s.P=dict(
         lamp=rpoly([(.40,.606,.02),(.62,.583,.05),(.86,.628,.03),(.945,.735,.03),(.90,.745,.03),(.74,.668,.08),(.42,.630,.01)]),
         grille=rpoly([(-.56,.235,.05),(.56,.235,.05),(.47,.405,.05),(-.47,.405,.05)]),
         intake=rpoly([(.655,.235,.03),(.90,.255,.03),(.915,.47,.05),(.80,.455,.05),(.625,.36,.04)]),
         tail=rpoly([(-.95,.848,.02),(-.60,.812,.05),(.60,.812,.05),(.95,.848,.02),(.99,.80,.03),(.93,.738,.03),(.60,.766,.05),(-.60,.766,.05),(-.93,.738,.03),(-.99,.80,.03)]),
         nplate=rpoly([(-.30,.545,.02),(.30,.545,.02),(.285,.69,.02),(-.285,.69,.02)]),
         rvent=rpoly([(.66,.40,.02),(.93,.44,.03),(.95,.585,.03),(.86,.565,.04),(.70,.45,.03)]),
         diff=rpoly([(-.76,.02,0),(.76,.02,0),(.70,.335,.05),(.44,.385,.08),(-.44,.385,.08),(-.70,.335,.05)]),
         # side glass (z,y)
         side=rpoly([(.60,.925,.03),(.10,.922,.0),(-.50,.952,.0),(-.98,1.012,.03),(-1.12,1.055,.02),(-.95,1.125,.12),(-.55,1.185,.3),(-.10,1.168,.25),(.22,1.075,.2)]),
         door=rpoly([(.79,.90,.03),(.80,.60,.2),(.72,.275,.07),(-.36,.275,.10),(-.56,.62,.25),(-.50,.945,.02),(.1,.905,0)]),
         fbump=rpoly([(3,.1,0),(s.zf+A+.10,.1,0),(s.zf+A+.03,.52,.02),(s.zf+A+.085,.655,.03),(3,.655,0)]),
         rbump=rpoly([(-3,.1,0),(s.zb-A-.10,.1,0),(s.zb-A-.03,.50,.02),(s.zb-A-.09,.735,.03),(-3,.735,0)]),
         bonnet=rpoly([(-.70,.80,0),(.70,.80,0),(.73,1.2,.3),(.665,1.62,.3),(.50,2.03,.1),(-.50,2.03,.1),(-.665,1.62,.3),(-.73,1.2,.3)]),
         hatch=rpoly([(-.52,-.95,.1),(.52,-.95,.1),(.60,-1.6,.3),(.72,-2.08,.08),(.66,-2.6,0),(-.66,-2.6,0),(-.72,-2.08,.08),(-.60,-1.6,.3)]),
         fuel=rpoly([(-1.02,.80,.03),(-1.20,.812,.03),(-1.20,.905,.03),(-1.02,.893,.03)]),
         handle=rpoly([(-.22,.772,.012),(-.44,.784,.012),(-.44,.812,.012),(-.22,.80,.012)]))
        s.op_front=[('lamp',.085,.010),('grille',.13,.016),('intake',.12,.016)]
        s.op_rear=[('tail',.05,.008),('nplate',.028,.012),('rvent',.06,.012),('diff',.20,.016)]
        s.bp=-.40;s.skirt=.232;s.led=[(.60,.026),(.70,.028),(.80,.030)]
    def wscr(s,p):    # windscreen: >0 outside
        x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];a=x-(s.XG(y,z)-.052);b=s.hdr-.10*(x/.55)**2-z;c=s.ycowl-y
        return smax(smax(a,b*.9,.05),c,.03)
    def rscr(s,p):
        x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]
        if s.rear: return np.maximum(sd2(x,y,s.P['bwin']),(z-s.rear[0]-.42)*.5)
        a=x-(s.XG(y,z)-.075);b=z+.86-.06*(x/.5)**2;c=-1.72-z
        return smax(smax(a,b*.9,.05),c*.9,.06)
    def sgl(s,p): return sd2(p[:,2],p[:,1],s.P['side'])
    def cavity(s,x,y,z):
        x=np.abs(x);c=smax(np.maximum(s.cab(x,y,z)+.05,s.d0(x,y,z)+.05),x-.74,.05);return smax(smax(c,.33-y,.05),np.maximum(z-s.cavz[0],s.cavz[1]-z),.05)
    def D(s,x,y,z): return smax(s.d0(x,y,z),-s.cavity(x,y,z),.02)

def sweep(path,w,h,up,n=6,closed=False,taper=None):
    """rounded bar along a path; up = local height direction"""
    P=np.array(path,float);m=len(P);T=np.gradient(P,axis=0) if not closed else np.roll(P,-1,0)-np.roll(P,1,0);T/=np.linalg.norm(T,axis=1,keepdims=True)
    U=np.broadcast_to(np.array(up,float),P.shape).copy();S=np.cross(T,U);S/=np.linalg.norm(S,axis=1,keepdims=True);U=np.cross(S,T)
    a=(np.arange(n*4)+.5)/(n*4)*2*np.pi;e=4.;cx=np.sign(np.cos(a))*np.abs(np.cos(a))**(2/e);cy=np.sign(np.sin(a))*np.abs(np.sin(a))**(2/e)
    nx=np.sign(cx)*np.abs(cx)**(e-1)/w;ny=np.sign(cy)*np.abs(cy)**(e-1)/h;l=np.hypot(nx,ny);nx/=l;ny/=l;k=len(a)
    t=np.ones(m) if taper is None else np.array(taper)
    v=(P[:,None]+S[:,None]*(cx*w/2)[None,:,None]*t[:,None,None]+U[:,None]*(cy*h/2)[None,:,None]*t[:,None,None]).reshape(-1,3);nn=(S[:,None]*nx[None,:,None]+U[:,None]*ny[None,:,None]).reshape(-1,3)
    f=[]
    for i in range(m if closed else m-1):
        j=(i+1)%m
        for q in range(k): b=(q+1)%k;f+=[(i*k+q,j*k+q,j*k+b),(i*k+q,j*k+b,i*k+b)]
    if not closed:
        for i,sg in((0,-1),(m-1,1)):
            c=len(v);v=np.vstack([v,v[i*k:i*k+k],P[i]]);nn=np.vstack([nn,np.repeat([T[i]*sg],k+1,0)])
            for q in range(k): b=(q+1)%k;f.append((c+k,c+q,c+b) if sg<0 else (c+k,c+b,c+q))
    f=np.array(f);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(fn*nn[f].mean(1)).sum(1)<0;f[bad]=f[bad][:,::-1]
    return v,nn,f
def lit(o,sw,lab,a): o.add(*sw,lab,np.full(len(sw[0]),a))
class Out:
    def __init__(s): s.v=[];s.n=[];s.f=[];s.l=[];s.a=[];s.c=0
    def add(s,v,n,f,lab,ao=None):
        lab=np.full(len(f),lab) if np.isscalar(lab) else lab
        s.v.append(v);s.n.append(n);s.f.append(f+s.c);s.l.append(lab);s.a.append(np.full(len(v),-1.) if ao is None else ao);s.c+=len(v)
    def sdf(s,D,lo,hi,h,lab,ao=None):
        v,f,_=mesh(D,lo,hi,h,False);n=grad(D,v);n/=np.linalg.norm(n,axis=1,keepdims=True);s.add(v,n,f,lab,None if ao is None else np.full(len(v),ao))

def build(c,h,full=True):
    A=c.A;o=Out();hi=(1.1,c.ytop+.06,c.F+.06)
    v,f,vol=mesh(c.D,(-2*h,.08,c.B-.08),hi,h);lab=np.zeros(len(f),int);print(c.name,'shell',len(v),len(f),flush=True)
    b0=lambda p:c.d0(p[:,0],p[:,1],p[:,2])
    def cut(sf,mask=None):
        nonlocal v,f,lab
        v,f,lab=split(c.D,v,f,lab,sf,mask)
    def on(pre,thr=-.02):
        def m(q):
            r=pre(q)
            if r.any(): i=np.where(r)[0];r[i]=b0(q[i])>thr
            return r
        return m
    outer=on(lambda q:np.abs(q[:,1]-c.skirt)<.05)
    upper=on(lambda q:(q[:,1]>.80)&(q[:,2]<1.1));both=on(lambda q:(q[:,1]>.80)&(q[:,2]<1.1),-.09)
    cut(c.wscr,both);cut(lambda p:c.wscr(p)-.022,upper);cut(c.rscr,both);cut(lambda p:c.rscr(p)-.026,upper)
    sidem=lambda q:(np.abs(q[:,0])>c.XG(q[:,1],q[:,2])-.05)&upper(q);sideb=lambda q:(np.abs(q[:,0])>c.XG(q[:,1],q[:,2])-.10)&both(q)
    cut(c.sgl,sideb);cut(lambda p:c.sgl(p)-.014,sidem)
    if hasattr(c,'extra_cut'): c.extra_cut(cut,on)
    bpf=lambda p:np.abs(p[:,2]-c.bp+(p[:,1]-1.05)*.28)-.030
    cut(bpf,lambda q:sidem(q)&(c.sgl(q)<.0))
    # openings: crisp outline first, rolled edge second
    H={}
    for n,(sg,dep,ret) in c.hole.items():
        sf=lambda p,n=n:sd2(np.abs(p[:,0]),p[:,1],c.P[n]);mk=on(lambda q,sf=sf,sg=sg:(sg*q[:,2]>c.zhole)&(np.abs(sf(q))<.04));H[n]=(sf,sg,dep,ret);cut(sf,mk)
        if full: cut(lambda p,sf=sf:sf(p)-.005,mk)
        if n=='tail' and c.ztail: zt=c.ztail;H[n]=((lambda p,sf=sf:np.maximum(sf(p),p[:,2]+zt)),sg,dep,ret);cut(lambda p:p[:,2]+zt,on(lambda q,sf=sf:(sf(q)<.01)&(np.abs(q[:,2]+zt)<.05)))
    arch=[]
    for za in(c.zf,c.zb):
        sf=lambda p,za=za:np.hypot(p[:,2]-za,p[:,1]-c.rc)-A;mk=lambda q,sf=sf:(np.abs(q[:,0])>.5)&(np.abs(sf(q))<.04);arch.append(sf);cut(sf,mk);cut(lambda p,sf=sf:sf(p)-.008,mk)
    cut(lambda p:p[:,1]-c.skirt,outer)
    w=.0033 if full else .004;G=[]
    def gap(name,uv,mask,pre=lambda q:np.abs(q[:,0])>-1):
        P=c.P[name];sf=lambda p:sd2(*uv(p),P);nb1=on(lambda q:pre(q)&(np.abs(sf(q))<.04),-.006)
        def nb_(q):
            r=nb1(q);i=np.where(r)[0];r[i]=mask(q[i]) if len(i) else r[i];return r
        cut(sf,nb_)
        for o_ in(w,-w): cut(lambda p,o_=o_:sf(p)-o_,nb_)
        if full:
            for o_ in(w+.0045,-w-.0045): cut(lambda p,o_=o_:sf(p)-o_,nb_)
        G.append((sf,lambda q:pre(q)&mask(q)))
    S_=lambda p:(p[:,2],p[:,1]);T_=lambda p:(np.abs(p[:,0]),p[:,2])
    side=lambda q:np.abs(q[:,0])>.62
    ntop=lambda q:grad(c.d0,q)[:,1]>.35
    for g in c.gaps(S_,T_,side,ntop,full): gap(*g)
    print('cut',len(v),len(f),flush=True)
    q=v[f].mean(1);x,y,z=np.abs(q[:,0]),q[:,1],q[:,2];b=b0(q);lab[:]=L['paint'];deep=b<-.02
    lab[y<c.skirt]=L['satin']
    up=(y>.80)&~deep
    ws,rs,sg=c.wscr(q),c.rscr(q),c.sgl(q);sm=sidem(q)
    lab[up&(ws<.022)&(z<1.1)]=L['gloss'];lab[up&(ws<0)&(z<1.1)]=L['glass'];lab[up&(rs<.026)]=L['gloss'];lab[up&(rs<0)]=L['glass']
    lab[sm&(sg<.014)]=L['gloss'];lab[sm&(sg<0)&(bpf(q)>0)]=L['glass']
    if hasattr(c,'extra_lab'): c.extra_lab(q,lab,deep,b)
    for sf,mk in G:
        m=(np.abs(sf(q))<w)&(lab==L['paint'])&~deep;i=np.where(m)[0]
        if len(i): m[i]=mk(q[i])
        lab[m]=L['gap']
    lab[deep]=L['inner'];drop=deep&(y>.90)
    n=grad(c.D,v);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);n[v[:,0]==0,0]=0
    nf=n[f].mean(1);bend=np.zeros((len(v),3));bw=np.zeros(len(v))
    def roll(sf,vm,k):   # turn the skin's normals over an edge
        i=np.where(vm)[0]
        if not len(i): return
        p=v[i];g=grad(lambda a,b_,c_:sf(np.stack([a,b_,c_],1)),p);g-=(g*n[i]).sum(1,keepdims=True)*n[i];g/=np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-6);bend[i]=-k*g;bw[i]=1
    extra=[]
    # the inside face of roof and pillars, cut exactly where the glass starts
    inn=~deep&(y>.90)&(c.cab(x,y,z)<.004)&(lab!=L['glass']);u,i=np.unique(f[inn],return_inverse=True);extra.append((v[u]-n[u]*.014,-n[u],i.reshape(-1,3)[:,::-1],L['inner'],np.full(len(u),.35)))
    for nme,(sf,sg_,dep,ret) in H.items():
        s_=sf(q);inn=(s_<0)&(sg_*z>c.zhole)&~deep&(nf[:,2]*sg_>-.05)&~drop;P=f[inn];drop|=inn
        if len(P)==0: continue
        if full: roll(sf,np.isin(np.arange(len(v)),P.ravel())&(np.abs(sf(v))<4e-4),.7)
        E=np.concatenate([P[:,[0,1]],P[:,[1,2]],P[:,[2,0]]]);ky=np.sort(E,1);ky=ky[:,0]*len(v)+ky[:,1];_,ix,ct=np.unique(ky,return_index=True,return_counts=True);E=E[ix[ct==1]];E=E[~((v[E[:,0],0]<1e-9)&(v[E[:,1],0]<1e-9))]
        lens={'lamp':'lens','tail':'redlens'}.get(nme);u,i=np.unique(P,return_inverse=True);i=i.reshape(-1,3)
        if lens: extra.append((v[u]-n[u]*.0015,n[u],i,L[lens],np.ones(len(u))))
        fl='gloss' if nme in('lamp','tail') else 'satin';sd=np.clip(-sf(v[u])/.05,0,1);extra.append((v[u]-n[u]*dep,n[u],i,L[fl],.12+.30*sd if nme!='diff' else .35+.3*sd))
        a_,b_=v[E[:,0]],v[E[:,1]];na,nb_=n[E[:,0]],n[E[:,1]];wn=np.cross(b_-a_,na);wn/=np.maximum(np.linalg.norm(wn,axis=1,keepdims=True),1e-9)
        # smooth the wall normals along the loop
        vn=np.zeros((len(v),3));np.add.at(vn,E[:,0],wn);np.add.at(vn,E[:,1],wn);vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9);k=len(E);inn_=-1 if ((vn[E[:,0]]*(a_-v[u].mean(0))).sum(1)>0).mean()>.5 else 1
        for d0_,d1_,lb,a0,a1 in((0,ret,L['paint'],.95,.7),(ret,dep,L[fl],.55,.14)):
            VV=np.concatenate([a_-na*d0_,b_-nb_*d0_,b_-nb_*d1_,a_-na*d1_]);NN=np.concatenate([vn[E[:,0]],vn[E[:,1]],vn[E[:,1]],vn[E[:,0]]])*inn_;t=np.arange(k);FF=np.concatenate([np.stack([t,t+k,t+2*k],1),np.stack([t,t+2*k,t+3*k],1)])
            fn=np.cross(VV[FF[:,1]]-VV[FF[:,0]],VV[FF[:,2]]-VV[FF[:,0]]);bad=(fn*NN[FF].mean(1)).sum(1)<0;FF[bad]=FF[bad][:,::-1]
            _,ui,uv_=np.unique(np.round(VV*2e4).astype(np.int64),axis=0,return_index=True,return_inverse=True);extra.append((VV[ui],NN[ui],uv_.ravel()[FF],lb,np.concatenate([np.full(2*k,a0),np.full(2*k,a1)])[ui]))
    for sf,za in zip(arch,(c.zf,c.zb)):
        inn=(sf(q)<0)&(x>.55)&~drop;drop|=inn;roll(sf,(np.abs(sf(v))<4e-4)&(v[:,0]>.6),.8)
        a0_=np.arcsin((c.floor+.012-c.rc)/A);th=np.linspace(a0_,np.pi-a0_,60 if full else 24);yy,zz=c.rc+A*np.sin(th),za+A*np.cos(th);xo=np.full(len(th),1.2)
        for _ in range(60): xo=xo-np.clip(c.d0(xo,yy,zz),-.03,.03)*.9
        xs=np.stack([xo+.0005,xo-.014,xo-.05,.5+0*xo]);aos=(.40,.30,.15,.04);labs=(L['paint'],L['liner'],L['liner']);m_=len(th);No=np.stack([0*th,-np.sin(th),-np.cos(th)],1)
        for j in range(3):
            VV=np.concatenate([np.stack([xs[j],yy,zz],1),np.stack([xs[j+1],yy,zz],1)]);t=np.arange(m_-1);FF=np.concatenate([np.stack([t,t+1,t+m_],1),np.stack([t+1,t+m_+1,t+m_],1)]);NN=np.concatenate([No,No])
            fn=np.cross(VV[FF[:,1]]-VV[FF[:,0]],VV[FF[:,2]]-VV[FF[:,0]]);bad=(fn*NN[FF].mean(1)).sum(1)<0;FF[bad]=FF[bad][:,::-1];extra.append((VV,NN,FF,labs[j],np.repeat([aos[j],aos[j+1]],m_)))
        VV=np.vstack([np.stack([0*th+.5,yy,zz],1),[[.5,c.rc,za]]]);t=np.arange(m_-1);extra.append((VV,np.repeat([[1.,0,0]],m_+1,0),np.stack([0*t+m_,t,t+1],1)[:,::-1] if np.cross(VV[0]-VV[m_],VV[1]-VV[m_])[0]<0 else np.stack([0*t+m_,t,t+1],1),L['liner'],np.full(m_+1,.05)))
    if full:
        for sf,mk in G:
            sv=sf(v)
            for sgn in(1,-1):
                i=np.where(np.abs(sv-sgn*w)<6e-4)[0]
                if len(i): m=np.zeros(len(v),bool);m[i]=mk(v[i])&(b0(v[i])>-.004);roll(lambda p,sf=sf,sgn=sgn:sf(p)*sgn,m,.55)
    f=f[~drop];lab=lab[~drop]
    key=f.ravel()*32+np.repeat(lab,3);u,inv=np.unique(key,return_inverse=True);vi=u//32;vl=u%32;v2=v[vi];n2=n[vi]+bend[vi]*(vl==L['paint'])[:,None]
    n2[v2[:,0]==0,0]=0;n2/=np.maximum(np.linalg.norm(n2,axis=1,keepdims=True),1e-9)
    o.add(v2,n2,inv.reshape(-1,3),lab)
    for V_,N_,F_,l_,a_ in extra: o.add(V_,N_,F_,l_,a_)
    ns=len(o.v);c.trim(o,b0,h,full)
    def pk(i,j):
        base=sum(len(t) for t in o.v[:i]);V=np.concatenate(o.v[i:j]);N=np.concatenate(o.n[i:j]);a=np.concatenate(o.a[i:j]);m=a<0;a[m]=ao(vol,V[m],N[m],N=64 if full else 32);return V,N,np.concatenate(o.f[i:j])-base,np.concatenate(o.l[i:j]),a
    r=pk(0,ns),pk(ns,None);print('all',[len(t[2]) for t in r],flush=True);return r
def patch(c,o,name,sg,off,h,lab,shrink=.0015):
    """a piece of the uncut skin over an opening: a lamp cover"""
    P=c.P[name];lo,hi=np.abs(P).min(0)*0,np.abs(P).max(0);lo=np.array([max(0,P[:,0].min()),P[:,1].min()]);E=lambda x,y,z:c.d0(x,y,z)-off
    za,zb_=(1.35,c.F+.05) if sg>0 else (c.B-.05,-1.5)
    v,f,_=mesh(E,(lo[0]-.02 if lo[0]>0 else -2*h,lo[1]-.02,za),(hi[0]+.02,hi[1]+.02,zb_),h,lo[0]<=0)
    sf=lambda p:sd2(np.abs(p[:,0]),p[:,1],P)+shrink;l=np.zeros(len(f),int);v,f,l=split(E,v,f,l,sf);f=f[sf(v[f].mean(1))<0]
    # keep the outside sheet only
    n=grad(E,v);n/=np.linalg.norm(n,axis=1,keepdims=True);f=f[(n[f].mean(1)[:,2]*sg)>-.2];u,i=np.unique(f,return_inverse=True);o.add(v[u],n[u],i.reshape(-1,3),lab)
def onskin(c,x,y,sg,dep):
    """z of the skin, dep below the surface"""
    x=np.asarray(x,float);y=np.asarray(y,float);z=np.full(x.shape,c.F+.3 if sg>0 else c.B-.3)
    for _ in range(200): z=z-sg*np.clip((c.d0(x,y,z)+dep)*.7,-.03,.03)
    lim=(c.F if sg>0 else -c.B)-.62;z=sg*np.maximum(sg*z,lim)
    return z
def trim(c,o,b0,h,full):
    fi=full
    # daytime light: a thin guide along the lower edge that hooks up at the outer end
    t=np.linspace(0,1,40 if fi else 16);xs=np.interp(t,[0,.40,.82,1],[.425,.62,.865,.925]);ys=np.interp(t,[0,.40,.82,1],[.616,.598,.642,.725]);k=np.hanning(9 if fi else 5);k/=k.sum();pd=len(k)//2
    ys=np.convolve(np.pad(ys,pd,'edge'),k,'valid');xs=np.convolve(np.pad(xs,pd,'edge'),k,'valid')
    o.add(*sweep(np.stack([xs,ys,onskin(c,xs,ys,1,.016)],1),.010,.012,(0,1,0),2),L['drl'])
    for x,r in c.led:
        y=np.interp(x,[.5,.62,.86],[.622,.626,.672]);z=float(onskin(c,x,y,1,.030))
        o.sdf(lambda X,Y,Z:np.maximum(rbox((X,Y,Z),(x,y,z-.03),(r*1.15,r*.62,.04),.006),-rbox((X,Y,Z),(x,y,z+.02),(r*1.0,r*.48,.025),.004)),(x-r*1.4,y-r,z-.09),(x+r*1.4,y+r,z+.03),.0035 if fi else .008,L['metal'],.7)
        o.sdf(lambda X,Y,Z:np.sqrt((X-x)**2+(Y-y)**2+(Z-z+.012)**2)-r*.44,(x-.03,y-.03,z-.05),(x+.03,y+.03,z+.03),.004 if fi else .008,L['drl'])
    # grille slats that follow the nose, and the bar that splits it
    for y in (np.arange(.262,.40,.0225) if fi else np.arange(.27,.40,.04)):
        xm=.555-(y-.235)*.53;xs=np.linspace(0,xm,14 if fi else 7);lit(o,sweep(np.stack([xs,0*xs+y,onskin(c,xs,0*xs+y,1,.035)],1),.022,.0065,(0,1,0),2),L['gloss'],.55)
    for x in (.70,.755,.81,.865):
        ys=np.linspace(.245,.46,8);lit(o,sweep(np.stack([0*ys+x,ys,onskin(c,0*ys+x,ys,1,.045)],1),.009,.03,(0,0,1),2),L['gloss'],.45)
    # splitter
    xs=np.linspace(0,.875,30 if fi else 12);z=c.Z1(xs,0*xs+.2)+.022-.035*(xs/.875)**4;o.add(*sweep(np.stack([xs,0*xs+.168+.010*(xs/.875)**6,z-.05],1),.12,.014,(0,1,0),2),L['satin'])
    # tail: a light blade across the car that splits in two around the outer ends
    for y0,yo,x0,x1,th in((.789,.828,0,.945,.013),(.789,.760,.56,.915,.011)):
        xs=np.linspace(x0,x1,44 if fi else 16);ys=y0+(yo-y0)*ss(.50,.90,xs)
        o.add(*sweep(np.stack([xs,ys,onskin(c,xs,ys,-1,.012)],1),.008,th,(0,1,0),2),L['tail'])
    xs=np.linspace(.72,.84,6);ys=0*xs+.794;o.add(*sweep(np.stack([xs,ys,onskin(c,xs,ys,-1,.012)],1),.006,.010,(0,1,0),2),L['rev'])
    for x in (.13,.34,.54):
        P=[(x,.300-.10*(zz-c.B-.12),zz) for zz in np.linspace(c.B+.12,c.B+.60,8)];lit(o,sweep(P,.010,.15,(0,1,0),2,taper=np.linspace(1,.5,8)),L['satin'],.6)
    plates(c,o,.617,.315,h,fi);mirrors(c,o,fi);cabin(c,o,fi)
def plates(c,o,yr,yf,h,fi):
    # number plates: rear recessed, front on the grille
    def plate(y,z,sg,tilt):
        vs=[];W=.255;H=.056
        for sx,sy in((0,-1),(1,-1),(1,1),(0,1)): vs.append((sx*W,y+sy*H,z-sg*tilt*sy*H))
        n=np.repeat([[0,tilt,sg]],4,0)/np.hypot(1,tilt);f=np.array([(0,1,2),(0,2,3)]) if sg>0 else np.array([(0,2,1),(0,3,2)]);o.add(np.array(vs),n,f,L['plate'],np.full(4,.93))
        o.sdf(lambda X,Y,Z:rbox((X,Y,Z),(0,y,z-sg*.009-sg*tilt*(Y-y)),(W+.006,H+.006,.0055),.003),(-.01,y-H-.02,z-.03),(W+.02,y+H+.02,z+.03),.004 if fi else .012,L['satin'],.6)
    za,zb_=[float(onskin(c,np.array(0.),np.array(yr+d),-1,.012)) for d in(-.056,.056)];plate(yr,(za+zb_)/2-.004,-1,(zb_-za)/.112);plate(yf,float(onskin(c,np.array(0.),np.array(yf),1,-.006)),1,.03)
def mirrors(c,o,fi):
    z0=c.mz;y0=float(c._belt(z0))+.075;xs=float(c.XG(np.array(y0),np.array(z0)));xm=xs+.175
    def M(X,Y,Z):
        u=(X-xm)/.108;q=Z-(z0+.0)+.10*np.maximum(X-xm,-.05);d=smax(((np.abs(X-xm)/.112)**2.8+(np.abs(Y-y0-.012*(X-xm)/.1)/.060)**2.6+(np.abs(q-.01)/.092)**2.2)**(1/2.5)*.065-.065,(z0-.045-Z-.12*(X-xm)),.010);return d
    lo,hi_=(xm-.13,y0-.09,z0-.08),(xm+.13,y0+.09,z0+.12);h=.006 if fi else .014
    v,f,_=mesh(M,lo,hi_,h,False);n=grad(M,v);n/=np.linalg.norm(n,axis=1,keepdims=True);l=np.zeros(len(f),int);sf=lambda p:p[:,1]-(y0-.028);v,f,l=split(M,v,f,l,sf);n=grad(M,v);n/=np.linalg.norm(n,axis=1,keepdims=True)
    q=v[f].mean(1);l=np.where(q[:,1]<y0-.028,L['gloss'],L['paint']);bk=n[f].mean(1)[:,2]<-.8;l[bk]=L['gloss'];key=f.ravel()*32+np.repeat(l,3);u,i=np.unique(key,return_inverse=True);o.add(v[u//32],n[u//32],i.reshape(-1,3),l)
    a=np.linspace(0,2*np.pi,28,endpoint=False);e=.75;ex=xm+np.sign(np.cos(a))*np.abs(np.cos(a))**e*.094;ey=y0+np.sign(np.sin(a))*np.abs(np.sin(a))**e*.048;ez=z0-.0465-.12*(ex-xm)
    V=np.vstack([np.stack([ex,ey,ez],1),[[xm,y0,z0-.0465]]]);o.add(V,np.repeat([[-.0,0,-1.]],29,0),np.array([(28,(i+1)%28,i) for i in range(28)]),L['mirror'])
    p=np.array([[xs-.01,y0-.070,z0+.0],[xs+.05,y0-.070,z0+.005],[xs+.13,y0-.040,z0+.01]]);t=np.linspace(0,1,8)[:,None];o.add(*sweep((1-t)**2*p[0]+2*t*(1-t)*p[1]+t*t*p[2],.075,.024,(0,1,0),2),L['gloss'])
def cabin(c,o,fi):
    zs=c.seat;xs=.36;dy=c.dy
    def seat(X,Y,Z):
        Y=Y-dy
        th=.30;y=Y-.42;z=Z-zs;zz=z*np.cos(th)+y*np.sin(th);yy=-z*np.sin(th)+y*np.cos(th)
        back=rbox((X-xs,yy-.27,zz+.10+.05*((X-xs)/.2)**2*-1),(0,0,0),(.215,.30,.055),.05);back=smin(back,rbox((X-xs,yy-.27,zz+.05),(0,0,0),(.24,.20,.05),.045)-.0,.04);back=np.maximum(back,-rbox((X-xs,yy-.25,zz-.02),(0,0,0),(.15,.32,.06),.05))
        head=rbox((X-xs,yy-.60,zz+.10),(0,0,0),(.12,.085,.045),.04);base=rbox((X-xs,Y-.42,Z-(zs+.22)),(0,0,0),(.23,.07,.27),.06)
        return smin(smin(back,head,.05),base,.04)
    h=.012 if fi else .03
    o.sdf(seat,(.08,.33,-.95),(.64,1.16+dy,.25),h,L['seat'])
    dash=lambda X,Y,Z:smin(rbox((X,Y-dy,Z),(0,.80,.60),(.66,.07,.20),.07),smin(rbox((X-0,Y,Z),(0,.60,.45),(.13,.22,.30),.05),rbox((X,Y,Z),(0,.44,-.1),(.10,.10,.60),.04),.05),.05)
    o.sdf(dash,(-.02,.33,-.75),(.72,.90+dy,.72),h*1.3,L['inner'])
Coupe.trim=trim
class Hatch(Coupe):
    """traffic: a plain five door hatchback"""
    name='hatch';F=2.05;B=-2.02;zf=1.3;zb=-1.3;r=.345;rc=.345
    Yc=[(2.1,.63),(1.85,.75),(1.5,.845),(1.15,.905),(.9,.945),(.3,.98),(-1.5,1.0),(-2.1,1.0)]
    Ys=[(2.1,.65),(1.85,.775),(1.3,.885),(.8,.925),(0,.945),(-1.3,.985),(-2.1,.99)]
    Xp=[(2.1,.80),(1.8,.87),(1.3,.90),(0,.885),(-1.3,.905),(-1.8,.89),(-2.1,.85)]
    Fy=[(.10,.08),(.22,.02),(.36,.0),(.52,.012),(.66,.05),(.78,.14),(.90,.34)]
    By=[(.10,.18),(.25,.06),(.40,.0),(.55,.0),(.70,.03),(.85,.05),(1.0,.06),(1.1,.07)]
    Yr=[(1.35,.76),(1.05,.905),(.65,1.12),(.28,1.31),(-.05,1.415),(-.5,1.46),(-1.1,1.45),(-1.7,1.40),(-2.1,1.35)]
    Xg=[(1.3,.52),(.95,.68),(.55,.77),(0,.80),(-1,.79),(-1.6,.745),(-2.1,.69)]
    lean=.26;ytop=1.46;belt=[(.9,.95),(0,.962),(-1.4,1.0)];ff=.022;fr=.022;kS=.075;line=(.80,.03);planF=(.24,.16);planB=(.08,.10);cavz=(.80,-1.75)
    scoop=.012;ycowl=.945;hdr=.12;rear=(-1.93,.42);yk=.97;ycab=.80;zcab=-2.1;zhole=1.66;ztail=1.80;mz=.62;seat=-.12;dy=.10;bp=-.22;floor=.165;plate_y=(.60,.36);skirt=.24;sy=lambda s,y:y
    drlp=[[(.52,.672),(.72,.655),(.845,.71)]];tailp=[[(.645,.742),(.645,.850),(.755,.868)],[(.755,.742),(.755,.815)]];led=[(.60,.026),(.74,.026)]
    def polys(s):
        A=s.r+.045;s.A=A;q=s.sy;R=lambda p:rpoly([(a[0],q(a[1]))+tuple(a[2:]) for a in p]);S=R
        s.hole=dict(lamp=(1,.06,.008),grille=(1,.06,.01),intake=(1,.05,.01),tail=(-1,.035,.004),nplate=(-1,.025,.02),diff=(-1,.03,.004))
        s.P=dict(lamp=R([(.48,.665,.02),(.72,.638,.05),(.86,.69,.03),(.875,.79,.04),(.76,.765,.06),(.48,.715,.02)]),
         grille=R([(-.60,.255,.05),(.60,.255,.05),(.52,.475,.05),(-.52,.475,.05)]),intake=R([(.68,.29,.03),(.80,.30,.03),(.80,.41,.03),(.70,.39,.03)]),
         tail=R([(.60,.715,.03),(.90,.715,.03),(.90,.885,.03),(.80,.905,.05),(.60,.885,.03)]),nplate=R([(-.32,.53,.03),(.32,.53,.03),(.30,.67,.03),(-.30,.67,.03)]),
         diff=R([(-.70,.02,0),(.70,.02,0),(.66,.33,.05),(-.66,.33,.05)]),bwin=R([(-.57,1.06,.06),(.57,1.06,.06),(.47,1.345,.08),(-.47,1.345,.08)]),
         side=S([(.86,.985,.03),(-.2,.99,0),(-1.36,1.028,.04),(-1.44,1.08,.04),(-1.24,1.325,.10),(-.6,1.375,.3),(.02,1.335,.3),(.42,1.18,.2)]),
         door=S([(.84,.95,.03),(.84,.6,.2),(.78,.29,.06),(-.23,.29,.03),(-.23,.965,.01),(.3,.955,0)]),door2=S([(-.245,.965,.01),(-.245,.29,.03),(-.80,.29,.08),(-1.02,.62,.25),(-1.10,.995,.03)]),
         fbump=S([(3,.1,0),(s.zf+A+.08,.1,0),(s.zf+A+.03,.52,.02),(s.zf+A+.08,.66,.03),(3,.66,0)]),rbump=S([(-3,.1,0),(s.zb-A-.08,.1,0),(s.zb-A-.03,.50,.02),(s.zb-A-.08,.685,.03),(-3,.685,0)]),
         bonnet=rpoly([(-.74,.95,0),(.74,.95,0),(.74,1.3,.3),(.66,1.72,.2),(.5,1.86,.1),(-.5,1.86,.1),(-.66,1.72,.2),(-.74,1.3,.3)]))
    def gaps(s,S_,T_,side,ntop,full):
        return [(k,S_,side,lambda q:q[:,1]<s._belt(q[:,2])+.02) for k in('door','door2')]+[('bonnet',T_,ntop,lambda q:(q[:,2]>.9)&(q[:,1]>.6)),('fbump',S_,lambda q:(q[:,2]>1.6)&(np.abs(q[:,0])>.5)),('rbump',S_,lambda q:(q[:,2]<-1.55)&(np.abs(q[:,0])>.5))]
    def trim(c,o,b0,h,full):
        ln=lambda P,m=14:np.stack([np.interp(np.linspace(0,1,m),np.linspace(0,1,len(P)),[p[i] for p in P]) for i in(0,1)])
        for P in c.drlp: x,y=ln(P);y=np.array([c.sy(t) for t in y]);o.add(*sweep(np.stack([x,y,onskin(c,x,y,1,.012)],1),.010,.014,(0,1,0),1),L['drl'])
        for x,r in c.led:
            y=float(c.sy(.715));z=float(onskin(c,x,y,1,.03));o.sdf(lambda X,Y,Z:np.sqrt((X-x)**2+(Y-y)**2+((Z-z)*1.6)**2)-r,(x-.05,y-.05,z-.05),(x+.05,y+.05,z+.05),.012,L['drl'])
        for P in c.tailp: x,y=ln(P,8);y=np.array([c.sy(t) for t in y]);o.add(*sweep(np.stack([x,y,onskin(c,x,y,-1,.010)],1),.010,.030,(1,0,0),1),L['tail'])
        for y in np.arange(.29,.46,.045): x=np.linspace(0,.60-(y-.255)*.36,6);Y=0*x+c.sy(y);lit(o,sweep(np.stack([x,Y,onskin(c,x,Y,1,.02)],1),.02,.012,(0,1,0),1),L['gloss'],.6)
        plates(c,o,c.sy(c.plate_y[0]),c.sy(c.plate_y[1]),h,False);mirrors(c,o,False);cabin(c,o,False)
class Suv(Hatch):
    """traffic: the same family, taller, squarer and higher off the ground"""
    name='suv';r=.385;rc=.385;sy=lambda s,y:y*1.10+.055;_U=lambda P:[(z,y*1.10+.055) for z,y in P]
    Yc=_U(Hatch.Yc);Ys=_U(Hatch.Ys);belt=_U(Hatch.belt);Yr=[(1.35,.88),(1.05,1.045),(.70,1.25),(.36,1.46),(.02,1.60),(-.5,1.665),(-1.1,1.665),(-1.7,1.635),(-2.1,1.60)]
    Fy=[(y*1.1+.055,d) for y,d in Hatch.Fy];By=[(y*1.1+.055,d) for y,d in Hatch.By];Xp=[(z,x+.03) for z,x in Hatch.Xp];Xg=[(z,x+.045) for z,x in Hatch.Xg]
    ytop=1.67;ym=.66;ycowl=1.09;dy=.25;ycab=.92;yk=1.12;floor=.235;skirt=.36;rear=(-1.95,.26);line=(.93,.02);lean=.20
    def XG(s,y,z): q=y-1.03;return s._Xg(z)-s.lean*q-.22*q*q

def wheel(fi=True):
    """one wheel, axis x, outside +x, centred on its hub; returns wheel and (static) caliper"""
    r=Coupe.r;o=Out();rr=.270;hw=.142
    def lathe(pr,seg,lab,mod=None):
        P=np.array(pr,float);m=len(P);a=np.arange(seg)/seg*2*np.pi;R=np.repeat(P[:,1:2],seg,1)
        if mod is not None: R=mod(R,np.arange(m),np.arange(seg))
        v=np.stack([np.repeat(P[:,:1],seg,1),R*np.cos(a),R*np.sin(a)],2)
        dt=np.gradient(P,axis=0);nx,ny=dt[:,1],-dt[:,0];l=np.hypot(nx,ny);nx/=-l;ny/=-l
        n=np.stack([np.repeat(nx[:,None],seg,1),ny[:,None]*np.cos(a),ny[:,None]*np.sin(a)],2)
        i=np.arange(m-1)[:,None]*seg;j=np.arange(seg)[None];k=(j+1)%seg
        f=np.concatenate([np.stack([i+j,i+seg+j,i+seg+k],2).reshape(-1,3),np.stack([i+j,i+seg+k,i+k],2).reshape(-1,3)]);V=v.reshape(-1,3);N=n.reshape(-1,3)
        fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]);bad=(fn*N[f].mean(1)).sum(1)<0;f[bad]=f[bad][:,::-1];o.add(V,N,f,lab)
    seg=96 if fi else 28
    gr=lambda x:[(x-.0085,r),(x-.0065,r-.0015),(x-.005,r-.008),(x+.005,r-.008),(x+.0065,r-.0015),(x+.0085,r)] if fi else []
    pr=[(-hw+.012,rr-.004),(-hw-.002,rr+.012),(-hw-.006,rr+.045),(-hw+.001,rr+.080),(-hw+.012,r-.010),(-hw+.030,r-.001)]+gr(-.078)+gr(-.026)+gr(.026)+gr(.078)+[(hw-.030,r-.001),(hw-.012,r-.010),(hw-.001,rr+.080),(hw+.0045,rr+.052),(hw+.0065,rr+.050),(hw+.0065,rr+.046),(hw+.0045,rr+.044),(hw+.003,rr+.020),(hw+.006,rr+.014),(hw+.004,rr+.006),(hw-.008,rr-.004)]
    P=np.array(pr);sh=np.abs(P[:,0])>.088;sh&=P[:,1]>r-.012
    def tread(R,i,j):
        R=R.copy()
        if fi: R[np.ix_(sh,j%4==0)]-=.003
        return R
    lathe(pr,seg,L['tyre'],tread)
    # barrel: machined lip, then a deep dark well
    lathe([(hw+.004,rr-.001),(hw+.006,rr-.005),(hw+.004,rr-.011),(hw-.006,rr-.016)],seg,L['rimb'])
    lathe([(hw-.006,rr-.016),(hw-.03,rr-.026),(.02,rr-.034),(-.06,rr-.034),(-hw+.02,rr-.016)],seg,L['rimd'])
    # face: five split spokes, dished towards the hub
    xf=lambda p:.052+.078*(p/.26)**2.3
    def spokes(x,y,z):
        p=np.sqrt(y*y+z*z)+1e-9;a=np.arctan2(z,y);S=2*np.pi/5;a=np.abs((a+S/2)%S-S/2);u,v=p*np.cos(a),p*np.sin(a)
        A=np.array([.045,.006]);B=np.array([.258,.066]);e=B-A;t=np.clip(((u-A[0])*e[0]+(v-A[1])*e[1])/(e@e),0,1);d=np.hypot(u-A[0]-e[0]*t,v-A[1]-e[1]*t)-(.0185-.0085*t)
        d=smin(d,p-.058,.03);d=smin(d,(rr-.018)-p,.022)
        top=(x-xf(p))/1.15;bot=(xf(p)-.034-.012*(1-p/.26)-x);d=smax(smax(d,top,.012),bot,.01);d=np.maximum(d,p-(rr-.012))
        for k in(0,): d=smax(d,-(np.sqrt((v-.0)**2+(u+.032)**2)-.0065) if False else d*0-1,.001)
        return d
    h=.0042 if fi else .0085
    v,f,_=mesh(spokes,(.0,-rr,-rr),(hw,rr,rr),h,False);l=np.zeros(len(f),int);n=grad(spokes,v);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    if fi:
        nx=lambda q:(q[:,0]-xf(np.hypot(q[:,1],q[:,2])))+.0048
        v,f,l=split(spokes,v,f,l,nx,None)
        n=grad(spokes,v);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);l=np.where(nx(v[f].mean(1))>0,L['rimb'],L['rimd'])
    else: l[:]=L['rimb']
    q=v[f].mean(1);pp=np.hypot(q[:,1],q[:,2]);keep=~((n[f].mean(1)[:,0]<-.5));f=f[keep];l=l[keep]
    key=f.ravel()*32+np.repeat(l,3);u,i=np.unique(key,return_inverse=True);o.add(v[u//32],n[u//32],i.reshape(-1,3),l)
    # cap, bolts, disc
    lathe([(.056,.034),(.061,.032),(.063,.027),(.0635,.012),(.0635,.0001)],28 if fi else 10,L['hub'])
    if fi:
        for k in range(5):
            a=(k+.5)*2*np.pi/5;y,z=.046*np.cos(a),.046*np.sin(a);o.sdf(lambda X,Y,Z:np.maximum(np.hypot(Y-y,Z-z)-.0068,np.abs(X-.050)-.012)-.0015,(.03,y-.012,z-.012),(.07,y+.012,z+.012),.003,L['hub'])
    lathe([(.018,.188),(.020,.186),(.020,.098),(.018,.095)],64 if fi else 20,L['disc']);lathe([(-.012,.188),(.018,.1882)],64 if fi else 20,L['gap']);lathe([(.018,.096),(.036,.090),(.038,.05)],40 if fi else 12,L['satin'])
    if fi:   # drilled: small dark discs a hair proud of the face
        for k in range(48):
            a=k*2*np.pi/48;p=[.113,.140,.167][k%3];cy,cz=p*np.cos(a),p*np.sin(a);t=np.arange(8)/8*2*np.pi;V=np.vstack([np.stack([0*t+.0206,cy+.0042*np.cos(t),cz+.0042*np.sin(t)],1),[[.0206,cy,cz]]]);o.add(V,np.repeat([[1.,0,0]],9,0),np.array([(8,i,(i+1)%8) for i in range(8)]),L['gap'])
    V=np.concatenate(o.v);N=np.concatenate(o.n);F=np.concatenate(o.f);Lb=np.concatenate(o.l)
    # occlusion from the real pieces: how deep between tyre and spokes a point sits
    p=np.hypot(V[:,1],V[:,2]);a=np.ones(len(V));a=np.where(Lb_v(F,Lb,len(V))==L['tyre'],np.where(p<r-.006,.8,1.)*np.where((np.abs(V[:,0])<.12)&(p<r-.005)&(p>r-.02),.35,1.),a)
    ins=(p<rr-.012);dep=np.clip((xf(p)-V[:,0])/.10,0,1);a=np.where(ins,np.maximum(1-.85*dep**.6,.12),a);a=np.where(ins&(V[:,0]<-.03),.08,a)
    w=(V,N,F,Lb,a);o=Out()
    def cal(x,y,z):
        p=np.hypot(y,z);a=np.arctan2(z,y);d=smax(smax(np.abs(p-.172)-.040,(np.abs(a)-.52)*.17,.02),np.abs(x-.004)-.040,.016)
        d=smax(d,-(smax(np.abs(a)-.30,np.abs(p-.176)*6-.12,.05)*.17+0*x+np.maximum(.040-x,0)),.006);return d
    v,f,_=mesh(cal,(-.05,.10,-.13),(.06,.23,.13),.005 if fi else .014,False);n=grad(cal,v);n/=np.linalg.norm(n,axis=1,keepdims=True)
    return w,(v,n,f,np.full(len(f),L['paint']),np.clip(.45+.55*(v[:,0]+.03)/.07,.25,1))
def Lb_v(F,Lb,n):
    r=np.zeros(n,int);r[F.ravel()]=np.repeat(Lb,3);return r
