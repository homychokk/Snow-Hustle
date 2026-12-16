const T=THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(72,1,.05,180)
const renderer=new T.WebGLRenderer({antialias:true})
const canvas=renderer.domElement
document.body.append(canvas)
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
}
onresize=resize
resize()
scene.fog=new T.FogExp2(0xffbb95,.024)
scene.background=new T.Color(0xffbc92)
const sky=new T.Mesh(new T.SphereGeometry(130,48,32),new T.ShaderMaterial({
 side:T.BackSide,vertexShader:'varying float h;void main(){h=position.y/130.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(1.,.75,.56),mix(vec3(.94,.48,.54),vec3(.21,.22,.48),smoothstep(.18,.75,h)),smoothstep(.0,.32,h)),1.);}'
}))
scene.add(sky,new T.HemisphereLight(0xffedf5,0xc28b98,1.65))
const sun=new T.DirectionalLight(0xffda94,2)
sun.position.set(-20,17,-12)
scene.add(sun)
const disc=new T.Mesh(new T.SphereGeometry(6,40,24),new T.MeshBasicMaterial({color:0xfff6bd,fog:false}))
disc.position.set(-29,19,-88)
scene.add(disc)
let seed=920
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const shapes={box:new T.BoxGeometry(),cone:new T.ConeGeometry(1,1,7),rock:new T.DodecahedronGeometry(),circle:new T.CylinderGeometry(1,1,.01,16)}
const batches={},walls=[]
function add(type,x,y,z,w,h,d,color,angle=0){
 const obj=new T.Object3D()
 obj.position.set(x,y,z)
 obj.scale.set(w,h,d)
 obj.rotation.y=angle
 obj.updateMatrix()
 ;(batches[type]??=[]).push([obj.matrix,color])
}
function box(...args){add('box',...args)}
function block(x,z,w,d){walls.push([x,z,w/2+.32,d/2+.32])}
function patch(x,z,w,d,color,y=.012){add('circle',x,y,z,w,1,d,color)}
box(0,-.52,0,110,1,110,0x697b55)
for(let i=0;i<50;i++){
 const a=i*2.4,r=54+rand()*19
 add('cone',Math.sin(a)*r,3,Math.cos(a)*r,14,18+rand()*31,16,0x544e77,a)
}
for(let i=0;i<460;i++){
 const x=rand()*70-35,z=rand()*70-35
 patch(x,z,rand()*3,rand()*2,i%2?0x78844e:0x61744a,rand()*.009)
}
box(0,0,0,3.8,.05,64,0xbf865f)
box(0,0,0,64,.048,3.8,0xbf865f)
patch(0,0,5,5,0xcb9366,.031)
const wood=0x613838
function cabin(x,z){
 block(x,z,6,5)
 box(x,1.55,z,6,3.1,5,0xb85a3b)
 for(let i=0;i<10;i++)box(x,i*.3,z+2.52,6,.035,.06,wood)
 box(x,1.1,z+2.58,1.25,2.2,.15,wood)
 for(const s of [-1,1]){
  const X=x+s*1.9
  box(X,1.65,z+2.6,1.38,1.35,.15,wood)
  box(X,1.65,z+2.7,1.14,1.11,.1,0xffcb55)
  box(X,1.65,z+2.77,.08,1.15,.06,wood)
  box(X,1.65,z+2.77,1.18,.08,.06,wood)
 }
 for(let j=0;j<12;j++)box(x,3.1+j*.16,z,7-j*.51,.18,6-j*.42,0x34304a)
 box(x+1.9,4.35,z, .68,2,.75,wood)
}
cabin(-7,-6);cabin(8,7);cabin(-17,11);cabin(19,-17)
for(const x of [5,8])for(const z of [-14,-17]){
 box(x,4,z,.38,8,.38,wood);block(x,z,.38,.38)
}
for(let i=1;i<=4;i++)box(6.5,i*2,-15.5,3.55,.18,3.55,wood)
box(6.5,9,-15.5,4,2,4,0xffbc47)
for(let x=4.5;x<=8.5;x++)box(x,9,-13.45,.14,2,.16,wood)
add('cone',6.5,11,-15.5,3.9,2.4,3.9,0x743341)
for(let i=0;i<720;i++){
 const x=rand()*80-40,z=rand()*80-40,h=3+rand()*7
 if(Math.abs(x)<3||Math.abs(z)<3||walls.some(([a,b,w,d])=>Math.abs(x-a)<w+1&&Math.abs(z-b)<d+1))continue
 block(x,z,.42,.42)
 patch(x,z,1.55,1,0x485641)
 box(x,h*.22,z,.42,h*.44,.42,wood)
 for(let j=0;j<3;j++){
  const r=h*(.24-.045*j)
  add('cone',x,h*(.45+j*.17),z,r,h*.52,r,[0x174043,0x24584a,0x387454][j])
 }
}
for(let i=0;i<2800;i++){
 const x=rand()*60-30,z=rand()*60-30
 if(Math.min(Math.abs(x),Math.abs(z))<2)continue
 add('cone',x,.13,z,.09,.26+rand()*.3,.09,i%9?0x969b47:0xffb051)
}
for(let z=-27;z<30;z+=6){
 if(Math.abs(z)<4)continue
 for(const x of [-2.1,2.1]){
 box(x,.8,z,.13,1.6,.13,wood)
 box(x,1.7,z,.32,.5,.32,0xffda64)
 add('cone',x,2.08,z,.35,.3,.35,wood)
 block(x,z,.14,.14)
 }
}
for(const [type,items] of Object.entries(batches)){
 const mesh=new T.InstancedMesh(shapes[type],new T.MeshLambertMaterial(),items.length)
 items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))})
 scene.add(mesh)
}
const gems=[[0,0],[-7,-2.6],[6.5,-12],[18,0],[-17,15]].map(([x,z])=>{
 const gem=new T.Mesh(new T.OctahedronGeometry(.46),new T.MeshBasicMaterial({color:0x49ffea}))
 gem.add(new T.LineSegments(new T.EdgesGeometry(gem.geometry),new T.LineBasicMaterial({color:0xffffff})))
 gem.position.set(x,1,z);scene.add(gem);return gem
})
const keys=new Set(),p=new T.Vector3(),pad=document.querySelector('#pad'),hint=document.querySelector('footer')
p.set(0,1.65,8)
let yaw=0,pitch=-.23,joyX=0,joyY=0,look,stick,count=0
if(getComputedStyle(pad).display==='block')hint.textContent='Слева — ходьба, справа — обзор'
onkeydown=e=>keys.add(e.code)
onkeyup=e=>keys.delete(e.code)
function rotate(dx,dy){
 yaw-=dx*.003
 pitch=T.MathUtils.clamp(pitch-dy*.003,-1.15,.18)
}
canvas.onpointerdown=e=>{
 if(e.pointerType==='mouse')canvas.requestPointerLock?.()
 look={id:e.pointerId,x:e.clientX,y:e.clientY}
 canvas.setPointerCapture(e.pointerId)
}
onpointermove=e=>{
 if(document.pointerLockElement===canvas)rotate(e.movementX,e.movementY)
 else if(look?.id===e.pointerId){
 rotate(e.clientX-look.x,e.clientY-look.y)
 look.x=e.clientX;look.y=e.clientY
 }
 if(e.pointerId===stick){
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-56,y=e.clientY-r.top-56,k=Math.max(36,Math.hypot(x,y))
 joyX=x/k;joyY=y/k
 pad.firstChild.style.transform='translate('+joyX*36+'px,'+joyY*36+'px)'
 }
}
pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);onpointermove(e)}
function reset(){stick=null;joyX=joyY=0;pad.firstChild.style.transform=''}
onpointerup=onpointercancel=e=>{
 if(e.pointerId===stick)reset()
 if(e.pointerId===look?.id)look=null
}
onblur=()=>{keys.clear();reset();look=null}
document.onpointerlockchange=()=>{hint.hidden=!!document.pointerLockElement;look=null}
function free(x,z){
 return Math.max(Math.abs(x),Math.abs(z))<31&&!walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
const fill=new T.DirectionalLight(0xfff4e9,.85)
scene.add(fill)
const animateHero=createHero(T,scene)
const target=new T.Vector3(),back=new T.Vector3()
let distance=3.45,zoom=3.45
canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom+e.deltaY*.002,1.1,5)}
function follow(dt){
 target.set(p.x,zoom<2?1.36+(2-zoom)*.32:1.36,p.z)
 back.set(0,0,1).applyEuler(camera.rotation)
 let limit=zoom
 // Pull the camera forward before it reaches a wall or tree.
 for(const [x,z,w,d] of walls){
  const a=(x-w+.12-p.x)/(back.x||1e-9),b=(x+w-.12-p.x)/(back.x||1e-9)
  const c=(z-d+.12-p.z)/(back.z||1e-9),e=(z+d-.12-p.z)/(back.z||1e-9)
  const near=Math.max(Math.min(a,b),Math.min(c,e))
  if(near>0 && near<Math.min(Math.max(a,b),Math.max(c,e)))limit=Math.min(limit,near)
 }
 distance=Math.min(limit,distance+dt*6)
 if(distance<1.6 && limit<zoom){
  back.y+=(1.6-distance)*.95/Math.max(distance,.01)
 }
 camera.position.copy(target).addScaledVector(back,distance)
 camera.lookAt(target)
 fill.position.copy(camera.position).sub(target).normalize().add(new T.Vector3(.55,.45,0))
}
const clock=new T.Clock()
function draw(){
 const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime
 const x=joyX+keys.has('KeyD')-keys.has('KeyA'),z=joyY+keys.has('KeyS')-keys.has('KeyW')
 const speed=dt*(keys.has('ShiftLeft')?8:4)/Math.max(1,Math.hypot(x,z))
 const dx=speed*(x*Math.cos(yaw)+z*Math.sin(yaw)),dz=speed*(z*Math.cos(yaw)-x*Math.sin(yaw))
 const oldX=p.x,oldZ=p.z
 if(free(p.x+dx,p.z))p.x+=dx
 if(free(p.x,p.z+dz))p.z+=dz
 camera.rotation.set(pitch,yaw,0,'YXZ')
 animateHero(p,p.x-oldX,p.z-oldZ,dt,t)
 follow(dt)
 sky.position.copy(camera.position)
 for(const gem of gems){
 if(!gem.visible)continue
 gem.rotation.y=t*1.6
 gem.position.y=1.2+.15*Math.sin(t*3)
 if(gem.position.distanceTo(p)<1.55){
 gem.visible=false
 document.querySelector('#score').textContent=++count===5?'◆ Все собраны!':'◆ '+count+' / 5'
 }
 }
 renderer.render(scene,camera)
 requestAnimationFrame(draw)
}
draw()
