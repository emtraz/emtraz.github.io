// HTML mockup -> Roblox UI exporter.
// ?export=1 : writes a JSON tree into <pre id="dump"> (read with --dump-dom)
// ?bake=NAME : renders only the first [data-bake=NAME] surface, unrotated, on a transparent stage (screenshot + crop)
// Markup: data-node="Name" -> Frame; data-bake="name" -> baked ImageLabel (descendants hidden unless .deco);
//         data-keep -> bake includes all content; data-skip -> ignored; <img> -> icon ImageLabel; text -> TextLabel
(function(){
const Q=new URLSearchParams(location.search);
if(!Q.has('export')&&!Q.has('bake'))return;
const st=document.getElementById('stage');
document.querySelectorAll('.hov').forEach(e=>e.classList.remove('hov'));
const css=document.createElement('style');document.head.appendChild(css);
const BASE=`html,body{background:transparent!important}#stage{left:0!important;top:0!important;transform:none!important}*{animation:none!important;transition:none!important}`;
css.textContent=BASE;st.style.transform='none';
const KEEP=e=>e.closest('[data-keep]');
function rot(el){const m=getComputedStyle(el).transform;if(!m||m==='none')return {a:0,x:0,y:0};
  const v=m.match(/matrix\(([^)]+)\)/);if(!v)return {a:0,x:0,y:0};const [a,b,,,e,f]=v[1].split(',').map(Number);
  return {a:Math.round(Math.atan2(b,a)*180/Math.PI*100)/100,x:e,y:f}}
// record transforms, then render everything flat
const tf=new Map();st.querySelectorAll('[data-node],[data-bake],img').forEach(e=>tf.set(e,rot(e)));
const FLAT=`#stage *{transform:none!important}`;

if(Q.has('bake')){
  const t=st.querySelector(`[data-bake="${Q.get('bake')}"]`);t.setAttribute('data-bake-target','');
  document.body.classList.add('baking');
  css.textContent+=FLAT+`#stage{background:transparent!important;overflow:visible!important}#stage *{visibility:hidden!important}
   #stage [data-bake-target]{visibility:visible!important}`;
  if(t.hasAttribute('data-keep'))css.textContent+=`#stage [data-bake-target] *{visibility:visible!important}#stage [data-bake-target] [data-skip]{visibility:hidden!important}`;
  else css.textContent+=`#stage [data-bake-target]{color:transparent!important;text-shadow:none!important}#stage [data-bake-target] .deco,#stage [data-bake-target] .deco *{visibility:visible!important}`;
  return;
}

css.textContent+=FLAT;
const vis=e=>e.checkVisibility?e.checkVisibility({opacityProperty:true,visibilityProperty:true}):true;
const R=(r,o,t)=>({x:Math.round((r.left-o.x+(t?t.x:0))*10)/10,y:Math.round((r.top-o.y+(t?t.y:0))*10)/10,w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10});
const fam=f=>f.split(',')[0].replace(/["']/g,'').trim();
function rgba(c){const m=c.match(/[\d.]+/g)||[0,0,0,0];return [+m[0],+m[1],+m[2],m[3]===undefined?1:+m[3]]}
const bakes={};let seq=0;
function walk(el,out,origin){
  for(const ch of el.childNodes){
    if(ch.nodeType===3){const s=ch.textContent.replace(/\s+/g,' ').trim();if(!s)continue;const p=ch.parentElement;
      if(KEEP(p)||!vis(p)||p.closest('[data-skip]'))continue;
      const rg=document.createRange();rg.selectNodeContents(ch);const rs=[...rg.getClientRects()];if(!rs.length)continue;
      const cs=getComputedStyle(p);let txt=s;if(cs.textTransform==='uppercase')txt=txt.toUpperCase();
      const clamp=cs.textOverflow==='ellipsis'||(cs.webkitLineClamp&&cs.webkitLineClamp!=='none');
      const rr=clamp?p.getBoundingClientRect():rg.getBoundingClientRect();
      out.push({t:'text',z:seq++,id:p.id||'',text:txt,sc:cs.fontVariantCaps==='small-caps',r:R(rr,origin),
        lines:new Set(rs.map(q=>Math.round(q.top))).size,font:fam(cs.fontFamily),weight:+cs.fontWeight,italic:cs.fontStyle==='italic',
        size:parseFloat(cs.fontSize),color:rgba(cs.color),align:cs.textAlign,shadow:cs.textShadow!=='none'?cs.textShadow:null,clamp:!!clamp,op:+cs.opacity});continue}
    if(ch.nodeType!==1)continue;
    if(ch.hasAttribute('data-skip')||/^(SCRIPT|STYLE)$/.test(ch.tagName)||ch.tagName.toLowerCase()==='svg'&&!ch.closest('[data-bake]'))continue;
    const cs=getComputedStyle(ch);if(cs.display==='none')continue;
    const zi=cs.zIndex==='auto'?0:+cs.zIndex;const t=tf.get(ch);
    if(ch.hasAttribute('data-node')){const r=ch.getBoundingClientRect();
      const node={t:'node',name:ch.dataset.node,z:seq++,zi,r:R(r,origin,t),rot:t.a,cls:[...ch.classList],data:{...ch.dataset},kids:[]};
      delete node.data.node;delete node.data.bake;delete node.data.n;if(ch.dataset.n)node.data.n=+ch.dataset.n;
      if(ch.dataset.bake){node.kids.push({t:'bake',name:ch.dataset.bake,z:seq++,r:{x:0,y:0,w:node.r.w,h:node.r.h},rot:0});
        bakes[ch.dataset.bake]??=R(r,{x:0,y:0})}
      out.push(node);if(!ch.hasAttribute('data-keep'))walk(ch,node.kids,{x:r.left,y:r.top});continue}
    if(ch.dataset.bake){const r=ch.getBoundingClientRect();bakes[ch.dataset.bake]??=R(r,{x:0,y:0});
      out.push({t:'bake',name:ch.dataset.bake,z:seq++,zi,r:R(r,origin,t),rot:t.a,op:+cs.opacity});
      if(!ch.hasAttribute('data-keep'))walk(ch,out,origin);continue}
    if(ch.tagName==='IMG'){if(KEEP(ch)||!vis(ch))continue;const r=ch.getBoundingClientRect();
      out.push({t:'img',src:ch.getAttribute('src').split('/').pop(),id:ch.id||'',z:seq++,zi,r:R(r,origin,t),rot:t.a,
        op:+cs.opacity,dim:ch.closest('.locked')?1:0});continue}
    walk(ch,out,origin)}
}
const tree=[];walk(st,tree,{x:0,y:0});
const pre=document.createElement('pre');pre.id='dump';pre.textContent=JSON.stringify({tree,bakes});document.body.appendChild(pre);
})();
