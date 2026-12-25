/* Preview renderer v2: PBR + HDRI IBL + GTAO + TAA + bloom + velocity motion blur + grade.
   Units: Roblox studs. Loaded as a classic script after boot (see boot snippet in each page). */
(function(){
const THREE=window.THREE, A=window.ADD, NZ=window.NZ;
const E=window.E={};
const Q=new URLSearchParams(location.search);
E.capture=Q.has('still');           // headless capture: no orbit, extra TAA frames
E.view=Q.get('view')||'hero';E.icon=Q.get('icon');E.plate=Q.has('plate');E.mood=Q.get('mood');if(Q.get('dir'))E.iconDir=Q.get('dir').split(',').map(Number);
if(E.icon)document.body.classList.add('icon-mode');if(E.plate)document.body.classList.add('plate-mode');

/* ---------------- geometry helpers ---------------- */
E.m=(geo,mat,o={})=>{const m=new THREE.Mesh(geo,mat);m.castShadow=o.cast!==false;m.receiveShadow=o.receive!==false;return m};
E.at=(o,x=0,y=0,z=0,rx=0,ry=0,rz=0,s)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);if(s!==undefined)(typeof s==='number'?o.scale.setScalar(s):o.scale.set(...s));return o};
E.g=(...k)=>{const g=new THREE.Group();k.forEach(c=>c&&g.add(c));return g};
E.shape=(pts)=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s};
E.ext=(shape,depth,bev=.03,segs=3,cs=16)=>{const s=Array.isArray(shape)?E.shape(shape):shape;
  const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:segs,curveSegments:cs});g.translate(0,0,-depth/2);g.computeVertexNormals();return g};
E.lathe=(pts,seg=48,ps=0,pl=Math.PI*2)=>new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),seg,ps,pl);
E.tube=(pts,r,ts=64,rs=10,closed=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed),ts,r,rs,closed);
E.helix=(R,len,turns,r,seg=200)=>{const p=[];for(let i=0;i<=seg;i++){const t=i/seg,a=t*turns*Math.PI*2;p.push([Math.cos(a)*R,t*len,Math.sin(a)*R])}return E.tube(p,r,seg,6)};
E.rbox=(w,h,d,r=.1,seg=4)=>new A.RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2-.001,h/2-.001,d/2-.001));
/* world-scale box-projected UVs so textures keep a consistent texel density */
E.uvw=(geo,scale=1)=>{const p=geo.attributes.position,n=geo.attributes.normal;const uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));let u,v;
    if(ax>=ay&&ax>=az){u=p.getZ(i);v=p.getY(i)}else if(ay>=az){u=p.getX(i);v=p.getZ(i)}else{u=p.getX(i);v=p.getY(i)}
    uv[i*2]=u*scale;uv[i*2+1]=v*scale}geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));return geo};
/* noise displacement along the direction from the centre (crack-free on split vertices) */
E.rock=(geo,amp=.08,freq=1.5,seed=0,center)=>{geo.computeBoundingBox();const c=center||geo.boundingBox.getCenter(new THREE.Vector3());const p=geo.attributes.position;const v=new THREE.Vector3(),d=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);d.copy(v).sub(c).normalize();const n=NZ.fbm3(v.x*freq+seed,v.y*freq,v.z*freq)-.5;v.addScaledVector(d,n*amp*2);p.setXYZ(i,v.x,v.y,v.z)}
  p.needsUpdate=true;geo.computeVertexNormals();return geo};
/* pillow a box: bulge the top/bottom faces like a stuffed cushion */
E.pillow=(geo,amt,w,h,d)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/(w/2),y=p.getY(i),z=p.getZ(i)/(d/2);
  const f=Math.max(0,(1-x*x))*Math.max(0,(1-z*z));p.setY(i,y+Math.sign(y)*f*amt)}p.needsUpdate=true;geo.computeVertexNormals();return geo};
E.merge=(geos)=>A.mergeGeometries(geos.map(g=>g.index?g.toNonIndexed():g));
E.place=(geo,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s));return geo.clone().applyMatrix4(m)};
E.inst=(geo,mat,xforms,colors)=>{const im=new THREE.InstancedMesh(geo,mat,xforms.length);const m=new THREE.Matrix4(),q=new THREE.Quaternion();
  xforms.forEach((t,i)=>{const [x,y,z,rx=0,ry=0,rz=0,s=1]=t;m.compose(new THREE.Vector3(x,y,z),q.setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s));im.setMatrixAt(i,m);
    if(colors)im.setColorAt(i,new THREE.Color(colors[i]))});im.castShadow=im.receiveShadow=true;return im};

/* scale reference: R15 proportions, matte */
/* classic Roblox R6 rig: 6 parts, 5 studs tall, plastic */
E.avatar=(o={})=>{const P=(c)=>new THREE.MeshPhysicalMaterial({color:c,roughness:.42,clearcoat:.35,clearcoatRoughness:.3});
  const head=P(o.head||0xf5cd30),torso=P(o.torso||0x0d69ac),arm=P(o.arm||0xf5cd30),leg=P(o.leg||0xa4bd47);
  const b=(w,h,d,mat,x,y,z)=>E.at(E.m(E.rbox(w,h,d,.05,2),mat),x,y,z);
  const g=E.g(b(.98,2,1,leg,-.5,1,0),b(.98,2,1,leg,.5,1,0),b(2,2,1,torso,0,3,0),b(.98,2,1,arm,-1.5,3,0),b(.98,2,1,arm,1.5,3,0));
  const hp=[[0,-.6],[.5,-.6],[.6,-.5],[.62,-.3],[.62,.3],[.6,.5],[.5,.6],[0,.6]];
  const hd=E.at(E.m(E.lathe(hp,40),head),0,4.62,0);hd.scale.set(1.2,1,1.2);g.add(hd);
  const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');x.fillStyle='#111';
  x.beginPath();x.ellipse(92,100,13,24,0,0,7);x.fill();x.beginPath();x.ellipse(164,100,13,24,0,0,7);x.fill();
  x.lineWidth=11;x.lineCap='round';x.strokeStyle='#111';x.beginPath();x.arc(128,118,58,.35*Math.PI,.65*Math.PI);x.stroke();
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.9,24,1,true,-.6,1.2),new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));
  face.position.set(0,4.66,0);g.add(face);return g};
/* ---------------- post shaders ---------------- */
const MotionBlurShader={uniforms:{tDiffuse:{value:null},tDepth:{value:null},uInvVP:{value:new THREE.Matrix4()},uPrevVP:{value:new THREE.Matrix4()},uStrength:{value:.6}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse,tDepth;uniform mat4 uInvVP,uPrevVP;uniform float uStrength;varying vec2 vUv;
 void main(){float d=texture2D(tDepth,vUv).x;vec4 ndc=vec4(vUv*2.-1.,d*2.-1.,1.);vec4 w=uInvVP*ndc;w/=w.w;vec4 p=uPrevVP*w;p/=p.w;
  vec2 vel=(vUv-(p.xy*.5+.5))*uStrength;float l=length(vel);if(l>.04)vel*=.04/l;
  vec4 c=vec4(0.);for(int i=0;i<12;i++){float t=float(i)/11.-.5;c+=texture2D(tDiffuse,vUv-vel*t);}gl_FragColor=c/12.;}`};
const GradeShader={uniforms:{tDiffuse:{value:null},uTime:{value:0},uVig:{value:.28},uGrain:{value:.035},uCA:{value:.0015}},
 vertexShader:MotionBlurShader.vertexShader,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float uTime,uVig,uGrain,uCA;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uTime)*43758.5453);}
 void main(){vec2 c=vUv-.5;float r2=dot(c,c);vec2 off=c*uCA*r2*4.;
  vec3 col=vec3(texture2D(tDiffuse,vUv+off).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-off).b);
  col*=1.-uVig*smoothstep(.1,.55,r2*1.6);col+=(h(vUv*1000.)-.5)*uGrain;gl_FragColor=vec4(col,1.);}`};

/* ---------------- init ---------------- */
E.init=async(o)=>{
  const wrap=document.getElementById('view');let W=wrap.clientWidth,H=wrap.clientHeight;
  const renderer=new THREE.WebGLRenderer({antialias:!!E.icon,alpha:!!E.icon,powerPreference:'high-performance',preserveDrawingBuffer:true});if(E.icon)renderer.setClearColor(0x000000,0);
  const PR=Math.min(1.5,devicePixelRatio);renderer.setPixelRatio(PR);renderer.setSize(W,H);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=o.exposure||1;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;wrap.appendChild(renderer.domElement);
  const scene=new THREE.Scene();const fogC=new THREE.Color(o.fog?o.fog[0]:0x0a0f1c);scene.fog=new THREE.FogExp2(fogC,o.fog?o.fog[1]:.012);scene.background=fogC.clone();
  const camera=new THREE.PerspectiveCamera(o.fov||32,W/H,.1,600);

  /* image-based lighting */
  const pmrem=new THREE.PMREMGenerator(renderer);
  if(o.hdr){try{const tx=await new A.RGBELoader().loadAsync(o.hdr);scene.environment=pmrem.fromEquirectangular(tx).texture;if(o.hdrBackground){scene.background=tx;tx.mapping=THREE.EquirectangularReflectionMapping;scene.backgroundBlurriness=o.hdrBackground;scene.backgroundIntensity=o.bgIntensity||.6}}
    catch(e){console.warn('HDRI failed, falling back to RoomEnvironment',e);scene.environment=pmrem.fromScene(new A.RoomEnvironment(renderer),.04).texture}}
  else scene.environment=pmrem.fromScene(new A.RoomEnvironment(renderer),.04).texture;
  if(o.sky){const sky=new A.Sky();sky.scale.setScalar(450);const u=sky.material.uniforms;u.turbidity.value=o.sky.turbidity||6;u.rayleigh.value=o.sky.rayleigh||1.5;u.mieCoefficient.value=.006;u.mieDirectionalG.value=.85;
    u.sunPosition.value.set(...o.sun.dir).normalize();scene.add(sky);scene.background=null;}

  /* key light */
  const sun=new THREE.DirectionalLight(o.sun?.color||0xfff1df,o.sun?.intensity??2.6);const sd=new THREE.Vector3(...(o.sun?.dir||[.6,1,.5])).normalize();
  sun.position.copy(sd).multiplyScalar(60);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const sb=o.shadowSize||28;
  Object.assign(sun.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,near:1,far:160});sun.shadow.bias=-.0002;sun.shadow.normalBias=.02;sun.shadow.radius=3;
  scene.add(sun,sun.target);if(o.fill){const f=new THREE.DirectionalLight(o.fill[0],o.fill[1]);f.position.set(...o.fill[2]);scene.add(f)}

  /* composer: TAA -> GTAO -> motion blur -> bloom -> output (tone map + sRGB) -> grade */
  const composer=new A.EffectComposer(renderer);composer.setPixelRatio(PR);composer.setSize(W,H);
  const taa=new A.TAARenderPass(scene,camera);taa.sampleLevel=2;taa.unbiased=true;composer.addPass(taa);
  const gtao=new A.GTAOPass(scene,camera,W,H);gtao.blendIntensity=o.aoIntensity??1;
  gtao.updateGtaoMaterial({radius:o.aoRadius||1.2,distanceExponent:1.4,thickness:1.5,scale:1,samples:16});
  gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:16});composer.addPass(gtao);
  const mb=new A.ShaderPass(MotionBlurShader);mb.uniforms.tDepth.value=gtao.depthTexture;mb.enabled=false;composer.addPass(mb);
  const bloom=new A.UnrealBloomPass(new THREE.Vector2(W,H),o.bloom?.[0]??.28,o.bloom?.[1]??.55,o.bloom?.[2]??.92);composer.addPass(bloom);
  composer.addPass(new A.OutputPass());
  const grade=new A.ShaderPass(GradeShader);if(o.grade)Object.entries(o.grade).forEach(([k,v])=>grade.uniforms[k].value=v);composer.addPass(grade);

  /* camera + controls */
  const controls=new A.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.target.set(...(o.target||[0,2,0]));
  controls.minDistance=4;controls.maxDistance=120;controls.maxPolarAngle=Math.PI*.49;
  const views=o.views;let tween=null;
  E.setView=(v,instant)=>{const to=new THREE.Vector3(...views[v].pos),tt=new THREE.Vector3(...views[v].target);
    document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===v));
    if(instant){camera.position.copy(to);controls.target.copy(tt);controls.update();return}
    tween={p0:camera.position.clone(),t0:controls.target.clone(),p1:to,t1:tt,t:0}};
  E.setView(views[E.view]?E.view:'hero',true);
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>E.setView(b.dataset.view));
  const spinB=document.getElementById('spin');if(spinB)spinB.onclick=()=>{controls.autoRotate=!controls.autoRotate;controls.autoRotateSpeed=1.2;spinB.classList.toggle('on',controls.autoRotate)};
  const tagB=document.getElementById('tags');if(tagB)tagB.onclick=()=>{document.body.classList.toggle('show-tags');tagB.classList.toggle('on')};

  const root=new THREE.Group();scene.add(root);const labels=[];const lay=document.getElementById('labels');
  const api={scene,camera,renderer,root,sun,composer,
    add(obj,label){root.add(obj);obj.userData.label=label;if(label&&label.startsWith('x')&&!E.icon)obj.visible=false;if(label&&lay){const el=document.createElement('div');el.className='tag';el.textContent=label;lay.appendChild(el);labels.push({obj,el})}return obj}};

  addEventListener('resize',()=>{W=wrap.clientWidth;H=wrap.clientHeight;renderer.setSize(W,H);composer.setSize(W,H);camera.aspect=W/H;camera.updateProjectionMatrix();taa.accumulateIndex=-1});

  /* loop: motion detection drives TAA accumulation, motion blur and adaptive quality */
  const prevVP=new THREE.Matrix4(),curVP=new THREE.Matrix4(),lastM=new THREE.Matrix4();let frames=0,slow=0,last=performance.now();const v=new THREE.Vector3();
  const stat=document.getElementById('stat');
  function loop(now){
    const dt=now-last;last=now;
    if(tween){tween.t=Math.min(1,tween.t+dt/900);const e=1-Math.pow(1-tween.t,3);camera.position.lerpVectors(tween.p0,tween.p1,e);controls.target.lerpVectors(tween.t0,tween.t1,e);if(tween.t>=1)tween=null}
    if(E.icon){if(frames<19){camera.clearViewOffset();if(frames===0)renderer.toneMappingExposure*=+(Q.get('ex')||1.7);scene.background=null;scene.fog=null;scene.children.forEach(c=>{if(c!==root&&!c.isLight)c.visible=false});
        let target=null;root.updateMatrixWorld(true);root.children.forEach(c=>{c.visible=c.userData.label===E.icon;if(c.visible)target=c});
        if(target){const b=new THREE.Box3().setFromObject(target),s=b.getBoundingSphere(new THREE.Sphere());const dir=new THREE.Vector3(...(E.iconDir||[1,.7,1.25])).normalize();
          camera.fov=28;camera.aspect=W/H;camera.near=.05;camera.updateProjectionMatrix();camera.position.copy(s.center).addScaledVector(dir,s.radius/Math.sin(camera.fov*Math.PI/360)*1.02);camera.lookAt(s.center);sun.target.position.copy(s.center);
          sun.shadow.camera.left=sun.shadow.camera.bottom=-s.radius*1.5;sun.shadow.camera.right=sun.shadow.camera.top=s.radius*1.5;sun.position.copy(s.center).addScaledVector(sd,40);sun.shadow.camera.updateProjectionMatrix()}}
      renderer.render(scene,camera);frames++;if(frames===20)document.body.dataset.ready='1';requestAnimationFrame(loop);return}
    controls.update();camera.updateMatrixWorld();
    const moving=!camera.matrixWorld.equals(lastM);lastM.copy(camera.matrixWorld);
    curVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(moving){taa.accumulate=false;taa.sampleLevel=slow>20?0:1;taa.accumulateIndex=-1;mb.enabled=gtao.enabled;mb.uniforms.uInvVP.value.copy(curVP).invert();mb.uniforms.uPrevVP.value.copy(prevVP)}
    else{taa.accumulate=true;taa.sampleLevel=2;mb.enabled=false}
    gtao.enabled=!(moving&&slow>40);
    prevVP.copy(curVP);
    if(frames===8)renderer.shadowMap.autoUpdate=false; // static scene: freeze shadow map
    grade.uniforms.uTime.value=E.capture?0:now*.001%10;
    composer.render();frames++;
    if(dt>22)slow=Math.min(60,slow+1);else slow=Math.max(0,slow-1);
    if(stat&&frames%20===0)stat.textContent=`${(1000/Math.max(dt,1)).toFixed(0)} fps · ${moving?'motion: 2x SSAA + blur':'still: TAA accumulating'}${slow>20?' · reduced quality':''}`;
    if(document.body.classList.contains('show-tags'))labels.forEach(({obj,el})=>{const b=new THREE.Box3().setFromObject(obj);v.set((b.min.x+b.max.x)/2,b.max.y+.5,(b.min.z+b.max.z)/2).project(camera);
      el.style.transform=`translate(${(v.x*.5+.5)*W}px,${(-v.y*.5+.5)*H}px) translate(-50%,-100%)`});
    if(frames===(E.capture?90:30))document.body.dataset.ready='1';
    requestAnimationFrame(loop)}
  requestAnimationFrame(loop);
  return api;
};

/* side panel */
E.panel=(s)=>{const p=document.getElementById('panel');if(!p)return;
  p.innerHTML=`<div class="kicker">${s.kicker}</div><h1>${s.title}</h1><p class="role">${s.role}</p>
  <div class="stats">${s.stats.map(([a,b])=>`<div><b>${b}</b><span>${a}</span></div>`).join('')}</div>
  <h4>pieces</h4><ol class="parts">${s.parts.map(([n,d],i)=>`<li><i>${i+1}</i><div><b>${n}</b><span>${d}</span></div></li>`).join('')}</ol>
  <h4>materials</h4><div class="pal">${s.materials.map(([h,n])=>`<div><i style="background:${h}"></i><span>${n}</span></div>`).join('')}</div>
  <p class="note">${s.note}</p>`};
})();
