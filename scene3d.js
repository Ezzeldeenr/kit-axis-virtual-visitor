import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

try {

const host = document.querySelector('.scene, .floor-wrap');
if (!host) throw new Error('3D scene host not found');
const departmentView = host.classList.contains('floor-wrap');
// Do not hide the existing CSS/SVG headquarters until WebGL has actually initialized.

if (departmentView) { host.style.position='relative'; host.style.height='min(68vh,620px)'; host.style.minHeight='390px'; }
const canvas = document.createElement('canvas');
canvas.className = 'hq-canvas';
canvas.setAttribute('aria-label', 'مقر KIT AXIS ثلاثي الأبعاد تفاعلي');
host.prepend(canvas);

let renderer;
try {
 renderer = new THREE.WebGLRenderer({ canvas, antialias: (window.devicePixelRatio || 1) < 1.5, alpha: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false });
} catch (error) {
 console.error('KIT AXIS 3D unavailable; keeping the built-in headquarters view.', error);
 canvas.remove();
 throw error;
}
host.classList.add('is-3d');
if (departmentView) { const oldSvg=host.querySelector('svg'); if(oldSvg) oldSvg.style.display='none'; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.shadowMap.enabled = !departmentView && (window.devicePixelRatio || 1) > 1;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#081827');
scene.fog = new THREE.Fog('#081827', 28, 58);
const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
const target = new THREE.Vector3(0, 0, 0);
let radius = 27, azimuth = Math.PI / 4, elevation = .78;
const requestedDept = new URLSearchParams(location.search).get('dept');
const focusByDept = {engineering:[-7,-4],meeting:[0,-4],design:[7,-4],product:[-7,4],leadership:[0,4],qa:[7,4],operations:[0,0]};
if (departmentView && focusByDept[requestedDept]) { target.set(focusByDept[requestedDept][0],0,focusByDept[requestedDept][1]); radius=14; elevation=.88; }
function placeCamera() {
  camera.position.set(target.x + radius * Math.sin(azimuth) * Math.cos(elevation), target.y + radius * Math.sin(elevation), target.z + radius * Math.cos(azimuth) * Math.cos(elevation));
  camera.lookAt(target);
}
placeCamera();

scene.add(new THREE.HemisphereLight(0xa9d7f0, 0x18202b, 2.0));
const key = new THREE.DirectionalLight(0xffd28a, 3.2);
key.position.set(-9, 18, 12); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
const fill = new THREE.PointLight(0x2b9ec2, 35, 35); fill.position.set(10, 9, -8); scene.add(fill);

const mat = (color, metalness=0, roughness=.65) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
const navy = mat('#10283a'), wall = mat('#1b3b50'), gold = mat('#d7a64f', .55, .3), glass = new THREE.MeshPhysicalMaterial({color:'#39718a', metalness:.25, roughness:.22, transparent:true, opacity:.48}), wood = mat('#98663a'), screenMat = new THREE.MeshStandardMaterial({color:'#1ba0c2', emissive:'#08718e', emissiveIntensity:1.4, metalness:.2, roughness:.25});
const floor = new THREE.Mesh(new THREE.BoxGeometry(22,.45,16), mat('#142c3d',.25,.48)); floor.position.y=-.25; floor.receiveShadow=true; scene.add(floor);
const grid = new THREE.GridHelper(22,22,'#b58a48','#29465a'); grid.position.y=.01; scene.add(grid);
const roomDefs = [
  {id:'engineering',name:'ENGINEERING',x:-7,z:-4,w:6.2,d:5.1},
  {id:'meeting',name:'MEETING ROOM',x:0,z:-4,w:6.2,d:5.1},
  {id:'design',name:'DESIGN & UI/UX',x:7,z:-4,w:6.2,d:5.1},
  {id:'product',name:'PRODUCT',x:-7,z:4,w:6.2,d:5.1},
  {id:'leadership',name:'LEADERSHIP',x:0,z:4,w:6.2,d:5.1},
  {id:'qa',name:'QUALITY & QA',x:7,z:4,w:6.2,d:5.1},
  {id:'operations',name:'OPERATIONS & SUPPORT',x:0,z:0,w:5.3,d:2.5}
];
const clickable=[];
function box(parent, size, position, material, cast=true) {
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material); mesh.position.set(...position); mesh.castShadow=cast; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function label(text, x, z) {
 if (departmentView) return;
 const c=document.createElement('canvas'); c.width=512; c.height=96; const ctx=c.getContext('2d');
 ctx.fillStyle='rgba(5,17,29,.88)'; ctx.strokeStyle='#e2b65e'; ctx.lineWidth=5; ctx.roundRect(4,4,504,88,18); ctx.fill(); ctx.stroke();
 ctx.fillStyle='#ffe0a0'; ctx.font='bold 34px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(text,256,49);
 const texture=new THREE.CanvasTexture(c); texture.colorSpace=THREE.SRGBColorSpace;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture, transparent:true, depthTest:false}));
 sprite.position.set(x,2.35,z); sprite.scale.set(4.2,.8,1); scene.add(sprite);
 return sprite;
}
function makeDesk(parent,x,z) {
 box(parent,[1.35,.16,.72],[x,.92,z],wood);
 box(parent,[.09,.9,.09],[x-.53,.43,z-.25],gold,false); box(parent,[.09,.9,.09],[x+.53,.43,z-.25],gold,false);
 box(parent,[.72,.48,.07],[x,1.27,z-.22],mat('#13202b',.35,.25));
 box(parent,[.63,.37,.025],[x,1.27,z-.175],screenMat,false);
 const chair= new THREE.Mesh(new THREE.CylinderGeometry(.28,.3,.16,12),mat('#263f53')); chair.position.set(x, .62,z+.65); parent.add(chair);
}
function makeRoom(def) {
 const group=new THREE.Group(); group.position.set(def.x,0,def.z); scene.add(group);
 const base=box(group,[def.w,.18,def.d],[0,.12,0],navy); base.userData.dept=def.id; clickable.push(base);
 // low perimeter walls with open front
 box(group,[def.w,.95,.16],[0,.58,-def.d/2],wall);
 box(group,[.16,.95,def.d],[ -def.w/2,.58,0],wall);
 box(group,[.16,.95,def.d],[ def.w/2,.58,0],wall);
 box(group,[def.w,.95,.16],[0,.58,def.d/2],wall);
 box(group,[def.w+.08,.1,def.d+.08],[0,1.12,0],gold,false);
 if(def.id==='meeting') {
   box(group,[2.7,.18,1.25],[0,.72,0],wood);
   for(let i=0;i<6;i++){const a=i*Math.PI/3; const chair=new THREE.Mesh(new THREE.CylinderGeometry(.23,.25,.16,12),mat('#35566c'));chair.position.set(Math.cos(a)*1.75,.55,Math.sin(a)*.95);group.add(chair);}
 } else if(def.id==='leadership') {
   box(group,[2.2,.18,1.1],[0,.72,0],gold);
   box(group,[.9,.5,.08],[0,1.05,-.42],mat('#121c27'));
 } else {
   const xs=def.w>6?[-1.65,0,1.65]:[-1,1];
   const zs=def.d>4?[-1.1,1.05]:[0];
   xs.forEach(x=>zs.forEach(z=>makeDesk(group,x,z)));
 }
 label(def.name,def.x,def.z);
 return group;
}
roomDefs.forEach(makeRoom);
// central reception and connected walkways
const hub= new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.8,.55,8),gold); hub.position.set(0,.38,0); hub.castShadow=true; scene.add(hub);
const core= new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,.48,8),mat('#182f42',.35,.28));core.position.set(0,.83,0);scene.add(core);
const kText=label('KIT AXIS · HQ',0,0); if (kText) { kText.position.y=2.4; kText.scale.set(3.6,.7,1); }
// Plants add visual warmth
for(const [x,z] of [[-10,-7],[10,-7],[-10,7],[10,7]]) {
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(.35,.42,.55,12),wood);pot.position.set(x,.27,z);scene.add(pot);
 const leaves=new THREE.Mesh(new THREE.SphereGeometry(.55,12,10),mat('#267b62'));leaves.position.set(x,.9,z);leaves.scale.y=1.25;leaves.castShadow=true;scene.add(leaves);
}
const people=[];
function person(color,path,speed,offset) {
 const g=new THREE.Group(); const body=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.52,4,8),mat(color));body.position.y=.55;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),mat('#d7aa86'));head.position.y=.98;g.add(head);
 const badge=new THREE.Mesh(new THREE.SphereGeometry(.07,8,8),gold);badge.position.set(.12,.63,.16);g.add(badge);scene.add(g);
 people.push({g,path,speed,offset});
}
const routes=[
 [[-8,1,-6],[-5,1,-6],[-3,1,-1],[-1,1,0],[0,1,0]],
 [[7,1,-6],[9,1,-4],[8,1,0],[4,1,1],[1,1,0]],
 [[-8,1,5],[-8,1,2],[-4,1,1],[-1,1,0]],
 [[7,1,5],[6,1,2],[3,1,1],[0,1,0]],
 [[-1,1,-6],[0,1,-3],[0,1,0],[1,1,3],[0,1,6]],
 [[-10,1,0],[-7,1,0],[-4,1,0],[-1,1,0]]
];
routes.forEach((p,i)=>person(i%2?'#48c9bb':'#e3b45e',p,0.12+i*.012,i*1.7));
function animatePeople(t) {
 people.forEach(p=>{
  const pts=p.path.map(v=>new THREE.Vector3(...v)); const lengths=[];let total=0;
  for(let i=0;i<pts.length-1;i++){const d=pts[i].distanceTo(pts[i+1]);lengths.push(d);total+=d;}
  let dist=((t*p.speed+p.offset)%total+total)%total,idx=0;
  while(idx<lengths.length-1&&dist>lengths[idx]){dist-=lengths[idx];idx++;}
  const a=pts[idx],b=pts[idx+1],u=dist/lengths[idx];p.g.position.lerpVectors(a,b,u);p.g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
 });
}
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
canvas.addEventListener('click',e=>{
 if(dragged)return;
 const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);raycaster.setFromCamera(pointer,camera);
 const hit=raycaster.intersectObjects(clickable,false)[0];if(hit?.object.userData.dept)location.href='campus.html?dept='+hit.object.userData.dept;
});
let down=false,dragged=false,lastX=0,lastY=0;
canvas.addEventListener('pointerdown',e=>{down=true;dragged=false;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>3)dragged=true;azimuth-=dx*.006;elevation=THREE.MathUtils.clamp(elevation+dy*.004,.28,1.15);lastX=e.clientX;lastY=e.clientY;placeCamera();});
canvas.addEventListener('pointerup',()=>{down=false;setTimeout(()=>dragged=false,0);});
canvas.addEventListener('wheel',e=>{e.preventDefault();radius=THREE.MathUtils.clamp(radius+e.deltaY*.018,17,38);placeCamera();},{passive:false});
const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);
else window.addEventListener('resize',resize,{passive:true});
resize();
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();console.warn('KIT AXIS 3D graphics context was lost. Reload the page to restore it.');},{passive:false});
const clock=new THREE.Clock();
let firstFrameRendered=false;
let stopped=false;
const diagnostic=document.createElement('div');
diagnostic.setAttribute('role','status');
diagnostic.style.cssText='position:absolute;z-index:20;top:12px;left:12px;right:12px;max-width:560px;margin:auto;padding:9px 12px;border:1px solid #d7a64f;border-radius:10px;background:#071522ee;color:#ffe0a0;font:12px/1.6 Tahoma,Arial,sans-serif;text-align:center;direction:rtl;pointer-events:none';
diagnostic.textContent='جارٍ تشغيل مشهد المقر ثلاثي الأبعاد…';
host.appendChild(diagnostic);
function restoreFallback(error, phase) {
 if (stopped) return;
 stopped=true;
 console.error('KIT AXIS 3D render failure ('+phase+'):',error);
 diagnostic.textContent='تعذر عرض المشهد ثلاثي الأبعاد: '+(error?.message || String(error));
 diagnostic.style.color='#ffd0c8';
 diagnostic.style.borderColor='#d46b5e';
 canvas.remove();
 host.classList.remove('is-3d');
 if (departmentView) { const oldSvg=host.querySelector('svg'); if(oldSvg) oldSvg.style.display=''; }
}
function frame(){
 if(stopped || !renderer.getContext()) return;
 try {
  animatePeople(clock.getElapsedTime());
  renderer.render(scene,camera);
  if(!firstFrameRendered) {
   firstFrameRendered=true;
   diagnostic.remove();
   console.info('KIT AXIS 3D: first WebGL frame rendered', {width:canvas.width,height:canvas.height,renderer:renderer.info.render});
  }
  requestAnimationFrame(frame);
 } catch(error) {
  restoreFallback(error,'animation/render loop');
 }
}
try {
 const gl=renderer.getContext();
 if(!gl || gl.isContextLost()) throw new Error('WebGL context unavailable or lost');
 if(host.clientWidth<2 || host.clientHeight<2) throw new Error('3D host has zero size: '+host.clientWidth+'×'+host.clientHeight);
 frame();
} catch(error) {
 restoreFallback(error,'first frame');
}

} catch (error) {
 console.error('KIT AXIS 3D scene failed during startup; restoring the built-in headquarters view.', error);
 const failedHost = document.querySelector('.scene, .floor-wrap');
 if (failedHost) {
  failedHost.classList.remove('is-3d');
  failedHost.querySelectorAll('.hq-canvas').forEach(node => node.remove());
  const fallbackSvg = failedHost.querySelector('svg');
  if (fallbackSvg) fallbackSvg.style.display = '';
  const diagnostic=document.createElement('div');
  diagnostic.textContent='تعذر تشغيل 3D: '+(error?.message || String(error));
  diagnostic.style.cssText='position:absolute;z-index:20;top:12px;left:12px;right:12px;padding:9px;background:#071522ee;color:#ffd0c8;border:1px solid #d46b5e;border-radius:10px;font:12px Tahoma;text-align:center;direction:rtl';
  failedHost.appendChild(diagnostic);
 }
}
