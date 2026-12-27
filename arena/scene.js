'use strict';
const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, 1, .08, 140);
const renderer = new THREE.WebGLRenderer({antialias:true});
$('field').prepend(renderer.domElement);
scene.background = new THREE.Color(0x8ac4c9);
scene.fog = new THREE.FogExp2(0x75afb4,.026);
const TAU = Math.PI * 2;
const group = (parent,x=0,y=0,z=0) => {
  const g = new THREE.Group();
  parent.add(g);
  g.position.set(x,y,z);
  return g;
};
function mesh(parent,geo,color,x,y,z,lit=true) {
  const Mat = lit ? THREE.MeshStandardMaterial : THREE.MeshBasicMaterial;
  const m = new THREE.Mesh(geo,new Mat({color}));
  m.position.set(x,y,z);
  parent.add(m);
  return m;
}
function box(g,c,x,y,z,w,h,d,lit=true){
  return mesh(g,new THREE.BoxGeometry(w,h,d),c,x,y,z,lit);
}
function taper(g,c,x,y,z,a,b,h,n=10,lit=true){
  return mesh(g,new THREE.CylinderGeometry(a,b,h,n),c,x,y,z,lit);
}
function gem(g,c,x,y,z,r,lit=false){
  return mesh(g,new THREE.OctahedronGeometry(r),c,x,y,z,lit);
}
function ring(g,c,x,y,z,r,w){
  const m=mesh(g,new THREE.TorusGeometry(r,w,5,48),c,x,y,z,false);
  m.rotation.x=Math.PI/2;
  return m;
}
scene.add(new THREE.HemisphereLight(0xfff6de,0x426884,1.8));
const sun=new THREE.DirectionalLight(0xffdfb1,2.2);
sun.position.set(-7,12,-6);
scene.add(sun);
const world=group(scene);
let seed=182;
function rand(){
  seed=seed*16807%2147483647;
  return seed/2147483647;
}
const sky=mesh(scene,new THREE.SphereGeometry(106,48,32),0,0,0,0,false);
sky.material=new THREE.ShaderMaterial({
  side:THREE.BackSide,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;
    void main(){
      vec3 d=normalize(v);
      float r=distance(d,normalize(vec3(-.31,.13,-1.)));
      vec3 c=mix(vec3(.96,.78,.56),vec3(.07,.29,.39),smoothstep(-.07,.24,d.y));
      c+=vec3(.55,.40,.18)*exp(-12.*r)+vec3(.65)*smoothstep(.054,.052,r);
      gl_FragColor=vec4(c,1.);
    }`
});
const water=mesh(scene,new THREE.PlaneGeometry(180,180),0,0,-.64,-14);
water.rotation.x=-Math.PI/2;
water.material=new THREE.ShaderMaterial({
  uniforms:{t:{value:0}},
  vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
  fragmentShader:`varying vec3 v;uniform float t;
  void main(){
    float a=sin(v.z*19.+sin(v.x*2.+t)+t)*.5+.5;
    float b=sin(v.z*41.+v.x*1.6-t*.8+sin(v.x*4.+v.z));
    float f=smoothstep(.65,.99,a*b);
    vec3 c=mix(vec3(.025,.18,.21),vec3(.21,.51,.55),a*.28+f*.6);
    c+=exp(-abs(v.x-.31*v.z+1.)*.5)*vec3(.72,.49,.21)*(.24+f);
    gl_FragColor=vec4(mix(c,vec3(.58,.73,.73),smoothstep(2.,48.,-v.z)),1.);
  }`
});
for(let i=0;i<65;i++){
  const x=rand()*112-56,z=-32-rand()*42;
  taper(world,0x23414b,x,-4,z,0,5+rand()*12,10+rand()*16+Math.abs(x)*.37,6).rotation.z=rand()-.5;
}
const gold=0xc79851,stone=0x425965,light=0x8cffe8,fire=0xff9960;
for(const s of [-1,1]){
  for(let i=0;i<36;i++){
    const x=s*(7+rand()*15),z=-rand()*32;
    const h=rand()*4;
    taper(world,0x263e46,x,-1,z,1,2,h+2,6);
    for(let j=0;j<3;j++) taper(world,0x12373b,x,h*.5+j*.8,z,0,1-j*.18,3,6);
  }
  for(let i=0;i<5;i++){
    const x=s*(6+i*1.9),z=-19-i*1.8,h=6+rand()*5;
    box(world,stone,x,h/2-1,z,1.2,h,1.4).rotation.z=-s*.08;
    box(world,gold,x,h-1.6,z,1.6,.2,1.8);
    gem(world,light,x,h-2.8,z+.74,.22);
  }
}
// Broken stone halo behind the distant duellist.
for(let j=0;j<23;j++){
  if([4,5,17].includes(j)) continue;
  const a=(j-11)*.15;
  box(world,stone,5*Math.sin(a),5*Math.cos(a),-22,.7,.88,1).rotation.z=-a;
  gem(world,light,5*Math.sin(a),5*Math.cos(a),-21.48,.08);
}
function bridge(z){
  box(world,0x23343c,0,-.56,z,8.8,.8,2.6);
  for(let i=0;i<11;i++){
    const x=(i-5)*.8;
    box(world,[0x50636b,0x465a62,0x526871][i%3],x,-.12,z,.784,.24,2.72);
    box(world,gold,x,.01,z+.89,.12,.024,.12).rotation.y=Math.PI/4;
  }
  for(const s of [-1,1]){
    box(world,gold,0,.008,z+s*1.16,8.8,.016,.056);
    box(world,light,0,-.12,z+s*1.37,8.8,.024,.024,false);
    const x=s*4.72;
    taper(world,stone,x,0,z,.34,.5,2,6);
    taper(world,gold,x,1,z,.45,.24,.32,6);
    gem(world,fire,x,1.48,z,.28).scale.y=1.8;
    gem(world,0xfff3af,x,1.38,z+.12,.17).scale.y=1.6;
  }
}
bridge(0);bridge(-12);
// Batch static scenery into two vertex-coloured draws.
world.updateMatrixWorld();
for(const lit of [true,false]){
  const pos=[],colors=[];
  for(const o of world.children){
    if(!!o.material.isMeshStandardMaterial!==lit) continue;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrixWorld);
    pos.push(...g.attributes.position.array);
    for(let i=0;i<g.attributes.position.count;i++) colors.push(...o.material.color.toArray());
    g.dispose();o.geometry.dispose();o.material.dispose();
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  mesh(scene,geo,0xffffff,0,0,0,lit).material.vertexColors=true;
}
scene.remove(world);
function mage(enemy){
  const actor=group(scene,0,0,enemy?-12:0);
  const c=enemy?fire:light,cloth=enemy?0x9b3026:0x116666,dark=enemy?0x491d24:0x102c43;
  ring(actor,c,0,.032,0,.49,.018);
  ring(actor,gold,0,.032,0,.56,.008);
  const body=group(actor);
  if(!enemy) body.rotation.y=Math.PI;
  taper(body,dark,0,.62,0,.21,.43,1.16);
  taper(body,gold,0,.12,0,.407,.427,.056);
  taper(body,cloth,0,.82,-.06,.3,.45,.96,9);
  taper(body,gold,0,.36,-.06,.445,.45,.04);
  taper(body,gold,0,.96,0,.32,.32,.08);
  taper(body,cloth,0,1.34,0,.23,.49,.34);
  taper(body,gold,0,1.18,0,.48,.5,.04);
  taper(body,dark,0,1.58,0,.21,.32,.4);
  taper(body,cloth,0,1.87,-.05,.03,.26,.38).rotation.x=-.32;
  gem(body,0x07151c,0,1.6,.21,.22,true);
  for(const s of [-1,1]){
    gem(body,c,s*.065,1.62,.35,.033);
    taper(body,dark,s*.36,1.06,.12,.13,.16,.58).rotation.x=-.48;
    gem(body,gold,s*.38,.84,.26,.13,true);
    box(body,gold,s*.14,.84,-.416,.024,.8,.032).rotation.z=s*-.28;
  }
  gem(body,c,0,1.29,-.44,.105).scale.y=1.6;
  const staff=group(body,-.49,0,.27);
  taper(staff,gold,0,1,0,.038,.026,1.86);
  ring(staff,gold,0,2,0,.18,.028).rotation.x=0;
  gem(staff,c,0,2,0,.112).scale.y=1.6;
  return {actor,body,staff};
}
const player=mage(false),bot=mage(true);
const trap=group(scene,0,.05,-12);
ring(trap,fire,0,0,0,.48,.04);
for(let i=0;i<8;i++) gem(trap,0xffcc77,.44*Math.sin(i*TAU/8),.08,.44*Math.cos(i*TAU/8),.08).scale.y=2;
const bolt=group(scene);
const core=gem(bolt,0xfffada,0,0,0,.16);
const tail=taper(bolt,light,0,0,0,.12,0,2,8,false);
tail.rotation.x=Math.PI/2;
const warning=box(scene,fire,0,.04,0,1,.032,2.4,false);
warning.material.transparent=true;
const sparks=Array.from({length:24},()=>gem(scene,light,0,0,0,.056));
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setSize(innerWidth,innerHeight);
}
resize();
addEventListener('resize',resize);
function project(x,y,z){
  const p=new THREE.Vector3(x,y,z).project(camera);
  return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
}
