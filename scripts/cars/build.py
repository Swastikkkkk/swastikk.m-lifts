import sys,time,pickle,os;from export import *
# dev.py what grid tris
t=time.time();what=sys.argv[1].split(',');h=float(sys.argv[2]);n=int(sys.argv[3]);W='/home/user/swarm/g-work/';C=W+'cache-%s.pkl'
ORD=['wheel!','cal!','wheelL!','calL!','coupe','coupeL','hatch','suv']
def sv(k,m): pickle.dump(m,open(C%k,'wb'))
for w in what:
    if w=='wheel': a,b=wheel();sv('wheel!',simplify(*a,12500,.0009));sv('cal!',simplify(*b,900,.0005));a,b=wheel(False);sv('wheelL!',simplify(*a,1500,.006,.10));sv('calL!',simplify(*b,150,.003))
    if w=='coupe': m=build(Coupe(),h);tmp='/tmp/simpc';sv('coupe',join(simplify(*m[0],n,.0008,tmp=tmp),simplify(*m[1],n//4,.0012,.12,tmp=tmp)));sv('coupeL',join(simplify(*m[0],7000,.006,tmp=tmp),simplify(*m[1],2500,.006,.12,tmp=tmp)))
    if w in('hatch','suv'): m=build(dict(hatch=Hatch,suv=Suv)[w](),h,False);sv(w,join(simplify(*m[0],6500,.005,tmp='/tmp/simp'+w),simplify(*m[1],2200,.006,.12,tmp='/tmp/simp'+w)))
if what[0]=='pack' or len(what)>1 or what[0]=='wheel': pack({k:pickle.load(open(C%k,'rb')) for k in ORD if os.path.exists(C%k)},W+'car.bin')
print(time.time()-t)
