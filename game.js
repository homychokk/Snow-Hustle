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
const keys=new Set(),p=new T.Vector3(),pad=document.querySelector('#pad')
p.set(0,1.65,8)
let yaw=0,pitch=-.36,joyX=0,joyY=0,look,stick
onkeyup=e=>keys.delete(e.code)
function rotate(dx,dy){
 yaw-=dx*.003
 pitch=T.MathUtils.clamp(pitch-dy*.003,-1.15,.18)
}
canvas.onpointerdown=e=>{
 if(e.pointerType==='mouse' && e.button===0)holding=queued=true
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
 if(e.pointerType==="mouse"||e.pointerId===digPointer)holding=false
 if(e.pointerId===stick)reset()
 if(e.pointerId===look?.id)look=null
}
onblur=()=>{holding=false;keys.clear();reset();look=null}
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
const $=id=>document.getElementById(id)
const panel=$('panel'),saveKey='amber-valley-1'
const sites=[
 ['Сосновая смола',0,6.55,0xffbb44,3,5],
 ['Медная жила',-9,0,0xff7138,14,17],
 ['Голубой опал',0,-14,0x55ecff,58,60],
 ['Лунный кварц',19,0,0xe4b2ff,240,215],
 ['Сердце горы',0,25,0xff516d,950,740]
]
const costs=[85,580,3550,21000,128000]
const state={coins:0,items:0,value:0,power:0,bag:0,tempo:0,luck:0,stage:0,
 pits:sites.map(()=>({depth:0,hits:0}))}
try{Object.assign(state,JSON.parse(localStorage.getItem(saveKey)))}catch{}
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify(state));$('save').textContent='Прогресс сохранён на этом устройстве'}
 catch{$('save').textContent='Браузер не разрешил сохранение'}
}
const capacity=()=>8+state.bag*5
const power=()=>Math.round(1.61**state.power)
const interval=()=>.55*.88**state.tempo
const upgrades=[
 ['power','Лопата',14,18,1.83,n=>'Сила '+Math.round(1.61**n)],
 ['bag','Рюкзак',12,28,1.84,n=>8+n*5+' мест'],
 ['tempo','Перчатки',9,55,2.33,n=>(.55*.88**n).toFixed(2)+' с за удар'],
 ['luck','Сито',10,70,2.15,n=>5+n*3+'% на тройную цену']
]
let holding=false,digPointer,swing=0,facing=null,cooldown=0,notice=0,queued=false
function toast(msg){
 $('loot').textContent=msg
 notice=1.45
}
function refresh(){
 $('stage').textContent=state.stage===5?'Маяк горит!':'Маяк  '+state.stage+' / 5'
 $('score').innerHTML='<strong>● '+state.coins+'</strong>　Рюкзак '+state.items+'/'+capacity()
 $('sell').textContent='Продать · '+state.value+' ●'
 $('sell').disabled=!state.items
 $('wallet').textContent='Баланс  ● '+state.coins
 $('goal').textContent=state.stage===5?'Свет вернулся в долину! Теперь можно ставить рекорды глубины.':'Зажги маяк, чтобы путники нашли дорогу домой. '+(state.stage<4?'Следующая залежь — '+sites[state.stage+1][0]+'.':'Осталось установить линзу!')
 $('goods').replaceChildren()
 function offer(label,price,action){
  const btn=document.createElement('button')
  btn.innerHTML='<span>'+(price?price+' ●':'Макс.')+'</span>'+label
  btn.disabled=!price||state.coins<price
  btn.onclick=()=>{state.coins-=price;action();save();refresh()}
  $('goods').append(btn)
 }
 if(state.stage<5)offer('Маяк · этап '+(state.stage+1)+'/5',costs[state.stage],()=>{
  state.stage++
  panel.close()
  toast(state.stage===5?'Маяк зажжён!':'Открыто · '+sites[state.stage][0])
 })
 for(const [key,title,max,base,factor,desc] of upgrades){
  const n=state[key],price=n<max?Math.round(base*factor**n):0
  offer(title+' · ур. '+(n+1)+'<br>'+desc(n)+(price?' → '+desc(n+1):''),price,()=>state[key]++)
 }
}
function sell(){
 if(!state.items)return
 toast('+'+state.value+' монет')
 state.coins+=state.value
 state.items=state.value=0
 refresh();save()
}
function shop(){
 if(panel.open)return panel.close()
 holding=queued=false
 keys.clear();reset();look=null
 refresh();panel.showModal()
}
$('sell').onclick=sell
$('shop').onclick=shop
$('close').onclick=()=>panel.close()
$('dig').onpointerdown=e=>{
 digPointer=e.pointerId
 e.currentTarget.setPointerCapture(digPointer)
 holding=queued=true
}
$('dig').oncontextmenu=e=>e.preventDefault()
onkeydown=e=>{
 if(e.code==='KeyE'&&!e.repeat)return shop()
 if(panel.open)return
 if(e.code==='KeyR'&&!e.repeat)sell()
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)queued=true}
 keys.add(e.code)
}
function object(parent,geometry,color,x,y,z,glow=false){
 const mat=glow?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color})
 const m=new T.Mesh(geometry,mat)
 m.position.set(x,y,z);parent.add(m);return m
}
const beacon=new T.Group()
scene.add(beacon)
for(let i=0;i<5;i++)object(beacon,new T.TorusGeometry(2.7,.085,6,40),0xffdb75,6.5,2+i*2,-15.5,true).rotation.x=Math.PI/2
const beam=object(scene,new T.CylinderGeometry(5,1,48,24,1,true),0xffef87,6.5,35,-15.5,true)
beam.material.transparent=true;beam.material.opacity=.45
const pits=sites.map(([,x,z,color],i)=>{
 const group=new T.Group()
 group.position.set(x,.06,z);scene.add(group)
 object(group,new T.CylinderGeometry(.99,.99,.026,32),0x452a32,0,0,0)
 const mound=object(group,new T.DodecahedronGeometry(.83,1),0x925139,0,0,0)
 const rim=object(group,new T.TorusGeometry(1,.026,6,48),color,0,.035,0,true)
 rim.rotation.x=Math.PI/2
 for(let j=0;j<12;j++){
  const a=j*2.4,r=.21+.052*j
  const ore=object(mound,new T.OctahedronGeometry(.14),color,r*Math.sin(a),Math.sqrt(.72-r*r),r*Math.cos(a),true)
  ore.scale.y=1.7;ore.rotation.z=Math.sin(j)*.6
 }
 const marker=object(group,new T.OctahedronGeometry(.21),color,0,1,0,true)
 return {group,mound,rim,marker}
})
const chips=Array.from({length:10},()=>object(scene,new T.OctahedronGeometry(.056),0xffcc44,0,0,0,true))
let burst=0
function strike(i,hp){
 const pit=state.pits[i],site=sites[i]
 cooldown=interval()
 burst=.38
 for(const chip of chips){
  chip.position.copy(pits[i].group.position)
  chip.material.color.setHex(site[3])
 }
 pit.hits+=power()
 if(pit.hits>=hp){
  const rare=Math.random()<.05+.03*state.luck
  const reward=Math.round(site[5]*(1+Math.min(1,pit.depth*.006)))*(rare?3:1)
  state.value+=reward;state.items++
  if(state.items===capacity())holding=false
  pit.depth++;pit.hits=0
  toast((rare?'Редкая находка! ':'')+'+'+reward+' ● в рюкзак')
  refresh()
 }
 save()
}
function tick(dt,t){
 cooldown=Math.max(0,cooldown-dt)
 notice-=dt
 if(notice<=0&&$('loot').textContent)$('loot').textContent=''
 beacon.children.forEach((m,i)=>m.visible=i<state.stage)
 beam.visible=state.stage===5
 let nearest=Infinity,i=0
 pits.forEach(({group,marker,mound,rim},j)=>{
  const d=Math.hypot(group.position.x-p.x,group.position.z-p.z)
  if(d<nearest){nearest=d;i=j}
  const open=j<=state.stage
  marker.position.y=1.15+.12*Math.sin(t*3+j)
  marker.rotation.y=t
  marker.visible=d>2.45
  rim.material.color.setHex(open?sites[j][3]:0x837788)
  marker.material.color.copy(rim.material.color)
  const pit=state.pits[j]
  mound.scale.y=.52-.42*pit.hits/strength(j)
  mound.visible=open
 })
 const near=nearest<=2.45,open=i<=state.stage,full=state.items>=capacity()
 const pit=state.pits[i],hp=strength(i)
 const valid=near&&open&&!full&&!panel.open
 if(valid&&(holding||keys.has('Space')||queued)&&!cooldown)strike(i,hp)
 queued=false
 swing=Math.sin(Math.PI*cooldown/interval())
 const spot=pits[i].group.position
 facing=near&&cooldown>0?Math.atan2(spot.x-p.x,spot.z-p.z):null
 burst-=dt
 chips.forEach((m,j)=>{
  m.visible=burst>0
  if(m.visible){
   m.position.x+=Math.cos(j*7)*dt*2
   m.position.z+=Math.sin(j*7)*dt*2
   m.position.y=.32+18*(.38-burst)*burst
  }
 })
 const destination=Math.min(4,state.stage)
 const [name,x,z]=sites[destination]
 const angle=Math.atan2(x-p.x,p.z-z)+yaw
 const arrow='↑↗→↘↓↙←↖'[(Math.round(angle*4/Math.PI)%8+8)%8]
 const guide=arrow+' '+name+' · '+Math.ceil(Math.hypot(x-p.x,z-p.z))+' м'
 $('stage').textContent=state.stage===5?'Маяк горит!':state.stage>0&&destination!==i?'Маяк '+state.stage+'/5 · '+arrow+' '+Math.ceil(Math.hypot(x-p.x,z-p.z))+' м':'Маяк '+state.stage+'/5 · '+costs[state.stage]+' ●'
 $('zone').textContent=near?sites[i][0]+' · '+(open?'глубина '+pit.depth+' м':'нужен маяк '+i):guide
 $('bar').max=hp
 $('bar').value=near?pit.hits:0
 $('help').textContent=full?'Рюкзак полон · Продать (R)':!near?'WASD / джойстик · Тяни для обзора':!open?guide:
  'Удерживай «Копать» · '+pit.hits+'/'+hp+' · Удар '+power()
 $('dig').disabled=!valid
}
function strength(i){
 return Math.ceil(sites[i][4]*(1+Math.min(2,state.pits[i].depth*.012)))
}
refresh()
save()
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
 tick(dt,t)
 animateHero(p,p.x-oldX,p.z-oldZ,dt,t,swing,facing,state.power,state.bag)
 follow(dt)
 sky.position.copy(camera.position)
 renderer.render(scene,camera)
 requestAnimationFrame(draw)
}
draw()
