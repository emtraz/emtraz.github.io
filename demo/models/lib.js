/* Shared preview rig for model concept pages. Units = Roblox studs. Needs three r149 (classic build). */
(function(){
const K = window.K = {};
const Q = new URLSearchParams(location.search);
K.still = Q.has('still');
K.view = Q.get('view') || '34';

/* stylised toon look: 3-step ramp + inverted-hull outline */
const ramp = (()=>{const d=new Uint8Array([105,105,105,255, 180,180,180,255, 235,235,235,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const outlineMat = new THREE.MeshBasicMaterial({color:0x05070d,side:THREE.BackSide});
const mats = {};
K.mat = (hex)=> mats[hex] || (mats[hex]=new THREE.MeshToonMaterial({color:hex,gradientMap:ramp}));

function finish(geo,hex,outline=true){
  const g=new THREE.Group();
  const m=new THREE.Mesh(geo,K.mat(hex));m.castShadow=true;m.receiveShadow=true;g.add(m);
  if(outline){const o=new THREE.Mesh(geo,outlineMat);o.scale.setScalar(1.06);g.add(o);
    // keep thin parts from getting fat outlines
    geo.computeBoundingBox();const s=new THREE.Vector3();geo.boundingBox.getSize(s);const mn=Math.min(s.x,s.y,s.z);
    if(mn<0.3){o.scale.set(1+0.05/s.x*0.6+.01,1+0.05/s.y*0.6+.01,1+0.05/s.z*0.6+.01)}}
  g.userData.tris = (geo.index?geo.index.count:geo.attributes.position.count)/3;
  return g;
}
K.box=(w,h,d,hex,o)=>finish(new THREE.BoxGeometry(w,h,d),hex,o);
K.cyl=(rt,rb,h,seg,hex,o)=>finish(new THREE.CylinderGeometry(rt,rb,h,seg||10),hex,o);
K.cone=(r,h,seg,hex,o)=>finish(new THREE.ConeGeometry(r,h,seg||8),hex,o);
K.ball=(r,hex,o,ws=10,hs=8)=>finish(new THREE.SphereGeometry(r,ws,hs),hex,o);
K.torus=(r,t,hex,o)=>finish(new THREE.TorusGeometry(r,t,6,14),hex,o);
K.rbox=(w,h,d,r,hex,o)=>{ /* rounded box via extruded rounded rect */
  const s=new THREE.Shape();const x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:d-r*0.6,bevelEnabled:true,bevelSize:r*0.3,bevelThickness:r*0.3,bevelSegments:2,curveSegments:4});g.translate(0,0,-(d-r*0.6)/2);return finish(g,hex,o)};
K.shape=(pts,depth,hex,bevel=0.04,o)=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
  const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});g.translate(0,0,-depth/2);return finish(g,hex,o)};
K.geo=(geo,hex,o)=>finish(geo,hex,o);K.ramp=ramp;
K.lathe=(pts,hex,seg=14,o)=>finish(new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),seg),hex,o);
K.at=(obj,x,y,z,rx=0,ry=0,rz=0)=>{obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);return obj};
K.group=(...kids)=>{const g=new THREE.Group();kids.forEach(k=>g.add(k));return g};
K.tris=(obj)=>{let t=0;obj.traverse(o=>{if(o.userData.tris)t+=o.userData.tris});return Math.round(t)};

/* Roblox-scale blocky character, ~5.2 studs */
K.dummy=(hex=0x3a4a78)=>{const g=new THREE.Group();const c=hex;
  g.add(K.at(K.box(.9,2,1,c),-.5,1,0),K.at(K.box(.9,2,1,c),.5,1,0),K.at(K.box(2,2,1,c),0,3,0),
        K.at(K.box(.9,2,1,c),-1.5,3,0),K.at(K.box(.9,2,1,c),1.5,3,0),K.at(K.rbox(1.2,1.2,1.2,.25,c),0,4.65,0));
  return g};

K.init=(spec)=>{
  const wrap=document.getElementById('view');
  let W=wrap.clientWidth,H=wrap.clientHeight;
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(W,H);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x060a16);scene.fog=new THREE.Fog(0x060a16,60,140);
  const camera=new THREE.PerspectiveCamera(spec.fov||32,W/H,.1,400);
  scene.add(new THREE.HemisphereLight(0xcfe0ff,0x1a2238,.5));
  const sun=new THREE.DirectionalLight(0xfff2e0,.72);sun.position.set(18,30,22);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  const sc=sun.shadow.camera;sc.left=-40;sc.right=40;sc.top=40;sc.bottom=-40;sc.far=120;sun.shadow.bias=-.0006;scene.add(sun);
  const rim=new THREE.DirectionalLight(0x6f9bff,.45);rim.position.set(-20,12,-24);scene.add(rim);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(spec.floor||30,64),new THREE.MeshToonMaterial({color:0x0c1530,gradientMap:ramp}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const ring=new THREE.Mesh(new THREE.RingGeometry((spec.floor||30)-.25,(spec.floor||30),96),new THREE.MeshBasicMaterial({color:0x1a5cff}));ring.rotation.x=-Math.PI/2;ring.position.y=.01;scene.add(ring);
  const root=new THREE.Group();scene.add(root);
  const labels=[];const lay=document.getElementById('labels');
  const api={scene,camera,renderer,root,
    add(obj,label){root.add(obj);if(label){const el=document.createElement('div');el.className='tag';el.textContent=label;lay.appendChild(el);labels.push({obj,el})}return obj}};
  const tgt=new THREE.Vector3(...(spec.target||[0,2.5,0]));const R=spec.dist||40;
  const views={'34':[R*.72,R*.42,R*.78],front:[0,R*.18,R],side:[R,R*.18,0],top:[0.01,R*1.1,0.01]};
  function setView(v){const p=views[v]||views['34'];camera.position.set(p[0]+tgt.x,p[1]+tgt.y,p[2]+tgt.z);camera.lookAt(tgt);
    document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===v))}
  api.setView=setView;setView(K.view);
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
  let spin=!K.still;const sb=document.getElementById('spin');if(sb){sb.classList.toggle('on',spin);sb.onclick=()=>{spin=!spin;sb.classList.toggle('on',spin)}}
  addEventListener('resize',()=>{W=wrap.clientWidth;H=wrap.clientHeight;renderer.setSize(W,H);camera.aspect=W/H;camera.updateProjectionMatrix()});
  const v=new THREE.Vector3();
  (function loop(){if(spin)root.rotation.y+=.004;renderer.render(scene,camera);
    labels.forEach(({obj,el})=>{const b=new THREE.Box3().setFromObject(obj);v.set((b.min.x+b.max.x)/2,b.max.y+.6,(b.min.z+b.max.z)/2).project(camera);
      el.style.transform=`translate(${(v.x*.5+.5)*W}px,${(-v.y*.5+.5)*H}px) translate(-50%,-100%)`});
    requestAnimationFrame(loop)})();
  return api;
};

/* side panel from a spec */
K.panel=(s)=>{const p=document.getElementById('panel');
  p.innerHTML=`<div class="kicker">${s.kicker}</div><h1>${s.title}</h1><p class="role">${s.role}</p>
  <div class="stats">${s.stats.map(([a,b])=>`<div><b>${b}</b><span>${a}</span></div>`).join('')}</div>
  <h4>pieces</h4><ol class="parts">${s.parts.map(([n,d],i)=>`<li><i>${i+1}</i><div><b>${n}</b><span>${d}</span></div></li>`).join('')}</ol>
  <h4>palette</h4><div class="pal">${s.palette.map(([h,n])=>`<div><i style="background:${h}"></i><span>${n}</span></div>`).join('')}</div>
  <p class="note">${s.note}</p>`;};
})();
