"""Keep only some of the models in a cars.bin:  python slim.py in.bin out.bin wheelL,hatch,suv
The player's car now comes from scripts/car-concept, so the coupe and its wheels are not shipped any more."""
import json,struct,sys
src,dst,names=sys.argv[1:4];b=open(src,'rb').read();n=struct.unpack('<I',b[:4])[0];head=json.loads(b[4:4+n]);B=4+n
out=[];data=b''
for m in head:
    if m['n'] not in names.split(','):continue
    for p in m['p']:
        g,nv,ni,off=p;size=nv*6+nv*4+ni*2+nv+(nv if g=='gloss' else 0);p[3]=len(data);data+=b[B+off:B+off+size];data+=b'\0'*(-len(data)%4)
    out.append(m)
h=json.dumps(out,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(dst,'wb').write(struct.pack('<I',len(h))+h+data);print(len(h)+4+len(data))
