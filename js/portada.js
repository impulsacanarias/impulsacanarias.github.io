/* Portada «168 horas»: three.js + GSAP. Si algo falla, se queda en texto seguido (.still) */
{
const root=document.querySelector('.cv'), nav=document.querySelector('nav'), wa=document.querySelector('.wa');
/* menú claro u oscuro, y botón flotante fuera mientras se ve la portada */
const top=()=>{const b=root.getBoundingClientRect().bottom;nav.classList.toggle('on-dark',b>64);wa.classList.toggle('off',b>innerHeight*.6)};
addEventListener('scroll',top,{passive:true});addEventListener('resize',top);
const portada=()=>{
gsap.registerPlugin(ScrollTrigger,SplitText);
const $=s=>document.querySelector(s), stage=$('.cv-stage');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const DAYS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const TASKS=[['Contestar siempre lo mismo',2],['Pensar qué subir a Instagram',2],['Tener Google al día',1],['Responder reseñas',1]];
const hours=TASKS.map(t=>t[1]), MAX=8;

/* ---------- la semana: 7 x 24 bloques ---------- */
const DX=1.08, DZ=2.2, N=168;
const cell=(d,h)=>d*24+h;
const rnd=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(4217);
const base=[], lift=[], spin=[];
for(let d=0;d<7;d++)for(let h=0;h<24;h++){
  const day=Math.exp(-(((h-13.2)/5)**2));
  base.push({x:(h-11.5)*DX,z:(d-3)*DZ,y:.22+1.5*day+rnd()*.34*(.25+day),day});
  lift.push(2.6+rnd()*3.2); spin.push((rnd()-.5)*.5);
}
/* horas de trabajo repartidas, sin que dos tareas pisen el mismo bloque */
/* INE, Encuesta de Empleo del Tiempo 2024-2025, media diaria: cuidados personales 11:32 + hogar y familia 2:31 = 14:03.
   Por siete días, 98 horas. Quedan 70: diez al día */
const LIBRES=[8,9,10,11,12,13,16,17,18,19], ese=h=>LIBRES.includes(h)?0:1;
const pool=[];for(let d=0;d<6;d++)for(const h of LIBRES)pool.push(cell(d,h));
for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
const slots=TASKS.map((_,t)=>pool.slice(t*MAX,t*MAX+MAX));

const S={ess:0,rise:calm?1:0,lift:0,now:1,task:0,labs:0,wave:0,px:0,pz:0, az:0,pol:0,dist:0,tx:0,ty:0,tz:0,ox:0,oy:0};
const mix=Array.from({length:N},()=>({v:0}));
let r3=null;
try{
  const renderer=new THREE.WebGLRenderer({canvas:$('#cv-canvas'),antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#14212B');
  const cam=new THREE.PerspectiveCamera(24,1,2,500);
  scene.add(new THREE.HemisphereLight('#DCE9F2','#2A3B47',1.5));
  const sun=new THREE.DirectionalLight('#FFF1DC',3.1);sun.position.set(-15,17,9);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;sun.shadow.normalBias=.03;
  Object.assign(sun.shadow.camera,{left:-19,right:19,top:15,bottom:-15,near:1,far:60});scene.add(sun);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(240,240),new THREE.ShadowMaterial({color:'#050B10',opacity:.5}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const mesh=new THREE.InstancedMesh(new THREE.RoundedBoxGeometry(.94,2.6,2.04,3,.09),new THREE.MeshStandardMaterial({roughness:.62}),N);
  mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh);
  r3={renderer,scene,cam,mesh,sun};
}catch(e){root.classList.add('still','flat')}
if(calm)root.classList.add('still');
const still=root.classList.contains('still');
root.classList.add('on');

/* ---------- vistas de cámara: una por pantalla ---------- */
const phone=()=>innerWidth<=820;
/* en el móvil la semana se ve como un calendario: días a lo ancho, horas hacia abajo */
function fitPhone(q,pol,depth){
  const kids=[...$(q).children],top=68,room=Math.max(150,H-kids.reduce((a,e)=>a+e.offsetHeight+18,0)-top-34);
  return {az:Math.PI/2,pol,dist:H/(.425*Math.min(room/depth,W/23.5)),tx:0,ty:0,tz:0,ox:0,oy:.5-(top+room*.53)/H};
}
const VIEWS=()=>{
  if(phone())return [{az:.95,pol:1.08,dist:74,tx:0,ty:0,tz:0,ox:0,oy:-.24},fitPhone('.b1',.42,29),fitPhone('.bx',.62,26),fitPhone('.b2',.8,23),{az:1.12,pol:1.16,dist:104,tx:0,ty:1.6,tz:0,ox:0,oy:.15}];
  const k=Math.max(1,1.6/(W/H));
  return [{az:.5,pol:1.17,dist:46*k,tx:1,ty:0,tz:0,ox:-.07,oy:-.2},
    {az:0,pol:.36,dist:81*k,tx:0,ty:0,tz:0,ox:-.235,oy:0},
    {az:-.1,pol:.62,dist:80*k,tx:0,ty:0,tz:0,ox:-.235,oy:0},
    {az:0,pol:.7,dist:82*k,tx:0,ty:0,tz:0,ox:-.235,oy:0},
    {az:-.46,pol:1.16,dist:72*k,tx:0,ty:1.7,tz:0,ox:-.22,oy:-.03}];
};

/* ---------- etiquetas HTML pegadas a la escena ---------- */
const labs=$('#labs'), mk=(t,c='')=>{const e=document.createElement('span');e.className='lab '+c;e.textContent=t;labs.append(e);return e};
const dayL=DAYS.map((t,d)=>({e:mk(t),x:-13.4*DX,y:.2,z:(d-3)*DZ,a:1,d}));
const hourL=[0,6,12,18].map(h=>({e:mk(h+':00'),x:(h-11.5)*DX,y:-1.2,z:4.3*DZ,a:.5,h}));
const t0=new Date(), nowI=cell((t0.getDay()+6)%7,t0.getHours());
const nowL={e:mk('Ahora','now'),x:base[nowI].x,y:base[nowI].y+1.5,z:base[nowI].z,a:.5};

/* ---------- pintar ---------- */
const o=r3&&new THREE.Object3D(), cN=r3&&new THREE.Color('#2F4A5C'), cD=r3&&new THREE.Color('#F6F3EC'), cH=r3&&new THREE.Color('#22384A'), cO=r3&&new THREE.Color('#E2531F'), cc=r3&&new THREE.Color(), v=r3&&new THREE.Vector3();
/* coloca la semana según la pantalla */
function lay(){
  const f=phone()?-1:1;
  for(let i=0;i<N;i++)base[i].z=(Math.floor(i/24)-3)*DZ*f;
  dayL.forEach(L=>{L.z=(L.d-3)*DZ*f;L.e.textContent=f<0?'LMXJVSD'[L.d]:DAYS[L.d];L.a=f<0?.5:1});
  hourL.forEach(L=>{L.z=f<0?3.75*DZ:4.3*DZ;L.y=f<0?.2:-1.2;L.a=f<0?1:.5});
  nowL.z=base[nowI].z;
  if(r3)r3.sun.position.set(f<0?13:-15,17,f<0?11:9);
}
let W=0,H=0,dirty=true,clock=0;
const ease=t=>t<0?0:t>1?1:1-(1-t)**3;
function size(){
  W=stage.clientWidth;H=still?$('#cv-canvas').clientHeight:stage.clientHeight;
  if(!r3||!W||!H)return;
  r3.renderer.setPixelRatio(Math.min(devicePixelRatio||1,phone()?2:1.75));
  r3.renderer.setSize(W,H,false);r3.cam.aspect=W/H;dirty=true;
}
function draw(){
  if(!r3||!W)return;
  const {cam,mesh,renderer,scene}=r3;
  for(let i=0;i<N;i++){
    const b=base[i],d=Math.floor(i/24),h=i%24;
    const up=ease(S.rise*2.1-(h+d*1.6)/33*1.1);
    const e=ese(h)*ease(S.ess*1.7-(h/24+d/7)*.35);
    const w=(1-e)*S.wave*Math.exp(-((b.x-S.px)**2+(b.z-S.pz)**2)/5)*.75;
    const m=mix[i].v, k=ease(S.lift*1.5-(i*7%11)/22)*m;
    const bob=k?Math.sin(clock*.9+i)*.16*k:0;
    o.position.set(b.x,-1.3+(b.y*(1-e)+.07*e+w+Math.max(m*.55*S.task,i===nowI?S.now*.55:0))*up-(1-up)*.2+k*lift[i]+bob+(k>0?k*.6:0),b.z);
    o.rotation.set(0,spin[i]*k,spin[i]*.4*k);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
    cc.copy(cN).lerp(cD,Math.min(1,b.day*1.25));if(e)cc.lerp(cH,e);
    cc.lerp(cO,Math.min(1,Math.max(m*S.task,i===nowI?S.now:0)));mesh.setColorAt(i,cc);
  }
  mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  const sp=Math.sin(S.pol);
  cam.position.set(S.tx+S.dist*sp*Math.sin(S.az),S.ty+S.dist*Math.cos(S.pol),S.tz+S.dist*sp*Math.cos(S.az));
  cam.lookAt(S.tx,S.ty,S.tz);
  cam.setViewOffset(W,H,S.ox*W,S.oy*H,W,H);cam.updateMatrixWorld();
  renderer.render(scene,cam);
  if(still)return;
  const put=(L,al)=>{L.e.style.opacity=al;if(al<=.01)return;v.set(L.x,L.y,L.z).project(cam);
    const dx=L.a===1?'-100%':'-50%';L.e.style.transform=`translate(${((v.x+1)/2*W).toFixed(1)}px,${((1-v.y)/2*H).toFixed(1)}px) translate(${dx},${L===nowL?'-140%':'-50%'})`};
  dayL.forEach(L=>put(L,S.labs));hourL.forEach(L=>put(L,S.labs));put(nowL,S.now*ease(S.rise*3-2));
}

/* ---------- horas del visitante ---------- */
const words=n=>n+(n===1?' hora':' horas');
$('#rows').innerHTML=TASKS.map((t,i)=>`<div class="row"><span id="t${i}">${t[0]}</span><div class="st" role="group" aria-labelledby="t${i}"><button type="button" data-i="${i}" data-d="-1" aria-label="Una hora menos"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button><output aria-live="polite"></output><button type="button" data-i="${i}" data-d="1" aria-label="Una hora más"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12M9 3v12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div></div>`).join('');
function sync(quick){
  const total=hours.reduce((a,b)=>a+b,0);
  document.querySelectorAll('.row').forEach((r,i)=>{r.querySelector('output').textContent=hours[i];const b=r.querySelectorAll('button');b[0].disabled=hours[i]===0;b[1].disabled=hours[i]===MAX});
  $('#n').textContent=words(total);
  $('#cv-wa').href='https://wa.me/34636420160?text='+encodeURIComponent(total?`Hola. Se me van ${words(total)} a la semana en tareas del negocio. ¿Cuál me quitan primero?`:'Hola. Quiero quitarme trabajo del negocio. ¿Por dónde empezamos?');
  slots.forEach((s,t)=>s.forEach((i,k)=>{const on=k<hours[t]?1:0;
    if(quick||still)mix[i].v=on;else gsap.to(mix[i],{v:on,duration:on?.7:.35,ease:on?'back.out(2.6)':'power2.out',onUpdate:()=>dirty=true})}));
  dirty=true;if(still)draw();
}
$('#rows').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;hours[i]=Math.max(0,Math.min(MAX,hours[i]+ +b.dataset.d));sync()});

/* ---------- movimiento ---------- */
let tl;
function story(){
  lay();const V=VIEWS();Object.assign(S,V[0],{ess:0,lift:0,now:1,task:0,labs:0});
  gsap.set('.b1,.bx,.b2,.b3',{autoAlpha:0});
  tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:'.cv',start:'top top',end:'bottom bottom',scrub:.6,invalidateOnRefresh:false},onUpdate:()=>dirty=true});
  const show=(q,at)=>tl.fromTo(q,{autoAlpha:0,y:50},{autoAlpha:1,y:0,duration:.35,ease:'power2.out'},at);
  const hide=(q,at)=>tl.to(q,{autoAlpha:0,y:-50,duration:.25,ease:'power2.in'},at);
  hide('.b0',.12);
  tl.to(S,{...V[1],duration:.9},.1).to(S,{now:0,duration:.2},.1).to(S,{labs:1,duration:.3},.8);show('.b1',.72);
  hide('.b1',1.4);tl.to(S,{...V[2],duration:.8},1.4).to(S,{ess:1,duration:.95,ease:'power1.inOut'},1.45);show('.bx',1.75);
  hide('.bx',2.7);tl.to(S,{...V[3],duration:.7},2.7).to(S,{task:1,duration:.5},2.9);show('.b2',3.05);
  hide('.b2',4.1);tl.to(S,{labs:0,duration:.2},4.05).to(S,{...V[4],duration:.9},4.1).to(S,{lift:1,duration:1.1,ease:'power1.inOut'},4.25);show('.b3',4.65);
  tl.to({},{duration:.35},5.35);
  tl.addLabel('cuenta',3.65);
}
size();sync(true);
if(still){lay();Object.assign(S,VIEWS()[1],{ox:0,oy:0,dist:phone()?92:52,ess:1,task:1,now:0,rise:1});draw();addEventListener('resize',()=>{size();draw()});
  $('#go').onclick=()=>$('#cuenta').scrollIntoView()}
else{
  story();
  const boot=()=>{
    gsap.to(S,{rise:1,duration:2.2,ease:'power2.out',onUpdate:()=>dirty=true});
    if(performance.now()>1500||scrollY>50)return; /* si la carga fue lenta, el título ya se está leyendo: no se toca */
    const sp=SplitText.create('.b0 h1',{type:'words,chars',mask:'words',aria:'auto'});
    gsap.set('.b0 h1 .word-mask, .b0 h1 > *',{paddingBottom:'.12em',marginBottom:'-.12em'});
    gsap.from(sp.chars,{yPercent:115,duration:1,stagger:.028,ease:'power4.out',onComplete:()=>sp.revert()});
    gsap.from('.b0 p,.b0 .btn',{y:24,opacity:0,duration:.8,stagger:.09,delay:.5,ease:'power3.out',clearProps:'opacity,transform'});
  };
  (document.fonts?.ready||Promise.resolve()).then(boot);
  $('#go').onclick=()=>{const st=tl.scrollTrigger;scrollTo({top:st.start+(st.end-st.start)*tl.labels.cuenta/tl.duration(),behavior:'smooth'})};
  let lw=innerWidth,to;
  addEventListener('resize',()=>{size();if(innerWidth!==lw){lw=innerWidth;clearTimeout(to);to=setTimeout(()=>{tl.scrollTrigger.kill();tl.kill();gsap.set('.beat',{clearProps:'all'});story();ScrollTrigger.refresh()},150)}});
  if(r3&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),-1),p2=new THREE.Vector2(),hit=new THREE.Vector3();
    const up=()=>dirty=true,qx=gsap.quickTo(S,'px',{duration:.5,ease:'power3',onUpdate:up}),qz=gsap.quickTo(S,'pz',{duration:.5,ease:'power3',onUpdate:up}),qw=gsap.quickTo(S,'wave',{duration:.6,onUpdate:up});
    stage.addEventListener('pointermove',e=>{p2.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(p2,r3.cam);if(ray.ray.intersectPlane(pl,hit)){qx(hit.x);qz(hit.z);qw(1)}});
    stage.addEventListener('pointerleave',()=>qw(0));
  }
  let seen=true;new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(stage);
  gsap.ticker.add(t=>{clock=t;if(!seen)return;if(S.lift>.02)dirty=true;if(dirty){dirty=false;draw()}});
}
};
try{portada()}catch(e){console.error(e);root.classList.add('still','flat')}
top();
}
