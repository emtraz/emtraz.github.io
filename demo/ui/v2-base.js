// shared stage fit + query state for v2 UI kits
(function(){
  const Q=new URLSearchParams(location.search);
  if(Q.has('phone'))document.body.classList.add('phone');
  Q.forEach((v,k)=>{if(k!=='phone')document.body.classList.add('q-'+k)});
  function fit(){const st=document.getElementById('stage');
    if(document.body.classList.contains('phone'))st.style.width=Math.round(720*innerWidth/innerHeight)+'px';
    const W=parseFloat(st.style.width)||1280;const k=Math.min(innerWidth/W,innerHeight/720);
    st.style.transform=`translate(-50%,-50%) scale(${k})`}
  addEventListener('resize',fit);fit();
  // generic single-select groups: [data-group] children with .sel
  document.querySelectorAll('[data-group]').forEach(gr=>gr.addEventListener('click',e=>{
    const it=e.target.closest('[data-item]');if(!it||it.classList.contains('locked'))return;
    gr.querySelectorAll('[data-item]').forEach(x=>x.classList.remove('sel'));it.classList.add('sel');
    gr.dispatchEvent(new CustomEvent('pick',{detail:it}))}));
  window.UIQ=Q;
})();

if(/[?&](export|bake)=/.test(location.search)){const s=document.createElement('script');s.src='v2-export.js';document.body.appendChild(s)}
