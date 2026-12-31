import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bdcff);
scene.fog = new THREE.Fog(0x9bdcff, 34, 115);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 250);
camera.position.set(0, 7, 12);

const renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff6ff, 0x684c91, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d4, 2.2);
sun.position.set(-12, 22, 10); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat = (color, roughness=.75, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const grass = mat(0x68c98e), grass2=mat(0x8be6a6), stone=mat(0x9a8cbd), pink=mat(0xff8fd5), purple=mat(0x7951b8), gold=mat(0xffd86e,.35,.35);
const ground = new THREE.Mesh(new THREE.CircleGeometry(29,64), grass);
ground.rotation.x=-Math.PI/2; ground.position.y=-.18; ground.receiveShadow=true; scene.add(ground);
const islandEdge = new THREE.Mesh(new THREE.CylinderGeometry(28,24,2.1,64), mat(0x7152a6));
islandEdge.position.y=-1.15; islandEdge.receiveShadow=true; scene.add(islandEdge);

function box(w,h,d,material,x,y,z, cast=true) {
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); m.position.set(x,y,z); m.castShadow=cast; m.receiveShadow=true; scene.add(m); return m;
}
function sphere(r,material,x,y,z) {
  const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),material); m.position.set(x,y,z); m.castShadow=true; scene.add(m); return m;
}
function tree(x,z,s=1) {
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18*s,.28*s,1.6*s,8),mat(0x80503e)); trunk.position.set(x,.65*s,z); trunk.castShadow=true; scene.add(trunk);
  const crown=sphere(.9*s,mat(0x42ad83),x,1.65*s,z); crown.scale.set(1,1.1,1);
  sphere(.48*s,mat(0x69d69d),x+.45*s,1.75*s,z-.12*s);
}
for(let i=0;i<19;i++){const a=i/19*Math.PI*2; tree(Math.cos(a)*19,Math.sin(a)*19,.7+Math.random()*.5);}
for(let i=0;i<24;i++){
 const a=Math.random()*Math.PI*2,r=5+Math.random()*19;
 const f=sphere(.13+Math.random()*.13,mat([0xffc4ec,0xffe78c,0xa7f6ff][i%3]),Math.cos(a)*r,.25,Math.sin(a)*r);
 f.scale.y=1.8;
}

function buildCastle(){
  box(8,4,5,stone,0,2.0,-11);
  box(9, .5,5.5,gold,0,4.1,-11);
  for(const x of [-3.5,3.5]) for(const z of [-13,-9]){
    const tower=new THREE.Mesh(new THREE.CylinderGeometry(.85,.95,6,12),pink); tower.position.set(x,3,z); tower.castShadow=true; scene.add(tower);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(1.25,2.2,12),purple); roof.position.set(x,7.1,z); roof.castShadow=true; scene.add(roof);
  }
  const door=new THREE.Mesh(new THREE.CircleGeometry(1.15,32,0,Math.PI),purple); door.position.set(0,1.25,-8.47); door.rotation.z=Math.PI; scene.add(door);
  const arch=new THREE.Mesh(new THREE.TorusGeometry(1.2,.16,12,32,Math.PI),gold); arch.position.set(0,1.25,-8.45); scene.add(arch);
  for(let i=0;i<5;i++) box(1.5,.35,1.2,stone,0,.2+i*.32,-7.7+i*.4);
}
buildCastle();

function floatingIsland(x,y,z,s=1){
 const top=new THREE.Mesh(new THREE.CylinderGeometry(3.2*s,1.2*s,2.3*s,7),grass2); top.position.set(x,y,z); top.castShadow=true; scene.add(top);
 const bottom=new THREE.Mesh(new THREE.ConeGeometry(1.8*s,3.3*s,7),purple); bottom.position.set(x,y-2.5*s,z); bottom.rotation.y=.3; scene.add(bottom);
 for(let i=0;i<4;i++) sphere(.35*s,mat(0xffd5f2),x+(Math.random()-.5)*4*s,y+1.3*s,z+(Math.random()-.5)*3*s);
}
floatingIsland(-16,8,-22,1); floatingIsland(16,10,-25,1.1); floatingIsland(0,14,-38,1.25);

const player = new THREE.Group(); scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,5,10),pink); body.position.y=1.05; body.castShadow=true; player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.43,20,16),mat(0xffd9c5)); head.position.y=1.9; head.castShadow=true; player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.46,18,12,0,Math.PI*2,0,Math.PI*.58),mat(0x5a2f65)); hair.position.set(0,2.04,-.04); player.add(hair);
const eyeMat=mat(0x302448);
for(const x of [-.15,.15]){const e=sphere(.045,eyeMat,x,1.96,.39); player.remove(e); player.add(e);}
player.position.set(0,0,5);

const pet=new THREE.Group(); scene.add(pet);
const petBody=sphere(.38,mat(0xffd36c),-1,.45,6); pet.add(petBody); scene.remove(petBody);
const pb=new THREE.Mesh(new THREE.SphereGeometry(.38,18,14),mat(0xffd36c)); pb.position.y=.45; pb.castShadow=true; pet.add(pb);
const ph=new THREE.Mesh(new THREE.SphereGeometry(.28,18,14),mat(0xffe6a0)); ph.position.set(0,.75,.25); pet.add(ph);
for(const x of [-.15,.15]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.1,.28,8),pink); ear.position.set(x,1,.2); pet.add(ear);}
pet.position.set(-1,0,6);

const gems=[];
for(let i=0;i<16;i++){
 const a=i/16*Math.PI*2, r=5+(i%4)*3.2;
 const g=new THREE.Mesh(new THREE.OctahedronGeometry(.48),new THREE.MeshStandardMaterial({color:0x67f2ff,emissive:0x168bff,emissiveIntensity:1.1,metalness:.35,roughness:.2}));
 g.position.set(Math.cos(a)*r,.9,Math.sin(a)*r-2); g.castShadow=true; scene.add(g); gems.push(g);
}
const starGeo=new THREE.OctahedronGeometry(.28);
for(let i=0;i<18;i++){
 const st=new THREE.Mesh(starGeo,new THREE.MeshStandardMaterial({color:0xffe48b,emissive:0xffb52b,emissiveIntensity:.7}));
 const a=i/18*Math.PI*2; st.position.set(Math.cos(a)*12,3+Math.sin(i*2)*1.4,Math.sin(a)*12-5); scene.add(st);
}

let joy={x:0,y:0}, jumping=false, vy=0, collected=0, started=false, petCalled=false;
const gemsEl=document.querySelector('#gems'), levelEl=document.querySelector('#level'), mission=document.querySelector('#mission');
const toast=document.querySelector('#toast'), message=document.querySelector('#message');
function say(t){toast.textContent=t; toast.style.opacity=1; clearTimeout(say.timer); say.timer=setTimeout(()=>toast.style.opacity=0,1800);}
document.querySelector('#start').addEventListener('click',()=>{started=true;message.style.opacity=0;setTimeout(()=>message.style.display='none',450);say('Your adventure begins! ✨');});
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault(); if(player.position.y<.05){vy=8.2;}});
document.querySelector('#pet').addEventListener('click',()=>{petCalled=!petCalled;say(petCalled?'Your pet is following you! 🐾':'Your pet is exploring nearby!');});
const base=document.querySelector('#stickBase'), knob=document.querySelector('#stick');
let activePointer=null;
function stickMove(e){
 const r=base.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
 let dx=e.clientX-cx,dy=e.clientY-cy, len=Math.hypot(dx,dy), max=34;
 if(len>max){dx=dx/len*max;dy=dy/len*max;}
 joy.x=dx/max;joy.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`;
}
base.addEventListener('pointerdown',e=>{activePointer=e.pointerId;base.setPointerCapture(activePointer);stickMove(e);});
base.addEventListener('pointermove',e=>{if(e.pointerId===activePointer)stickMove(e);});
function resetStick(){activePointer=null;joy={x:0,y:0};knob.style.transform='translate(0,0)';}
base.addEventListener('pointerup',resetStick);base.addEventListener('pointercancel',resetStick);

const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.code==='Space'&&player.position.y<.05)vy=8.2;});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04), t=clock.elapsedTime;
 gems.forEach(g=>{g.rotation.y+=dt*1.4;g.position.y=.9+Math.sin(t*2+g.position.x)*.18;});
 if(started){
  const kx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0), kz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  let mx=kx+joy.x, mz=kz+joy.y; const mag=Math.hypot(mx,mz); if(mag>1){mx/=mag;mz/=mag;}
  const speed=7.2; player.position.x+=mx*speed*dt;player.position.z+=mz*speed*dt;
  player.position.x=THREE.MathUtils.clamp(player.position.x,-25,25);player.position.z=THREE.MathUtils.clamp(player.position.z,-25,24);
  if(mag>.08) player.rotation.y=Math.atan2(mx,mz);
  vy-=19*dt;player.position.y=Math.max(0,player.position.y+vy*dt);if(player.position.y===0)vy=0;
  const target=new THREE.Vector3(player.position.x,player.position.y,player.position.z);
  const camTarget=new THREE.Vector3(target.x,target.y+5.3,target.z+9.5);
  camera.position.lerp(camTarget,.09);camera.lookAt(target.x,target.y+1.1,target.z-1.5);
  if(petCalled){const follow=new THREE.Vector3(player.position.x-1.2,0,player.position.z+1.2);pet.position.lerp(follow,.06);}
  gems.forEach((g,i)=>{if(g.visible&&g.position.distanceTo(new THREE.Vector3(player.position.x,player.position.y+1,player.position.z))<1.45){g.visible=false;collected++;gemsEl.textContent=collected;levelEl.textContent=1+Math.floor(collected/5);say('Magic gem collected! 💎');mission.textContent=collected>=10?'🏆 Mission complete! You found 10 magic gems!':'✨ Mission: collect '+Math.max(0,10-collected)+' more magic gems!';}});
  if(player.position.distanceTo(new THREE.Vector3(0,0,-7))<3)sayOnce('castle','🏰 You found the enchanted castle!');
 }
 renderer.render(scene,camera);
}
const said={};function sayOnce(k,t){if(!said[k]){said[k]=true;say(t);}}
animate();

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
