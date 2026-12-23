# Apprend les poids de presencesDepuis() et mesure la justesse en laissant chaque morceau de côté à son tour.
import json,re,sys,numpy as np
L=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/presences.json')); X=np.array([l['v'] for l in L]); Y=np.array([l['y'] for l in L]); G=np.array([l['id'] for l in L])
def fit(X,y,lam=.02,n=3000):
    m=X.mean(0); s=X.std(0)+1e-6; Z=(X-m)/s; w=np.zeros(Z.shape[1]); b=0.; p1=y.mean(); c=np.where(y>0,.5/p1,.5/(1-p1))
    for i in range(n):
        p=1/(1+np.exp(-(Z@w+b))); g=(p-y)*c; w-=.3*(Z.T@g/len(y)+lam*w); b-=.3*g.mean()
    return m,s,w,b
P=[]
for r,nom in enumerate(['batterie','basse','accords','melodie']):
    y=Y[:,r]; ok=np.zeros(len(y))
    for g in set(G):
        t=G!=g; m,s,w,b=fit(X[t],y[t]); ok[~t]=((((X[~t]-m)/s)@w+b)>0)==(y[~t]>0)
    print(nom,'justesse sur un morceau jamais vu : %.0f %%'%(100*ok.mean())); m,s,w,b=fit(X,y); P.append(dict(m=m.round(4).tolist(),s=s.round(4).tolist(),w=w.round(3).tolist(),b=round(float(b),3)))
if '--ecrire' in sys.argv:
    f='src/son/analyse.js'; t=open(f).read(); t=re.sub(r'JSON\.parse\(`.*?`\)',lambda _:'JSON.parse(`'+json.dumps(P,separators=(',',':'))+'`)',t); open(f,'w').write(t); print('poids écrits')
