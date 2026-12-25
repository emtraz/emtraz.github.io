/* Procedural PBR texture generator.
   Each material type builds a tileable height field, then derives albedo, a Sobel normal map,
   roughness and metalness from it. Results are cached by key. */
(function(){
const THREE = window.THREE;
const N = window.NZ = {};

/* ---------- tileable value noise / fbm / worley ---------- */
function hash(x,y,s){let h=(x*374761393+y*668265263+s*982451653)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295}
function vnoise(x,y,p,s){ // periodic with period p
  const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
  const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const m=(a)=>((a%p)+p)%p;
  const a=hash(m(xi),m(yi),s),b=hash(m(xi+1),m(yi),s),c=hash(m(xi),m(yi+1),s),d=hash(m(xi+1),m(yi+1),s);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
N.fbm=(x,y,p,oct=5,s=1)=>{let f=0,amp=.5,fr=1,norm=0;for(let i=0;i<oct;i++){f+=amp*vnoise(x*fr,y*fr,p*fr,s+i*17);norm+=amp;amp*=.5;fr*=2}return f/norm};
N.worley=(x,y,p,s=3)=>{const xi=Math.floor(x),yi=Math.floor(y);let d1=9,d2=9;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=xi+i,cy=yi+j;const mx=((cx%p)+p)%p,my=((cy%p)+p)%p;
    const px=cx+hash(mx,my,s),py=cy+hash(mx,my,s+9);const d=Math.hypot(px-x,py-y);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
  return [d1,d2]};
/* 3D value noise for vertex displacement (non-periodic) */
function h3(x,y,z){let h=(x*374761393+y*668265263+z*1442695041)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295}
N.noise3=(x,y,z)=>{const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi;
  const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);const L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(h3(xi,yi,zi),h3(xi+1,yi,zi),u),L(h3(xi,yi+1,zi),h3(xi+1,yi+1,zi),u),v),
           L(L(h3(xi,yi,zi+1),h3(xi+1,yi,zi+1),u),L(h3(xi,yi+1,zi+1),h3(xi+1,yi+1,zi+1),u),v),w)};
N.fbm3=(x,y,z,o=4)=>{let f=0,a=.5,fr=1,n=0;for(let i=0;i<o;i++){f+=a*N.noise3(x*fr,y*fr,z*fr);n+=a;a*=.5;fr*=2.03}return f/n};

const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const mix=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const hexRGB=(h)=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const lerp3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];

/* ---------- material recipes: (u,v in 0..1) -> {h, c:[r,g,b], r, m} ---------- */
const R = {
  steel(u,v,o){ // brushed steel along U, fine scratches, edge-worn darker patches
    if(o.dir==="v"){const t=u;u=v;v=t}const br=N.fbm(u*2,v*90,2*1,3,o.seed)*.6+N.fbm(u*6,v*220,6,2,o.seed+4)*.4;
    let sc=0;for(let k=0;k<2;k++){const a=N.fbm(u*2+k*.31,v*2,2,2,o.seed+k*11);const line=1-Math.abs(Math.sin((u*3+v*.4+a*2+k*.37)*Math.PI*2));sc=Math.max(sc,sstep(.995,1,line)*sstep(.55,.7,N.fbm(u*4,v*4,4,2,o.seed+k)))}
    const grime=sstep(.45,.75,N.fbm(u*4,v*4,4,5,o.seed+30));
    const base=hexRGB(o.tint||0xa9b2bd);const c=lerp3(base.map(x=>x*(.93+br*.1)),[.22,.2,.18],grime*.4);
    return {h:br*.12-sc*.5,c,r:clamp(.24+br*.1+grime*.28-sc*.1),m:1};
  },
  iron(u,v,o){ // forged/blackened iron, pitting + light rust
    const f=N.fbm(u*6,v*6,6,5,o.seed);const pit=N.worley(u*24,v*24,24,o.seed);const p=sstep(.0,.25,pit[0]);
    const rust=sstep(.62,.8,N.fbm(u*5,v*5,5,5,o.seed+7));
    const c=lerp3(hexRGB(o.tint||0x3a3a3c).map(x=>x*(.8+f*.4)),[.38,.2,.1],rust*.7);
    return {h:f*.5+p*.4,c,r:clamp(.5+f*.2+rust*.3),m:1-rust*.8};
  },
  brass(u,v,o){
    const f=N.fbm(u*8,v*8,8,4,o.seed);const g=sstep(.5,.8,N.fbm(u*3,v*3,3,5,o.seed+2));
    const c=lerp3(hexRGB(o.tint||0xd2a64e).map(x=>x*(.9+f*.2)),[.25,.2,.1],g*.55);
    return {h:f*.3,c,r:clamp(.28+f*.15+g*.35),m:1-g*.3};
  },
  wood(u,v,o){ // grain runs along V (dir:"u" for along U)
    if(o.dir==="u"){const t=u;u=v;v=t}
    const w=N.fbm(u*3,v*.6,3,4,o.seed)*6;const ring=.5+.5*Math.sin((u*(o.rings||22)+w)*Math.PI*2);
    const fine=N.fbm(u*60,v*4,60,3,o.seed+5);const knot=sstep(.8,.95,N.fbm(u*4,v*2,4,4,o.seed+8));
    const t=clamp(ring*.28+fine*.42+knot*.35+N.fbm(u*2,v*.5,2,3,o.seed+2)*.2);
    const c=lerp3(hexRGB(o.light||0xa8743f),hexRGB(o.dark||0x5a3519),t);
    return {h:ring*.35+fine*.4,c,r:clamp((o.rough||.62)+fine*.18-ring*.06),m:0};
  },
  planks(u,v,o){ // floorboards: boards along U
    const n=o.boards||6;const bi=Math.floor(v*n);const bv=v*n-bi;const off=hash(bi,0,o.seed)*3;
    const seam=sstep(.0,.04,bv)*sstep(1,.96,bv);const endSeam=sstep(0,.006,Math.abs(((u+off)%1)-.5));
    const r=R.wood(((u*.5+off)%1),bv*.2+bi*.13,{...o,seed:o.seed+bi});
    const tone=.88+hash(bi,1,o.seed)*.22;
    return {h:r.h*.5+seam*endSeam*.6,c:r.c.map(x=>x*tone*(.55+.45*seam*endSeam)),r:r.r,m:0};
  },
  leather(u,v,o){
    const w=N.worley(u*40,v*40,40,o.seed);const pore=sstep(.0,.35,w[0]);const f=N.fbm(u*5,v*5,5,4,o.seed+1);
    const c=hexRGB(o.tint||0x4a2c1c).map(x=>x*(.75+f*.45+pore*.1));
    return {h:pore*.5+f*.3,c,r:clamp(.55+f*.2-pore*.1),m:0};
  },
  wrap(u,v,o){ // diagonal wrapped strap (cylinder UVs: u around, v along)
    const k=o.turns||10;const s=(u+v*k)%1;const ridge=Math.sin(s*Math.PI);const edge=sstep(.0,.08,s)*sstep(1,.92,s);
    const l=R.leather(u,v,o);
    return {h:ridge*.8+l.h*.2,c:l.c.map(x=>x*(.55+.45*edge)),r:l.r,m:0};
  },
  fabric(u,v,o){ // plain weave + slubs
    const f=o.weave||160;const wa=Math.sin(u*f*Math.PI*2),wb=Math.sin(v*f*Math.PI*2);
    const over=(Math.floor(u*f)+Math.floor(v*f))%2?wa:wb;const slub=N.fbm(u*12,v*80,12,3,o.seed);
    let c=hexRGB(o.tint||0x9b2f2a);if(o.stripe){const st=Math.floor(v*o.stripe)%2;if(st)c=hexRGB(o.stripe2||0xefe3c8)}
    const fade=N.fbm(u*3,v*3,3,4,o.seed+3);
    c=c.map(x=>x*(.82+over*.08+slub*.15+fade*.1));
    return {h:over*.5+slub*.3,c,r:clamp(.82+slub*.1),m:0};
  },
  velvet(u,v,o){ // plush upholstery: soft pile with directional nap variation
    const nap=N.fbm(u*6,v*6,6,5,o.seed);const pile=N.fbm(u*220,v*220,220,2,o.seed+1);
    let c=hexRGB(o.tint||0x7fd3b8).map(x=>x*(.82+nap*.3+pile*.06));let dh=0;
    if(o.dots){const row=Math.floor(v*o.dots*1.6);const dx=((u*o.dots+(row%2)*.5)%1)-.5,dy=((v*o.dots*1.6)%1)-.5;const d=Math.hypot(dx,dy*1.2);if(d<.09){c=hexRGB(o.dotc||0xfff1c4);dh=.3}}
    return {h:pile*.4+nap*.2+dh,c,r:clamp(.78+pile*.12-dh*.3),m:0};
  },
  knit(u,v,o){ // chunky knit blanket / rug
    const f=o.f||28;const x=u*f,y=v*f*1.6;const row=Math.floor(y);const cx=(x+(row%2)*.5)%1,cy=y-row;
    const vv=1-Math.min(1,Math.abs(cx-.5)*2+Math.abs(cy-.5)*.6);const c=hexRGB(o.tint||0xfff3e0).map(t=>t*(.75+vv*.3));
    return {h:vv,c,r:.9,m:0};
  },
  sandstone(u,v,o){ // horizontal strata, pitting, erosion
    const war=N.fbm(u*2,v*2,2,4,o.seed)*.15;const strata=N.fbm(1.5,(v+war)*14,1,1,o.seed)*.5+.5*Math.sin((v+war)*o.bands*Math.PI*2);
    const pit=N.worley(u*48,v*48,48,o.seed+2);const p=(1-sstep(0,.12,pit[0]))*sstep(.55,.7,N.fbm(u*5,v*5,5,3,o.seed+6));const f=N.fbm(u*8,v*8,8,5,o.seed+4);const ero=N.fbm(u*3,v*3,3,5,o.seed+8);
    const dirt=sstep(.55,.85,1-v+N.fbm(u*6,v*2,6,3,o.seed+5)*.4);
    let c=lerp3(hexRGB(o.light||0xdcb98a),hexRGB(o.dark||0xb48653),clamp(strata*.28+f*.4+ero*.45-.12));c=lerp3(c,[.45,.33,.22],dirt*.3);c=c.map(x=>x*(1-p*.25));
    return {h:f*.5+ero*.5-p*.25+strata*.25,c,r:clamp(.86+f*.1),m:0};
  },
  slate(u,v,o){ // dark stone floor tiles
    const n=o.tiles||4;const tx=u*n,ty=v*n;const gx=tx%1,gy=ty%1;const ti=Math.floor(tx),tj=Math.floor(ty);
    const grout=sstep(0,.012,Math.min(gx,1-gx,gy,1-gy));const f=N.fbm(u*10,v*10,10,5,o.seed+ti*3+tj*7);
    const tone=.85+hash(ti,tj,o.seed)*.3;const c=hexRGB(o.tint||0x3b3e44).map(x=>x*tone*(.75+f*.4)*(.55+.45*grout));
    return {h:grout*.7+f*.3,c,r:clamp(.55+f*.25+(1-grout)*.3),m:0};
  },
  sand(u,v,o){
    const w=N.fbm(u*3,v*3,3,4,o.seed)*2;const rip=.5+.5*Math.sin((v*14+w*2)*Math.PI*2);const g=N.fbm(u*200,v*200,200,2,o.seed+3);
    const c=hexRGB(o.tint||0xe3c493).map(x=>x*(.88+rip*.08+g*.1));
    return {h:rip*.6+g*.4,c,r:.95,m:0};
  },
  terracotta(u,v,o){
    const f=N.fbm(u*8,v*8,8,5,o.seed);let c=hexRGB(o.tint||0xc06a3d).map(x=>x*(.85+f*.25));
    if(o.bands){for(const [a,b,col] of o.bands)if(v>a&&v<b){const wob=N.fbm(u*20,v*20,20,3,o.seed)*.01;if(v>a+wob&&v<b-wob)c=hexRGB(col).map(x=>x*(.9+f*.15))}}
    const chip=sstep(.7,.8,N.fbm(u*10,v*10,10,4,o.seed+9));c=lerp3(c,hexRGB(0xd89a74),chip*.6);
    return {h:f*.5-chip*.3,c,r:clamp(.78+f*.1),m:0};
  },
  paint(u,v,o){ // chipped paint over wood
    const w=R.wood(u,v,{...o,light:0x8a5a33,dark:0x4a2a14});const mask=N.fbm(u*7,v*7,7,5,o.seed+12);const paint=sstep(.24,.28,mask);
    const c=lerp3(w.c,hexRGB(o.tint||0x9e2b25).map(x=>x*(.9+mask*.2)),paint);
    return {h:w.h*.3+paint*.35,c,r:mix(w.r,.6,paint),m:0};
  },
  plaster(u,v,o){ // wallpaper / painted plaster with soft pattern
    const f=N.fbm(u*10,v*10,10,5,o.seed);let c=hexRGB(o.tint||0xf2d6dc).map(x=>x*(.94+f*.08));
    if(o.pattern){const px=(u*8)%1-.5,py=(v*8)%1-.5;const d=Math.hypot(px,py);if(d<.08)c=c.map(x=>x*.93)}
    return {h:f*.3,c,r:.85,m:0};
  },
  rug(u,v,o){const r=Math.hypot(u-.5,v-.5)*2;const ring=Math.floor(r*(o.rings||7));const cols=o.cols||[0xffb9cd,0xfff3e0,0xffd0de,0xffe08a,0xfff3e0,0xff9fb6,0xffd0de];
    const k=R.knit(u*3%1,v*3%1,{f:40,tint:cols[Math.min(cols.length-1,ring)]});const wob=N.fbm(u*6,v*6,6,3,o.seed)*.1;return {h:k.h,c:k.c.map(x=>x*(.92+wob)),r:.95,m:0}},
  ceramic(u,v,o){const f=N.fbm(u*4,v*4,4,3,o.seed);return {h:f*.05,c:hexRGB(o.tint||0xfff6e8).map(x=>x*(.96+f*.04)),r:.18+f*.06,m:0}},
  skin(u,v,o){const f=N.fbm(u*6,v*6,6,4,o.seed);return {h:f*.2,c:hexRGB(o.tint||0x2a3550).map(x=>x*(.9+f*.15)),r:.62,m:0}},
};

/* ---------- bake ---------- */
const cache={};
N.bake=(type,o={})=>{
  const key=type+JSON.stringify(o);if(cache[key])return cache[key];
  const S=o.size||512;o.seed=o.seed||1;
  const H=new Float32Array(S*S),C=new Uint8ClampedArray(S*S*4),RM=new Uint8ClampedArray(S*S*4);
  const fn=R[type];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const r=fn(x/S,y/S,o);const i=y*S+x;H[i]=r.h;
    C[i*4]=r.c[0]*255;C[i*4+1]=r.c[1]*255;C[i*4+2]=r.c[2]*255;C[i*4+3]=255;
    RM[i*4]=255;RM[i*4+1]=r.r*255;RM[i*4+2]=r.m*255;RM[i*4+3]=255;} // three: roughness=G, metalness=B
  const NM=new Uint8ClampedArray(S*S*4);const k=(o.normal||2.5);
  const at=(x,y)=>H[((y+S)%S)*S+((x+S)%S)];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const dx=(at(x+1,y-1)+2*at(x+1,y)+at(x+1,y+1))-(at(x-1,y-1)+2*at(x-1,y)+at(x-1,y+1));
    const dy=(at(x-1,y+1)+2*at(x,y+1)+at(x+1,y+1))-(at(x-1,y-1)+2*at(x,y-1)+at(x+1,y-1));
    let nx=-dx*k,ny=dy*k,nz=1;const l=Math.hypot(nx,ny,nz);const i=(y*S+x)*4;
    NM[i]=(nx/l*.5+.5)*255;NM[i+1]=(ny/l*.5+.5)*255;NM[i+2]=(nz/l*.5+.5)*255;NM[i+3]=255}
  const tex=(arr,srgb)=>{const t=new THREE.DataTexture(arr,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;
    if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  return cache[key]={map:tex(C,true),normalMap:tex(NM),roughnessMap:tex(RM),metalnessMap:tex(RM)};
};

/* material factory: N.mat('steel',{tint, repeat:[x,y], normal, physical:{...}}) */
const mcache={};
N.mat=(type,o={})=>{const key=type+JSON.stringify(o);if(mcache[key])return mcache[key];
  const {repeat=[1,1],physical,emissive,emissiveIntensity,normalScale=1,side,...bo}=o;const t=N.bake(type,bo);
  const set=(tx)=>{const c=tx.clone();c.repeat.set(repeat[0],repeat[1]);c.needsUpdate=true;return c};
  const P={map:set(t.map),normalMap:set(t.normalMap),roughnessMap:set(t.roughnessMap),metalnessMap:set(t.metalnessMap),
    roughness:1,metalness:1,normalScale:new THREE.Vector2(normalScale,normalScale),envMapIntensity:1};
  if(side)P.side=side;if(emissive!==undefined){P.emissive=new THREE.Color(emissive);P.emissiveIntensity=emissiveIntensity||1}
  const m=physical?new THREE.MeshPhysicalMaterial({...P,...physical}):new THREE.MeshStandardMaterial(P);
  return mcache[key]=m};
})();
