/* Plazas de cliente fundador que quedan: cambia solo este número */
const PLAZAS_TOTALES=15, PLAZAS_LIBRES=12;
document.querySelectorAll('.seats-text').forEach(el=>{
  el.textContent = PLAZAS_LIBRES>0
    ? (el.classList.contains('seats') ? 'Quedan '+PLAZAS_LIBRES+(PLAZAS_LIBRES===1?' plaza':' plazas') : 'Quedan '+PLAZAS_LIBRES+' de '+PLAZAS_TOTALES+' plazas de cliente fundador')
    : 'Plazas de cliente fundador agotadas';
});
document.querySelectorAll('.dots').forEach(d=>{
  for(let i=0;i<PLAZAS_TOTALES;i++){const s=document.createElement('i');if(i>=PLAZAS_LIBRES)s.className='taken';d.appendChild(s);}
});
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* Planes como cartas: en pantallas grandes la baraja se abre en abanico y cada carta se da la vuelta con el scroll; en móvil cada carta gira al aparecer */
(function(){
  var st=document.querySelector('.pstage'); if(!st) return;
  var cards=[].slice.call(st.querySelectorAll('.pc')), ins=cards.map(function(c){return c.querySelector('.pc-in');});
  var hint=st.querySelector('.deck-hint'), orbit=st.querySelector('.orbit');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches, mode=null, io=null, queued=false;
  function sm(e0,e1,x){var k=Math.min(1,Math.max(0,(x-e0)/(e1-e0)));return k*k*(3-2*k);}
  function simple(){
    st.classList.remove('pin');
    cards.forEach(function(c,i){c.style.transform='';c.style.zIndex='';ins[i].style.transform='';});
    if(reduce){cards.forEach(function(c){c.classList.add('flipped');});return;}
    if(io) io.disconnect();
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var c=e.target;setTimeout(function(){c.classList.add('flipped');},(+c.dataset.i)*160);io.unobserve(c);}});},{threshold:0.3});
    cards.forEach(function(c){if(!c.classList.contains('flipped')) io.observe(c);});
  }
  function tick(){ queued=false; if(mode!=='pin') return;
    var r=st.getBoundingClientRect(), view=window.innerHeight-64, total=st.offsetHeight-view, p=total>0?Math.min(1,Math.max(0,-(r.top-64)/total)):0;
    var w=cards[0].offsetWidth+22, f=sm(0.08,0.3,p), g=sm(0.34,0.58,p);
    cards.forEach(function(c,i){var k=i-1, dx=-k*w*(1-f*0.42)*(1-g), rot=k*(3+7*f)*(1-g), y=Math.abs(k)*28*f*(1-g)-(1-f)*(1-g)*i*6;
      c.style.transform='translate3d('+dx.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+rot.toFixed(2)+'deg)';
      c.style.zIndex=k===0?3:2;
      var fl=sm(0.42+i*0.11,0.56+i*0.11,p); ins[i].style.transform='rotateY('+(-180*fl).toFixed(1)+'deg)';});
    if(hint) hint.style.opacity=p>0.04?0:1;
    if(orbit) orbit.style.transform='translate(-50%,-50%) rotate('+(-12+p*30).toFixed(1)+'deg) scale('+(0.75+p*0.4).toFixed(3)+')';
  }
  function setMode(){
    var want=(!reduce&&window.innerWidth>=980&&window.innerHeight>=740)?'pin':'simple';
    if(want===mode) return; mode=want;
    if(want==='pin'){ if(io) io.disconnect(); st.classList.add('pin'); cards.forEach(function(c){c.classList.remove('flipped');}); tick(); }
    else simple();
  }
  window.addEventListener('scroll',function(){ if(!queued){queued=true;requestAnimationFrame(tick);} },{passive:true});
  window.addEventListener('resize',function(){setMode();tick();});
  setMode();
})();

/* Trabajo destacado: vista de cada proyecto con galería que se desplaza hacia el lado */
(function(){
  var panel=document.getElementById('wpanel'); if(!panel) return;
  var EXTRA={'dl-m':'img/dl-m.jpg','dl-zonas':'img/dl-zonas.jpg','dl-res':'img/dl-res.jpg','dl-doc':'img/dl-doc.jpg','dl-mapa':'img/dl-mapa.jpg'};
  var P={
    doclujo:{tags:'Web · Clínica · Tres idiomas',title:'DocLujo',note:'Demo preparada para la clínica. No es su web oficial.',word:'Escultor',
      desc:'Propuesta de web para una clínica de medicina estética facial con consultas en La Orotava y Santa Cruz: el doctor como escultor del rostro, tratamientos con precio de partida y reserva en un toque.',
      list:['Rostro interactivo: se toca una zona y se ven técnica y precio','Antes y después que se compara deslizando','Mapa de Tenerife con sus dos consultas','Web en español, inglés y alemán, pensada para el móvil'],
      imgs:['dl-m','dl-zonas','dl-res','dl-doc','dl-mapa'],
      alts:['Portada de la demo de DocLujo en el móvil','Rostro interactivo con las zonas de tratamiento y sus precios','Comparador de antes y después en el móvil','Sección del doctor con su trayectoria','Mapa de Tenerife con las consultas de La Orotava y Santa Cruz']}
  };
  var track=document.getElementById('wp-track'), closeBtn=panel.querySelector('.wp-close'), opener=null;
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function open(key,btn){var d=P[key]; if(!d) return; opener=btn;
    document.getElementById('wp-tags').textContent=d.tags; document.getElementById('wp-title').textContent=d.title;
    document.getElementById('wp-desc').textContent=d.desc; document.getElementById('wp-note').textContent=d.note;
    var ul=document.getElementById('wp-list'); ul.textContent=''; d.list.forEach(function(t){ul.appendChild(el('li',null,t));});
    track.textContent='';
    var first=btn.querySelector('img'), im=el('img'); im.src=first.src; im.alt=first.alt; track.appendChild(im);
    track.appendChild(el('span','wp-word',d.word));
    d.imgs.forEach(function(k,i){var x=el('img'); x.src=EXTRA[k]; x.alt=d.alts[i]; x.loading='lazy'; track.appendChild(x);});
    track.scrollLeft=0; panel.scrollTop=0;
    panel.inert=false; panel.classList.add('open'); document.documentElement.style.overflow='hidden';
    setTimeout(function(){closeBtn.focus();},60);}
  function close(){ if(!panel.classList.contains('open')) return; panel.classList.remove('open'); panel.inert=true; document.documentElement.style.overflow=''; if(opener) opener.focus();}
  [].slice.call(document.querySelectorAll('.wcard')).forEach(function(b){b.addEventListener('click',function(){open(b.dataset.p,b);});});
  closeBtn.addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape') close();});
  track.addEventListener('wheel',function(e){ if(window.innerWidth<=860) return; if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){track.scrollLeft+=e.deltaY;e.preventDefault();}},{passive:false});
})();

/* Contacto: campo de puntos que se aparta del puntero y título que se reordena al pasar por encima */
(function(){
  var sec=document.getElementById('contacto'); if(!sec) return;
  var cv=sec.querySelector('canvas'), ctx=cv.getContext&&cv.getContext('2d'); if(!ctx) return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pts=[], W=0, H=0, mx=-9999, my=-9999, visible=false, raf=0;
  function build(){var dpr=Math.min(window.devicePixelRatio||1,2); W=cv.clientWidth; H=cv.clientHeight; if(!W||!H) return;
    cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); pts=[];
    var s=W<700?11:9, cx=W/2, cy=H*0.47, rx=Math.min(W*0.38,520), ry=H*0.3;
    for(var y=s/2;y<H;y+=s)for(var x=s/2;x<W;x+=s){
      var e=Math.pow((x-cx)/rx,2)+Math.pow((y-cy)/ry,2), wob=0.22*Math.sin(x*0.013)+0.18*Math.sin(y*0.021+x*0.007);
      if(e<1+wob && Math.random()>0.02) continue;
      var jx=x+(Math.random()-0.5)*s*0.7, jy=y+(Math.random()-0.5)*s*0.7; pts.push({hx:jx,hy:jy,x:jx,y:jy,vx:0,vy:0});}
    draw(false);}
  function draw(phys){ctx.clearRect(0,0,W,H); ctx.fillStyle='rgba(255,250,243,0.85)'; var R=110,R2=R*R;
    for(var i=0;i<pts.length;i++){var p=pts[i];
      if(phys){var dx=p.x-mx, dy=p.y-my, d2=dx*dx+dy*dy;
        if(d2<R2){var d=Math.sqrt(d2)||1, f=(1-d/R)*2.4; p.vx+=dx/d*f; p.vy+=dy/d*f;}
        p.vx+=(p.hx-p.x)*0.06; p.vy+=(p.hy-p.y)*0.06; p.vx*=0.82; p.vy*=0.82; p.x+=p.vx; p.y+=p.vy;}
      ctx.fillRect(p.x-1,p.y-1,2,2);}}
  function loop(){ if(!visible){raf=0;return;} draw(true); raf=requestAnimationFrame(loop);}
  sec.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top;},{passive:true});
  sec.addEventListener('pointerleave',function(){mx=my=-9999;});
  window.addEventListener('resize',build);
  build();
  if(!reduce) new IntersectionObserver(function(es){visible=es[0].isIntersecting; if(visible&&!raf) raf=requestAnimationFrame(loop);}).observe(sec);
  var h=document.getElementById('hablamos'), full=h.textContent, GL='abcdefghijklmnopqrstuvwxyz#%&*', busy=false;
  if(!reduce) h.addEventListener('pointerenter',function(){ if(busy) return; busy=true; var t0=performance.now();
    (function tick(now){var k=Math.min(1,(now-t0)/600), out='';
      for(var i=0;i<full.length;i++){var c=full.charAt(i); out+=(c===' '||c==='¿'||c==='?'||i/full.length<k)?c:GL.charAt((Math.random()*GL.length)|0);}
      h.textContent=out; if(k<1) requestAnimationFrame(tick); else {h.textContent=full; busy=false;}})(t0);});
})();

/* Puntero: estela de luz naranja que sigue al ratón y burbuja «Ver» sobre los proyectos (solo con ratón) */
(function(){
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches||window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('has-cur');
  var cv=document.createElement('canvas'); cv.className='cur-canvas'; cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv);
  var ver=document.createElement('div'); ver.className='cur-ver'; ver.textContent='Ver'; ver.setAttribute('aria-hidden','true'); document.body.appendChild(ver);
  var ctx=cv.getContext('2d'), W=0, H=0, trail=[], mx=0, my=0, bx=0, by=0, bs=0, bt=0, seen=false, raf=0, LIFE=320;
  function size(){var dpr=Math.min(window.devicePixelRatio||1,2); W=window.innerWidth; H=window.innerHeight; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);}
  size(); window.addEventListener('resize',size);
  function kick(){ if(!raf) raf=requestAnimationFrame(loop);}
  window.addEventListener('pointermove',function(e){ if(e.pointerType!=='mouse') return;
    mx=e.clientX; my=e.clientY; if(!seen){bx=mx;by=my;seen=true;}
    trail.push({x:mx,y:my,t:performance.now()});
    var t=e.target, hit=t&&t.closest?t.closest('[data-cursor="ver"]'):null; bt=hit?1:0; kick();},{passive:true});
  document.addEventListener('mouseleave',function(){bt=0;kick();});
  document.addEventListener('click',function(){bt=0;kick();});
  function loop(now){ raf=0;
    while(trail.length&&now-trail[0].t>LIFE) trail.shift();
    ctx.clearRect(0,0,W,H); ctx.lineCap='round';
    for(var i=1;i<trail.length;i++){var a=trail[i-1], b=trail[i], k=1-(now-b.t)/LIFE;
      ctx.strokeStyle='rgba(255,122,69,'+(k*0.8).toFixed(3)+')'; ctx.lineWidth=1+k*7; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();}
    bx+=(mx-bx)*0.2; by+=(my-by)*0.2; bs+=(bt-bs)*0.18;
    ver.style.transform='translate3d('+bx.toFixed(1)+'px,'+by.toFixed(1)+'px,0) scale('+bs.toFixed(3)+')';
    if(trail.length||Math.abs(bt-bs)>0.003||Math.abs(mx-bx)>0.5||Math.abs(my-by)>0.5) kick();}
})();
