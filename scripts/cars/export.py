import sys,struct,subprocess,numpy as np
from car import *
G=[['paint'],['gloss','satin','gap','metal','inner','seat','liner'],['glass'],['lens'],['redlens'],['drl'],['tail'],['rev'],['plate'],['mirror']]
G[1]+=['tyre','rimd','rimb','hub','disc','cal']
def simplify(V,N,F,Lb,a,tris,err,nw=.25,tmp='/tmp/simp'):
    # one vertex per material already; make labels per vertex
    key=F.ravel()*32+np.repeat(Lb,3);u,i=np.unique(key,return_inverse=True);V,N,a,vl=V[u//32],N[u//32],a[u//32],u%32;F=i.reshape(-1,3)
    ar=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);F=F[ar>1e-12]
    open(tmp+'.in','wb').write(struct.pack('<II',len(V),F.size)+V.astype('<f4').tobytes()+np.concatenate([N,a[:,None]],1).astype('<f4').tobytes()+F.astype('<u4').tobytes())
    print(subprocess.run(['node','simp.mjs',tmp+'.in',tmp+'.out',str(tris),str(err),str(nw)],capture_output=True,text=True).stdout.strip(),flush=True)
    F=np.frombuffer(open(tmp+'.out','rb').read()[4:],'<u4').reshape(-1,3).astype(int)
    return V,N,a,vl,F
def oct_(n):
    n=n/np.abs(n).sum(1,keepdims=True);x,y,z=n.T;s=lambda t:np.where(t>=0,1,-1);m=z<0;ox=np.where(m,(1-np.abs(y))*s(x),x);oy=np.where(m,(1-np.abs(x))*s(y),y);return np.stack([ox,oy],1)
def pack(models,path):
    """header json + binary. each part: u16 pos*3, i16 oct*2, u8 ao, u8 material, u16 indices"""
    head=[];blob=b''
    for name,(V,N,a,vl,F) in models.items():
        lo=V.min(0);sc=(V.max(0)-lo).max()/65535;parts=[]
        for gi,g in enumerate(G):
            ids=[L[x] for x in g];m=np.isin(vl[F[:,0]],ids)
            if not m.any(): continue
            Fg=F[m];_,first=np.unique(Fg.ravel(),return_index=True);order=Fg.ravel()[np.sort(first)];mp=np.full(len(V),-1);mp[order]=np.arange(len(order));fi=mp[Fg]
            assert len(order)<65536,(name,g,len(order))
            q=np.round((V[order]-lo)/sc).astype('<u2');on=np.round(oct_(N[order])*32767).astype('<i2');au=np.clip(np.round(a[order]*255),0,255).astype('u1');mu=vl[order].astype('u1')
            parts.append([g[0],len(order),fi.size,len(blob)]);bb=q.tobytes()+on.tobytes()+fi.astype('<u2').tobytes()+au.tobytes()+(mu.tobytes() if g[0]=='gloss' else b'');blob+=bb+b'\0'*(-len(bb)%4)
        head.append(dict(n=name.split('!')[0],**({'w':1} if '!' in name else {}),o=[round(float(t),5) for t in lo],s=float(sc),p=parts))
    import json;j=json.dumps(head,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(path,'wb').write(struct.pack('<I',len(j))+j+blob);import gzip;print(path,len(j)+len(blob),'gz',len(gzip.compress(j+blob)),{m['n']:{p[0]:p[2]//3 for p in m['p']} for m in head})

def join(a,b): return tuple(np.concatenate([a[i],b[i]]) for i in range(4))+(np.concatenate([a[4],b[4]+len(a[0])]),)
