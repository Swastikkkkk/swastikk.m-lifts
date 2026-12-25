/* four clumps of meadow grass, blade by blade, seen from the side. R brightness, G mask, B how dry */
window.grassAtlas=async()=>{let sd=9;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,W=768,H=512,out=document.createElement('canvas');out.width=W;out.height=H;const X=out.getContext('2d');X.fillStyle='rgb(110,0,128)';X.fillRect(0,0,W,H);
 const K=[{n:210,h:[.16,.46],sp:.44,dry:.30,seed:6,w:.0042},{n:170,h:[.30,.64],sp:.38,dry:.85,seed:22,w:.0034},{n:190,h:[.08,.28],sp:.46,dry:.60,seed:2,w:.0040},{n:130,h:[.22,.60],sp:.42,dry:.55,seed:34,w:.0036}];
 for(let c=0;c<4;c++){const k=K[c],P=[],C=[],I=[];
  const strip=(x,z,h,az,ln,w,dry,b0,b1)=>{const n=7,o=P.length/3,cx=Math.cos(az),sz=Math.sin(az),tw=r()*3.14;for(let i=0;i<=n;i++){const t=i/n,y=h*(t-.30*ln*t*t*t),d=h*ln*.75*t*t,ww=w*(1-Math.pow(t,2.2))*.5+.0004,a=tw+t*1.1;
    const px=x+cx*d,pz=z+sz*d,ox=Math.cos(a)*ww,s=(b0+(b1-b0)*t);P.push(px-ox,y,pz,px+ox,y,pz);const dr=Math.min(1,dry+Math.max(0,t-.62)*1.1);C.push(s*.86,1,dr,s*1.08,1,dr);if(i<n){const q=o+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}};
  for(let i=0;i<k.n;i++){const a=r()*6.283,q=Math.sqrt(r())*k.sp,x=Math.cos(a)*q,z=Math.sin(a)*q*.6,e=1-(q/k.sp)**1.5*.72,h=(k.h[0]+(k.h[1]-k.h[0])*r())*e,dry=Math.max(0,Math.min(1,k.dry+(r()-.5)*.75)),fr=.62+.38*(z/.4*.5+.5);
    strip(x,z,h,a+(r()-.5)*2.2,.25+r()*1.15,k.w*(.8+.7*r()),dry,.20*fr,(.62+.38*r())*fr)}
  for(let i=0;i<k.seed;i++){const x=(r()-.5)*k.sp*1.7,z=(r()-.5)*.3,h=Math.min(.66,k.h[1]*(.85+.4*r())),az=r()*6.283,ln=.15+.35*r();strip(x,z,h,az,ln,.0022,.95,.3,.8);
    for(let j=0;j<16;j++){const t=.80+.20*j/16,y=h*(t-.30*ln*t*t*t),d=h*ln*.75*t*t;const o=P.length/3,L=.0085*(1.3-j/20),s2=j%2?1:-1,x0=x+Math.cos(az)*d,z0=z+Math.sin(az)*d,br=.5+.35*r();P.push(x0,y,z0,x0+s2*L*.55,y+L*.55,z0,x0+s2*L*.32,y+L*1.35,z0);for(let q=0;q<3;q++)C.push(br,1,1);I.push(o,o+1,o+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
  const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute vec3 color;varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c.r,1.,c.b,1.);}'})),S=new T.Scene();S.add(m);
  const cam=new T.OrthographicCamera(-.52,.52,.6933,0,-5,5),ss=4,w=W/2,h=H/2;R.setClearColor(new T.Color(0x6e0080),1);R.setSize(w*ss,h*ss,false);R.outputColorSpace=T.LinearSRGBColorSpace;R.setClearColor(new T.Color().setRGB(.43,0,.5,T.LinearSRGBColorSpace),1);R.clear();R.render(S,cam);X.imageSmoothingQuality='high';X.drawImage(R.domElement,(c%2)*w,(c>>1)*h,w,h)}
 return out.toDataURL('image/png')};
