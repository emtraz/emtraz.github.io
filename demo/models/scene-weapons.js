(async function(){
const T=THREE,M=NZ.mat,{m,at,g,ext,lathe,tube,helix,rbox,inst,place,merge,uvw}=E;
E.panel({kicker:"modeling · concept 1 of 3 · v2",title:"stylised weapon pack",
 role:"Five weapons on a display rack. Beveled forged edges, fullers, leather-wrapped grips with cord binding, riveted langets and a painted plank shield. The axe and twin seaxes are the props for the Vinland combat showcase.",
 stats:[["pieces","5 + rack"],["tris each","2k–9k"],["maps","albedo · normal · rough · metal"]],
 parts:[["Bruiser greatsword","6.2 studs · lenticular blade, fuller, curved quillons, wheel pommel, corded grip"],["Bearded war axe","4.8 studs · forged bearded head, iron eye + langets, red cloth binding"],["Twin seaxes","1.9 studs · broken-back blades, brass wire grips, on a draped crate"],["Leaf spear","7.6 studs · midrib leaf head, ringed socket, horsehair tassel"],["Round shield","3.2 studs · painted planks, riveted iron rim, domed boss"]],
 materials:[["#a9b2bd","brushed steel"],["#3a3a3c","blackened iron"],["#d2a64e","aged brass"],["#a8743f","oak"],["#4a2c1c","wrapped leather"],["#9e2b25","chipped paint"],["#8e2a24","wool cloth"]],
 note:"Real-time preview: PBR materials with procedural normal/roughness/metalness maps, HDRI image-based lighting, GTAO contact shadows, ACES tone mapping, bloom, TAA and camera motion blur. In Studio these become SurfaceAppearance maps under Future lighting."});

const v=await E.init({hdr:'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/equirectangular/royal_esplanade_1k.hdr',
  exposure:.95,fog:[0x0b0f18,.018],sun:{dir:[-.55,.9,.65],intensity:3.2,color:0xffe3c4},fill:[0x7fa8ff,.9,[8,6,-10]],shadowSize:14,aoRadius:.9,
  bloom:[.22,.5,.95],target:[0,2.4,0],
  views:{hero:{pos:[15,7.8,27],target:[-.4,2.4,0]},front:{pos:[-.5,3.4,25],target:[-.5,2.6,0]},side:{pos:[22,4,3],target:[0,2.4,0]},close:{pos:[-2.4,3.4,11.8],target:[-5.1,3.0,0]}}});

const steel=M('steel',{repeat:[.6,.6],normalScale:.4,dir:'v',tint:0x8f98a3}),fuller=M('steel',{tint:0x6a727c,repeat:[.6,.6],dir:'v'}),iron=M('iron',{repeat:[1.5,1.5]}),
  brass=M('brass',{repeat:[2,2]}),oak=M('wood',{repeat:[1,3]}),ash=M('wood',{light:0xc79a64,dark:0x8a5d33,repeat:[1,4],rings:30}),
  walnut=M('wood',{light:0x6e4528,dark:0x3a2212,repeat:[1,1],rings:14}),leather=M('leather',{repeat:[2,2]}),
  wrapG=M('wrap',{turns:9,repeat:[1,1],tint:0x3d2416,normal:4}),cord=M('leather',{tint:0x2a1a10,repeat:[4,1]}),
  wool=M('fabric',{tint:0x7e221d,repeat:[3,3],physical:{sheen:1,sheenRoughness:.5,sheenColor:new T.Color(0xff8c7a)}}),
  velvet=M('velvet',{tint:0x3b1418,repeat:[2,2],physical:{sheen:1,sheenRoughness:.35,sheenColor:new T.Color(0xc0505a)}}),
  paintR=M('paint',{tint:0x9e2b25,repeat:[.7,.7]}),paintC=M('paint',{tint:0xd9c7a0,repeat:[.7,.7],seed:5}),
  floorM=M('slate',{tiles:2,repeat:[10,10],tint:0x221f1d}),daisM=M('slate',{tiles:2,repeat:[1,1],tint:0x26282d,seed:3});

/* stage */
const floor=m(new T.PlaneGeometry(120,120),floorM);floor.rotation.x=-Math.PI/2;floor.castShadow=false;v.scene.add(floor);
v.scene.add(at(m(uvw(rbox(21,.5,6.5,.12,3),.18),daisM),0,.25,0));

/* rack */
const rackG=[],railG=[];const post=(x)=>{rackG.push(place(rbox(.34,3.1,.34,.06,3),x,2.05,-.75));railG.push(place(rbox(.5,.22,1.7,.06,3),x,.61,-.5))};const walnutU=M('wood',{light:0x6e4528,dark:0x3a2212,repeat:[1,1],rings:14,dir:'u'});
[-6.5,0,6.5].forEach(post);railG.push(place(rbox(13.6,.26,.34,.06,3),0,3.25,-.75),place(rbox(13.6,.22,.3,.06,3),0,.85,-.75));
v.add(m(uvw(merge(rackG),.35),walnut));v.add(m(uvw(merge(railG),.3),walnutU));
const brk=[];[-6.5,0,6.5].forEach(x=>{brk.push(place(new T.BoxGeometry(.38,.36,.04),x,3.25,-.56),place(new T.BoxGeometry(.38,.3,.04),x,.85,-.58))});v.add(m(merge(brk),iron));
v.add(inst(new T.SphereGeometry(.035,8,6),iron,[-6.5,0,6.5].flatMap(x=>[[x-.12,3.33,-.54],[x+.12,3.33,-.54],[x-.12,3.17,-.54],[x+.12,3.17,-.54]])));

/* 1 greatsword */
const sw=g();
/* lofted blade: diamond section, polished edge bevels, fuller that fades out, distal + profile taper */
const edgeSteel=M('steel',{tint:0xd3d9df,repeat:[.6,.6],dir:'v',normalScale:.25});
function blade(L){const N=90,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  const W=y=>{const u=y/L;if(y<.32)return .155;const base=.235-(.235-.15)*sm(.08,.82,u);return u<.82?base:base*Math.sqrt(Math.max(0,(1-u)/.18))},
        Tk=y=>.05-.028*(y/L),D=y=>.017*sm(.09,.16,y/L)*(1-sm(.55,.66,y/L));
  const ring=y=>{const w=W(y),t=Tk(y),d=D(y),fw=Math.min(.065,w*.4),bv=w*.5;
    return [[w,0],[bv,t],[fw+.012,t],[fw*.55,t-d*.75],[0,t-d],[-fw*.55,t-d*.75],[-fw-.012,t],[-bv,t],[-w,0],[-bv,-t],[-fw-.012,-t],[-fw*.55,-t+d*.75],[0,-t+d],[fw*.55,-t+d*.75],[fw+.012,-t],[bv,-t]]};
  const rings=[];for(let i=0;i<=N;i++){const y=L*Math.pow(i/N,.92);rings.push({y,p:ring(y)})}
  const strip=(idx)=>{const pos=[],uv=[],ind=[];rings.forEach((r,i)=>idx.forEach((k,j)=>{const q=r.p[k%16];pos.push(q[0],r.y,q[1]);uv.push(j/(idx.length-1)*.3,r.y/L*2)}));
    const n=idx.length;for(let i=0;i<N;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;ind.push(a,c,b,b,c,d)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ind);geo.computeVertexNormals();return geo};
  const edges=merge([strip([15,16]),strip([0,1]),strip([7,8]),strip([8,9])]);
  const flats=merge([strip([1,2]),strip([2,3,4,5,6]),strip([6,7]),strip([9,10]),strip([10,11,12,13,14]),strip([14,15])]);
  return g(m(edges,edgeSteel),m(flats,steel))}
sw.add(blade(4.45));
/* forged crossguard: tapered bar, slight droop toward the blade, flared octagonal terminals, central langets */
const gs=new T.Shape();const gp=[[0,-.13],[.55,-.1],[.95,-.05],[1.06,0],[1.08,.09],[1.0,.14],[.92,.1],[.55,.06],[.16,.08],[.1,.16],[0,.17]];
gs.moveTo(-gp[gp.length-1][0],gp[gp.length-1][1]);for(let i=gp.length-1;i>=0;i--)gs.lineTo(-gp[i][0],gp[i][1]);for(const [x,y] of gp)gs.lineTo(x,y);
const guardG=new T.ExtrudeGeometry(gs,{depth:.15,bevelEnabled:true,bevelThickness:.025,bevelSize:.022,bevelSegments:3,curveSegments:2});guardG.translate(0,0,-.075);
const guardM=M('steel',{tint:0x41454c,repeat:[.5,.5],normalScale:.15,dir:'v'});sw.add(at(m(uvw(guardG,.6),guardM),0,-.04,0));
[-1,1].forEach(s=>sw.add(at(m(ext([[-.09,0],[.09,0],[0,.3]],.012,.01,1),guardM),0,.1,s*.06)));
/* grip: leather over three risers, brass ferrules */
const gr=[[0,0],[.118,0]];for(let i=0;i<=24;i++){const t=i/24,y=-1.22*t;const swell=.118+.018*Math.sin(Math.PI*t);const riser=[.25,.5,.75].reduce((a,c)=>a+.012*Math.exp(-Math.pow((t-c)/.035,2)),0);gr.push([swell+riser,y])}gr.push([0,-1.22]);
sw.add(at(m(lathe(gr,36),M('leather',{tint:0x3a2216,repeat:[2,3]})),0,-.2,0));
[-.2,-1.42].forEach(y=>sw.add(at(m(lathe([[0,-.05],[.135,-.05],[.145,0],[.135,.05],[0,.05]],32),brass),0,y,0)));
/* faceted scent-stopper pommel + peen block */
sw.add(at(m(lathe([[0,0],[.12,0],[.22,-.1],[.24,-.24],[.18,-.4],[.08,-.46],[0,-.46]],8),guardM),0,-1.47,0,0,Math.PI/8,0));
sw.add(at(m(rbox(.11,.09,.11,.02,2),guardM),0,-1.96,0));
v.add(at(sw,-5.0,2.5,.25,-.3,.18,.05),"1");

/* 2 bearded axe */
const ax=g();
ax.add(m(lathe([[0,0],[.12,0],[.135,.06],[.125,.3],[.13,2.4],[.145,4.4],[.15,4.8],[0,4.8]],28),oak));
ax.add(at(m(lathe([[0,-.02],[.16,-.02],[.17,.08],[.15,.16],[0,.16]],24),iron),0,0,0));
const headS=[[-.18,.42],[.2,.48],[.62,.72],[1.12,.98],[1.33,.66],[1.43,.05],[1.38,-.58],[1.2,-1.08],[.96,-.98],[.62,-.6],[.3,-.3],[-.18,-.3]];
ax.add(at(m(ext(headS,.05,.045,4),steel),0,4.15,0));
ax.add(at(m(ext([[1.28,.7],[1.36,.66],[1.46,.05],[1.41,-.58],[1.24,-1.04],[1.17,-.98],[1.33,-.58],[1.37,.05]],.06,.04,3),M('steel',{tint:0xd8dde3,repeat:[.6,.6]})),0,4.15,0));
ax.add(at(m(rbox(.48,.9,.38,.1,4),iron),0,4.2,0));[-1,1].forEach(s=>ax.add(at(m(ext([[-.18,.4],[.2,.46],[.6,.69],[1.0,.86],[1.08,.4],[1.12,-.2],[1.02,-.78],[.9,-.85],[.6,-.55],[.3,-.28],[-.18,-.28]],.004,.01,1),iron),0,4.15,s*.078)));
[-1,1].forEach(s=>{ax.add(at(m(rbox(.1,1.0,.05,.02,2),iron),0,3.35,s*.15));});
ax.add(inst(new T.SphereGeometry(.03,8,6),brass,[3.0,3.3,3.6].flatMap(y=>[[0,y,.18],[0,y,-.18]])));
ax.add(at(m(lathe([[0,0],[.15,0],[.16,1.3],[0,1.3]],28),wrapG),0,.35,0));
ax.add(at(m(helix(.15,.42,6,.032,160),wool),0,2.7,0));
ax.add(at(m(new T.TorusGeometry(.15,.035,8,24),wool),0,2.69,0,Math.PI/2));
v.add(at(ax,-1.7,.5,.3,-.33,-.25,0),"2");

/* 3 twin seaxes on a draped crate */
const crate=g();const cg=[];
for(let i=0;i<3;i++){cg.push(place(rbox(2,.34,.1,.03,2),0,.2+i*.36,.68),place(rbox(2,.34,.1,.03,2),0,.2+i*.36,-.68),place(rbox(.1,.34,1.3,.03,2),.98,.2+i*.36,0),place(rbox(.1,.34,1.3,.03,2),-.98,.2+i*.36,0))}
cg.push(place(rbox(2,.08,1.4,.03,2),0,1.06,0));crate.add(m(uvw(merge(cg),.45),walnutU));
const cb=[];[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>{cb.push(place(new T.BoxGeometry(.05,1.08,.22),a*1.01,.55,b*.62),place(new T.BoxGeometry(.22,1.08,.05),a*.9,.55,b*.71))});crate.add(m(merge(cb),iron));
const drape=new T.PlaneGeometry(2.6,1.9,60,44);drape.rotateX(-Math.PI/2);{const p=drape.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const ox=Math.max(0,Math.abs(x)-1.02),oz=Math.max(0,Math.abs(z)-.72);
  let y=1.11-(ox+oz)*1.15+NZ.fbm3(x*1.4,0,z*1.4)*.025;if(ox>0||oz>0)y+=Math.sin((ox>0?z:x)*9)*.03;p.setXYZ(i,x*(1-ox*.25)+Math.sign(x)*ox*.0,y,z)}drape.computeVertexNormals()}
const dm=m(drape,velvet);dm.material=velvet.clone();dm.material.side=T.DoubleSide;crate.add(dm);
const seax=()=>{const s=g();s.add(m(ext([[-.1,0],[.13,0],[.16,.5],[.17,1.0],[.1,1.3],[-.02,1.48],[-.07,1.25],[-.11,.55]],.025,.028,3),steel));
  s.add(at(m(ext([[-.07,.12],[-.03,.12],[-.03,1.1],[-.06,1.2]],.002,.005,1),fuller),0,0,.055));
  s.add(at(m(rbox(.46,.1,.16,.04,3),brass),0,-.03,0));s.add(at(m(lathe([[0,0],[.07,0],[.08,-.3],[.072,-.55],[0,-.55]],20),walnut),0,-.08,0));
  s.add(at(m(helix(.078,.42,14,.009,300),brass),0,-.58,0));s.add(at(m(lathe([[0,0],[.09,0],[.1,-.08],[.06,-.14],[0,-.14]],20),brass),0,-.63,0));return s};
crate.add(at(seax(),-.25,1.2,0,-Math.PI/2,0,.5),at(seax(),.3,1.24,.05,-Math.PI/2,0,-.62));
v.add(at(crate,1.9,.5,1.6,0,-.35,0),"3");

/* 4 leaf spear */
const sp=g();
sp.add(m(lathe([[0,0],[.1,0],[.105,3],[.11,6.6],[0,6.6]],24),ash));
sp.add(at(m(lathe([[0,-.35],[.06,-.35],[.1,-.1],[.11,.05],[0,.05]],20),iron),0,0,0));
sp.add(at(m(lathe([[0,0],[.15,0],[.16,.08],[.13,.12],[.135,.2],[.12,.5],[.085,.7],[0,.72]],28),iron),0,6.5,0));
sp.add(at(m(ext([[0,0],[.22,.35],[.27,.75],[.18,1.25],[0,1.65],[-.18,1.25],[-.27,.75],[-.22,.35]],.02,.03,3),steel),0,7.1,0));
sp.add(at(m(ext([[0,.05],[.05,.6],[0,1.55],[-.05,.6]],.07,.015,2),steel),0,7.1,0));
sp.add(at(m(helix(.13,.32,5,.02,140),cord),0,6.2,0));
const tx=[];for(let i=0;i<22;i++){const a=i/22*Math.PI*2;tx.push([Math.cos(a)*.13,6.05,Math.sin(a)*.13,Math.sin(a)*.18,a,-Math.cos(a)*.18,[1,1+(i%3)*.12,1]])}
sp.add(inst(new T.CylinderGeometry(.03,.012,.9,5).translate(0,-.45,0),wool,tx));
sp.add(at(m(new T.SphereGeometry(.15,16,12),wool),0,6.12,0,0,0,0,[1,.6,1]));
v.add(at(sp,4.5,.5,.4,-.27,0,-.03),"4");

/* 5 round shield */
const sh=g();const R=1.5;
const plankW=[.46,.5,.52,.52,.5,.46];let x0=-R;plankW.forEach((w,i)=>{const x1=Math.min(R,x0+w+.0001),pts=[];
  for(let k=0;k<=8;k++){const x=x0+(x1-x0)*k/8;pts.push([x,Math.sqrt(Math.max(0,R*R-x*x))])}for(let k=8;k>=0;k--){const x=x0+(x1-x0)*k/8;pts.push([x,-Math.sqrt(Math.max(0,R*R-x*x))])}
  sh.add(at(m(ext(pts.map(([a,b])=>[a*.995,b*.995]),.08,.012,2),(i===2||i===3)?paintC:paintR),0,0,(i%2)*.006));x0=x1});
sh.add(at(m(lathe([[1.46,-.1],[1.57,-.1],[1.6,-.03],[1.6,.03],[1.57,.1],[1.46,.1]],96),iron),0,0,0,Math.PI/2));
sh.add(at(m(lathe([[0,.36],[.18,.35],[.31,.27],[.39,.14],[.42,.04],[.58,.03],[.6,0],[0,0]],48),iron),0,0,.05,Math.PI/2));
const rv=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;rv.push([Math.cos(a)*1.4,Math.sin(a)*1.4,.075,0,0,0,[1,1,.55]])}for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;rv.push([Math.cos(a)*.5,Math.sin(a)*.5,.09,0,0,0,[1,1,.55]])}
sh.add(inst(new T.SphereGeometry(.045,10,8),brass,rv));
v.add(at(sh,7.9,2.08,.4,-.3,-.45,0),"5");

const ic=(o,lab,rz,ry=0)=>{const c=o.clone();c.position.set(60,0,0);c.rotation.set(0,ry,rz);v.add(c,lab)};
ic(sw,'x1',-.78);ic(ax,'x2',-.62);ic(seax(),'x3',-.72);ic(sp,'x4',-.8);ic(sh,'x5',0,.3);
})();
