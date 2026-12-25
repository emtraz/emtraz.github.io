(async function(){
const T=THREE,M=NZ.mat,{m,at,g,ext,lathe,tube,rbox,inst,place,merge,uvw,rock}=E;
E.panel({kicker:"modeling · concept 2 of 3 · v2",title:"desert ruins kit",
 role:"Modular sandstone set for a sun-baked ruined town: fluted columns, a voussoir arch, running-bond masonry walls with a window, worn stairs, painted urns and a striped market awning. Every stone is eroded with noise displacement; sand drifts tie the pieces into the dunes.",
 stats:[["modules","7 + scatter"],["tris each","1k–14k"],["snap","2-stud grid"]],
 parts:[["Fluted columns","10 studs · 20-flute drums, slipped course, broken crown, fallen capital"],["Voussoir arch","12 studs · 9 wedge stones + keystone on coursed piers"],["Masonry wall","13 studs · running bond, stepped collapse, lintel window"],["Worn stairs","5 steps · split slabs, rounded wear, one cracked tread"],["Painted urns","1.5–3 studs · amphora with handles, banding, one broken"],["Rubble + drifts","instanced eroded stones, sand drifts at wall bases"],["Market awning","striped canvas on weathered poles, guy ropes + stakes"]],
 materials:[["#dcb98a","sandstone strata"],["#b48653","weathered stone"],["#e3c493","rippled sand"],["#c06a3d","terracotta"],["#2f8f8a","canvas teal"],["#8a7660","bleached wood"]],
 note:"Real-time preview with a physical sky, HDRI reflections, GTAO, ACES and bloom. Studio build: tiling sandstone SurfaceAppearance plus per-piece grime masks, Atmosphere haze and SunRays for the heatwave example."});

const HD='https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/equirectangular/';
const MOOD={day:{hdr:HD+'quarry_01_1k.hdr',sky:{turbidity:2.5,rayleigh:3},exposure:.6,fog:[0xd6b386,.0042],sun:{dir:[-.55,.42,.5],intensity:4.2,color:0xffd6a0},fill:[0x8fb2ff,.5,[10,8,-12]]},
  night:{hdr:HD+'moonless_golf_1k.hdr',exposure:.85,fog:[0x070b14,.022],sun:{dir:[.35,.8,-.45],intensity:1.4,color:0x9fb6ff},fill:[0xff7a3a,.35,[-12,3,10]]},
  storm:{hdr:HD+'pedestrian_overpass_1k.hdr',exposure:.55,fog:[0x3b4a4f,.026],sun:{dir:[-.3,.9,.2],intensity:.9,color:0xcfe0e6},fill:[0x7fa3a8,.4,[10,6,10]]}}[E.mood||'day'];
const v=await E.init({...MOOD,
  shadowSize:24,aoRadius:1.6,bloom:[.18,.6,1.3],grade:{uVig:.32,uGrain:.03},target:[0,4,0],fov:30,
  views:{hero:{pos:[25,11,35],target:[0,4.2,0]},front:{pos:[0,5,42],target:[0,5,0]},side:{pos:[42,7,4],target:[0,4,0]},close:{pos:[-6,3.2,14],target:[-9.5,1.6,6.5]},plate1:{pos:[7,2.6,21],target:[-2.5,5.2,-6]},plate2:{pos:[-24,3.4,14],target:[4,3.6,-4]}}});

const stone=M('sandstone',{repeat:[1,1],bands:9,light:0xdcb98a,dark:0xb48653}),stone2=M('sandstone',{repeat:[1,1],bands:7,light:0xcfa978,dark:0xa27448,seed:4}),
  sandM=M('sand',{repeat:[30,30],normal:1.2}),drift=M('sand',{repeat:[4,4],seed:2}),
  clayA=M('terracotta',{bands:[[.5,.56,0x3a2416],[.6,.62,0xe8d2a8],[.66,.69,0x3a2416]],repeat:[1,1]}),clayB=M('terracotta',{tint:0xb15c34,bands:[[.42,.47,0x2c1d12],[.72,.76,0x2c1d12]],repeat:[1,1],seed:3}),
  canvas=M('fabric',{tint:0x2f8f8a,stripe:9,stripe2:0xe8dcc0,repeat:[1,1],side:T.DoubleSide,physical:{sheen:.6,sheenRoughness:.7,sheenColor:new T.Color(0xffffff)}}),
  pole=M('wood',{light:0x9c8468,dark:0x5e4a36,repeat:[1,3],rings:10}),rope=M('fabric',{tint:0xb8a27a,repeat:[1,10],weave:40});
const S=(g,s=.22)=>uvw(g,s);

/* terrain: dunes outside, flat in the middle */
const ter=new T.PlaneGeometry(260,260,200,200);ter.rotateX(-Math.PI/2);{const p=ter.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const d=Math.hypot(x,z);
  const k=Math.min(1,Math.max(0,(d-16)/40));p.setY(i,(NZ.fbm3(x*.025,0,z*.025)-.45)*9*k*k+(NZ.fbm3(x*.12,1,z*.12)-.5)*.25)}ter.computeVertexNormals()}
const terM=m(ter,sandM);terM.castShadow=false;v.scene.add(terM);

/* 1 fluted columns */
function drum(r,h,flutes=20,seed=0,broken=0){const geo=new T.CylinderGeometry(r,r,h,96,6);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(z,x);const f=1-.05*Math.pow(.5+.5*Math.cos(a*flutes),2);p.setX(i,x*f);p.setZ(i,z*f);
    if(broken&&y>h/2-.01)p.setY(i,y-NZ.fbm3(x*1.4+seed,0,z*1.4)*broken)}
  geo.computeVertexNormals();rock(geo,.05,1.8,seed,new T.Vector3(0,0,0));return S(geo,.3)}
function column(h,seed,broken){const c=g();const base=[];
  c.add(at(m(S(rock(rbox(3,.6,3,.08,3),.05,2,seed)),stone2),0,.3,0));
  c.add(at(m(S(rock(lathe([[0,0],[1.35,0],[1.4,.12],[1.3,.25],[1.2,.3],[1.24,.42],[1.12,.5],[0,.5]],64),.03,3,seed)),stone),0,.6,0));
  let y=1.1;for(let i=0;i<h;i++){const top=i===h-1;c.add(at(m(drum(1.08-i*.03,1.8,20,seed+i,top?broken:0),i%2?stone:stone2),(i===1?.14:0),y+.9,(i===2?-.1:0),0,i*.4,i===1?.02:0));y+=1.8}
  return c}
const col1=column(4,1,.9),col2=column(2,7,1.3);
v.add(at(col1,-14,0,-3),"1");v.add(at(col2,-9.5,0,-6.5));
const capital=g(at(m(S(rock(lathe([[0,0],[1.05,0],[1.3,.25],[1.55,.55],[1.6,.7],[0,.7]],64),.06,2,3)),stone),0,0,0),at(m(S(rock(rbox(3.4,.6,3.4,.08,3),.07,1.6,5)),stone2),0,1.0,0));
v.add(at(capital,-10.5,.55,1.5,1.35,.3,.12));

/* 2 voussoir arch on coursed piers */
const arch=g(),archG=[[],[]];
[-1,1].forEach(s=>{for(let k=0;k<5;k++){const geo=rock(rbox(1.7,1.45,2.2,.08,3),.06,1.5,k*3+s*11);archG[k%2].push(place(geo,s*3.75+(k%2?.05:-.04),.75+k*1.5,0,0,(k%2)*.03,0))}
  archG[0].push(place(rock(rbox(2.1,.45,2.5,.06,3),.04,2,s),s*3.75,7.7,0))});
const n=9,Ri=3.0,Ro=4.5;for(let i=0;i<n;i++){const a0=Math.PI-(i/n)*Math.PI,a1=Math.PI-((i+1)/n)*Math.PI,gap=.012,key=i===4;const ro=key?Ro+.35:Ro;
  const pts=[];for(let k=0;k<=6;k++){const a=a0-gap-(a0-a1-2*gap)*k/6;pts.push([Math.cos(a)*Ri,Math.sin(a)*Ri])}for(let k=6;k>=0;k--){const a=a0-gap-(a0-a1-2*gap)*k/6;pts.push([Math.cos(a)*ro,Math.sin(a)*ro])}
  const geo=rock(ext(pts,1.9,.08,2,6),.05,1.6,i*5,new T.Vector3(Math.cos((a0+a1)/2)*(Ri+ro)/2,Math.sin((a0+a1)/2)*(Ri+ro)/2,0));archG[i%2].push(place(geo,0,7.92,0))}
arch.add(m(S(merge(archG[0])),stone),m(S(merge(archG[1])),stone2));
v.add(at(arch,-1.5,0,-7.5,0,.12,0),"2");

/* 3 masonry wall: running bond, collapse profile, window */
const wall=g(),wg=[[],[]];const prof=[7,7,7,6,6,5,4,3,2,2,1];let id=0;
for(let c=0;c<7;c++){let x=-6.5+(c%2?.7:0);while(x<6.5){const L=Math.min(6.5-x,1.4+NZ.fbm3(x,c,3)*1.6);const col=Math.floor((x+6.5)/13*prof.length);
  const win=(c===2||c===3)&&x>-.6&&x<1.8;
  if(c<prof[Math.min(prof.length-1,col)]&&!win&&L>.3){wg[id++%2].push(place(rock(rbox(L-.06,.96,1.6,.07,3),.05,1.7,id*1.7),x+L/2,.5+c,0,0,(NZ.noise3(x,c,1)-.5)*.04,0))}x+=L}}
wg[0].push(place(rock(rbox(3.4,.55,1.7,.06,3),.04,2,9),.6,4.3,0));
wall.add(m(S(merge(wg[0])),stone),m(S(merge(wg[1])),stone2));
const dr=new T.SphereGeometry(1,32,16,0,Math.PI*2,0,Math.PI/2);rock(dr,.08,1.2,2,new T.Vector3());
wall.add(at(m(dr,drift),-3,0,1.0,0,0,0,[4.2,1.3,1.5]),at(m(dr.clone(),drift),3.8,0,-1,0,.4,0,[3,.9,1.4]));
v.add(at(wall,10.5,0,-5,0,-.5,0),"3");

/* 4 worn stairs */
const st=g(),sg=[[],[]];for(let i=0;i<5;i++){const w=7-i*.3;const parts=i===2?3:2;for(let k=0;k<parts;k++){const pw=w/parts;sg[(i+k)%2].push(place(rock(rbox(pw-.08,.7,1.5,.14,3),.07,1.6,i*7+k),-w/2+pw*(k+.5),.35+i*.7,-i*1.4,i===2&&k===1?.08:0,0,i===2&&k===1?.05:0))}
  sg[0].push(place(rock(rbox(w,.7*i+.01,1.5,.05,2),.03,1,i),0,(.7*i)/2,-i*1.4))}
st.add(m(S(merge(sg[0])),stone2),m(S(merge(sg[1])),stone));
v.add(at(st,9,0,6.5,0,-.7,0),"4");

/* 5 urns */
const amph=(s,mat,phi=Math.PI*2)=>{const u=g();u.add(m(lathe([[0,0],[.32,0],[.36,.08],[.3,.18],[.55,.5],[.92,1.2],[1.0,1.7],[.86,2.25],[.52,2.6],[.36,2.75],[.34,3.1],[.44,3.2],[.4,3.3],[.28,3.25],[.27,2.8],[.3,2.6]].map(([x,y])=>[x*s,y*s]),64,0,phi),mat));
  if(phi>6){[-1,1].forEach(k=>u.add(at(m(new T.TorusGeometry(.32*s,.075*s,12,24,Math.PI*1.2),mat),k*.62*s,2.75*s,0,0,k>0?0:Math.PI,-Math.PI*.1*k)))}return u};
const urns=g(at(amph(1,clayA),0,0,0,0,.6),at(amph(.62,clayB),1.9,0,.9,0,2),at(amph(.75,clayA,Math.PI*1.35),-1.5,.35,1.2,1.45,.4,.2));
urns.add(inst(new T.IcosahedronGeometry(.25,0),clayB,[[-2.4,.08,2.2,.5,1,0,[1,.25,.8]],[-2.1,.06,2.7,1,.3,.2,[.7,.2,.6]],[-.9,.06,2.4,0,2,0,[.8,.2,.5]]]));
v.add(at(urns,-9.5,0,6.5),"5");

/* 6 rubble + drifts */
const rk=rock(new T.IcosahedronGeometry(1,3),.18,1.3,5,new T.Vector3());S(rk,.35);const rx=[];
for(let i=0;i<46;i++){const a=NZ.noise3(i,.5,2)*Math.PI*4,r=4+NZ.noise3(i,3,1)*20;const s=.25+NZ.noise3(i,9,4)*.9;rx.push([Math.cos(a)*r,s*.35,Math.sin(a)*r,i,i*.7,i*.3,[s*1.3,s*.8,s]])}
v.add(inst(rk,stone2,rx));
const blk=[];for(let i=0;i<10;i++){blk.push(place(rock(rbox(1.6,.9,1.3,.1,3),.07,1.6,i*13),2+i*.9-NZ.noise3(i,2,2)*3,.4,3+NZ.noise3(i,7,1)*4,0,i*.8,(i%3)*.08))}
v.add(m(S(merge(blk)),stone),"6");

/* 7 market awning */
const aw=g();const P=[[-3.2,-2.4,5.4],[3.2,-2.4,5.4],[-3.2,2.4,4.2],[3.2,2.4,4.2]];
P.forEach(([x,z,h])=>{aw.add(at(m(rock(new T.CylinderGeometry(.12,.15,h,10,6),.015,6,x+z),pole),x,h/2,z));aw.add(at(m(new T.TorusGeometry(.15,.04,8,16),rope),x,h-.3,z,Math.PI/2))});
const cl=new T.PlaneGeometry(7.2,5.6,48,36);{const p=cl.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const u=x/3.6,w=y/2.8;
  const sag=(1-u*u)*.45+(1-w*w)*.25;const fold=Math.sin(x*3.2)*.06*(1-w*w)+NZ.fbm3(x*.8,y*.8,0)*.12;p.setZ(i,-sag-fold)}cl.computeVertexNormals()}
aw.add(at(m(cl,canvas),0,4.85,0,-Math.PI/2+.21,0,0));
const valance=new T.PlaneGeometry(7.2,.6,40,4);{const p=valance.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*4)*.06);if(p.getY(i)<0)p.setY(i,p.getY(i)-(Math.cos(x*4.36)>0?.0:.15))}valance.computeVertexNormals()}
aw.add(at(m(valance,canvas),0,3.95,2.55,.05));
[[-3.2,-2.4,5.2,-5.2,-4.8],[3.2,-2.4,5.2,5.2,-4.8]].forEach(([x,z,h,sx,sz])=>{aw.add(m(tube([[x,h,z],[(x+sx)/2,h*.42,(z+sz)/2],[sx,.15,sz]],.03,24,6),rope));aw.add(at(m(new T.ConeGeometry(.09,.6,8),pole),sx,.1,sz,Math.PI))});
v.add(at(aw,17,0,3,0,-.9,0),"7");

})();
