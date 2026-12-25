(async function(){
const T=THREE,M=NZ.mat,{m,at,g,ext,lathe,tube,rbox,inst,place,merge,uvw,pillow}=E;
E.panel({kicker:"modeling · concept 3 of 3 · v2",title:"cozy room furniture set",
 role:"Plush pastel furniture in the Dress My Room style: pillowed cushions with piping and tufting buttons, a channel-tufted headboard, a pleated glowing lamp, a knit rug with fringe. Colours are shared with the cozy UI kit so the catalog renders match the room.",
 stats:[["pieces","8 + room shell"],["tris each","3k–20k"],["recolour","fabric + wood slots"]],
 parts:[["Cloud sofa","7 studs · pillowed seat + back cushions, rolled arms, piping, buttons"],["Strawberry armchair","3.5 studs · tub back, seed-dot velvet, tapered legs"],["Sky nap bed","7 × 9 studs · channel-tufted headboard, draped duvet, folded knit throw"],["Butter floor lamp","6.5 studs · pleated shade, emissive bulb + warm point light"],["Book nook shelf","5 studs · open shelving, 40 instanced books, trailing plant"],["Round knit rug","7 studs · concentric knit rings, instanced fringe"],["Potted monstera","3 studs · bent leaf blades, terracotta pot"],["Mushroom side table","2.5 studs · gilled cap, spots, mug"]],
 materials:[["#7fd3b8","mint velvet"],["#ff9fb6","strawberry velvet"],["#9fd4ff","sky velvet"],["#ffe08a","butter linen"],["#c98f62","oak"],["#fff3e0","cream knit"],["#d2a64e","brass"]],
 note:"Real-time preview: indoor IBL (RoomEnvironment), window sun with soft shadows, warm lamp bounce, GTAO, ACES, bloom on the bulb. Studio build: velvet and knit SurfaceAppearance maps, PointLight in the lamp, Future lighting."});

const v=await E.init({exposure:.5,fog:[0x2a1f2a,.004],sun:{dir:[.45,.85,.75],intensity:2.8,color:0xffe6c8},shadowSize:14,aoRadius:1.1,
  bloom:[.45,.5,1.8],grade:{uVig:.3},target:[0,2,0],fov:32,
  views:{hero:{pos:[17,12.5,22],target:[-1.2,2,-1.5]},front:{pos:[0,7.5,25],target:[0,2.6,-1.5]},side:{pos:[21,6.5,0],target:[0,2.4,-1.5]},close:{pos:[9.5,4.6,4.8],target:[3.6,1.8,-4.6]},plate:{pos:[13,8.5,17],target:[-1,2.8,-2]}}});
v.scene.background=new T.Color(0x1d1722);

const mint=M('velvet',{tint:0x7fd3b8,repeat:[2,2],physical:{sheen:1,sheenRoughness:.4,sheenColor:new T.Color(0xd8fff2)}}),
  mintD=M('velvet',{tint:0x5cb99a,repeat:[2,2],seed:2,physical:{sheen:1,sheenRoughness:.4,sheenColor:new T.Color(0xc8ffe8)}}),
  pink=M('velvet',{tint:0xff9fb6,repeat:[2,2],dots:9,physical:{sheen:1,sheenRoughness:.45,sheenColor:new T.Color(0xffe0ea)}}),
  pinkD=M('velvet',{tint:0xf284a0,repeat:[2,2],seed:3,physical:{sheen:1,sheenRoughness:.45,sheenColor:new T.Color(0xffd0dc)}}),
  sky=M('velvet',{tint:0x9fd4ff,repeat:[1,1],physical:{sheen:1,sheenRoughness:.4,sheenColor:new T.Color(0xe6f4ff)}}),
  linen=M('fabric',{tint:0xffe08a,repeat:[2,2],weave:120,side:T.DoubleSide}),white=M('fabric',{tint:0xfbf4ea,repeat:[3,3],weave:140}),
  knit=M('knit',{tint:0xfff3e0,repeat:[3,3],f:22}),duvet=M('knit',{tint:0xd8ecff,repeat:[3,3],f:16,side:T.DoubleSide}),butterK=M('knit',{tint:0xffe08a,repeat:[3,3],f:18}),
  oak=M('wood',{light:0xd6a477,dark:0xb98258,repeat:[1,2],physical:{clearcoat:.5,clearcoatRoughness:.35}}),oakU=M('wood',{light:0xd6a477,dark:0xb98258,repeat:[1,1],dir:'u',physical:{clearcoat:.5,clearcoatRoughness:.35}}),
  brass=M('brass',{repeat:[2,2]}),floorM=M('planks',{boards:8,repeat:[2,2],light:0xc99568,dark:0x9a6a43,physical:{clearcoat:.35,clearcoatRoughness:.4}}),
  wallM=M('plaster',{tint:0xf3d3dc,pattern:1,repeat:[3,2]}),trim=M('ceramic',{tint:0xfff6e8,repeat:[1,1]}),
  terra=M('terracotta',{tint:0xd98a68,repeat:[1,1]}),soil=M('leather',{tint:0x3a2618,repeat:[2,2]}),leaf=M('velvet',{tint:0x6db35a,repeat:[1,1],physical:{sheen:.4,sheenColor:new T.Color(0xc8ffb0)}}),
  cream=M('ceramic',{tint:0xfff1de}),capM=M('velvet',{tint:0xff8fa8,repeat:[1,1]}),mug=M('ceramic',{tint:0xffe08a}),rugM=M('rug',{repeat:[1,1]}),
  paper=new T.MeshStandardMaterial({color:0xffffff,map:NZ.bake('fabric',{tint:0xffffff,weave:60}).map,roughness:.8});

/* room shell */
const fl=m(new T.PlaneGeometry(20,18),floorM);fl.rotation.x=-Math.PI/2;fl.position.set(0,0,0);v.scene.add(fl);
const back=m(new T.PlaneGeometry(20,10),wallM);back.position.set(0,5,-8);v.scene.add(back);
const left=m(new T.PlaneGeometry(18,10),wallM);left.position.set(-10,5,0);left.rotation.y=Math.PI/2;v.scene.add(left);
v.scene.add(at(m(rbox(20,.5,.2,.04,2),trim),0,.25,-7.9),at(m(rbox(.2,.5,18,.04,2),trim),-9.9,.25,0));
/* window + curtains */
const win=g(at(m(new T.PlaneGeometry(4,3.4),new T.MeshStandardMaterial({color:0xcfe9ff,emissive:0xcfe9ff,emissiveIntensity:1.6})),0,0,-.02));
[[0,1.8,4.4,.25],[0,-1.8,4.4,.3],[-2.1,0,.25,3.8],[2.1,0,.25,3.8],[0,0,.14,3.4],[0,.2,4,.12]].forEach(([x,y,w,h])=>win.add(at(m(rbox(w,h,.25,.05,2),trim),x,y,.05)));
win.add(at(m(rbox(4.8,.2,.7,.06,2),trim),0,-1.95,.3));
const curtain=(s)=>{const c=new T.PlaneGeometry(1.4,4.4,40,30);const p=c.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const t=(2.2-y)/4.4;p.setZ(i,Math.sin(x*11)*.09*(1-t*.3));p.setX(i,x*(1-.35*Math.max(0,.6-Math.abs(t-.62))))}c.computeVertexNormals();return at(m(c,linen),s*2.6,-.2,.25)};
win.add(curtain(-1),curtain(1),at(m(new T.CylinderGeometry(.05,.05,6,10),brass),0,2.25,.3,0,0,Math.PI/2));
v.scene.add(at(win,4.2,5,-7.9));

/* 1 sofa */
const sofa=g();const legP=(x,z,h=.6)=>at(g(m(lathe([[0,0],[.09,0],[.1,.12],[.13,.5],[.16,h],[0,h]],20),oak),m(lathe([[0,0],[.1,0],[.1,.1],[0,.1]],20),brass)),x,0,z);
[[-3,-1.1],[3,-1.1],[-3,1.1],[3,1.1]].forEach(([x,z])=>sofa.add(legP(x,z)));
sofa.add(at(m(rbox(7.2,.9,3.2,.3,5),mintD),0,1.05,0));
[-1,1].forEach(s=>{sofa.add(at(m(pillow(rbox(3.25,.62,2.55,.28,8),.12,3.25,.62,2.55),mint),s*1.66,1.78,.25));
  sofa.add(at(m(pillow(rbox(3.25,.6,1.9,.28,8),.16,3.25,.6,1.9),mint),s*1.66,2.75,-1.05,Math.PI/2-.18));
  sofa.add(m(tube([[s*1.66-1.55,2.12,1.5],[s*1.66,2.13,1.53],[s*1.66+1.55,2.12,1.5]],.04,24,8),mintD));
  sofa.add(at(m(rbox(.9,1.4,3.2,.38,8),mintD),s*3.4,1.7,0),at(m(new T.CylinderGeometry(.52,.52,3.25,40,1),mint),s*3.4,2.42,0,Math.PI/2));
  sofa.add(at(m(new T.CircleGeometry(.52,40),mintD),s*3.4,2.42,1.63));});
sofa.add(at(m(rbox(7.2,2.1,.7,.32,6),mintD),0,2.25,-1.3));
sofa.add(inst(new T.SphereGeometry(.07,12,8),mintD,[-1,1].flatMap(s=>[-.9,0,.9].map(x=>[s*1.66+x,2.85,-.64,0,0,0,[1,1,.5]]))));
sofa.add(at(m(pillow(rbox(1.2,1.2,.42,.2,6),.06,1.2,.42,1.2),pink),-2.3,2.55,-.2,-.3,.3,.2));
v.add(at(sofa,4.2,0,-5.75),"1");

/* 2 armchair */
const ch=g();[[-1,-.9],[1,-.9],[-1,.9],[1,.9]].forEach(([x,z])=>ch.add(legP(x*1.05,z*1.05,.55)));
ch.add(at(m(rbox(2.9,.8,2.7,.32,6),pinkD),0,.95,0));
ch.add(at(m(lathe([[1.08,0],[1.42,0],[1.5,.15],[1.5,1.55],[1.42,1.72],[1.16,1.72],[1.08,1.55]],80,Math.PI*.33,Math.PI*1.34),pink),0,1.25,0));
ch.add(at(m(pillow(new T.CylinderGeometry(1.15,1.15,.62,48,6),.1,2.3,.62,2.3),pink),0,1.6,.1));
v.add(at(ch,7.7,0,2.3,0,-2.3,0),"2");

/* 3 bed */
const bed=g();const bg=[];
bg.push(place(rbox(.3,1.1,9.2,.08,3),-3.45,.85,0),place(rbox(.3,1.1,9.2,.08,3),3.45,.85,0),place(rbox(7.2,1.4,.3,.08,3),0,1.0,4.55));
bed.add(m(uvw(merge(bg),.35),oakU));bed.add(at(m(rbox(7.4,3.8,.4,.12,3),oak),0,1.9,-4.6));
for(let i=0;i<6;i++)bed.add(at(m(rbox(1.05,2.6,.42,.2,6),sky),-2.85+i*1.14,2.35,-4.25));
bed.add(at(m(rbox(6.7,.9,8.8,.32,5),white),0,1.4,0));
const dv=new T.PlaneGeometry(7.6,6.6,70,60);dv.rotateX(-Math.PI/2);{const p=dv.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const ox=Math.max(0,Math.abs(x)-3.2);
  let y=1.95-ox*1.35+NZ.fbm3(x*.7,0,z*.7)*.14+Math.sin(z*2.6+x*.3)*.04*(ox>0?2:1);if(z<-2.9)y+=(-2.9-z)*.3;p.setXYZ(i,x*(1-ox*.22),y,z)}dv.computeVertexNormals()}
bed.add(at(m(dv,duvet),0,0,1.1));
[-1,1].forEach(s=>bed.add(at(m(pillow(rbox(2.7,.55,1.5,.25,6),.16,2.7,.55,1.5),white),s*1.5,2.15,-3.45,-.35)));
bed.add(at(m(pillow(rbox(1.5,.45,1.1,.2,6),.1,1.5,.45,1.1),pink),0,2.3,-2.7,-.4));
[0,1,2].forEach(i=>bed.add(at(m(rbox(3,.16,1.2,.07,3),butterK),.3,2.12+i*.15,3.1,0,.05*i,0)));
v.add(at(bed,-6.15,0,-3.15,0,0,0),"3");

/* 4 floor lamp */
const lamp=g();lamp.add(m(lathe([[0,0],[1,0],[1.02,.06],[.8,.22],[.25,.32],[.1,.4],[0,.4]],48),brass));
lamp.add(at(m(new T.CylinderGeometry(.06,.06,5.2,14),brass),0,2.9,0),at(m(new T.SphereGeometry(.12,16,12),brass),0,5.5,0));
const sh=new T.CylinderGeometry(.85,1.45,1.5,192,6,true);{const p=sh.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const a=Math.atan2(z,x);const f=1+.035*Math.cos(a*48);p.setX(i,x*f);p.setZ(i,z*f)}sh.computeVertexNormals()}
const shadeM=M('fabric',{tint:0xffe08a,repeat:[4,1],weave:90,side:T.DoubleSide,emissive:0xffb24d,emissiveIntensity:.35});
lamp.add(at(m(sh,shadeM),0,6.1,0));
lamp.add(at(m(new T.SphereGeometry(.28,20,16),new T.MeshStandardMaterial({color:0xfff2d0,emissive:0xffd28a,emissiveIntensity:9})),0,5.85,0));
const pl=new T.PointLight(0xffc27a,28,16,2);pl.position.set(0,5.7,0);lamp.add(pl);
v.add(at(lamp,9.0,0,-7.1),"4");

/* 5 bookshelf */
const shelf=g();const sg=[];
sg.push(place(rbox(4.2,5.2,.12,.03,2),0,2.6,-.72),place(rbox(.24,5.2,1.6,.05,3),-1.98,2.6,0),place(rbox(.24,5.2,1.6,.05,3),1.98,2.6,0),place(rbox(4.2,.24,1.6,.05,3),0,5.1,0),place(rbox(4.2,.24,1.6,.05,3),0,.12,0));
[1.8,3.45].forEach(y=>sg.push(place(rbox(3.75,.16,1.45,.04,2),0,y,0)));shelf.add(m(uvw(merge(sg),.4),oakU));
const bx=[],bc=[],pal=[0xff9fb6,0x9fd4ff,0xffe08a,0x7fd3b8,0xc9a3ff,0xffffff,0xff8f7a,0x6fa0d8];let k=0;
[[.24,-1.75,1.55],[1.89,-1.75,1.2],[3.54,-1.75,.5]].forEach(([y0,x0,x1])=>{let x=x0;while(x<x1){const w=.16+NZ.noise3(k,1,1)*.14,h=1.0+NZ.noise3(k,2,2)*.45;const lean=(k%9===4)?.18:0;
  bx.push([x+w/2+lean*.4,y0+h/2,(NZ.noise3(k,3,3)-.5)*.15,0,0,-lean,[w,h,1.0+NZ.noise3(k,4,4)*.2]]);bc.push(pal[k%pal.length]);x+=w+.015+lean*.6;k++}});
for(let i=0;i<3;i++){bx.push([.95,3.67+i*.16,0,0,i*.2,0,[1.1,.15,.85]]);bc.push(pal[(i+2)%pal.length])}
shelf.add(inst(rbox(1,1,1,.06,2),paper,bx,bc));
const pot=(s)=>g(m(lathe([[0,0],[.55,0],[.72,.9],[.82,.95],[.84,1.12],[.72,1.15],[.7,1.0],[0,1.0]].map(([x,y])=>[x*s,y*s]),40),terra),at(m(new T.CircleGeometry(.68*s,32),soil),0,1.0*s,0,-Math.PI/2));
const leafGeo=(()=>{const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.5,.15,.6,.9,0,1.4);s.bezierCurveTo(-.6,.9,-.5,.15,0,0);const g2=new T.ShapeGeometry(s,16);const p=g2.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,x*x*.6-y*y*.12)}g2.computeVertexNormals();return g2})();
const leafM=leaf.clone();leafM.side=T.DoubleSide;
const plantOn=(s,n)=>{const pg=pot(s);const xf=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+i*.4;const r=(.15+(i%3)*.1)*s*2;xf.push([Math.cos(a)*r,1.05*s+(i%3)*.25*s,Math.sin(a)*r,-.9+(i%2)*.3,-a+Math.PI/2,0,s*(.9+(i%3)*.15)])}
  pg.add(inst(leafGeo,leafM,xf));return pg};
shelf.add(at(plantOn(.42,7),-1.1,3.53,0));
v.add(at(shelf,-9.15,0,4.1,0,Math.PI/2,0),"5");

/* 6 rug + fringe */
const rug=g(m(new T.CylinderGeometry(3.4,3.4,.07,128),rugM));const fr=[];for(let i=0;i<140;i++){const a=i/140*Math.PI*2;fr.push([Math.cos(a)*3.55,.02,Math.sin(a)*3.55,Math.PI/2,0,-a+Math.PI/2])}
rug.add(inst(new T.CylinderGeometry(.018,.018,.32,4),knit,fr));
v.add(at(rug,4.2,.035,-.55),"6");

/* 7 monstera */
v.add(at(plantOn(1.1,11),-8.5,0,7.6),"7");

/* 8 mushroom table + mug */
const tb=g();tb.add(m(lathe([[0,0],[.75,0],[.6,.2],[.42,.5],[.38,1.8],[.45,2.1],[0,2.1]],40),cream));
const capG=lathe([[0,1.0],[.6,.95],[1.1,.78],[1.45,.5],[1.6,.22],[1.55,.08],[1.3,.0],[0,.12]],80);tb.add(at(m(capG,capM),0,2.0,0));
const gill=new T.CylinderGeometry(1.3,.42,.12,160,1,true);{const p=gill.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const a=Math.atan2(z,x);const f=1+.02*Math.sign(Math.sin(a*70));p.setX(i,x*f);p.setZ(i,z*f)}gill.computeVertexNormals()}
tb.add(at(m(gill,cream),0,2.0,0));
const spots=[];for(let i=0;i<9;i++){const a=i*2.4,r=.35+(i%3)*.38;const y=2.0+(1.0-.25*r-.08*r*r)*(1-.0);spots.push([Math.cos(a)*r,2.0+ (r<.6?.97:r<1?.86:.66),Math.sin(a)*r,0,0,0,[1,.35,1]])}
tb.add(inst(new T.SphereGeometry(.16,16,10),cream,spots));
const mg=g(m(lathe([[0,0],[.24,0],[.26,.05],[.26,.55],[.22,.55],[.22,.06],[0,.06]],40),mug),at(m(new T.TorusGeometry(.14,.04,10,20,Math.PI*1.3),mug),.27,.3,0,0,0,-Math.PI*.65));
tb.add(at(mg,.35,3.0,-.2));
v.add(at(tb,-1.05,0,-6.5),"8");

})();
