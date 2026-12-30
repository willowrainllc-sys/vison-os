import React,{useEffect,useRef} from 'react';

/* ============================================================
   EyeOrb — Vision's living core.
   A REAL rendered 3D centerpiece (Three.js / WebGL):
   a glowing eye-orb crowning a neon tower over a night city,
   with orbiting rings and animated data arcs. Variants:
     eye   — Overview: tower + eye + city + arcs
     brain — Brains: synapse orb (node sphere + arcs), no tower
     swarm — Agents: commander eye + orbiting agent orbs
     hub   — Connectors: eye hub + ring of floating tiles
   Loading: tries the bundled 'three' module first, then the
   pinned CDN module, then degrades to an animated 2D canvas
   orb — the page never breaks and never shows a static image.
   ============================================================ */

const CDN_THREE='https://unpkg.com/three@0.160.0/build/three.module.js';
const NEON=[0x22d3ee,0xff2ea6,0x8b3dff,0xffb020,0x14e0c8,0xd8ff3d];

function glowTexture(THREE,inner,outer){
  const c=document.createElement('canvas');c.width=c.height=128;
  const x=c.getContext('2d');
  const g=x.createRadialGradient(64,64,2,64,64,64);
  g.addColorStop(0,inner);g.addColorStop(.35,outer);g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c);return t;
}
function irisTexture(THREE){
  const c=document.createElement('canvas');c.width=c.height=256;
  const x=c.getContext('2d');
  const g=x.createRadialGradient(128,128,8,128,128,128);
  g.addColorStop(0,'#0a0618');g.addColorStop(.18,'#1b0533');
  g.addColorStop(.34,'#ff2ea6');g.addColorStop(.52,'#ffb020');
  g.addColorStop(.72,'#22d3ee');g.addColorStop(.9,'#0b1030');g.addColorStop(1,'#05060a');
  x.fillStyle=g;x.beginPath();x.arc(128,128,128,0,7);x.fill();
  x.globalCompositeOperation='lighter';
  for(let i=0;i<90;i++){const a=Math.random()*Math.PI*2,r=34+Math.random()*66;
    x.strokeStyle=`hsla(${180+Math.random()*140},100%,70%,.35)`;x.lineWidth=1+Math.random()*2;
    x.beginPath();x.moveTo(128+Math.cos(a)*20,128+Math.sin(a)*20);
    x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r);x.stroke();}
  x.globalCompositeOperation='source-over';
  x.fillStyle='#02030a';x.beginPath();x.arc(128,128,30,0,7);x.fill();
  x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;
  x.beginPath();x.arc(128,128,31,0,7);x.stroke();
  const h=x.createRadialGradient(104,96,2,104,96,26);
  h.addColorStop(0,'rgba(255,255,255,.95)');h.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=h;x.beginPath();x.arc(104,96,26,0,7);x.fill();
  return new THREE.CanvasTexture(c);
}
function windowsTexture(THREE){
  const c=document.createElement('canvas');c.width=64;c.height=128;
  const x=c.getContext('2d');x.fillStyle='#04060d';x.fillRect(0,0,64,128);
  const cols=['#22d3ee','#ffb020','#ff2ea6','#e8f6ff','#14e0c8'];
  for(let i=0;i<70;i++){x.fillStyle=cols[i%cols.length];x.globalAlpha=.35+Math.random()*.65;
    x.fillRect(4+Math.floor(Math.random()*8)*7,6+Math.floor(Math.random()*16)*7,3.4,4.4);}
  const t=new THREE.CanvasTexture(c);return t;
}

function buildScene(THREE,canvas,variant){
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(42,1,.1,100);
  camera.position.set(0,2.3,12.2);camera.lookAt(0,1.35,0);
  scene.add(new THREE.AmbientLight(0x334,1.4));
  const key=new THREE.PointLight(0x8b3dff,60,40);key.position.set(0,4,3);scene.add(key);
  const rim=new THREE.PointLight(0x22d3ee,36,40);rim.position.set(-6,2,4);scene.add(rim);

  const root=new THREE.Group();scene.add(root);
  const winTex=windowsTexture(THREE);

  /* ---- neon city ---- */
  if(variant!=='brain'){
    const city=new THREE.Group();
    const geo=new THREE.BoxGeometry(1,1,1);
    for(let i=0;i<130;i++){
      const a=(i/130)*Math.PI*2+Math.random()*.05;
      const r=3.4+Math.random()*4.6;
      const h=.5+Math.random()*2.6;
      const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
        map:winTex,color:0x8899bb,roughness:.85,metalness:.25,
        emissive:0x0a1030,emissiveMap:winTex,emissiveIntensity:.9}));
      m.scale.set(.42+Math.random()*.5,h,.42+Math.random()*.5);
      m.position.set(Math.cos(a)*r,h/2-1.55,Math.sin(a)*r-1.2);
      city.add(m);
    }
    const ground=new THREE.Mesh(new THREE.CircleGeometry(9,48),
      new THREE.MeshBasicMaterial({color:0x05060f,transparent:true,opacity:.92}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-1.56;city.add(ground);
    root.add(city);
  }

  /* ---- tower (eye + hub) ---- */
  let eye;
  if(variant==='eye'||variant==='hub'){
    const tower=new THREE.Group();
    const dark=new THREE.MeshStandardMaterial({color:0x11131f,roughness:.35,metalness:.85});
    const tiers=[[1.15,.8],[.92,1.1],[.68,1.25],[.46,1.0]];
    let y=-1.5;
    tiers.forEach(([r,h],i)=>{
      const seg=new THREE.Mesh(new THREE.CylinderGeometry(r*.82,r,h,8),dark);
      seg.position.y=y+h/2;tower.add(seg);
      const band=new THREE.Mesh(new THREE.TorusGeometry(r*.86,.035,8,40),
        new THREE.MeshBasicMaterial({color:NEON[i%NEON.length]}));
      band.rotation.x=Math.PI/2;band.position.y=y+h;tower.add(band);
      y+=h;
    });
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(.05,.16,5.6,10,1,true),
      new THREE.MeshBasicMaterial({color:0xff2ea6,transparent:true,opacity:.32,
        blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));
    beam.position.y=y+1.1;tower.add(beam);
    root.add(tower);
    eye=new THREE.Group();eye.position.y=y+.95;root.add(eye);
  }

  /* ---- the eye / brain / swarm core ---- */
  const core=new THREE.Group();
  if(variant==='brain'){
    const N=420,pos=new Float32Array(N*3);
    for(let i=0;i<N;i++){
      const v=new THREE.Vector3().randomDirection().multiplyScalar(1.55+Math.random()*.35);
      v.y*=.78;pos.set([v.x,v.y,v.z],i*3);
    }
    const pg=new THREE.BufferGeometry();
    pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.11,map:glowTexture(THREE,'rgba(255,255,255,1)','rgba(139,61,255,.55)'),
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xcf9fff}));
    core.add(pts);
    const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.62,2),
      new THREE.MeshBasicMaterial({color:0x8b3dff,wireframe:true,transparent:true,opacity:.16}));
    wire.scale.y=.78;core.add(wire);
    core.position.y=1.2;
  }else{
    const host=eye||core;
    const ball=new THREE.Mesh(new THREE.SphereGeometry(1.02,48,48),
      new THREE.MeshBasicMaterial({map:irisTexture(THREE)}));
    host.add(ball);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({
      map:glowTexture(THREE,'rgba(255,210,120,.9)','rgba(255,46,166,.35)'),
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    halo.scale.set(4.6,4.6,1);host.add(halo);
    if(variant!=='eye'&&variant!=='hub'){core.position.y=1.2}
  }
  root.add(core);

  /* ---- orbiting rings ---- */
  const rings=[];
  [[2.1,.5,0x22d3ee],[2.55,-.35,0xff2ea6],[3.0,.22,0xffb020]].forEach(([r,tilt,col],i)=>{
    const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.016,8,140),
      new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85}));
    ring.rotation.x=Math.PI/2+tilt;ring.rotation.y=tilt*.7;
    (eye||core).add(ring);rings.push(ring);
  });

  /* ---- satellites: agent orbs / service tiles / synapse nodes ---- */
  const sats=[];
  const satCount=variant==='swarm'?48:variant==='hub'?10:variant==='brain'?26:14;
  const satTex=glowTexture(THREE,'rgba(255,255,255,1)','rgba(34,211,238,.4)');
  for(let i=0;i<satCount;i++){
    const col=NEON[i%NEON.length];
    let m;
    if(variant==='hub'){
      m=new THREE.Mesh(new THREE.BoxGeometry(.62,.62,.1),
        new THREE.MeshStandardMaterial({color:0x141828,roughness:.3,metalness:.6,
          emissive:col,emissiveIntensity:.55}));
    }else{
      m=new THREE.Sprite(new THREE.SpriteMaterial({map:satTex,color:col,
        transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
      m.scale.set(variant==='swarm'?.5:.62,variant==='swarm'?.5:.62,1);
    }
    m.userData={ang:(i/satCount)*Math.PI*2,rad:variant==='brain'?2.6:3.1+((i*7)%3)*.35,
      spd:.14+((i*13)%5)*.03,yOff:Math.sin(i*1.7)*.8};
    (eye||core).add(m);sats.push(m);
  }

  /* ---- data arcs with travelling pulses ---- */
  const arcs=[];
  const arcHost=eye||core;
  for(let i=0;i<(variant==='brain'?16:10);i++){
    const a=(i/10)*Math.PI*2+.4;
    const from=new THREE.Vector3(0,0,0);
    const to=new THREE.Vector3(Math.cos(a)*(3.4+Math.random()),.6+Math.random()*1.6,Math.sin(a)*1.6);
    const mid=from.clone().lerp(to,.5);mid.y+=1+Math.random()*.8;
    const curve=new THREE.QuadraticBezierCurve3(from,mid,to);
    const line=new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(42)),
      new THREE.LineBasicMaterial({color:NEON[i%NEON.length],transparent:true,opacity:.5}));
    arcHost.add(line);
    const pulse=new THREE.Sprite(new THREE.SpriteMaterial({map:satTex,color:NEON[i%NEON.length],
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    pulse.scale.set(.34,.34,1);arcHost.add(pulse);
    arcs.push({curve,pulse,off:Math.random()});
  }

  /* ---- dust particles ---- */
  const dn=260,dp=new Float32Array(dn*3);
  for(let i=0;i<dn;i++){dp[i*3]=(Math.random()-.5)*16;dp[i*3+1]=Math.random()*7-2;dp[i*3+2]=(Math.random()-.5)*10-1}
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
  scene.add(new THREE.Points(dg,new THREE.PointsMaterial({size:.05,color:0x67e8f9,transparent:true,opacity:.6})));

  const clock=new THREE.Clock();
  let raf=0,dead=false;
  const host=eye||core;
  function frame(){
    if(dead)return;
    const t=clock.getElapsedTime();
    root.rotation.y=Math.sin(t*.07)*.16;
    host.rotation.y=t*.12;
    host.position.y=(eye?host.position.y:1.2)+Math.sin(t*.9)*.07*(eye?0:1);
    if(eye)eye.children.forEach(()=>{});
    rings.forEach((r,i)=>{r.rotation.z=t*(.14+i*.05)*(i%2?-1:1)});
    sats.forEach((s,i)=>{
      const u=s.userData;const a=u.ang+t*u.spd;
      s.position.set(Math.cos(a)*u.rad,u.yOff+Math.sin(t*.8+i)*0.14,Math.sin(a)*u.rad*.62);
    });
    arcs.forEach(({curve,pulse,off})=>{pulse.position.copy(curve.getPoint((t*.22+off)%1))});
    const base=variant==='brain'?1.28:variant==='swarm'?1.06:1;
    const s=base*(1+Math.sin(t*1.6)*.022);host.scale.set(s,s,s);
    renderer.render(scene,camera);
    raf=requestAnimationFrame(frame);
  }
  function resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  frame();
  return {resize,dispose(){dead=true;cancelAnimationFrame(raf);renderer.dispose()}};
}

/* Animated 2D fallback — still alive, never a static picture. */
function fallback2D(canvas,variant){
  const x=canvas.getContext('2d');let raf=0,dead=false;const t0=performance.now();
  function frame(){
    if(dead)return;
    const w=canvas.width,h=canvas.height,t=(performance.now()-t0)/1000;
    x.clearRect(0,0,w,h);
    const cx=w/2,cy=h*.44,R=Math.min(w,h)*.21;
    const cols=['#22d3ee','#ff2ea6','#8b3dff','#ffb020','#14e0c8'];
    for(let i=0;i<3;i++){x.strokeStyle=cols[i];x.globalAlpha=.75;x.lineWidth=2;
      x.beginPath();x.ellipse(cx,cy,R*(1.35+i*.28),R*(.8+i*.16),t*(.14+i*.05)*(i%2?-1:1),0,7);x.stroke();}
    const g=x.createRadialGradient(cx,cy,4,cx,cy,R);
    g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffb020');g.addColorStop(.5,'#ff2ea6');
    g.addColorStop(.78,'#22d3ee');g.addColorStop(1,'rgba(5,6,10,0)');
    x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*(1+Math.sin(t*1.6)*.03),0,7);x.fill();
    x.fillStyle='#02030a';x.beginPath();x.arc(cx,cy,R*.26,0,7);x.fill();
    const n=variant==='swarm'?48:14;
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+t*.25;
      x.fillStyle=cols[i%5];x.shadowColor=cols[i%5];x.shadowBlur=12;
      x.beginPath();x.arc(cx+Math.cos(a)*R*1.8,cy+Math.sin(a)*R*1.05,R*.07,0,7);x.fill();}
    x.shadowBlur=0;
    raf=requestAnimationFrame(frame);
  }
  frame();
  return {dispose(){dead=true;cancelAnimationFrame(raf)}};
}

export default function EyeOrb({variant='eye',height=430,className=''}){
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current;if(!canvas)return;
    let engine=null,cancelled=false;
    const wrap=canvas.parentElement;
    const fit=()=>{const r=wrap.getBoundingClientRect();
      canvas.width=Math.max(280,r.width);canvas.height=height;
      canvas.style.width='100%';canvas.style.height=height+'px';
      engine&&engine.resize&&engine.resize(canvas.width,canvas.height)};
    (async()=>{
      let THREE=null;
      try{THREE=await import('three')}catch(e){
        try{THREE=await import(/* @vite-ignore */CDN_THREE)}catch(e2){THREE=null}}
      if(cancelled)return;
      fit();
      if(THREE){try{engine=buildScene(THREE,canvas,variant);fit()}catch(e){engine=fallback2D(canvas,variant)}}
      else engine=fallback2D(canvas,variant);
    })();
    const ro=new ResizeObserver(()=>fit());ro.observe(wrap);
    return ()=>{cancelled=true;ro.disconnect();engine&&engine.dispose&&engine.dispose()};
  },[variant,height]);
  return <div className={`eyeball-wrap ${className}`} style={{height}}>
    <canvas ref={ref} aria-label="Vision Core — live rendered 3D eye orb"/></div>;
}
