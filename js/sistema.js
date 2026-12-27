/* Sistema Impulsa en 3D: 3 formas de partículas (nube, embudo, anillo) que se transforman con el scroll */
function sistema(){
  var sec=document.getElementById('sistema'); if(!sec) return;
  var steps=[].slice.call(sec.querySelectorAll('.s3')), bars=[].slice.call(sec.querySelectorAll('.sys3d-bar b')), hint=sec.querySelector('.sys3d-hint');
  var canvas=document.getElementById('sys3d-canvas');
  function fallback(){sec.classList.add('no3d');steps.forEach(function(s){s.classList.add('on')});}
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){fallback();return;}
  var ok=false; try{var tc=document.createElement('canvas');ok=!!(window.THREE&&(tc.getContext('webgl')||tc.getContext('experimental-webgl')));}catch(e){}
  if(!ok){fallback();return;}
  var renderer; try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:false,alpha:true,powerPreference:'high-performance'});}catch(e){fallback();return;}
  var PR=Math.min(window.devicePixelRatio||1,1.5); renderer.setPixelRatio(PR);
  var scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(45,1,0.1,50); cam.position.set(0,0,7);
  var small=window.innerWidth<760, N=small?3500:7000;
  var A=new Float32Array(N*3), B=new Float32Array(N*3), C=new Float32Array(N*3), R=new Float32Array(N);
  for(var i=0;i<N;i++){
    /* 1. Atraer: nube esférica */
    var t=(i+0.5)/N, inc=Math.acos(1-2*t), az=Math.PI*(1+Math.sqrt(5))*i, rad=1.7*(0.82+Math.random()*0.18);
    A[i*3]=rad*Math.sin(inc)*Math.cos(az); A[i*3+1]=rad*Math.cos(inc); A[i*3+2]=rad*Math.sin(inc)*Math.sin(az);
    /* 2. Convertir: embudo */
    var h=Math.random(), rr=0.12+Math.pow(1-h,1.6)*1.7, an=Math.random()*Math.PI*2, jit=1+(Math.random()-0.5)*0.14;
    B[i*3]=Math.cos(an)*rr*jit; B[i*3+1]=1.7-h*3.4; B[i*3+2]=Math.sin(an)*rr*jit;
    /* 3. Repetir: anillo */
    var u=Math.random()*Math.PI*2, v=Math.random()*Math.PI*2, tr=0.38*Math.sqrt(Math.random()), ring=1.4+tr*Math.cos(v);
    C[i*3]=ring*Math.cos(u); C[i*3+1]=ring*Math.sin(u); C[i*3+2]=tr*Math.sin(v);
    R[i]=Math.random();
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(A,3));
  g.setAttribute('pB',new THREE.BufferAttribute(B,3));
  g.setAttribute('pC',new THREE.BufferAttribute(C,3));
  g.setAttribute('aR',new THREE.BufferAttribute(R,1));
  var U={uM1:{value:0},uM2:{value:0},uT:{value:0},uS:{value:small?34:30},uPR:{value:PR},uC1:{value:new THREE.Color('#e8572a').convertLinearToSRGB()},uC2:{value:new THREE.Color('#f6efe4').convertLinearToSRGB()}};
  var mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:['uniform float uM1,uM2,uT,uS,uPR;','attribute vec3 pB;','attribute vec3 pC;','attribute float aR;','varying float vR;',
      'void main(){','vec3 p=mix(position,pB,uM1);','p=mix(p,pC,uM2);','float w=aR*6.2831;',
      'p+=0.035*vec3(sin(uT*0.9+w*3.0),cos(uT*0.8+w*5.0),sin(uT*0.7+w*7.0));',
      'vec4 mv=modelViewMatrix*vec4(p,1.0);','gl_Position=projectionMatrix*mv;','gl_PointSize=uS*uPR*(0.45+aR*0.9)/-mv.z;','vR=aR;','}'].join('\n'),
    fragmentShader:['uniform vec3 uC1,uC2;','varying float vR;',
      'void main(){','vec2 q=gl_PointCoord-0.5;','float d=length(q);','if(d>0.5) discard;','float al=smoothstep(0.5,0.05,d);',
      'vec3 col=mix(uC1,uC2,smoothstep(0.62,1.0,vR));','gl_FragColor=vec4(col,al*0.85);','}'].join('\n')});
  var pts=new THREE.Points(g,mat); pts.frustumCulled=false;
  var grp=new THREE.Group(); grp.add(pts); scene.add(grp);
  function size(){var w=canvas.clientWidth,hh=canvas.clientHeight; if(!w||!hh) return; renderer.setSize(w,hh,false); cam.aspect=w/hh; cam.updateProjectionMatrix();
    small=w<760; if(small){grp.position.set(0,1.05,0);grp.scale.setScalar(0.74);}else{grp.position.set(1.8,0,0);grp.scale.setScalar(1);}}
  function ss(e0,e1,x){var k=Math.min(1,Math.max(0,(x-e0)/(e1-e0)));return k*k*(3-2*k);}
  var cur=-1;
  function update(){var rect=sec.getBoundingClientRect(), total=sec.offsetHeight-window.innerHeight, p=total>0?Math.min(1,Math.max(0,-rect.top/total)):0, k=p*3;
    U.uM1.value=ss(0.75,1.25,k); U.uM2.value=ss(1.75,2.25,k);
    var idx=k<1?0:(k<2?1:2); if(idx!==cur){cur=idx;steps.forEach(function(s,j){s.classList.toggle('on',j===idx)});}
    bars.forEach(function(b,j){b.style.transform='scaleX('+Math.min(1,Math.max(0,k-j))+')'});
    if(hint) hint.style.opacity=p>0.03?0:1;
    return p;}
  var tx=0,ty=0,rx=0,ry=0,time=0,last=0,visible=false,raf=0;
  window.addEventListener('pointermove',function(e){tx=(e.clientX/window.innerWidth-0.5)*0.7;ty=(e.clientY/window.innerHeight-0.5)*0.4;},{passive:true});
  function frame(now){ if(!visible){raf=0;return;}
    var dt=last?Math.min(0.05,(now-last)/1000):0; last=now; time+=dt; U.uT.value=time;
    var p=update(); rx+=(ty-rx)*0.05; ry+=(tx-ry)*0.05;
    grp.rotation.set(0.25+rx, time*0.12+p*Math.PI*1.2+ry, 0);
    renderer.render(scene,cam); raf=requestAnimationFrame(frame);}
  new IntersectionObserver(function(es){visible=es[0].isIntersecting; if(visible&&!raf){last=0;raf=requestAnimationFrame(frame);}}).observe(sec);
  window.addEventListener('resize',size); size(); update(); renderer.render(scene,cam);
}

{const sec=document.getElementById('sistema');const ob=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){ob.disconnect();sistema()}},{rootMargin:'100% 0px'});ob.observe(sec)}
