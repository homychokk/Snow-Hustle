// Independent camera keeps the shovel and sleeves clear of the terrain.
const gear = new T.Scene(),
  eyes = new T.PerspectiveCamera(65, 1, 0.01, 6)
gear.add(new T.HemisphereLight(0xe9f6ff, 0x5f76a4, 1.6))
const keyLight = new T.DirectionalLight(0xffe1a4, 2.3)
keyLight.position.set(-1, 2, 1)
gear.add(keyLight)
const shovel = new T.Group()
gear.add(shovel)
function rod(parent, a, b, r, color, r2 = r) {
  const start = new T.Vector3(...a),
    finish = new T.Vector3(...b)
  const dir = finish.clone().sub(start)
  const m = mesh(
    parent,
    new T.CylinderGeometry(r2, r, dir.length(), 16),
    new T.MeshStandardMaterial({ color }),
    ...start.lerp(finish, 0.5).toArray(),
  )
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
  return m
}
rod(shovel, [0, 0, 0.48], [0, 0, -0.66], 0.022, 0xa25b2b)
rod(shovel, [0, 0, -0.42], [0, 0, -0.74], 0.032, steel, 0.047)
rod(shovel, [0, 0, -0.414], [0, 0, -0.43], 0.034, 0xffc05e)
const blade = new T.Group()
shovel.add(blade)
blade.position.z = -0.66
blade.rotation.x = 0.45
const plate = new T.PlaneGeometry(0.52, 0.45, 18, 15)
plate.rotateX(-PI / 2)
const verts = plate.attributes.position
for (let i = 0; i < verts.count; i++) {
  const x = verts.getX(i),
    z = verts.getZ(i)
  verts.setY(i, -0.033 + 0.76 * x * x + 0.65 * z * z)
}
plate.computeVertexNormals()
const pan = mesh(
  blade,
  plate,
  new T.MeshStandardMaterial({ color: 0xdf5421, side: T.DoubleSide, roughness: 0.49 }),
  0,
  0,
  -0.12,
)
for (const s of [-1, 1]) {
  box(blade, s * 0.254, 0.063, -0.12, 0.018, 0.095, 0.447, 0x293745)
  for (const x of [0.087, 0.176]) box(blade, s * x, 0.76 * x * x - 0.008, -0.12, 0.012, 0.025, 0.41, 0x92381d)
  box(blade, s * 0.212, 0.017, -0.344, 0.044, 0.028, 0.043, 0xffdb7d)
}
box(blade, 0, 0.014, -0.343, 0.54, 0.042, 0.033, 0xafc0ca)
for (const s of [-1, 1]) {
  const x = s * 0.12,
    z = s < 0 ? -0.265 : 0.23
  rod(shovel, [x * 4.5, -0.64, z + 0.45], [x * 0.66, -0.055, z], 0.115, 0x173959, 0.086)
  rod(shovel, [x * 0.94, -0.08, z + 0.025], [x * 0.52, -0.018, z], 0.092, 0xe7892e, 0.079)
  rod(shovel, [x * 0.72, -0.04, z], [x * 0.23, 0, z], 0.076, 0x202b37)
  for (let j = 0; j < 4; j++)
    rod(
      shovel,
      [x * 0.45, 0.027, z - 0.051 + j * 0.033],
      [-x * 0.29, 0.012, z - 0.051 + j * 0.033],
      0.021,
      0x384351,
    )
  rod(shovel, [x * 0.32, 0.042, z - 0.07], [x * 0.12, 0.047, z - 0.006], 0.026, 0x1a232d)
}
function drawGear(phase, walk, moving, t) {
  const aspect = camera.aspect
  eyes.aspect = Math.max(0.7, aspect)
  eyes.updateProjectionMatrix()
  const a = Math.sin(phase * PI),
    swing = Math.sin(phase * 2 * PI)
  const narrow = Math.min(1, aspect / 0.96)
  shovel.position.set(
    (0.49 + 0.014 * Math.sin(walk) * moving - 0.29 * a + 0.1 * Math.max(0, -swing)) * narrow,
    -0.39 + 0.012 * Math.sin(walk * 2) * moving + 0.006 * Math.cos(t * 2) - 0.12 * swing,
    -0.76 - 0.32 * a,
  )
  shovel.rotation.set(0.13 - 0.31 * swing, 0.34 * narrow - 0.29 * a, 0.04 - 0.69 * Math.min(0, swing), 'YXZ')
  pan.material.color.setHex([0xea601a, 0x239cad, 0xb84a40, 0xeeb135, 0x68e1ff][Math.floor(state.power / 2)])
  blade.scale.x = 1 + state.width * 0.082
  renderer.clearDepth()
  renderer.render(gear, eyes)
}
// World-space finds share geometry and materials across the road.
const models = Array.from({ length: 7 }, (_, i) => {
  const g = new T.Group()
  const silver = 0xbcccd5,
    brass = 0xffab42
  if (i === 0 || i === 1) {
    rod(g, [0, -0.115, 0], [0, 0.115, 0], 0.071, i ? 0x209c82 : 0xe55227)
    for (const y of [-0.115, 0.107]) rod(g, [0, y, 0], [0, y + 0.014, 0], 0.074, silver)
    rod(g, [0, -0.041, 0], [0, 0.032, 0], 0.073, 0xffe7b5)
    if (i) {
      rod(g, [0, 0.108, 0], [0, 0.18, 0], 0.07, 0x209c82, 0.031)
      rod(g, [0, 0.18, 0], [0, 0.25, 0], 0.031, 0x209c82)
    }
  } else if (i === 2 || i === 3) {
    for (let j = 0; j < 4; j++) {
      const ring = mesh(
        g,
        new T.TorusGeometry(i === 2 ? 0.056 : 0.125, 0.014, 6, 18),
        new T.MeshLambertMaterial({ color: i === 2 ? 0xcd8857 : 0xff7f38 }),
        i === 2 ? (j - 1.5) * 0.08 : 0,
        j * 0.012,
        0,
      )
      ring.rotation.x = i === 2 ? (j * PI) / 2 : j * 0.15
    }
  } else if (i === 4) {
    rod(g, [0, -0.14, 0], [0, 0.052, 0], 0.047, 0xe99c17)
    rod(g, [0, 0.044, 0], [0, 0.13, 0], 0.046, steel, 0.091)
    rod(g, [0, 0.13, 0], [0, 0.14, 0], 0.075, silver)
  } else {
    if (i === 5) box(g, 0, 0, 0, 0.085, 0.39, 0.035, wood)
    rod(g, [0, 0, -0.025], [0, 0, 0.025], 0.109, i === 5 ? brass : silver)
    rod(g, [0, 0, 0.026], [0, 0, 0.033], 0.084, i === 5 ? 0xffefce : 0x326477)
    box(g, 0.019, 0.018, 0.04, 0.013, 0.108, 0.012, i === 5 ? steel : silver).rotation.z = -0.8
  }
  glow(g, 0, 0, 0, 0xffb439, 1.1)
  return g
})
const loose = new Map(),
  pops = []
function showFind(index, item, owned) {
  const m = models[item].clone()
  const c = tiles[index]
  m.position.set(c.x, 0.27, c.z)
  scene.add(m)
  if (owned) pops.push({ m, age: 0 })
  else loose.set(index, m)
}
function floatFinds(dt, t) {
  for (const [index, m] of loose) {
    m.position.y = 0.29 + 0.045 * Math.sin(t * 2 + index)
    m.rotation.y = t + index
  }
  for (let j = pops.length - 1; j >= 0; j--) {
    const pop = pops[j],
      m = pop.m
    pop.age += dt
    const f = pop.age / 0.96
    m.position.y = 0.24 + 1.22 * Math.sin(f * 2.36)
    m.rotation.set(0.25, t * 3, 0.4)
    m.scale.setScalar(1.25 * clamp((1 - f) * 4, 0, 1))
    if (f >= 1) {
      scene.remove(m)
      pops.splice(j, 1)
    }
  }
}
function restoreFinds() {
  for (const m of loose.values()) scene.remove(m)
  loose.clear()
  for (const [index, item] of state.waiting) showFind(index, item, false)
}
function collectPending() {
  if (state.count >= capacity()) return
  for (let n = state.waiting.length - 1; n >= 0 && state.count < capacity(); n--) {
    const [index, item] = state.waiting[n]
    if (dist(tiles[index]) > (state.ride >= 0 ? 1.9 : 1.35)) continue
    state.waiting.splice(n, 1)
    scene.remove(loose.get(index))
    loose.delete(index)
    state.count++
    state.stock[item]++
    state.found++
    tone(730)
    message('Подобрано · ' + items[item][0])
    save()
  }
}
