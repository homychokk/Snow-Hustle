function createHero(T,scene){
 const root=new T.Group()
 scene.add(root)
 function joint(parent,x,y,z){
  const g=new T.Group()
  parent.add(g)
  g.position.set(x,y,z)
  return g
 }
 const sphere=new T.SphereGeometry(1,24,16)
 function part(parent,color,x,y,z,w,h,d,geometry=sphere){
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color}))
  m.position.set(x,y,z)
  m.scale.set(w,h,d)
  parent.add(m)
  return m
 }
 const shirt=0x82ade3,skin=0xe6a57d,hair=0x32221f,black=0x191b22,jeans=0x253955
 const body=joint(root,0,.88,0)
 const torso=part(body,shirt,0,.36,.025,.365,.475,.315)
 // Shape the shirt hem and shoulders.
 const profile=[[.26,-.04],[.335,0],[.365,.2],[.339,.48],[.35,.64],[.30,.72],[.14,.77],[0,.77]]
 torso.geometry=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32)
 torso.scale.set(1,1,.85)
 torso.position.y=0
 part(body,jeans,0,.015,0,.33,.15,.25)
 for(let i=0;i<6;i++)part(body,0xfff4da,0,.085+i*.11,.025+[.299,.31,.304,.295,.291,.296][i],.012,.012,.009)
 const head=joint(body,0,.92,0)
 part(head,skin,0,-.045,0,.19,.207,.185)
 part(head,hair,0,.01,-.054,.197,.208,.165)
 part(head,skin,0,-.046,.18,.033,.036,.032)
 part(head,hair,0,-.158,.135,.077,.055,.036)
 part(head,skin,0,-.135,.164,.043,.012,.01)
 part(head,black,0,.005,.195,.037,.008,.009)
 const cap=part(head,0x635940,0,.12,-.008,.216,.16,.218)
 const cloth=document.createElement('canvas')
 cloth.width=128;cloth.height=64
 const c=cloth.getContext('2d')
 c.fillStyle='#726951';c.fillRect(0,0,128,64)
 for(let i=0;i<220;i++){
  c.fillStyle=['#36352d','#aa9578','#514437','#7d8059'][i%4]
  c.fillRect((i*37)%128,(i*i*13+i*7)%63,4+i%11,3+i%6)
 }
 const fabric=new T.CanvasTexture(cloth)
 fabric.colorSpace=T.SRGBColorSpace
 cap.material.color.set(0xffffff)
 cap.material.map=fabric
 part(head,0x504438,0,.092,.172,.208,.022,.156).rotation.x=.1
 const limbs=[]
 for(const s of [-1,1]){
  part(head,skin,s*.184,-.04,0,.037,.059,.03)
  part(head,hair,s*.035,-.094,.171,.048,.017,.016).rotation.z=-s*.32
  part(head,black,s*.074,.004,.172,.014,.017,.012)
  part(head,hair,s*.079,.053,.172,.055,.009,.009).rotation.z=s*.1
  part(head,black,s*.082,0,.191,1,.79,1,new T.TorusGeometry(.068,.008,8,32))
  part(head,black,s*.157,.006,.094,.008,.009,.105).rotation.y=-s*.32
  part(body,0x608bc4,s*.074,.701,.233,.061,.092,.025).rotation.z=-s*.49
  const arm=joint(body,s*.322,.629,0)
  arm.rotation.z=s*.15
  part(arm,shirt,0,-.135,0,.111,.234,.119)
  part(arm,shirt,0,-.411,.038,.086,.2,.092).rotation.x=-.22
  part(arm,0x709ad1,0,-.554,.073,.081,.05,.083)
  part(arm,skin,0,-.639,.092,.059,.101,.078)
  part(arm,skin,-s*.039,-.62,.147,.029,.056,.031)
  const leg=joint(body,s*.158,0,0)
  part(leg,jeans,0,-.183,0,.156,.295,.167)
  const knee=joint(leg,0,-.39,0)
  part(knee,jeans,0,-.183,0,.116,.255,.124)
  part(knee,black,0,-.396,.056,.113,.09,.19)
  part(knee,0x44434a,0,-.434,.056,.115,.029,.192)
  limbs.push({arm,leg,knee,s})
 }
 const shadow=part(root,0x241d32,0,.045,0,.53,.008,.39)
 shadow.material.transparent=true
 shadow.material.opacity=.32
 let phase=0,weight=0
 return function animate(pos,dx,dz,dt,t){
  root.position.set(pos.x,0,pos.z)
  const travel=Math.hypot(dx,dz)
  if(travel){
   const angle=Math.atan2(dx,dz)-body.rotation.y
   body.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-15*dt))
  }
  phase+=travel*3.1
  weight+=((travel?1:0)-weight)*(1-Math.exp(-14*dt))
  body.position.y=.88+.035*Math.abs(Math.sin(phase))*weight+.006*Math.sin(t*3)
  for(const {arm,leg,knee,s} of limbs){
   leg.rotation.x=s*Math.sin(phase)*.55*weight
   knee.rotation.x=Math.max(0,s*Math.cos(phase))*.73*weight
   arm.rotation.x=-leg.rotation.x*.85
  }
 }
}
