# Crâne d'Atlas : enveloppe pleine du crâne BodyParts3D (CC BY 4.0), lissée, pour le corps dessiné. Écrit js/crane.js
import sys; sys.path.insert(0,'/home/claude/t/lum')
from mod import *
from scipy import ndimage as nd
from skimage import measure
import fast_simplification as fs, re, base64
M,D,I,P=detail()
no=re.compile('Cartilage|Disque|Vert|Atlas|Axis|hyo|Vomer|Ethmo|Cornet|palatin|lacrymal')
T=[];Td=[]
for e in M['els']:
    if e['r0']==0 and e['c']==4 and not no.search(e.get('fr') or e['n']): (Td if re.search('ncisive|molaire|anine',e['fr']) else T).append(P[tri(M,I,e)])
T=np.concatenate(T);Td=np.concatenate(Td);print(len(T),len(Td))
h=.0007; al=np.concatenate([T,Td]).reshape(-1,3); lo=al.min(0)-.02; n=np.ceil((al.max(0)+.02-lo)/h).astype(int); print(n)
def vox(T):
    G=np.zeros(n,bool); L=np.linalg.norm(T-np.roll(T,1,1),axis=2).max(1); K=np.ceil(L/h*1.2).astype(int)
    for k in np.unique(K):
        Q=T[K==k]
        for i in range(k+1):
            for j in range(k+1-i):
                q=Q[:,0]*(1-(i+j)/k)+Q[:,1]*(i/k)+Q[:,2]*(j/k); v=np.round((q-lo)/h).astype(int); G[v[:,0],v[:,1],v[:,2]]=1
    return G
G=vox(T); GD=vox(Td)
X,Y,Z=np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij',sparse=True)
# bouchon de la boîte crânienne : bloque le trou occipital et les petits trous
b=((X/.055)**2+((Y-1.642)/.056)**2+((Z+.026)/.078)**2)<1; b|=((X/.020)**2+((Y-1.585)/.035)**2+((Z+.035)/.026)**2)<1
b|=(np.abs(X)<.016)&(np.abs(Y-1.605)<.03)&(Z<.035)&(Z>-.02)
G|=b
G=nd.binary_closing(G|b,iterations=2)|nd.binary_closing(GD,iterations=1); ext=nd.label(~G)[0]; ext=ext==ext[0,0,0]; S=~ext; print('plein',S.sum()*h**3*1e6,'cm3')
F=nd.gaussian_filter(S.astype(np.float32),1.15)
# profondeur des creux : distance à la surface d'une enveloppe fermée (rayon 13 mm)
s2=S[::2,::2,::2]; r=int(.030/(2*h)); s2=np.pad(s2,r+2); d=nd.distance_transform_edt(~s2); dil=d<=r; d2=nd.distance_transform_edt(dil); clos=d2>r; prof=(nd.distance_transform_edt(clos)*2*h)[r+2:-r-2,r+2:-r-2,r+2:-r-2]; print(prof.max())

def maille(F,cible,sg):
    V,Fa,_,_=measure.marching_cubes(F,.5); V2,F2=fs.simplify(V.astype(np.float32),Fa.astype(np.int32),target_count=cible,agg=7)
    for k in range(12):
        if len(F2)<=cible*1.05: break
        V2,F2=fs.simplify(V2,F2.astype(np.int32),target_count=cible,agg=7+k%3)
    V2=V2.astype(float); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    E=np.concatenate([F2[:,[0,1]],F2[:,[1,2]],F2[:,[2,0]]]); lab=connected_components(coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(V2),)*2),directed=False)[1]; bi=np.bincount(lab); ok=bi[lab]>400; F2=F2[ok[F2[:,0]]]; u,inv=np.unique(F2,return_inverse=True); V2=V2[u]; F2=inv.reshape(-1,3)
    Fs=nd.gaussian_filter(F,sg); g=[nd.map_coordinates(nd.sobel(Fs,axis=a),V2.T,order=1) for a in range(3)]; N=-np.stack(g,1); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    t=V2[F2]; nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
    if np.mean((nn*N[F2[:,0]]).sum(1)>0)<.5: F2=F2[:,::-1]
    print(len(V2),len(F2)); return V2,F2,N
V2,F2,N=maille(F,int(sys.argv[1]),1.2); c=nd.map_coordinates(prof,V2.T/2,order=1); W=lo+V2*h
from scipy.spatial import cKDTree
# sutures : côté pariétal (+) ou voisins (-), distance signée le long de l'os
def nu(re_): return np.concatenate([P[e['v'][0]:e['v'][0]+e['v'][1]] for e in M['els'] if e['r0']==0 and re.search(re_,e.get('fr') or '')])
dp=cKDTree(nu('pari')).query(W)[0]; da=cKDTree(nu('Os frontal|temporal|occipital|Sph')).query(W)[0]; sut=np.clip((da-dp)/.010,-1,1); sut[np.minimum(da,dp)>.012]=-1
# caractère : on s'écarte de la forme moyenne (arcade, pommette, tempe, mâchoire), puis la voûte est réduite
A=coo_matrix((np.ones(len(F2)*3),(np.r_[F2[:,0],F2[:,1],F2[:,2]],np.r_[F2[:,1],F2[:,2],F2[:,0]])),shape=(len(W),)*2).tocsr() if False else None
from scipy.sparse import coo_matrix
E=np.concatenate([F2[:,[0,1]],F2[:,[1,2]],F2[:,[2,0]]]); A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(W),)*2).tocsr(); A=((A+A.T)>0).astype(float); w=np.asarray(A.sum(1)).ravel()[:,None]
S1=W.copy()
for _ in range(60): S1=.4*S1+.6*(A@S1)/w
S0=W.copy()
for _ in range(3): S0=.5*S0+.5*(A@S0)/w
d=S0-S1; ln=np.linalg.norm(d,axis=1)[:,None]; d*=np.minimum(1,.006/(ln+1e-9)); dents=np.clip((W[:,2]-.055)/.01,0,1)*np.clip(1-np.abs(W[:,1]-1.533)/.022,0,1)
W=W+d*(.62*(1-dents))[:,None]
v=np.clip((W[:,1]-1.598)/.05,0,1); v=v*v*(3-2*v); ar=np.clip((.050-W[:,2])/.05,0,1)
W[:,1]=1.598+(W[:,1]-1.598)*np.where(W[:,1]>1.598,.925,1); W[:,0]*=1-.065*v; W[:,2]=.045+(W[:,2]-.045)*(1-.055*ar*np.clip((W[:,1]-1.56)/.05,0,1))
# mâchoire un peu plus large et carrée
m=np.clip((1.556-W[:,1])/.03,0,1)*np.clip((.060-W[:,2])/.03,0,1); W[:,0]*=1+.07*m
t=W[F2]; nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); N=np.zeros_like(W); [np.add.at(N,F2[:,k],nn) for k in range(3)]; N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
va=np.clip((W[:,1]-1.625)/.03,0,1)[:,None]; N1=N.copy()
for _ in range(2): N1=N1+.7*(A@N1)/w; N1/=np.linalg.norm(N1,axis=1)[:,None]+1e-12
N2=N1.copy()
for _ in range(14): N2=N2+(A@N2)/w; N2/=np.linalg.norm(N2,axis=1)[:,None]+1e-12
N=N1*(1-va)+N2*va; N/=np.linalg.norm(N,axis=1)[:,None]
np.savez('/home/claude/t/lum/crane.npz',V=W,F=F2,N=N,c=c,s=sut); print(W.min(0),W.max(0))
# tête lisse : l'enveloppe fermée, très adoucie
s4=S[::3,::3,::3]; h3=3*h; r=int(.030/h3); s4=np.pad(s4,r+4); d=nd.distance_transform_edt(~s4); dil=d<=r; cl=nd.distance_transform_edt(dil)>r; L=nd.gaussian_filter(cl.astype(np.float32),2.6)
V3,F3,N3=maille(L,7000,1.5); np.savez('/home/claude/t/lum/lisse.npz',V=lo+(V3-r-4)*h3,F=F3,N=N3,c=np.zeros(len(V3)))
