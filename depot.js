// The base occupies the square south of the start. All coordinates are world metres.
const services = {
  shop: { name: 'Мастерская', person: 'Механик Вера', x: 4.7, z: 5.9, color: 0x29dbcf },
  trader: { name: 'Барахолка', person: 'Барахольщик Борис', x: -4.7, z: 5.9, color: 0xffb12c },
}
const machines = [
  {
    name: 'Вихрь',
    type: 'Шнековый снегоуборщик',
    price: 495,
    stage: 1,
    x: 1.8,
    z: 10,
    color: 0xf1592b,
    span: 1.65,
    force: 4,
    interval: 0.23,
  },
  {
    name: 'Буран',
    type: 'Трактор с отвалом',
    price: 2750,
    stage: 3,
    x: -1.8,
    z: 10,
    color: 0xffaf20,
    span: 3.1,
    force: 16,
    interval: 0.18,
  },
]
function label3D(parent, text, x, y, z, w, h, bg, fg = '#fff') {
  const map = texture(768, 128, (c) => {
    c.fillStyle = bg
    c.fillRect(0, 0, 768, 128)
    c.strokeStyle = fg
    c.lineWidth = 3
    c.strokeRect(7, 7, 754, 114)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.font = '900 80px sans-serif'
    c.fillText(text, 384, 93, 722)
  })
  return mesh(parent, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }), x, y, z)
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
const ballGeo = new T.SphereGeometry(1, 16, 12)
function ball(parent, x, y, z, w, h, d, col) {
  const o = mesh(parent, ballGeo, new T.MeshLambertMaterial({ color: col }), x, y, z)
  o.scale.set(w, h, d)
  return o
}
const heads = []
function kiosk(service, mechanic) {
  const root = group(scene, service.x, 0, 7.24)
  root.rotation.y = PI
  const paint = mechanic ? 0x146978 : 0x994424,
    light = service.color
  const plank = (x, y, z, w, h, d, col, lit) => box(root, x, y, z, w, h, d, col, lit)
  obstruct(service.x, 7.24, 3.45, 2.42)
  plank(0, 1.36, -1, 3.52, 2.96, 0.2, paint)
  plank(0, 0.49, 1.03, 3.53, 1.14, 0.35, paint)
  plank(0, 1.07, 1.03, 3.68, 0.13, 0.61, wood)
  plank(0, 0.89, 1.234, 3.5, 0.045, 0.04, light, true)
  plank(0, 2.87, 0, 3.99, 0.23, 3, steel)
  plank(0, 3.08, 0, 4.08, 0.22, 3.12, snow)
  plank(0, 2.66, 0.8, 2.55, 0.055, 0.17, 0xffe29f, true)
  label3D(
    root,
    service.name.toUpperCase(),
    0,
    2.91,
    1.54,
    3.65,
    0.59,
    mechanic ? '#124c58' : '#713620',
    mechanic ? '#8cfff2' : '#ffe199',
  )
  label3D(root, service.person, 0, 0.57, 1.23, 2.46, 0.39, '#102638')
  for (const s of [-1, 1]) {
    plank(1.65 * s, 1.36, 0, 0.18, 2.98, 2.39, paint)
    plank(1.65 * s, 1.43, 1.24, 0.085, 2.6, 0.09, light, true)
    for (let j = 0; j < 3; j++) {
      plank(s * 1.02, 1 + j * 0.55, -0.69, 1.26, 0.08, 0.43, wood)
      for (let n = 0; n < 3; n++)
        plank(
          s * (0.6 + n * 0.38),
          1.19 + j * 0.55,
          -0.67,
          0.28,
          0.3,
          0.31,
          [0xdf7c38, steel, 0xa8ad98][(n + j) % 3],
        )
    }
  }
  for (let i = 0; i < 3; i++) {
    if (mechanic) rod(root, [0.95 + i * 0.17, 1.13, 1], [0.95 + i * 0.17, 1.39, 1], 0.067, 0x467587)
    else
      root.add(
        models[i]
          .clone()
          .translateX(-1.27 + i * 0.28)
          .translateY(1.27)
          .translateZ(1),
      )
  }
  const npc = group(root, 0, 0, 0.49)
  const jacket = mechanic ? 0xde5828 : 0x446552,
    hat = mechanic ? 0x174252 : 0x9c311e
  ball(npc, 0, 1.18, 0, 0.38, 0.51, 0.25, jacket)
  for (const s of [-1, 1]) {
    rod(npc, [s * 0.3, 1.46, 0], [s * 0.42, 1.21, 0.39], 0.119, jacket)
    ball(npc, s * 0.42, 1.2, 0.5, 0.104, 0.085, 0.146, 0x202c3d)
    box(npc, s * 0.185, 1.34, 0.2, 0.069, 0.42, 0.054, 0xffc458)
  }
  ball(npc, 0, 1.55, 0.01, 0.29, 0.12, 0.24, mechanic ? 0x193445 : 0x8e3725)
  const head = group(npc, 0, 1.84, 0)
  heads.push({ head, service })
  ball(head, 0, 0, 0, 0.265, 0.299, 0.248, 0xffba87)
  if (!mechanic) ball(head, 0, -0.15, 0.076, 0.267, 0.2, 0.213, 0x563633)
  else for (const s of [-1, 1]) ball(head, s * 0.22, -0.02, -0.032, 0.086, 0.24, 0.128, 0x593025)
  for (const s of [-1, 1]) {
    ball(head, s * 0.101, 0.012, 0.226, 0.021, 0.034, 0.018, 0x221815)
    ball(head, s * 0.101, 0.081, 0.215, 0.064, 0.017, 0.015, 0x522e25)
    ball(head, s * 0.125, -0.061, 0.215, 0.047, 0.023, 0.016, 0xec8a6d)
  }
  ball(head, 0, -0.037, 0.25, 0.048, 0.044, 0.052, 0xf59970)
  ball(head, 0, -0.113, mechanic ? 0.231 : 0.282, 0.061, 0.012, 0.012, 0x582524)
  ball(head, 0, 0.202, 0, 0.281, 0.19, 0.266, hat)
  rod(head, [0, 0.109, 0], [0, 0.189, 0], 0.296, hat)
  if (mechanic) box(head, 0, 0.238, 0.253, 0.136, 0.086, 0.057, 0xffecb4, true)
  else ball(head, 0, 0.409, 0, 0.085, 0.085, 0.085, snow)
  const bulb = new T.PointLight(0xffdfad, 5.4, 4.8)
  root.add(bulb)
  bulb.position.set(0, 2.26, 1.96)
}
kiosk(services.shop, true)
kiosk(services.trader, false)
const base = group(scene, 0, 0, 0)
const yardFloor = mesh(
  base,
  new T.PlaneGeometry(14, 10.5),
  new T.MeshLambertMaterial({ map: pavement }),
  0,
  -0.018,
  8.25,
)
yardFloor.rotation.x = -PI / 2
for (const s of [-1, 1]) {
  box(base, s * 7, 0.48, 8.25, 0.21, 1.18, 10.5, wood)
  box(base, s * 7, 1.12, 8.25, 0.25, 0.14, 10.5, snow)
  box(base, s * 5, 0.45, 3, 4, 1, 0.21, wood)
  box(base, s * 5, 1, 3, 4, 0.16, 0.31, snow)
  for (let i = 0; i < 7; i++) box(base, s * 3.3, 0.002, 8 + i * 0.6, 0.11, 0.012, 0.31, amber, true)
}
box(base, 0, 2.05, 13.4, 14, 4.3, 0.43, steel)
box(base, 0, 4.26, 11.2, 14, 0.24, 4.8, steel)
box(base, 0, 4.47, 11.2, 14, 0.2, 4.9, snow)
label3D(base, 'ПАРК  •  147', 0, 3.96, 8.75, 4.45, 0.75, '#12283a', '#ffd381').rotation.y = PI
for (let j = 0; j < 21; j++) {
  const x = (j - 10) * 0.68
  box(base, x, 3.44, 8.79, 0.065, 0.23, 0.07, j % 2 ? 0xffb04b : 0x92e7fc, true)
  glow(base, x, 3.38, 8.71, 0xffbd72, 0.78)
}
for (const v of machines) {
  box(base, v.x, 3.55, 10, 2.5, 0.08, 0.22, 0xffedbc, true)
  label3D(base, v.name.toUpperCase(), v.x, 2.98, 11.67, 2.63, 0.48, '#274153').rotation.y = PI
}
function machineModel(i) {
  const v = machines[i],
    g = group(scene, v.x, 0, v.z),
    paint = v.color
  const panel = (x, y, z, w, h, d, c, lit = false) => box(g, x, y, z, w, h, d, c, lit)
  const size = i ? 0.41 : 0.246
  for (const s of [-1, 1]) {
    for (const z of i ? [-0.61, 0.68] : [0.27]) {
      const x = s * (i ? 0.68 : 0.37)
      rod(g, [x - 0.14, size, z], [x + 0.14, size, z], size, 0x122035)
      rod(g, [x, size, z], [x + s * 0.157, size, z], size * 0.57, paint)
      for (let j = 0; j < 12; j++) {
        const a = (PI * j) / 6
        panel(
          x,
          size + size * Math.cos(a),
          z + size * Math.sin(a),
          0.31,
          0.045,
          size * 0.36,
          0x213245,
        ).rotation.x = a
      }
    }
  }
  if (i) {
    panel(0, 0.62, 0, 1.35, 0.55, 2, steel)
    panel(0, 1, -0.57, 1.19, 0.56, 1.1, paint)
    panel(0, 1.47, 0.4, 1.29, 1.37, 1.21, 0x294f67)
    for (const s of [-1, 1]) {
      panel(s * 0.64, 1.53, -0.2, 0.087, 1.4, 0.12, paint)
      panel(s * 0.68, 0.88, 0.41, 0.55, 0.11, 1.31, paint)
      panel(s * 0.39, 1.09, -1.14, 0.32, 0.16, 0.06, 0xffefbd, true)
    }
    panel(0, 2.2, 0.4, 1.54, 0.14, 1.49, paint)
    panel(0, 2.37, 0.4, 0.24, 0.2, 0.24, amber, true)
    panel(0, 0.41, -1.23, 0.5, 0.27, 0.8, steel)
    panel(0, 0.49, -1.62, 2.53, 0.85, 0.15, paint).rotation.x = 0.18
    panel(0, 0.106, -1.7, 2.54, 0.13, 0.17, steel)
    for (let n = -4; n < 5; n++) panel(n * 0.28, 0.72, -1.7, 0.105, 0.24, 0.041, steel).rotation.z = 0.4
  } else {
    panel(0, 0.55, 0, 0.68, 0.6, 0.83, paint)
    panel(0, 0.32, -0.61, 1.34, 0.67, 0.51, steel)
    rod(g, [-0.62, 0.34, -0.88], [0.62, 0.34, -0.88], 0.17, 0x101d2b)
    for (let n = -5; n <= 5; n++) panel(n * 0.108, 0.33, -0.88, 0.067, 0.53, 0.16, paint).rotation.x = n * 0.6
    rod(g, [0, 0.56, -0.28], [0, 1.05, -0.28], 0.11, steel)
    rod(g, [0, 1, -0.28], [0.34, 1.25, -0.28], 0.133, paint)
    for (const s of [-1, 1]) rod(g, [0.31 * s, 0.51, 0.29], [s * 0.38, 1.13, 0.86], 0.037, steel)
    panel(0, 1.13, 0.86, 0.89, 0.08, 0.1, steel)
  }
  return g
}
const parked = machines.map((_, i) => machineModel(i))

// View models are drawn separately so the cutting edge remains visible on tall drifts.
const cockpits = machines.map((v, i) => {
  const g = group(gear)
  const part = (x, y, z, w, h, d, col, bright = false) => box(g, x, y, z, w, h, d, col, bright)
  if (i) {
    part(0, -0.58, -1.39, 1.45, 0.25, 1.16, v.color)
    part(0, -0.53, -2.12, 2.65, 0.24, 0.13, steel)
    for (let n = -6; n <= 6; n++) part(n * 0.19, -0.49, -2.04, 0.082, 0.19, 0.018, v.color).rotation.z = -0.45
    for (const s of [-1, 1]) {
      part(0.63 * s, -0.1, -0.85, 0.069, 1.6, 0.085, steel).rotation.z = s * 0.065
      part(0.56 * s, -0.33, -1.76, 0.04, 0.51, 0.04, steel)
      part(0.56 * s, -0.09, -1.76, 0.075, 0.11, 0.07, amber, true)
    }
    part(0, -0.451, -0.71, 1.41, 0.24, 0.21, steel)
    mesh(
      g,
      new T.TorusGeometry(0.189, 0.022, 8, 30),
      new T.MeshLambertMaterial({ color: 0x15202a }),
      0,
      -0.433,
      -0.48,
    )
    for (let n = -2; n < 3; n++)
      part(0.07 * n, -0.319, -0.69, 0.051, 0.021, 0.048, n % 2 ? amber : 0x82ffce, true)
  } else {
    part(0, -0.63, -1.41, 1.2, 0.37, 0.6, v.color)
    part(0, -0.477, -1.35, 0.41, 0.26, 0.47, steel)
    for (let n = -2; n <= 2; n++) part(0.066 * n, -0.347, -1.35, 0.03, 0.016, 0.3, 0x718396)
    rod(g, [0.31, -0.52, -1.53], [0.31, -0.12, -1.53], 0.077, steel)
    rod(g, [0.31, -0.17, -1.53], [0.56, -0.03, -1.53], 0.1, v.color)
    for (const s of [-1, 1]) {
      rod(g, [s * 0.41, -0.6, -1.32], [s * 0.39, -0.25, -0.63], 0.036, 0x273344)
      rod(g, [s * 0.33, -0.25, -0.63], [s * 0.55, -0.25, -0.63], 0.044, steel)
      rod(g, [s * 0.53, -0.54, -0.37], [s * 0.41, -0.26, -0.63], 0.084, 0x183b56)
      ball(g, s * 0.41, -0.252, -0.63, 0.089, 0.072, 0.092, 0x263649)
    }
  }
  g.visible = false
  return g
})
function drawVehicle(moving, t) {
  eyes.aspect = Math.max(0.77, camera.aspect)
  eyes.updateProjectionMatrix()
  shovel.visible = false
  const g = cockpits[state.ride]
  g.visible = true
  g.position.y = Math.sin(t * 25) * 0.003 + Math.sin(t * 10) * 0.009 * moving
  renderer.clearDepth()
  renderer.render(gear, eyes)
  g.visible = false
  shovel.visible = true
}
let route = null,
  running = false,
  motor,
  motorGain
function engineFrame() {
  if (!audio) return
  if (!motor) {
    motor = audio.createOscillator()
    motor.type = 'triangle'
    motorGain = audio.createGain()
    motorGain.gain.value = 0
    motor.connect(motorGain)
    motorGain.connect(master)
    motor.start()
  }
  motor.frequency.value = (state.ride === 1 ? 46 : 72) + (running ? 24 : 0)
  motorGain.gain.setTargetAtTime(
    active() && state.ride >= 0 ? (running ? 0.19 : 0.09) : 0,
    audio.currentTime,
    0.06,
  )
}
function vehicleSpots() {
  return machines.map(({ x, z }) => ({ x, z, yaw: 0 }))
}
function dist(point) {
  return Math.hypot(state.x - point.x, state.z - point.z)
}
function nearService(key) {
  return state.ride < 0 && dist(services[key]) < 2.1 && state.z < 6.3
}
function nearVehicle() {
  return (
    state.locations
      .map((p, i) => ({ i, d: dist(p) }))
      .sort((a, b) => a.d - b.d)
      .find((o) => o.d < 2.12)?.i ?? -1
  )
}
function navigation(key) {
  route = key
  closeMenu()
  if (key !== null) message('Маршрут · ' + destination().name)
}
function destination() {
  if (typeof route === 'number') return { ...state.locations[route], name: machines[route].name }
  return services[route]
}
function interact() {
  if (!active()) return
  if (state.ride >= 0) {
    const i = state.ride
    const position = { x: state.x, z: state.z, yaw: state.yaw }
    // Find free ground beside or behind the cab before getting out.
    let exit = null
    for (const angle of [PI, PI / 2, -PI / 2, 0, PI * 0.75, -PI * 0.75]) {
      const x = state.x - 1.72 * Math.sin(state.yaw + angle),
        z = state.z - 1.72 * Math.cos(state.yaw + angle)
      if (z < 12.9 && z > -zone().end && canStand(x, z)) {
        exit = { x, z }
        break
      }
    }
    if (!exit) {
      message('Для выхода нужно больше места')
      return
    }
    state.locations[i] = position
    Object.assign(state, exit)
    state.ride = -1
    running = false
    state.pitch = -0.33
    clearInput()
    save()
    return
  }
  for (const key of ['shop', 'trader'])
    if (nearService(key)) {
      route = null
      receipt = ''
      fleetTab = false
      modal(key)
      return
    }
  const i = nearVehicle()
  if (i < 0) {
    message('Подойди к прилавку или технике · Карта M')
    return
  }
  if (!state.owned[i]) {
    route = 'shop'
    message('Купить у Веры · ' + machines[i].price + ' ₽')
    return
  }
  state.ride = i
  const p = state.locations[i]
  state.x = p.x
  state.z = p.z
  state.yaw = p.yaw
  state.pitch = -0.23
  if (route === i) route = null
  running = false
  clearInput()
  save()
  message(touch ? 'Включи уборку кнопкой справа' : 'Пробел — включить уборку · E — выйти', 3)
}
function updateBase(t) {
  heads.forEach(({ head, service }) => {
    head.rotation.y = clamp(Math.atan2(service.x - state.x, Math.max(0.2, service.z - state.z)), -0.75, 0.75)
    head.position.y = 1.84 + 0.018 * Math.sin(t * 2 + service.x)
  })
  parked.forEach((g, i) => {
    g.visible = state.ride !== i
    const p = state.locations[i]
    g.position.set(p.x, Math.max(0, snowHeight(p.x, p.z) * 0.73), p.z)
    g.rotation.y = p.yaw
  })
}
function baseHud() {
  const i = nearVehicle(),
    ride = state.ride
  const text =
    ride >= 0
      ? 'Выйти · ' + machines[ride].name
      : nearService('shop')
        ? 'Вера · Мастерская'
        : nearService('trader')
          ? 'Борис · Продать'
          : i >= 0
            ? (state.owned[i] ? 'Сесть · ' : 'Осмотреть · ') + machines[i].name
            : ''
  $('use').hidden = !text
  $('useText').textContent = text
  $('energy').hidden = ride >= 0
  $('toolName').textContent = ride < 0 ? 'Чистить' : running ? 'Выкл.' : 'Включить'
  $('scoop').hidden = ride < 0 && state.z > 3
  $('scoop').classList.toggle('motor', ride >= 0 && running)
  $('reticle').hidden = ride >= 0 || state.z > 3
  if (ride >= 0) {
    $('action').textContent =
      machines[ride].name +
      ' · ' +
      (running ? 'Уборка включена' : 'Включи уборку') +
      (touch ? '' : ' · Пробел')
  } else if (state.z > 3) {
    $('action').textContent = text ? '' : 'Подойди к прилавку или технике'
  }
  const goal = destination()
  $('keyboard').textContent =
    ride >= 0
      ? 'W / S　газ и реверс　 /　A / D　руль　 /　Пробел　уборка　 /　E　выход'
      : 'WASD　идти　 /　Shift　бег　 /　E　действие　 /　I　рюкзак　 /　M　карта　 /　P　пауза'

  if (goal && dist(goal) < 1.9) {
    route = null
    $('toast').textContent = ''
  }
  if (nearService('shop') || nearService('trader')) $('direction').textContent = ''
  else if (goal) $('direction').textContent = guide(goal, goal.name)
  else if (state.z > 3) $('direction').textContent = guide({ x: 0, z: 0 }, 'К участкам')
  else if (state.count === capacity() && !atSignal)
    $('direction').textContent = guide(services.trader, 'Борис')
}
const orders = [
  [0, 3, 55],
  [1, 3, 85],
  [2, 4, 150],
  [3, 4, 260],
  [4, 3, 420],
]
function contract() {
  const current = orders[state.order]
  if (!current) return 'Все заказы Бориса выполнены'
  const [item, need, pay] = current
  return (
    'Заказ ' +
    (state.order + 1) +
    ' / 5 · ' +
    items[item][0] +
    ' · сдано ' +
    state.delivered +
    ' из ' +
    need +
    ' · премия ' +
    pay +
    ' ₽'
  )
}
function shopFleet(row, button, add) {
  add('h2', 'Снегоуборочная техника')
  for (const [i, v] of machines.entries()) {
    const locked = state.stage < v.stage
    const details = v.type + ' · полоса ' + v.span + ' м'
    if (state.owned[i]) {
      button('Найти «' + v.name + '»', () => navigation(i))
      button('Вернуть «' + v.name + '» в парк', () => {
        if (!nearService('shop')) return
        state.locations[i] = vehicleSpots()[i]
        save()
        navigation(i)
      })
    } else {
      row(v.name, details + (locked ? ' · Нужен сигнал № ' + v.stage : ''), v.price, () => {
        if (!nearService('shop') || locked || state.owned[i] || state.coins < v.price) return
        state.coins -= v.price
        state.owned[i] = true
        chime()
        save()
        navigation(i)
      }).disabled = locked || state.coins < v.price
    }
  }
  add('p', 'Техника ждёт под навесом. Подойди к ней и садись за управление. Мотор работает без затрат сил.')
}
// The blade cuts a strip ahead of the vehicle, independent of camera pitch.
function plow() {
  const v = machines[state.ride]
  const sin = Math.sin(state.yaw),
    cos = Math.cos(state.yaw)
  const cells = []
  for (const c of tiles) {
    if (c.zone.i > state.stage || !state.snow[c.index]) continue
    const dx = c.x - state.x,
      dz = c.z - state.z
    const along = -dx * sin - dz * cos,
      across = dx * cos - dz * sin
    if (along >= 0 && along <= (state.ride ? 2.7 : 1.9) && Math.abs(across) <= v.span * 0.5) cells.push(c)
  }
  if (cells.length) {
    clearPatch(cells, v.force + Math.floor(force[state.power] / 2), v.interval, true)
    if (state.ride === 0) {
      for (const m of chunks) {
        m.position.set(
          state.x - sin * 1.45 + cos * 0.55,
          camera.position.y - 0.1,
          state.z - cos * 1.45 - sin * 0.55,
        )
        const out = 2 + random() * 3
        m.velocity.set(
          cos * out - sin * (1 + random()),
          1.5 + random() * 2,
          -sin * out - cos * (1 + random()),
        )
        m.scale.multiplyScalar(0.47)
      }
    }
  }
}
