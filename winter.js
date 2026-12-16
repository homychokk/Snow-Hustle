const T = THREE,
  PI = Math.PI,
  clamp = T.MathUtils.clamp
const $ = (id) => document.getElementById(id)
const canvas = $('view'),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(72, 1, 0.035, 220)
let renderer
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
} catch (error) {
  $('start').hidden = true
  $('startHelp').textContent =
    'Для этой игры нужен WebGL. Попробуй включить аппаратное ускорение в браузере или открыть страницу на другом устройстве.'
  throw error
}
renderer.autoClear = false
let resolution = 1
function resize() {
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.6, Math.sqrt(1900000 / (innerWidth * innerHeight))) * resolution,
  )
  renderer.setSize(innerWidth, innerHeight, false)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
onresize = resize
resize()
let seed = 821
function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const stages = [
  [
    'Улица Фонарей',
    8,
    2,
    'На связи Лена, диспетчер. Держи кнопку уборки и иди по улице. Расчисти 85% и включи сигнал справа.',
  ],
  ['Лесопилка', 11, 4, 'Связь есть! Лесопилку засыпало за ночь. Продай находки в рюкзаке и усиль лопату.'],
  ['Сосновый мост', 14, 8, 'Свет на мосту включён. Дальше наст плотнее. Следи за силами и делай передышки.'],
  ['Радиовышка', 17, 15, 'Слышу машиниста. Пассажиры уже на подходе, осталось запитать станцию.'],
  ['Платформа № 7', 20, 27, 'Последний участок. Освободи подход к платформе и дай поезду зелёный свет.'],
]
const width = 6,
  tiles = []
let lengthRoad = 0
for (const [i, stage] of stages.entries()) {
  const [name, rows, hp] = stage
  const zone = {
    i,
    name,
    start: lengthRoad,
    end: lengthRoad + rows,
    hp,
    cells: [],
    goal: Math.ceil(rows * width * 0.85),
  }
  for (let j = 0; j < rows * width; j++) {
    const cell = {
      x: (j % width) - 2.5,
      z: -lengthRoad - Math.floor(j / width) - 0.5,
      index: tiles.length,
      hp,
      zone,
    }
    tiles.push(cell)
    zone.cells.push(cell)
  }
  stage.zone = zone
  lengthRoad += rows
}
const end = lengthRoad
scene.fog = new T.FogExp2(0x577ba7, 0.024)
const hemi = new T.HemisphereLight(0xb7d9ff, 0x46569b, 1.18)
const moon = new T.DirectionalLight(0xbddfff, 1.62)
moon.position.set(20, 24, -32)
scene.add(hemi, moon)
const torch = new T.SpotLight(0xfff5eb, 2.7, 7, 0.72, 0.85, 1.4)
scene.add(torch, torch.target)
torch.visible = false
const sky = new T.Mesh(
  new T.SphereGeometry(155, 56, 40),
  new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { time: { value: 0 }, dawn: { value: 0 } },
    vertexShader:
      'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 dir;
 uniform float time;
 uniform float dawn;
 void main(){
 vec3 d=normalize(dir);
 float h=max(d.y,0.);
 vec3 c=mix(vec3(.52,.63,.81),vec3(.07,.17,.35),smoothstep(0.,.49,h));
 c=mix(c,vec3(.019,.045,.15),smoothstep(.45,.95,h));
 float x=atan(d.x,-d.z);
 float wave=.45+.12*sin(4.*x+time*.08)+.047*sin(10.*x-time*.05);
 float v=h-wave;
 float curtain=exp(-abs(v)*(v>0.?9.:72.))*(.56+.23*sin(x*34.+time*.15)+.11*sin(x*90.));
 c+=vec3(.04,.53,.37)*curtain;
 float m=distance(d,normalize(vec3(.36,.38,-1.)));
 c+=vec3(.6,.69,.58)*(.17*exp(-m*7.)+.28*exp(-m*30.)+1.3*(1.-smoothstep(.048,.05,m)));
 c=mix(c,mix(vec3(1.,.645,.47),vec3(.22,.39,.7),smoothstep(.0,.58,h)),dawn*.87);
 gl_FragColor=vec4(c,1.);
 }`,
  }),
)
scene.add(sky)
function texture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
const halo = texture(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [f, a] of [
    [0, 1],
    [0.08, 0.62],
    [0.32, 0.18],
    [0.7, 0.04],
    [1, 0],
  ])
    g.addColorStop(f, 'rgba(255,255,255,' + a + ')')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
function glow(parent, x, y, z, color, size) {
  const s = new T.Sprite(
    new T.SpriteMaterial({ map: halo, color, blending: T.AdditiveBlending, depthWrite: false }),
  )
  s.scale.setScalar(size)
  s.position.set(x, y, z)
  parent.add(s)
  return s
}
function mesh(parent, geo, mat, x, y, z) {
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
const cube = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(1, 1, 1, 12)
function box(parent, x, y, z, w, h, d, color, lit = false) {
  const m = mesh(
    parent,
    cube,
    lit ? new T.MeshBasicMaterial({ color }) : new T.MeshLambertMaterial({ color }),
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
const groups = {},
  shapes = {
    block: cube,
    post: cyl,
    cone: new T.ConeGeometry(1, 1, 9),
    rock: new T.DodecahedronGeometry(1, 0),
    lit: cube,
  }
function add(kind, x, y, z, w, h, d, color, rz = 0, ry = 0, rx = 0) {
  const obj = new T.Object3D()
  obj.position.set(x, y, z)
  obj.scale.set(w, h, d)
  obj.rotation.set(rx, ry, rz, 'YXZ')
  obj.updateMatrix()
  ;(groups[kind] ??= []).push([obj.matrix, new T.Color(color)])
}
const B = (...a) => add('block', ...a),
  L = (...a) => add('lit', ...a)
const snow = 0xedf7ff,
  steel = 0x24374c,
  wood = 0x613931,
  amber = 0xffbc65
const ground = mesh(
  scene,
  new T.PlaneGeometry(230, 270),
  new T.MeshLambertMaterial({ color: 0xbad0ea }),
  0,
  -0.08,
  -34,
)
ground.rotation.x = -PI / 2
const pavement = texture(512, 512, (c) => {
  c.fillStyle = '#354052'
  c.fillRect(0, 0, 512, 512)
  for (let y = 0; y < 8; y++)
    for (let x = -1; x < 5; x++) {
      c.fillStyle = 'hsl(213,14%,' + (33 + random() * 13) + '%)'
      c.fillRect(x * 128 + (y % 2) * 64 + 1, y * 64 + 1, 126, 62)
    }
  for (let k = 0; k < 36000; k++) {
    c.fillStyle = random() > 0.5 ? '#ddeeff20' : '#15243924'
    c.fillRect(random() * 512, random() * 512, 2, 2)
  }
})
pavement.wrapS = pavement.wrapT = T.RepeatWrapping
pavement.repeat.set(2, (end + 7) / 3)
pavement.anisotropy = 4
const road = mesh(
  scene,
  new T.PlaneGeometry(6.25, end + 7),
  new T.MeshLambertMaterial({ map: pavement }),
  0,
  0.002,
  -end / 2 + 0.5,
)
road.rotation.x = -PI / 2
const pools = []
function pool(x, z, r, color) {
  const m = mesh(
    scene,
    new T.PlaneGeometry(r, r),
    new T.MeshBasicMaterial({
      color,
      map: halo,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      opacity: 0.65,
    }),
    x,
    0.014,
    z,
  )
  m.rotation.x = -PI / 2
  pools.push({ x, z })
}
function lamp(s, z) {
  const x = s * (yardAt(s, -z)?.edge ?? 3.42)
  B(x, 2, z, 0.12, 4, 0.12, steel)
  B(x, 0.39, z, 0.32, 0.86, 0.32, steel)
  B(x, 0.8, z, 0.33, 0.06, 0.33, 0xd99948)
  B(x - s * 0.52, 3.94, z, 1.3, 0.12, 0.13, steel)
  B(x - s * 0.4, 3.57, z, 0.96, 0.075, 0.08, steel, 0.72 * s * -1)
  B(x - s * 0.99, 3.81, z, 0.48, 0.15, 0.48, steel)
  B(x - s * 0.99, 3.92, z, 0.53, 0.1, 0.54, snow)
  L(x - s * 0.99, 3.55, z, 0.32, 0.4, 0.32, 0xffdf97)
  B(x - s * 0.99, 3.32, z, 0.43, 0.07, 0.43, steel)
  glow(scene, x - s * 0.99, 3.54, z + 0.19, 0xffaf49, 4.6)
  pool(x - s * 1.25, z, 8, 0xff983a)
}
function fir(x, z, h) {
  if (Math.abs(z + end + 4.6) < 2.3 + h * 0.22) return
  B(x, h * 0.23, z, 0.052 * h, 0.46 * h, 0.052 * h, 0x33252e)
  for (let j = 0; j < 5; j++) {
    const y = h * (0.34 + j * 0.127),
      r = h * (0.239 - 0.032 * j)
    add('cone', x, y, z, r, h * 0.39, r, 0x0c3039, j * 0.013, j * 2)
    add(
      'cone',
      x,
      y + h * 0.05,
      z,
      r * 0.94,
      h * 0.358,
      r * 0.94,
      j < 2 ? 0xa3bfd6 : 0xe3f5ff,
      j * 0.013,
      j * 2,
    )
    if (Math.abs(x) < 11 && j < 4)
      for (let a = 0; a < 9; a++) {
        const heading = (a * PI * 2) / 9 + j + z
        const dx = Math.sin(heading),
          dz = Math.cos(heading)
        const f = 0.69 + 0.1 * Math.sin(heading * 18 + x)
        const bx = x + dx * r * f,
          bz = z + dz * r * f
        add('cone', bx, y - h * 0.097, bz, r * 0.29, h * 0.253, r * 0.4, 0x163541, 0, heading, -0.72)
        add('cone', bx, y - h * 0.065, bz, r * 0.295, h * 0.251, r * 0.362, 0xd6e6f3, 0, heading, -0.74)
      }
  }
}
function house(x, z, w, h, d, tint) {
  B(x, h / 2, z, w, h, d, tint)
  const s = Math.sign(x),
    side = x - (s * w) / 2,
    front = z + d / 2
  for (let y = 0.25; y < h; y += 0.33) B(x, y, z, w + 0.045, 0.038, d + 0.045, wood)
  for (const a of [-1, 1]) {
    B(x + a * w * 0.49, h / 2, z, w * 0.056, h, d + 0.15, wood)
    B(x + (a * w) / 4, h + w * 0.138, z, w * 0.69, 0.27, d + 1.15, wood, -a * 0.52)
    B(x + (a * w) / 4, h + w * 0.138 + 0.19, z, w * 0.71, 0.22, d + 1.2, snow, -a * 0.52)
  }
  for (let j = 0; j < 12; j++) B(x, h + j * w * 0.023, z, w * (1 - j / 12), w * 0.026, d, tint)
  B(x + s * 0.24 * w, h + 1.1, z + 0.45, 0.7, 2.5, 0.7, wood)
  B(x + s * 0.24 * w, h + 2.4, z + 0.45, 0.86, 0.19, 0.86, snow)
  for (let y = 1.5; y < h; y += 2.55) {
    for (let q = -d / 2 + 1.4; q < d / 2 - 0.5; q += 2.45) {
      B(side - s * 0.04, y, z + q, 0.18, 1.56, 1.6, wood)
      L(side - s * 0.15, y, z + q, 0.08, 1.29, 1.29, random() > 0.2 ? amber : 0xd47243)
      B(side - s * 0.2, y, z + q, 0.08, 0.075, 1.36, wood)
      B(side - s * 0.2, y, z + q, 0.08, 1.37, 0.075, wood)
      B(side - s * 0.18, y - 0.77, z + q, 0.45, 0.11, 1.77, snow)
      glow(scene, side - s * 0.29, y, z + q, 0xff9245, 3)
    }
    for (const a of [-1, 1]) {
      B(x + a * w * 0.27, y, front, 1.5, 1.5, 0.16, wood)
      L(x + a * w * 0.27, y, front + 0.1, 1.22, 1.24, 0.08, amber)
      B(x + a * w * 0.27, y, front + 0.16, 0.08, 1.24, 0.08, wood)
      B(x + a * w * 0.27, y, front + 0.16, 1.24, 0.08, 0.08, wood)
    }
  }
  B(x, 1.19, front + 0.1, 1.18, 2.38, 0.23, 0x214957)
  B(x, 2.5, front + 0.24, 1.65, 0.18, 0.84, snow)
}
for (let i = 0; i < 52; i++) {
  const a = i * 2.4,
    r = 69 + random() * 34,
    h = 21 + random() * 36,
    x = Math.sin(a) * r,
    z = -35 + Math.cos(a) * r
  add('cone', x, 2, z, 22, h, 24, 0x54698b, 0.12, a)
  add('cone', x, h * 0.13 + 2, z, 12, h * 0.76, 16, snow, 0.12, a)
}
// Distances run north from the first road tile. The same bounds drive scenery, movement and map.
const yards = [
  { name: 'Ярмарка', side: 1, start: 0, end: 6, edge: 10, pay: 10 },
  { name: 'Каток', side: -1, start: 9, end: 18, edge: 12, pay: 22 },
  { name: 'Смотровая', side: 1, start: 21, end: 30, edge: 9, pay: 42 },
  { name: 'Антенный двор', side: -1, start: 36, end: 48, edge: 12, pay: 80 },
  { name: 'Грузовой парк', side: 1, start: 51, end: 66, edge: 13, pay: 150 },
]
function yardAt(side, distance, margin = 0) {
  return yards.find((y) => y.side === side && distance >= y.start + margin && distance <= y.end - margin)
}
const obstacles = []
function obstruct(x, z, w, d) {
  obstacles.push({ x, z, hw: w / 2 + 0.25, hd: d / 2 + 0.25 })
}
for (const s of [-1, 1]) {
  for (let j = 0; j < 175; j++) fir(s * (13 + random() * 31), 18 - random() * 116, 5 + random() * 16)
  for (let j = -4; j <= end; j++) {
    if (yardAt(s, j + 0.01)) continue
    add(
      'rock',
      s * (3.65 + random() * 0.4),
      -0.16,
      -j,
      0.8 + random() * 0.34,
      0.34 + random() * 0.49,
      1.22,
      snow,
      0,
      random(),
    )
    if (j % 3 === 0 && j + 3 <= end + 1) {
      B(s * 3.19, 0.48, -j, 0.16, 1.03, 0.16, wood)
      B(s * 3.19, 1.02, -j, 0.21, 0.1, 0.21, snow)
      for (const y of [0.4, 0.84]) B(s * 3.19, y, -j - 1.5, 0.12, 0.12, 3.05, wood)
      B(s * 3.19, 0.93, -j - 1.5, 0.15, 0.06, 3.05, snow)
    }
  }
  for (const j of [-1, 11, 25, 37, 51, 64]) lamp(s, -j)
  for (let j = 19; j < 33; j += 2) {
    if (yardAt(s, j)) continue
    fir(s * (6 + random() * 4), -j, 8 + random() * 5)
    B(s * 3.2, 2, -j, 0.24, 4, 0.24, steel)
    B(s * 3.2, 4, -j - 1, 0.27, 0.19, 2.04, steel)
    B(s * 3.2, 2, -j - 1, 0.16, 4.38, 0.16, steel, 0, 0, 0.47)
  }
  for (const j of [4, 9, 17, 35, 44, 58, 68])
    if (!yardAt(s, j, -1)) fir(s * (4.6 + random()), -j, 5 + random() * 5)
}
house(-8, -1, 6, 5.3, 6, 0xa83f28)
house(14, -6, 6.3, 3.4, 7, 0x8e3a2c)
house(-16, -13, 7, 3.8, 8, 0x9b633f)
house(8, -39, 6, 4, 8, 0x3b6869)
house(-9, -54, 7, 5.1, 9, 0x91372e)
house(17, -60, 7, 3.6, 9, 0x855249)
house(-7, -end - 10, 10, 5.3, 6, 0xa1412a)
for (const s of [-1, 1]) {
  B(15 * s, 0.07, -end - 1, 26, 0.32, 2.95, 0x49566c)
  B(15 * s, 0.25, -end - 1, 26, 0.09, 2.9, snow)
  B(15 * s, 0.29, -end - 2.25, 26, 0.025, 0.17, 0xe0a035)
  for (let j = 0; j < 4; j++) {
    B(s * (5 + 6 * j), 2, -end - 0.72, 0.17, 4, 0.17, steel)
    B(s * (5 + 6 * j), 4, -end - 0.72, 5.97, 0.22, 3.35, steel)
    B(s * (5 + 6 * j), 4.19, -end - 0.72, 5.98, 0.23, 3.38, snow)
    L(s * (5 + 6 * j), 3.8, -end - 1.5, 3.96, 0.09, 0.19, 0xffedab)
  }
}
for (let i = 0; i < 5; i++)
  for (let j = 0; j < 5 - i; j++)
    add('post', 5.8 + j * 0.74 + i * 0.37, 0.34 + i * 0.63, -14, 0.36, 6, 0.36, 0xae7751, 0, 0, PI / 2)
for (let i = 0; i < 10; i++) {
  const y = i * 2,
    w = 2.2 - i * 0.17
  for (const s of [-1, 1]) {
    B(-15 + w * s, y + 1, -41, 0.16, 2.2, 0.16, i % 2 ? 0xd13924 : snow, 0.08 * s)
    B(-15, y + 1, -41, 0.12, Math.hypot(2, w * 2), 0.12, steel, s * Math.atan(w))
  }
  B(-15, y, -41, w * 2, 0.12, 0.18, steel)
}
glow(scene, -15, 20, -41, 0xff3223, 5)
L(-15, 20, -41, 0.35, 0.35, 0.35, 0xff3622)
for (let j = 0; j <= end; j += 10) {
  for (let n = 0; n <= 24; n++) {
    const x = (n - 12) * 0.28,
      y = 4.18 + x * x * 0.064
    B(x, y, -j, 0.31, 0.028, 0.028, steel, x * 0.126)
    if (n % 2 === 0) {
      L(x, y - 0.093, -j, 0.084, 0.163, 0.084, n % 4 ? 0xffbd55 : 0xffead5)
      glow(scene, x, y - 0.1, -j + 0.05, 0xffaa45, 0.89)
    }
  }
  for (const s of [-1, 1]) {
    const edge = yardAt(s, j)?.edge ?? 3.42
    B(s * edge, 2.45, -j, 0.12, 5, 0.12, wood)
    if (edge > 3.42) B((s * (edge + 3.4)) / 2, 4.9, -j, edge - 3.4, 0.034, 0.034, steel)
  }
}
function sign(text, x, y, z, w, h) {
  const map = texture(768, 160, (c) => {
    c.fillStyle = '#183a4e'
    c.fillRect(0, 0, 768, 160)
    c.strokeStyle = '#b1ecfa'
    c.lineWidth = 4
    c.strokeRect(9, 9, 750, 142)
    c.textAlign = 'center'
    c.fillStyle = '#fff'
    c.font = 'bold 83px sans-serif'
    c.fillText(text, 384, 110, 713)
  })
  return mesh(scene, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }), x, y, z)
}
const signals = stages.map(({ zone }, i) => {
  const z = -zone.end + 0.32,
    x = 2.73
  B(x, 1, z, 0.12, 2, 0.12, steel)
  B(x, 1.6, z, 0.52, 0.94, 0.38, steel)
  B(x, 2.12, z, 0.61, 0.12, 0.48, snow)
  B(x, 1.01, z, 0.42, 0.38, 0.4, 0xeb802f)
  const bulb = mesh(scene, new T.SphereGeometry(0.158, 12, 10), new T.MeshBasicMaterial(), x, 1.72, z + 0.17)
  const light = glow(scene, x, 1.72, z + 0.37, 0xff3518, 2)
  sign(i + 1 + '  /  5', x, 2.48, z, 1.36, 0.38)
  return { bulb, light, x, z }
})
sign('СТАНЦИЯ   •   147', 0, 4.6, -end + 0.2, 4, 0.83)
for (const z of [-end - 3.8, -end - 5.4]) B(0, 0.1, z, 120, 0.22, 0.15, steel)
for (let j = -50; j < 50; j++) B(j, 0, -end - 4.6, 0.28, 0.12, 2.4, wood)
const trail = []
const coinShape = new T.CylinderGeometry(0.26, 0.26, 0.073, 24)
coinShape.rotateX(PI / 2)
for (const [i, yard] of yards.entries()) {
  const { side: s, start: a, end: b, edge: w, name } = yard
  const mid = -(a + b) / 2,
    run = b - a
  // Fences wrap around the outer edges, leaving the whole street side open.
  for (const z of [-a, -b]) {
    for (const h of [0.42, 0.88]) B((s * (w + 3)) / 2, h, z, w - 3, 0.13, 0.13, wood)
    B((s * (w + 3)) / 2, 0.98, z, w - 3, 0.08, 0.17, snow)
    for (let u = 3; u < w; u += 2) B(s * u, 0.54, z, 0.16, 1.12, 0.16, wood)
  }
  for (const h of [0.42, 0.88]) B(s * w, h, mid, 0.13, 0.13, run, wood)
  B(s * w, 0.98, mid, 0.17, 0.08, run, snow)
  for (let d = a; d <= b; d += 3) {
    B(s * w, 0.68, -d, 0.22, 1.45, 0.22, steel)
    L(s * w, 1.53, -d, 0.25, 0.27, 0.25, amber)
    glow(scene, s * w, 1.55, -d, 0xffab55, 2)
  }
  B(s * 4.55, 1.51, -b, 0.16, 3.15, 0.16, wood)
  sign(name.toUpperCase(), s * 4.55, 2.6, -b + 0.11, 2.92, 0.63)
  // A trail of three brass tokens leads out into each side area and back.
  for (const [u, v] of [
    [4.55, 0.18],
    [w - 1.65, 0.5],
    [4.55, 0.82],
  ]) {
    const m = mesh(
      scene,
      coinShape,
      new T.MeshStandardMaterial({ color: 0xffaf28, emissive: 0xa85804 }),
      s * u,
      1,
      -a - run * v,
    )
    for (const q of [-1, 1]) box(m, 0, 0, q * 0.041, 0.185, 0.185, 0.012, 0xffef9b, true).rotation.z = PI / 4
    glow(m, 0, 0, 0, 0xffa427, 1.45)
    trail.push({ m, yard })
  }
}
function booth(x, z, tint) {
  B(x, 0.48, z, 2.3, 1.08, 1.43, wood)
  B(x, 1.05, z, 2.55, 0.13, 1.55, 0xca8653)
  for (const q of [-1, 1]) {
    B(x + q * 1.06, 1.65, z, 0.12, 1.65, 0.12, wood)
    B(x + q * 0.52, 1.32, z, 0.58, 0.43, 0.58, tint)
  }
  for (let k = -4; k <= 4; k++) {
    B(x + k * 0.31, 2.37, z, 0.31, 0.21, 2.04, k % 2 ? tint : snow)
    L(x + k * 0.31, 2.19, z + 0.94, 0.12, 0.16, 0.11, amber)
  }
  glow(scene, x, 2.08, z + 0.47, 0xff9a37, 3.1)
  obstruct(x, z, 2.4, 1.6)
}
booth(6, -3.25, 0xd93a32)
booth(9, -5, 0x128980)
for (let j = 0; j <= 20; j++) {
  const x = 3.5 + j * 0.32,
    y = 3.44 + 0.012 * (j - 10) ** 2
  B(x, y, -2, 0.34, 0.026, 0.035, steel, (j - 10) * 0.075)
  if (j % 2 === 0) {
    L(x, y - 0.12, -2, 0.13, 0.19, 0.13, j % 4 ? 0xff9a56 : 0x77ffed)
    glow(scene, x, y - 0.16, -2 + 0.09, 0xffb55f, 1.15)
  }
}
// An ice rink, timber observation deck, antenna service yard and freight stacks.
const ice = mesh(
  scene,
  new T.PlaneGeometry(8.9, 8.9),
  new T.MeshPhongMaterial({ color: 0x83cbed, specular: 0x9ddcff, shininess: 12 }),
  -7.5,
  -0.032,
  -13.5,
)
ice.rotation.x = -PI / 2
for (const z of [-16.5, -10.5, -13.5]) {
  B(-7.5, -0.019, z, 8.81, 0.007, 0.072, 0x9e394b)
}
for (const [x, z, r] of [
  [-7.5, -13.5, 1.47],
  [-10, -11, 0.72],
  [-5, -11, 0.72],
  [-10, -16, 0.72],
  [-5, -16, 0.72],
]) {
  const ring = mesh(
    scene,
    new T.RingGeometry(r - 0.055, r, 48),
    new T.MeshBasicMaterial({ color: 0xc95153 }),
    x,
    -0.011,
    z,
  )
  ring.rotation.x = -PI / 2
}
for (let i = 0; i < 36; i++) B(6, -0.05, -21.125 - i * 0.25, 6, 0.085, 0.239, i % 2 ? 0x97674b : 0x885e4a)
for (const z of [-23, -28]) {
  B(9, 1.07, z, 0.17, 2.18, 0.17, steel)
  B(9, 2.14, z, 0.85, 0.35, 0.48, 0x497487)
  L(8.57, 2.14, z, 0.05, 0.24, 0.31, 0x84e5ff)
}
for (const z of [-38, -45]) {
  B(-6, 0.74, z, 2.1, 1.62, 1.34, 0x315a72)
  B(-6, 1.6, z, 2.19, 0.12, 1.41, snow)
  for (let k = 0; k < 5; k++) L(-5.4, 0.49 + k * 0.18, z + 0.69, 0.72, 0.057, 0.04, 0x58ffc9)
  obstruct(-6, z, 2.1, 1.34)
}
for (const [x, z, tint] of [
  [7.1, -55, 0xbd4b2e],
  [9, -62, 0x217479],
  [12, -54, 0xcc8320],
]) {
  B(x, 1.06, z, 2.5, 2.22, 4, tint)
  for (let j = 0; j < 10; j++) B(x, 1.07, z - 1.8 + j * 0.4, 2.6, 2.05, 0.11, tint)
  B(x, 2.24, z, 2.68, 0.18, 4.14, snow)
  for (const q of [-1, 1]) B(x + q * 0.59, 1, z + 2.03, 0.075, 1.95, 0.06, steel)
  obstruct(x, z, 2.6, 4)
}

for (const [kind, items] of Object.entries(groups)) {
  const mat = kind === 'lit' ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial()
  const batch = new T.InstancedMesh(shapes[kind], mat, items.length)
  items.forEach(([matrix, color], i) => {
    batch.setMatrixAt(i, matrix)
    batch.setColorAt(i, color)
  })
  scene.add(batch)
}
// Sample the four surrounding snow cells, with flat centres and rounded banks.
const density = 5,
  across = width * density,
  along = end * density
const snowGeo = new T.PlaneGeometry(width, end, across, along)
snowGeo.rotateX(-PI / 2)
snowGeo.translate(0, 0, -end / 2)
const snowPos = snowGeo.attributes.position
const snowColor = new T.BufferAttribute(new Float32Array(snowPos.count * 3), 3)
snowGeo.setAttribute('color', snowColor)
const frost = texture(256, 256, (c) => {
  c.fillStyle = '#f5f8ff'
  c.fillRect(0, 0, 256, 256)
  for (let j = 0; j < 20000; j++) {
    c.fillStyle = j % 5 === 0 ? '#81a2ce42' : '#ffffffaa'
    c.fillRect(random() * 256, random() * 256, 1 + random(), 1)
  }
})
frost.wrapS = frost.wrapT = T.RepeatWrapping
frost.repeat.set(width * 0.55, end * 0.55)
const surface = mesh(
  scene,
  snowGeo,
  new T.MeshPhongMaterial({ vertexColors: true, map: frost, shininess: 19, specular: 0x273344 }),
  0,
  0,
  0,
)
const wave = (x, z) =>
  0.51 + 0.078 * Math.sin(x * 2 + z * 0.7) + 0.052 * Math.cos(3 * z - x) + 0.025 * Math.sin(7 * x + z * 3)
function snowHeight(x, z) {
  if (Math.abs(x) > 3) return 0
  const u = x + 2.5,
    v = -z - 0.5,
    a = Math.floor(u),
    b = Math.floor(v)
  const fx = T.MathUtils.smoothstep(u - a, 0.22, 0.78),
    fz = T.MathUtils.smoothstep(v - b, 0.22, 0.78)
  function sample(j, k) {
    if (k < 0 || k >= end) return 0
    const cell = tiles[k * width + clamp(j, 0, 5)]
    return (state.snow[cell.index] / hardness(cell)) ** 0.68 * (1 + cell.zone.i * 0.15)
  }
  return (
    (yardAt(Math.sign(x), -z) ? 1 - T.MathUtils.smoothstep(Math.abs(x), 2.6, 3) : 1) *
    wave(x, z) *
    ((1 - fz) * ((1 - fx) * sample(a, b) + fx * sample(a + 1, b)) +
      fz * ((1 - fx) * sample(a, b + 1) + fx * sample(a + 1, b + 1)))
  )
}
const scatter = Array.from({ length: snowPos.count }, () => random() * 0.04)
function reshape(from = 0, to = end) {
  for (
    let row = Math.max(0, Math.floor((end - to) * density));
    row <= Math.min(along, Math.ceil((end - from) * density));
    row++
  ) {
    for (let col = 0; col <= across; col++) {
      const n = row * (across + 1) + col,
        x = snowPos.getX(n),
        z = snowPos.getZ(n),
        y = snowHeight(x, z)
      snowPos.setY(n, y - 0.025)
      const shade =
        (0.74 + scatter[n] + 0.26 * Math.min(1, y * 1.5)) * (1 - 0.29 * Math.pow(Math.abs(x) / 3, 5))
      let warm = 0
      for (const l of pools) warm += Math.max(0, 1 - ((l.x - x) ** 2 + (l.z - z) ** 2) / 14) ** 2
      snowColor.setXYZ(
        n,
        shade * (0.75 + warm * 1.42),
        shade * (0.89 + warm * 0.18),
        shade * (1 - 0.41 * warm),
      )
    }
  }
  snowColor.needsUpdate = snowPos.needsUpdate = true
  snowGeo.computeVertexNormals()
}
const flakes = new Float32Array(1350 * 3)
for (let i = 0; i < flakes.length; i++) flakes[i] = (random() - 0.5) * 26
const flakeGeo = new T.BufferGeometry()
flakeGeo.setAttribute('position', new T.BufferAttribute(flakes, 3))
const storm = new T.Points(
  flakeGeo,
  new T.PointsMaterial({
    size: 0.11,
    map: halo,
    color: 0xe5f5ff,
    transparent: true,
    depthWrite: false,
    opacity: 0.94,
  }),
)
storm.frustumCulled = false
scene.add(storm)
const stars = []
for (let i = 0; i < 2200; i++) {
  const a = random() * 2 * PI,
    b = random() * 1.4
  stars.push(95 * Math.cos(a) * Math.cos(b), 95 * Math.sin(b), 95 * Math.sin(a) * Math.cos(b))
}
const starfield = new T.Points(
  new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)),
  new T.PointsMaterial({ fog: false, color: 0xd7ebff, size: 0.21 }),
)
scene.add(starfield)
const mailMark = mesh(
  scene,
  new T.OctahedronGeometry(0.116),
  new T.MeshBasicMaterial({ color: 0xffd465 }),
  0,
  0,
  0,
)
glow(mailMark, 0, 0.04, 0, 0xffc226, 1.03)
const aim = new T.Group()
scene.add(aim)
for (let j = 0; j < 36; j++) {
  const m = box(aim, 0, 0, 0, 0.086, 0.021, 0.039, 0xffdb7a, true)
  m.rotation.y = (-j * PI) / 18 - PI / 2
}
function mark(cell, r) {
  aim.visible = !!cell
  if (!cell) return
  aim.children.forEach((m, j) => {
    const x = cell.x + r * Math.cos((j * PI) / 18),
      z = cell.z + r * Math.sin((j * PI) / 18)
    m.position.set(x, Math.max(0.045, snowHeight(x, z) + 0.034), z)
  })
}
const chunks = Array.from({ length: 36 }, () => {
  const m = mesh(scene, shapes.rock, new T.MeshLambertMaterial({ color: 0xf1f8ff }), 0, 0, 0)
  m.visible = false
  m.velocity = new T.Vector3()
  return m
})
function throwSnow(cell, yaw) {
  for (const m of chunks) {
    m.position.set(cell.x + random() - 0.5, 0.36 + snowHeight(cell.x, cell.z), cell.z + random() - 0.5)
    m.velocity.set(
      3 * Math.cos(yaw) + random() * 3 - 1.5,
      random() * 3 + 1,
      3 * Math.sin(yaw) + random() * 3 - 1.5,
    )
    m.visible = true
    m.scale.setScalar(0.03 + random() * 0.105)
  }
}
const train = new T.Group()
scene.add(train)
train.visible = false
for (let i = 0; i < 4; i++) {
  const x = i * 9
  box(train, x, 1.93, 0, 8.67, 2.6, 2.72, i === 0 ? 0xc93526 : 0x195874)
  box(train, x, 3.28, 0, 8.8, 0.2, 2.81, snow)
  box(train, x, 1.32, 1.367, 8.63, 0.21, 0.025, 0xffb73a, true)
  for (let k = 0; k < 6; k++) box(train, x + k * 1.37 - 3.4, 2.31, 1.38, 1.1, 1, 0.06, 0xffd287, true)
  for (const q of [-3.1, -2, 2, 3.1]) {
    const wheel = mesh(train, cyl, new T.MeshLambertMaterial({ color: 0x142337 }), x + q, 0.52, 0.7)
    wheel.rotation.x = PI / 2
    wheel.scale.set(0.42, 0.57, 0.42)
  }
}
for (let car = 0; car < 4; car++) {
  const x = car * 9
  box(train, x, 0.64, 0, 8.55, 0.36, 2.85, 0x20273a)
  box(train, x, 3.01, 1.387, 8.54, 0.09, 0.07, 0xffcb69)
  box(train, x, 3.52, 0, 4, 0.49, 1.3, steel)
  for (let k = 0; k < 6; k++) {
    const px = x + k * 1.37 - 3.4
    box(train, px, 2.54, 1.42, 1.12, 0.052, 0.045, steel)
    box(train, px, 2.31, 1.42, 0.042, 1, 0.044, steel)
    if (car > 0 || k === 0) {
      const offset = Math.sin(k * 13 + car) * 0.29
      mesh(
        train,
        new T.SphereGeometry(0.128, 8, 6),
        new T.MeshBasicMaterial({ color: 0x6b3e37 }),
        px + offset,
        2.17,
        1.433,
      )
      box(train, px + offset, 1.93, 1.428, 0.39, 0.25, 0.05, 0x583443, true)
    }
  }
  for (const q of [-4.07, 4.07]) box(train, x + q, 1.89, 1.38, 0.1, 2.2, 0.08, 0x122134)
}
box(train, -4.56, 1.12, 0, 0.55, 0.77, 2.65, 0x962924)
box(train, -4.78, 0.59, 0, 0.45, 0.46, 2.95, steel).rotation.z = -0.23
for (let i = 0; i < 7; i++)
  box(train, -5.02, 0.57, i * 0.395 - 1.18, 0.047, 0.39, 0.14, 0xffb839).rotation.x = 0.44
for (let j = 0; j < 4; j++) box(train, -4.85, 0.91 + j * 0.14, 0, 0.05, 0.07, 0.83, steel)
box(train, -4.4, 3, 0, 0.27, 0.18, 2.86, steel)
for (const s of [-1, 1]) {
  box(train, -4.36, 2.33, s * 0.63, 0.08, 0.92, 1, amber, true)
  box(train, -4.85, 1.22, s * 0.91, 0.11, 0.3, 0.32, 0xffefbc, true)
  glow(train, -4.96, 1.2, s * 0.91, 0xffcd76, 5)
}
const sunrise = new T.Color(0xffc69c)
function worldFrame(dt, t) {
  const letter = mailCells[state.stage]
  mailMark.visible = mode === 'play' && !!letter && !!state.snow[letter.index]
  if (mailMark.visible) {
    mailMark.position.set(letter.x, snowHeight(letter.x, letter.z) + 0.35 + 0.075 * Math.sin(t * 3), letter.z)
    mailMark.rotation.y = t * 2
  }
  const dawn = mode === 'film' || mode === 'ended' ? T.MathUtils.smoothstep(cinema, 0, 17) : 0
  sky.material.uniforms.dawn.value = dawn
  scene.fog.color.setHex(0x577ba7).lerp(sunrise, dawn * 0.66)
  hemi.intensity = 1.18 + dawn * 0.73
  moon.color.setHex(0xbddfff).lerp(sunrise, dawn)
  starfield.material.opacity = 1 - dawn
  starfield.material.transparent = true
  torch.visible = mode === 'play'
  if (torch.visible) {
    torch.position.copy(camera.position)
    torch.target.position.set(0, -0.17, -1).applyQuaternion(camera.quaternion).add(camera.position)
  }
  trail.forEach(({ m }, j) => {
    m.visible = mode !== 'film' && !state.tokens.includes(j)
    m.position.y = 0.95 + 0.12 * Math.sin(t * 3 + j)
    m.rotation.y = t * 2 + j
  })
  sky.position.copy(camera.position)
  starfield.position.copy(camera.position)
  sky.material.uniforms.time.value = t
  for (let j = 0; j < flakes.length; j += 3) {
    flakes[j] += dt * (0.62 + 0.34 * Math.sin(t + j))
    flakes[j + 1] -= dt * (1.28 + (j % 7) * 0.18)
    for (let k = 0; k < 3; k++) {
      const delta = flakes[j + k] - camera.position.getComponent(k)
      if (Math.abs(delta) > 13) flakes[j + k] -= 26 * Math.round(delta / 26)
    }
  }
  flakeGeo.attributes.position.needsUpdate = true
  for (const m of chunks)
    if (m.visible) {
      m.velocity.y -= 10 * dt
      m.position.addScaledVector(m.velocity, dt)
      m.rotation.z += dt * 5
      m.scale.multiplyScalar(Math.exp(-1.9 * dt))
      if (m.position.y < 0) m.visible = false
    }
  signals.forEach(({ bulb, light }, i) => {
    bulb.material.color.setHex(i < state.stage ? 0x52ffad : 0xff4321)
    light.material.color.copy(bulb.material.color)
    light.scale.setScalar(i === state.stage ? 2.4 + 0.7 * Math.sin(t * 4) : 1.72)
  })
}
