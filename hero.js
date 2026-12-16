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
 const skin=0xe6a57d,hair=0x32221f,black=0x191b22,jeans=0x253955
 // Woven fabric with fine cross threads, seams and soft creases.
 function weave(color){
  const tile=document.createElement('canvas')
  tile.width=tile.height=512
  const ctx=tile.getContext('2d')
  ctx.fillStyle='#eee';ctx.fillRect(0,0,512,512)
  for(let n=0;n<512;n+=3){
   ctx.fillStyle='rgba(25,36,64,.1)'
   ctx.fillRect(n,0,1,512);ctx.fillRect(0,n,512,1)
  }
  for(let n=0;n<18;n++){
   const y=256+240*Math.sin(n*17)
   const g=ctx.createLinearGradient(0,y-6,0,y+6)
   g.addColorStop(0,'#0000');g.addColorStop(.42,'#10244536')
   g.addColorStop(.6,'#ffffff50');g.addColorStop(1,'#fff0')
   ctx.save();ctx.translate(n*137%512,0);ctx.rotate(.16*Math.sin(n))
   ctx.fillStyle=g;ctx.fillRect(-74,y-6,148,12);ctx.restore()
  }
  const map=new T.CanvasTexture(tile)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({color,map,roughness:.92})
 }
 const cotton=weave(0xa6caff),denim=weave(0x415572)
 function garment(parent,mat,rows,depth){
  const geo=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),48)
  const m=new T.Mesh(geo,mat)
  m.scale.z=depth
  parent.add(m)
  return m
 }
 function line(parent,color,r,points,closed=false){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)),closed)
  return part(parent,color,0,0,0,1,1,1,new T.TubeGeometry(curve,24,r,6,closed))
 }
 const body=joint(root,0,.88,0),chest=joint(body,0,0,0)
 const rows=[[-.055,0],[-.05,.306],[-.034,.32],[.008,.315],[.12,.33],[.22,.335],[.32,.324],[.46,.306],[.59,.316],[.645,.302],[.68,.244],[.716,.125],[.718,0]]
 const torso=garment(chest,cotton,rows,.83)
 torso.position.z=.02
 const front=rows.slice(2,-2).map(([y,r])=>[0,y,.02+r*.83])
 line(chest,0x7094c3,.0045,front)
 for(const [x,y,z] of front.slice(1,8))part(chest,0xfff8ea,x,y,z+.004,.008,.008,.005)
 line(chest,0x7197c4,.004,[[-.27,.55,-.11],[0,.51,-.24],[.27,.55,-.11]])
 part(body,jeans,0,.015,0,.303,.15,.23)
 part(chest,skin,0,.727,0,.107,.116,.108)
 const head=joint(chest,0,.879,.018)
 head.scale.setScalar(.81)
 const face=garment(head,new T.MeshStandardMaterial({color:skin}),[[-.205,0],[-.195,.078],[-.16,.135],[-.112,.166],[-.07,.179],[-.028,.181],[.025,.175],[.118,.174],[.188,.11],[.21,0]],1)
 face.position.z=.005
 part(head,hair,0,.034,-.063,.192,.204,.156)
 part(head,skin,0,-.021,.18,.022,.054,.023)
 part(head,0xe39c78,0,-.048,.195,.031,.023,.024)
 part(head,hair,0,-.155,.132,.068,.043,.025)
 part(head,0xcb8066,0,-.119,.165,.044,.014,.011)
 line(head,0x6a372f,.003,[[-.045,-.115,.165],[0,-.116,.178],[.045,-.115,.165]])
 part(head,black,0,.005,.195,.03,.006,.007)
 const eyes=[]
 const cap=part(head,0x635940,0,.117,-.008,.212,.158,.218)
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
  part(head,hair,s*.036,-.089,.181,.045,.014,.012).rotation.z=-s*.32
  const eye=joint(head,s*.071,0,.166)
  eyes.push(eye)
  eye.rotation.y=s*.35
  part(eye,0xffefdd,0,0,0,.036,.014,.01)
  part(eye,0x624333,0,0,.008,.013,.013,.005)
  part(eye,black,0,0,.012,.007,.008,.003)
  part(eye,0xffffff,.004,.004,.014,.003,.003,.002)
  line(head,hair,.009,[[s*.029,.04,.176],[s*.078,.053,.155],[s*.123,.04,.128]])
  line(head,black,.007,[[s*.017,.028,.199],[s*.076,.04,.193],[s*.147,.028,.165],[s*.132,-.04,.17],[s*.067,-.05,.194],[s*.028,-.033,.2]],true)
  line(head,black,.006,[[s*.145,.022,.164],[s*.182,.016,.051],[s*.19,.01,-.02]])
  for(let j=0;j<5;j++)part(head,hair,s*(.064+j*.024),.093-j*.005,.16-j*.017,.022,.061,.018).rotation.z=s*.74
  const collar=new T.BufferGeometry()
  collar.setAttribute('position',new T.Float32BufferAttribute([
   s*.005,.67,.242, s*.095,.734,.085, s*.159,.67,.184,
   s*.005,.67,.242, s*.159,.67,.184, s*.089,.587,.282
  ],3))
  collar.computeVertexNormals()
  const flap=part(chest,0x83a9da,0,0,0,1,1,1,collar)
  flap.material.side=T.DoubleSide
  const arm=joint(chest,s*.294,.594,0)
  arm.rotation.z=s*.14
  garment(arm,cotton,[[-.37,0],[-.342,.079],[-.31,.091],[-.28,.085],[-.22,.097],[-.04,.106],[.026,.091],[.062,.062],[.075,0]],1.08)
  const elbow=joint(arm,0,-.31,0)
  garment(elbow,cotton,[[-.287,0],[-.282,.063],[-.228,.065],[-.215,.079],[-.196,.073],[-.16,.081],[-.07,.09],[0,.084],[.048,0]],1)
  part(elbow,skin,0,-.327,0,.047,.076,.059)
  for(let j=0;j<4;j++)part(elbow,skin,-s*.008,-.385+j*.003,.036-j*.023,.018,.052-j*.003,.014)
  part(elbow,skin,-s*.034,-.337,.047,.021,.047,.023).rotation.x=-.48
  const leg=joint(body,s*.144,0,0)
  garment(leg,denim,[[-.445,0],[-.41,.096],[-.36,.108],[-.312,.113],[-.292,.11],[-.13,.14],[.04,.151],[.09,0]],1.1)
  const knee=joint(leg,0,-.39,0)
  garment(knee,denim,[[-.367,0],[-.36,.09],[-.333,.092],[-.319,.085],[-.296,.096],[-.275,.088],[-.16,.1],[-.07,.109],[0,.105],[.05,0]],1.06)
  const foot=joint(knee,0,-.39,0)
  part(foot,black,0,0,.044,.093,.083,.167)
  part(foot,0x48454a,0,-.041,.046,.098,.029,.174)
  for(let j=0;j<3;j++)part(foot,0x585559,0,.069-j*.008,.091+j*.024,.058,.005,.007)
  limbs.push({arm,elbow,leg,knee,foot,s})
 }
 const tool=joint(limbs[0].elbow,0,-.34,0)
 part(tool,0x8b4a28,0,.1,0,.026,1.22,.026,new T.CylinderGeometry(1,1,1,12))
 part(tool,black,0,.72,0,.19,.05,.05,new T.BoxGeometry())
 const blade=part(tool,0x9badc8,0,-.63,0,.14,.2,.035)
 part(tool,0x475066,0,-.46,0,.035,.12,.04)
 const sack=part(chest,0x93522d,0,.35,-.27,.235,.28,.13)
 part(chest,0xbd7940,0,.43,-.34,.223,.117,.088)
 part(chest,0xfac15a,0,.36,-.42,.045,.044,.016,new T.BoxGeometry())
 for(const side of [-1,1])line(chest,0x593326,.029,[[side*.16,.39,-.31],[side*.21,.69,0],[side*.21,.51,.22],[side*.25,.24,.21],[side*.17,.17,-.25]])
 const shadow=part(root,0x241d32,0,.045,0,.53,.008,.39)
 shadow.material.transparent=true
 shadow.material.opacity=.32
 let phase=0,weight=0
 return function animate(pos,dx,dz,dt,t,swing,facing,level,bag){
  root.position.set(pos.x,0,pos.z)
  const travel=Math.hypot(dx,dz)
  blade.material.color.setHex([0x98a6ba,0xe39763,0x89deee,0xffc24d,0x9efce6][Math.min(4,Math.floor(level/3))])
  sack.scale.x=.235+.004*bag
  if(facing!==null)body.rotation.y=facing
  else if(travel){
   const angle=Math.atan2(dx,dz)-body.rotation.y
   body.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-15*dt))
  }
  const pace=travel/Math.max(.001,dt)
  phase+=Math.min(travel*3.65,dt*15)
  weight+=(Math.min(1,pace/1.8)-weight)*(1-Math.exp(-14*dt))
  const breath=Math.sin(t*2.35),stride=Math.sin(phase)*weight
  body.position.y=.88+.027*stride*stride
  chest.scale.y=1+.006*breath
  chest.scale.z=1+.012*breath
  chest.rotation.set(.45*swing+.022+weight*.072,.095*stride,.027*Math.cos(phase)*weight)
  head.rotation.set(-chest.rotation.x+.024*Math.sin(t*1.7),.17*Math.sin(t*1.16)*(1-weight)-.064*stride,.025*Math.sin(t*.8))
  const blink=Math.min(1,Math.abs((t+1.6)%3.73-1.865)*11)
  for(const eye of eyes)eye.scale.y=.035+.965*blink
  for(const {arm,elbow,leg,knee,foot,s} of limbs){
   tool.rotation.x=-.84+.77*swing
   const lift=Math.max(0,s*Math.cos(phase))*weight
   leg.rotation.x=s*stride*.57-.32*lift
   knee.rotation.x=.05+.85*lift
   foot.rotation.x=-leg.rotation.x-knee.rotation.x+.32*lift
   arm.rotation.x=-.12*swing+.12-s*stride*.44+.024*breath
   elbow.rotation.x=-.25-weight*.38+.12*s*stride
  }
 }
}
