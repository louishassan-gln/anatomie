# écrit js/crane.js et (essai) lisse.b64
import numpy as np,base64,struct,sys
def couper(V,F,N,c,iso,su):
    V=list(V);N=list(N);su=list(su);out0=[];out1=[];mem={}
    def m(a,b):
        k=(min(a,b),max(a,b))
        if k not in mem:
            t=(iso-c[a])/(c[b]-c[a]); mem[k]=len(V); V.append(V[a]*(1-t)+V[b]*t); n=N[a]*(1-t)+N[b]*t; N.append(n/(np.linalg.norm(n)+1e-9)); su.append(su[a]*(1-t)+su[b]*t)
        return mem[k]
    for t in F:
        h=[c[i]>iso for i in t]; s=sum(h)
        if s==0: out0.append(t); continue
        if s==3: out1.append(t); continue
        k=[i for i in range(3) if h[i]==(s==1)][0]; a,b,d=t[k],t[(k+1)%3],t[(k+2)%3]; p,q=m(a,b),m(a,d); (out1 if s==1 else out0).append([a,p,q]); o=(out0 if s==1 else out1); o.append([p,b,d]); o.append([p,d,q])
    return np.array(V),np.array(N),np.array(su),np.array(out0),np.array(out1)
def paquet(f,iso):
    d=np.load(f); V,F,N,c=d['V'],d['F'].astype(int),d['N'],d['c'].copy(); su=d['s'] if 's' in d else -np.ones(len(d['V']))
    # seuls les orbites et le nez deviennent noirs : devant, entre les pommettes
    if iso:
        x=np.abs(V[:,0]); y=V[:,1]; zz=np.clip((V[:,2]-(-.012+.060*np.clip((x-.030)/.016,0,1)))/.006,0,1)
        orb=1-((x-.0305)/.0235)**2-((y-1.598-(.0305-x)*.12)/.0225)**2; dem=np.clip((1.592-y)/.038,0,1); nez=1-(x/(.0035+.0125*dem+1e-9))**2; nez=np.where((y>1.5545)&(y<1.594),nez,-1)
        c=np.clip(c/.0062,0,1.5)*zz*np.clip(np.maximum(orb*4+.2,nez*4+.3),0,1)
        geo=np.clip((.064-(x-.012)*.85-V[:,2])/.004,0,1)*np.clip(orb*4,0,1); geo=np.maximum(geo,np.clip((.073-V[:,2])/.003,0,1)*np.clip(nez*4+.3,0,1)); c=np.maximum(c,geo*zz*1.4)
        from scipy.sparse import coo_matrix
        E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(V),)*2).tocsr(); A=((A+A.T)>0).astype(float); w=np.asarray(A.sum(1)).ravel()
        for _ in range(3): c=.4*c+.6*(A@c)/w
        V,N,su,A0,A1=couper(V,F,N,c,iso,su)
    else: A0,A1=F,np.zeros((0,3),int)
    P=[];T=[];base=0
    for k,A in enumerate((A0,A1)):
        if not len(A): continue
        u,inv=np.unique(A,return_inverse=True); T.append(inv.reshape(-1,3)+base); base+=len(u); P.append((V[u],N[u],np.full(len(u),14 if k else 2),su[u]))
    V=np.concatenate([p[0] for p in P]);N=np.concatenate([p[1] for p in P]);C=np.concatenate([p[2] for p in P]);SU=np.concatenate([p[3] for p in P]); T=np.concatenate(T); print(f,len(V),len(T),len(A1))
    b=struct.pack('<II',len(V),len(T))+np.round((V-[-.1,1.45,-.14])/.3*65535).astype('<u2').tobytes()+np.round(N*127).astype('i1').tobytes()+C.astype('u1').tobytes()+np.round(SU*100+127).astype('u1').tobytes(); b+=b'\0'*(len(b)%2); return base64.b64encode(b+T.astype('<u2').tobytes()).decode()
open('crane.b64','w').write(paquet('crane.npz',.55)); open('lisse.b64','w').write(paquet('lisse.npz',0))
