'use strict'
const icons = {
  bag: 'M6 9V7a6 6 0 0112 0v2M5 7h14l2 13H3L5 7zm2 7h10v6H7z',
  coin: 'M21 12a9 9 0 11-18 0 9 9 0 0118 0zM12 7l4 5-4 5-4-5z',
  pause: 'M8 5v14M16 5v14',
  bolt: 'M14 2L4 14h7l-1 8 10-13h-7z',
  spade: 'M15 3l6 6-2 2-5-1-1-5zM14 10l-6 6m-2-4 6 6-3 3-7 1 1-7z',
}
document
  .querySelectorAll('[data-icon]')
  .forEach(
    (el) => (el.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + icons[el.dataset.icon] + '"/></svg>'),
  )
const touch = matchMedia('(pointer:coarse)').matches || innerWidth <= 720
const saveKey = 'white-shift-v1'
const letters = [
  [
    'Письмо с улицы Фонарей',
    'Папа, мы оставили свет в окнах. Так ты узнаешь дом, когда будешь проезжать мимо.',
  ],
  [
    'Открытка с лесопилки',
    'Мастер сберёг доски от старого вокзала. Весной из них сделаем скамейки у перрона.',
  ],
  ['Записка с моста', 'Помнишь, как мы считали вагоны? Сегодня мы сами поедем в одном из них.'],
  ['Листок из радиорубки', 'Лена, если связь пропадёт, я увижу зелёный огонь. До последнего жду у перевала.'],
  ['Письмо машинисту', 'Папа, я в синем шарфе у седьмой платформы. Когда приедешь, дай два коротких гудка.'],
]
const mailCells = stages.map(
  ({ zone: z }, i) => z.cells[Math.floor((z.cells.length * 0.65) / 6) * 6 + [1, 4, 2, 0, 3][i]],
)
const lettersFound = () => mailCells.filter((c) => !state.snow[c.index]).length
const items = [
  ['Мятая банка', 7],
  ['Стеклотара', 10],
  ['Ржавая цепь', 16],
  ['Медный провод', 28],
  ['Сломанный фонарь', 47],
  ['Старые часы', 95],
  ['Серебряный жетон', 185],
]
function fresh() {
  return {
    snow: tiles.map((cell) => cell.hp),
    stage: 0,
    coins: 0,
    power: 0,
    width: 0,
    energy: 0,
    bag: 0,
    speed: 0,
    waiting: [],
    tokens: [],
    ride: -1,
    owned: [false, false],
    locations: vehicleSpots(),
    order: 0,
    delivered: 0,
    storage: items.map(() => 0),
    stock: items.map(() => 0),
    count: 0,
    earned: 0,
    found: 0,
    seconds: 0,
    z: 1.25,
    x: 0.24,
    yaw: 0,
    pitch: -0.56,
    shift: 1,
  }
}
let state = fresh(),
  resume = false,
  storageOK = true
try {
  const data = JSON.parse(localStorage.getItem(saveKey))
  if (data?.snow?.length === tiles.length && data?.stock?.length === items.length) {
    state = { ...fresh(), ...data }
    state.waiting ??= []
    state.tokens ??= []
    resume = true
  }
} catch {
  storageOK = false
}
function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(state))
    storageOK = true
  } catch {
    storageOK = false
  }
  $('saved').textContent = storageOK
    ? 'Автосохранение в этом браузере'
    : 'Сохранение недоступно. Проверьте настройки браузера.'
}
const force = [1, 2, 3, 5, 7, 10, 14, 19, 27]
const shopList = [
  ['power', 'Кромка лопаты', [28, 78, 185, 410, 850, 1600, 3150, 6400], (n) => 'Сила ' + force[n]],
  ['width', 'Ширина ковша', [130, 600, 2200, 5700], (n) => 'До ' + [1, 5, 9, 13, 21][n] + ' клеток'],
  ['energy', 'Выносливость', [48, 125, 310, 780, 1900, 4100], (n) => 100 + 25 * n + ' сил'],
  ['bag', 'Рюкзак', [35, 105, 270, 640, 1570, 3300], (n) => 5 + n * 5 + ' мест'],
  [
    'speed',
    'Лёгкий черенок',
    [75, 235, 720, 1740, 3690],
    (n) => (0.65 - 0.062 * n).toFixed(2) + ' с за взмах',
  ],
]
const hardness = (cell) => cell.hp * Math.min(8, state.shift)
const capacity = () => 5 + 5 * state.bag
const maxEnergy = () => 100 + 25 * state.energy
const total = () => state.stock.reduce((a, n, i) => a + n * items[i][1], 0)
const zone = () => stages[Math.min(4, state.stage)].zone
const cleared = (z) => z.cells.reduce((n, c) => n + (state.snow[c.index] === 0), 0)
const area = () => [0.47, 1.04, 1.45, 2.04, 2.25][state.width]
const cost = () => 13 + state.width * 1.6
const duration = () => 0.65 - 0.062 * state.speed
let atSignal = false
let mode = 'title',
  tab = '',
  energy = maxEnergy(),
  rest = 0,
  exhausted = false,
  phase = 0,
  walk = 0,
  holding = false,
  queued = false,
  delay = 0
let radioTime = 0,
  messageTime = 0,
  cinema = 0,
  autotime = 0,
  volume = true
const keys = new Set(),
  stick = $('stick'),
  menu = $('menu')
let joyX = 0,
  joyY = 0,
  stickId = null,
  digId = null,
  look = null,
  aimed = null
let audio, master, noise
function soundOn() {
  if (!window.AudioContext) return
  if (!audio) {
    audio = new AudioContext()
    master = audio.createGain()
    master.gain.value = volume ? 0.37 : 0
    master.connect(audio.destination)
    noise = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate)
    const data = noise.getChannelData(0)
    for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1
    const wind = audio.createBufferSource(),
      low = audio.createBiquadFilter()
    wind.buffer = noise
    wind.loop = true
    low.frequency.value = 320
    wind.connect(low)
    low.connect(master)
    wind.start()
  }
  audio.resume().catch(() => {})
}
function tone(hz, len = 0.12, when = 0, vol = 0.16) {
  if (!audio) return
  const o = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime + when
  o.frequency.value = hz
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.linearRampToValueAtTime(vol, t + 0.018)
  gain.gain.exponentialRampToValueAtTime(0.001, t + len)
  o.connect(gain)
  gain.connect(master)
  o.start(t)
  o.stop(t + len)
}
function crunch(volume) {
  if (!audio) return
  const source = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    gain = audio.createGain()
  const t = audio.currentTime
  source.buffer = noise
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(2500, t)
  filter.frequency.exponentialRampToValueAtTime(380, t + 0.24)
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.31)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(master)
  source.start(t, Math.random())
  source.stop(t + 0.34)
}
function chime() {
  ;[523, 659, 784].forEach((n, i) => tone(n, 0.32, i * 0.085))
}
function message(str, time = 1.6) {
  $('toast').textContent = str
  messageTime = time
}
function radio(str) {
  $('line').textContent = str
  $('radio').hidden = false
  radioTime = 6
  tone(680, 0.09)
  tone(840, 0.11, 0.125)
}
function clearInput() {
  keys.clear()
  holding = queued = false
  look = digId = stickId = null
  joyX = joyY = 0
  stick.firstElementChild.style.transform = ''
}
function modal(type) {
  if ((type === 'shop' || type === 'trader') && !nearService(type)) return
  clearInput()
  tab = type
  if (document.pointerLockElement) document.exitPointerLock()
  save()
  renderMenu()
  if (!menu.open) menu.showModal()
  menu.scrollTop = 0
}
function closeMenu() {
  if (tab === 'ending' || tab === 'reset') return
  menu.close()
  tab = ''
  clearInput()
}
let receipt = '',
  fleetTab = false
function quote(item = null) {
  const offer = state.stock.map((n, i) => (item === null || item === i ? n : 0))
  const order = orders[state.order]
  const premium = order && state.delivered + offer[order[0]] >= order[1] ? order[2] : 0
  return { offer, premium, value: premium + offer.reduce((v, n, i) => v + n * items[i][1], 0) }
}
function sell(item = null) {
  if (!nearService('trader') || tab !== 'trader' || !state.count) return
  const { offer, premium, value } = quote(item)
  if (!value) return
  const order = orders[state.order]
  if (order) {
    state.delivered += offer[order[0]]
    if (premium) {
      state.delivered = 0
      state.order++
    }
  }
  state.earned += value
  state.coins += value
  offer.forEach((n, i) => {
    state.stock[i] -= n
    state.count -= n
  })
  receipt = 'Получено ' + value + ' ₽' + (premium ? ' · в том числе премия ' + premium + ' ₽' : '')
  chime()
  save()
  renderMenu()
}
function renderMenu() {
  const content = $('content')
  content.replaceChildren()
  $('back').hidden = tab === 'ending' || tab === 'reset'
  function add(tag, text, css = '') {
    const el = document.createElement(tag)
    el.className = css
    el.textContent = text
    content.append(el)
    return el
  }
  function button(text, action, primary = false) {
    const el = add('button', text, primary ? 'primary' : '')
    el.onclick = action
    return el
  }
  function row(title, caption, price, click) {
    const el = add('div', '', 'row')
    const info = document.createElement('div')
    info.textContent = title
    if (caption) {
      const small = document.createElement('small')
      small.textContent = caption
      info.append(small)
    }
    const tag = document.createElement(click ? 'button' : 'b')
    tag.textContent = price == null ? 'Макс.' : price + ' ₽'
    if (click) {
      tag.disabled = price == null || (tab === 'shop' && state.coins < price)
      tag.onclick = click
    }
    el.append(info, tag)
    return tag
  }
  if (tab === 'letters') {
    add('h2', 'Почта перевала · ' + lettersFound() + ' / 5')
    add(
      'p',
      'Почтовая сумка потерялась в метель. Ищи письма под золотыми огоньками. На карте они отмечены звёздочкой. Собери все пять и доставь машинисту.',
    )
    letters.forEach(([title, story], i) => {
      add('b', title)
      add('p', state.snow[mailCells[i].index] ? 'Ещё под снегом' : story)
    })
    button('В рюкзак', () => modal('bag'))
  } else if (['bag', 'shop', 'trader'].includes(tab)) {
    add('h2', tab === 'bag' ? 'Рюкзак' : services[tab].person)

    add('div', 'Баланс  ' + state.coins + ' ₽    •    Рюкзак  ' + state.count + ' / ' + capacity(), 'balance')
    if (state.waiting.length && tab !== 'shop')
      add('small', 'На дороге ещё ' + state.waiting.length + ' шт. Освободи место и вернись за ними.')
    if (tab === 'shop') {
      const tabs = add('div', '')
      tabs.id = 'tabs'
      for (const [id, text] of [
        [false, 'Снаряжение'],
        [true, 'Техника'],
      ]) {
        tabs.append(
          button(
            text,
            () => {
              fleetTab = id
              renderMenu()
              menu.scrollTop = 0
            },
            false,
          ),
        )
        tabs.lastElementChild.classList.toggle('active', fleetTab === id)
      }
      if (fleetTab) {
        shopFleet(row, button, add)
        button('К работе', closeMenu)
        return
      }

      for (const [key, name, prices, desc] of shopList) {
        const n = state[key],
          price = prices[n]
        row(name + ' · ' + (n + 1), desc(n) + (price ? ' → ' + desc(n + 1) : ''), price, () => {
          if (!nearService('shop') || state.coins < price || price == null || state[key] !== n) return
          state.coins -= price
          state[key]++
          if (key === 'energy') {
            energy = maxEnergy()
            exhausted = false
          }
          message(name + ' · уровень ' + (n + 2))
          chime()
          save()
          renderMenu()
        })
      }
    } else {
      if (tab === 'trader' && receipt) add('p', receipt, 'receipt')
      add('div', contract(), 'contract')
      if (tab === 'bag') button('Почта перевала · ' + lettersFound() + ' / 5', () => modal('letters'))
      if (!state.count)
        add(
          'p',
          tab === 'trader'
            ? '«Приноси всё, что откопаешь. За заказ доплачу, даже если сдашь его по частям».'
            : 'Пока пусто. В снегу попадаются банки, цепи, провода и другие находки. Борис ждёт на базе.',
        )
      state.stock.forEach((n, i) => {
        if (!n) return
        const title = items[i][0] + ' × ' + n
        const caption = items[i][1] + ' ₽ за шт.'
        if (tab === 'bag') row(title, caption, n * items[i][1])
        else {
          const { value, premium } = quote(i)
          const btn = row(title, caption + (premium ? ' · премия +' + premium + ' ₽' : ''), value, () =>
            sell(i),
          )
          btn.textContent = 'Сдать · ' + value + ' ₽'
        }
      })
      if (tab === 'trader') {
        const { value, premium } = quote()
        button(
          'Продать всё за ' + value + ' ₽' + (premium ? ' · с премией' : ''),
          () => sell(),
          true,
        ).disabled = !state.count
        if (state.storage.some(Boolean))
          button('Забрать со склада в рюкзак', () => {
            if (!nearService('trader')) return
            for (let i = 0; i < items.length; i++) {
              const n = Math.min(capacity() - state.count, state.storage[i])
              state.stock[i] += n
              state.count += n
              state.storage[i] -= n
            }
            save()
            renderMenu()
          }).disabled = state.count >= capacity()
      } else {
        add(
          'p',
          'За уборку платят сразу. Вещи из рюкзака покупает Борис на базе. Премии за заказ начисляются при продаже.',
        )
        button('Путь к Борису · Барахолка', () => navigation('trader'))
        button('Путь к Вере · Мастерская', () => navigation('shop'))
      }
    }
    button('Вернуться к уборке', closeMenu)
  } else if (tab === 'map') {
    const currentYard = yardAt(Math.sign(state.x), -state.z)
    const z = currentYard && Math.abs(state.x) > 3 ? stages[yards.indexOf(currentYard)].zone : zone()
    add('h2', z.name)
    const nav = add('div', '', 'routes')
    for (const [key, place] of Object.entries(services)) {
      const btn = button(place.name + ' · ' + Math.ceil(dist(place)) + ' м', () => navigation(key))
      nav.append(btn)
    }
    machines.forEach((v, i) => {
      if (state.owned[i] && state.ride !== i) nav.append(button(v.name, () => navigation(i)))
    })
    if (route !== null) nav.append(button('Убрать маршрут', () => navigation(null)))
    const y = yards[z.i]
    add(
      'p',
      y.name +
        ' ' +
        (y.side > 0 ? 'справа' : 'слева') +
        ' по пути к сигналу. Жетон приносит ' +
        y.pay +
        ' ₽. Собрано ' +
        state.tokens.length +
        ' из 15.',
    )

    const grid = add('div', '', 'map')
    const startX = y.side < 0 ? -y.edge : -3
    const cols = y.edge + 3
    grid.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)'
    grid.style.width = 'min(100%,' + cols * 2.95 + 'vh)'
    for (let i = z.end - 1; i >= z.start; i--)
      for (let j = startX; j < startX + cols; j++) {
        const m = document.createElement('div')
        grid.append(m)
        const tile = j >= -3 && j < 3 ? tiles[i * 6 + j + 3] : null
        if (tile) {
          m.style.background = state.snow[tile.index] ? '#d2e6f7' : '#39beb5'
          if (tile === mailCells[z.i] && state.snow[tile.index]) m.textContent = '★'
          if (j === 2 && i === z.end - 1) m.textContent = '🔴'
        } else if (i >= y.start && i < y.end) {
          m.style.background = canStand(j + 0.5, -i - 0.5) ? '#6e9db5' : '#263b4d'
          if (
            trail.some(
              ({ m }, n) =>
                !state.tokens.includes(n) &&
                Math.floor(m.position.x) === j &&
                Math.floor(-m.position.z) === i,
            )
          ) {
            m.textContent = '◆'
            m.style.color = '#ffdc63'
          }
        }
        if (j === Math.floor(state.x) && i === Math.max(0, Math.floor(-state.z))) {
          m.textContent = '▲'
          m.style.background = '#fff1a6'
        }
      }
    add(
      'p',
      'Расчищено ' +
        cleared(z) +
        ' из ' +
        z.goal +
        ' м². Светлые клетки под снегом. ★ — письмо, ◆ — жетон, ▲ — ты.',
    )
    button('Продолжить', closeMenu, true)
  } else if (tab === 'pause') {
    add('h2', 'Смена на паузе')
    add(
      'p',
      'Расчисти 85% каждого участка и включи сигнал справа. За все 100% полагается премия. Бег не тратит силы. Целься точкой в снег. Мастерская и барахолка за стартом. На технике A и D поворачивают, пробел включает и выключает уборку.',
    )
    add(
      'p',
      touch
        ? 'Слева — движение, справа — обзор. Нажми название участка, чтобы проложить путь на базу.'
        : 'WASD — движение, Shift — бег, ЛКМ или пробел — уборка. Мышь — обзор, стрелки — поворот. I — рюкзак, E — разговор, посадка или выход. M — маршрут на базу, P — пауза.',
    )
    button('Продолжить', closeMenu, true)
    button('Карта участка · M', () => modal('map'))
    button('Звук · ' + (volume ? 'вкл' : 'выкл'), () => {
      volume = !volume
      if (master) master.gain.value = volume ? 0.37 : 0
      renderMenu()
    })
    button('Начать заново', () => modal('reset'))
  } else if (tab === 'reset') {
    add('h2', 'Начать с нуля?')
    add('p', 'Текущая смена, деньги и улучшения будут потеряны.')
    button('Оставить прогресс', () => modal('pause'), true)
    button('Начать заново', () => {
      state = fresh()
      begin()
    })
  } else {
    add('h2', 'Поезд ушёл в долину')
    add('p', 'Лена выходит на связь. «Все 47 человек в вагонах. Впереди чистый путь. Спасибо за смену!»')
    if (lettersFound() === 5)
      add(
        'p',
        'Два коротких гудка. В окне кабины машинист машет дочке в синем шарфе. Все пять писем добрались домой.',
      )
    else
      add(
        'p',
        'В поезд передано писем — ' + lettersFound() + ' из 5. Остальные можно отыскать в следующей смене.',
      )
    add(
      'p',
      'Смена ' +
        state.shift +
        '  ·  ' +
        Math.floor(state.seconds / 60) +
        ' мин ' +
        Math.floor(state.seconds % 60) +
        ' с',
    )
    add(
      'p',
      'Расчищено ' +
        state.snow.filter((h) => !h).length +
        ' м²  ·  Находок ' +
        state.found +
        '  ·  Заработано ' +
        state.earned +
        ' ₽',
    )
    add(
      'p',
      'Плотность снега в следующую смену ×' +
        Math.min(8, state.shift + 1) +
        '. Улучшения и деньги сохранятся. Рюкзак и техника остаются у тебя. Вещи с дороги будут на складе у Бориса.',
    )
    button(
      'Следующая смена с улучшениями',
      () => {
        const old = state
        state = fresh()
        for (const key of [
          'power',
          'width',
          'energy',
          'bag',
          'speed',
          'coins',
          'owned',
          'stock',
          'count',
          'storage',
        ])
          state[key] = old[key]
        for (const [, i] of old.waiting) state.storage[i]++
        state.shift = old.shift + 1
        state.snow = tiles.map((cell) => hardness(cell))
        begin()
      },
      true,
    )
    button('Посмотреть финал ещё раз', startCinema)
  }
}
$('back').onclick = closeMenu
$('use').onclick = interact
$('mission').onclick = () => modal('map')
$('inventory').onclick = () => modal('bag')
$('pause').onclick = () => modal('pause')
menu.oncancel = (e) => {
  e.preventDefault()
  closeMenu()
}
menu.onclick = (e) => {
  if (e.target === menu) {
    const r = menu.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeMenu()
  }
}
function begin() {
  soundOn()
  menu.close()
  tab = ''
  $('cover').hidden = true
  $('hud').hidden = false
  clearInput()
  train.visible = false
  route = null
  running = false
  receipt = ''
  energy = maxEnergy()
  rest = delay = phase = 0
  exhausted = false
  mode = 'play'
  reshape()
  restoreFinds()
  save()
  if (state.stage === 5) return startCinema()
  radio(stages[state.stage][3])
}
$('start').onclick = begin
if (resume) {
  $('start').firstChild.textContent = state.stage === 5 ? 'Финал смены ' : 'Продолжить '
  $('brief').textContent =
    state.stage === 5
      ? 'Путь открыт. Последний поезд уже в пути.'
      : 'Смена ' +
        state.shift +
        ' · ' +
        zone().name +
        ' · ' +
        state.coins +
        ' ₽. Продолжи расчистку пути к станции.'
}
$('startHelp').textContent = touch
  ? 'Джойстик слева  /  Обзор справа  /  Карта по нажатию на цель'
  : 'WASD — идти   ·   Клик — захват мыши   ·   Пробел — чистить'
function rotate(x, y) {
  state.yaw -= x * 0.0032
  state.pitch = clamp(state.pitch - y * 0.003, -1.34, 0.99)
}
function active() {
  return mode === 'play' && !menu.open
}
onkeydown = (e) => {
  if (menu.open) {
    if (
      !e.repeat &&
      ((e.code === 'KeyE' && ['shop', 'trader'].includes(tab)) ||
        (e.code === 'KeyI' && tab === 'bag') ||
        (e.code === 'KeyM' && tab === 'map') ||
        e.code === 'KeyP')
    )
      closeMenu()
    return
  }
  if (!active()) return
  if (!e.repeat) {
    if (e.code === 'KeyE') return interact()
    if (e.code === 'KeyI') return modal('bag')
    if (e.code === 'KeyP' || e.code === 'Escape') return modal('pause')
    if (e.code === 'KeyF' && atSignal) return activate()
    if (e.code === 'KeyM') return modal('map')
    if (e.code === 'Space') {
      if (state.ride >= 0) running = !running
      else queued = true
    }
  }
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
  keys.add(e.code)
}
onkeyup = (e) => keys.delete(e.code)
onblur = () => {
  clearInput()
  if (active()) save()
}
onpagehide = () => {
  if (mode !== 'title') save()
}
document.onvisibilitychange = () => {
  if (document.hidden) {
    if (active()) modal('pause')
    audio?.suspend().catch(() => {})
  } else audio?.resume().catch(() => {})
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointerdown = (e) => {
  if (!active()) return
  if (e.pointerType === 'mouse') {
    if (e.button === 0) {
      if (state.ride >= 0) running = !running
      else holding = queued = true
    }
    if (!document.pointerLockElement) canvas.requestPointerLock?.()?.catch(() => {})
  }
  look = { id: e.pointerId, x: e.clientX, y: e.clientY }
  if (e.pointerType !== 'mouse') canvas.setPointerCapture(e.pointerId)
}
$('scoop').onpointerdown = (e) => {
  if (!active()) return
  if (state.ride >= 0) {
    running = !running
    return
  }
  digId = e.pointerId
  holding = queued = true
  e.currentTarget.setPointerCapture(digId)
}
$('scoop').oncontextmenu = (e) => e.preventDefault()
stick.onpointerdown = (e) => {
  stickId = e.pointerId
  stick.setPointerCapture(stickId)
  move(e)
}
function move(e) {
  if (!active()) return
  if (e.pointerId === stickId) {
    const r = stick.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2
    const scale = Math.max(36, Math.hypot(x, y))
    joyX = x / scale
    joyY = y / scale
    stick.firstElementChild.style.transform = 'translate(' + joyX * 32 + 'px,' + joyY * 32 + 'px)'
  } else if (document.pointerLockElement === canvas && e.pointerType === 'mouse')
    rotate(e.movementX, e.movementY)
  else if (e.pointerId === look?.id) {
    rotate(e.clientX - look.x, e.clientY - look.y)
    look.x = e.clientX
    look.y = e.clientY
  }
}
onpointermove = move
onpointercancel = onpointerup = (e) => {
  if (e.pointerType === 'mouse' || e.pointerId === digId) holding = false
  if (e.pointerId === look?.id) look = null
  if (e.pointerId === stickId) {
    stickId = null
    joyX = joyY = 0
    stick.firstElementChild.style.transform = ''
  }
}
document.onpointerlockchange = () => {
  look = null
  if (!document.pointerLockElement) holding = false
}
function startCinema() {
  clearInput()
  menu.close()
  tab = ''
  mode = 'film'
  cinema = 0
  if (document.pointerLockElement) document.exitPointerLock()
  $('cinematic').hidden = false
  $('hud').hidden = true
  train.visible = true
  train.position.set(33, 0, -end - 4.6)
  tone(196, 2.4)
  tone(245, 2.4)
  tone(293, 1.9, 0.3)
}
function film(dt) {
  cinema += dt
  const t = cinema
  // Ease the locomotive to a stop at the platform, then pull the cars past the camera.
  const arriving = Math.max(0, 1 - t / 7)
  const departure = Math.max(0, t - 10)
  train.position.x = 2 + 31 * arriving ** 1.45 - 0.68 * departure ** 2
  camera.position.set(-1.4, 1.58 + Math.min(2.7, t * 0.13), -end + 0.06 + Math.sin(t * 0.16))
  camera.lookAt(clamp(train.position.x - 4, -6, 7), 1.7, -end - 4.6)
  if ((t < 6 || t > 11) && Math.floor(t * 4) !== Math.floor((t - dt) * 4)) crunch(0.14)
  if (t >= 7 && t - dt < 7) {
    tone(392, 0.56)
    if (lettersFound() === 5) tone(392, 0.56, 0.75)
  }
  if (t >= 11 && t - dt < 11) {
    for (const [i, hz] of [261, 329, 392, 523, 659, 587, 523].entries()) tone(hz, 1.7, i * 0.63, 0.115)
  }
  $('caption').textContent =
    t < 5
      ? 'Платформа № 7   /   06:14'
      : t < 10
        ? 'Диспетчер  ·  Все на борту. Можно отправляться.'
        : t < 14
          ? 'Машинист  ·  Принял. Спасибо за чистый путь.'
          : 'Северная линия снова открыта'
  if (t > 18.2) {
    $('cinematic').hidden = true
    mode = 'ended'
    chime()
    modal('ending')
  }
}
// Intersect the actual deformed mesh under the centre pixel; never snap to another cell.
const shovelRay = new T.Raycaster(),
  crosshair = new T.Vector2()
shovelRay.far = 3.75
function nearby() {
  if (state.pitch >= 0) return null
  camera.updateMatrixWorld()
  shovelRay.setFromCamera(crosshair, camera)
  const hit = shovelRay.intersectObject(surface, false)[0]
  if (!hit || hit.point.y <= 0.003) return null
  const x = Math.floor(hit.point.x + 3),
    row = Math.floor(-hit.point.z)
  if (x < 0 || x >= width || row < 0 || row >= end) return null
  const cell = tiles[row * width + x]
  return cell.zone.i <= state.stage && state.snow[cell.index] > 0 ? cell : null
}
function reward(cell) {
  const k = cell.zone.i,
    base = [2, 4, 9, 17, 35][k]
  if (cell === mailCells[k]) {
    const bonus = [25, 60, 140, 350, 850][k]
    state.coins += bonus
    state.earned += bonus
    chime()
    radio('Нашлось письмо! +' + bonus + ' ₽. Прочитай его в рюкзаке, в разделе «Почта перевала».')
  }
  state.coins += base
  state.earned += base
  let pick = null
  // Each patch has a fixed find, including the opening scoops.
  const roll = (cell.index * 73 + 17 * state.shift) % 101
  if (roll < 41 || cell.index === 8 || cell.index === 9) {
    const rarity = (cell.index * 31 + state.shift * 9) % 100
    const i = Math.min(
      items.length - 1,
      Math.floor(k * 0.78) + (rarity < 45 ? 0 : rarity < 77 ? 1 : rarity < 95 ? 2 : 3),
    )
    if (state.count < capacity()) {
      state.stock[i]++
      state.count++
      state.found++
      pick = items[i][0]
    } else {
      state.waiting.push([cell.index, i])
    }
    showFind(cell.index, i, !!pick)
  }
  return { base, pick }
}
function dig(cell) {
  const r = area()
  const affected = cell.zone.cells.filter(
    (c) => state.snow[c.index] && (c.x - cell.x) ** 2 + (c.z - cell.z) ** 2 <= r * r,
  )
  clearPatch(affected, force[state.power], duration(), false)
}
function clearPatch(cells, power, interval, machine) {
  if (!cells.length) return
  let cash = 0,
    loot = [],
    done = 0
  for (const c of cells) {
    state.snow[c.index] = Math.max(0, state.snow[c.index] - power)
    if (!state.snow[c.index]) {
      done++
      const { base, pick } = reward(c)
      cash += base
      if (pick) loot.push(pick)
    }
  }
  const distances = cells.map((c) => -c.z)
  reshape(Math.min(...distances) - 1.5, Math.max(...distances) + 1.5)
  throwSnow(cells[Math.floor(cells.length / 2)], state.yaw)
  crunch(machine ? 0.48 : 0.89)
  if (!machine) {
    energy = Math.max(0, energy - cost())
    rest = 0.83
    if (energy < cost()) exhausted = true
  }
  delay = interval
  if (done) {
    for (const cell of new Set(cells.map((c) => c.zone)))
      if (cleared(cell) === cell.cells.length) {
        const bonus = [70, 200, 450, 900, 2000][cell.i]
        state.coins += bonus
        state.earned += bonus
        chime()
        radio('Идеальная уборка! Участок очищен полностью. Начислено ещё ' + bonus + ' ₽.')
      }
    tone(loot.length ? 880 : 480, 0.13)
    message(
      '+' +
        cash +
        ' ₽' +
        (loot.length ? '   ·   ' + loot[0] + (loot.length > 1 ? ' +' + (loot.length - 1) : '') : ''),
    )
  }
  save()
}
function nearestSnow(z) {
  let best = null,
    d = Infinity
  for (const c of z.cells)
    if (state.snow[c.index]) {
      const ds = (c.x - state.x) ** 2 + (c.z - state.z) ** 2
      if (ds < d) {
        d = ds
        best = c
      }
    }
  return best
}
function guide(point, label) {
  if (!point) return ''
  const dx = point.x - state.x,
    dz = point.z - state.z
  const angle = Math.atan2(dx, -dz) + state.yaw
  $('direction').style.setProperty('--bearing', angle + 'rad')
  return label + '  ·  ' + Math.ceil(Math.hypot(dx, dz)) + ' м'
}
function activate() {
  if (!active() || !atSignal) return
  atSignal = false
  $('activate').hidden = true
  finishZone()
}
$('activate').onclick = activate
function finishZone() {
  const bonus = [45, 120, 280, 540, 1200][state.stage]
  state.coins += bonus
  state.earned += bonus
  state.stage++
  chime()
  save()
  if (state.stage === 5) return startCinema()
  message('Сигнал включён   +' + bonus + ' ₽', 3)
  radio(stages[state.stage][3])
}
function hud(z, done, ready) {
  const pct = Math.floor((100 * done) / z.cells.length)
  $('number').textContent = 'Участок  0' + (state.stage + 1) + ' / 05'
  const yard = Math.abs(state.x) > 3 && yardAt(Math.sign(state.x), -state.z)
  $('place').textContent = yard ? yard.name : z.name
  $('progress').style.width = pct + '%'
  $('percent').textContent = pct + '%'
  $('task').textContent = ready
    ? 'Сигнал справа · ' + done + ' / ' + z.cells.length + ' м²'
    : 'Очисти ' + done + ' / ' + z.goal + ' м²'
  $('load').textContent = state.count + '/' + capacity()
  $('inventory').style.color = state.count >= capacity() ? '#ffb04e' : 'white'
  $('money').textContent = state.coins + ' ₽'
  $('amount').textContent = Math.floor(energy) + ''
  $('stamina').style.width = (energy / maxEnergy()) * 100 + '%'
  $('stamina').style.background = exhausted ? '#ff9957' : '#86ecec'
  $('direction').textContent = ready
    ? guide(signals[state.stage], 'Сигнал')
    : !aimed
      ? guide(nearestSnow(z), 'Сугроб')
      : ''
  if (yard) {
    const remaining = trail.filter((coin, i) => coin.yard === yard && !state.tokens.includes(i))
    $('task').textContent = 'Жетоны во дворе · ' + (3 - remaining.length) + ' / 3'
    if (remaining.length) {
      const distanceTo = ({ m }) => Math.hypot(m.position.x - state.x, m.position.z - state.z)
      const target = remaining.sort((a, b) => distanceTo(a) - distanceTo(b))[0]
      $('direction').textContent = guide(target.m.position, 'Жетон')
    }
  }
  $('action').textContent = exhausted
    ? 'Передышка…'
    : state.count === capacity()
      ? 'Рюкзак полон · к Борису на базу'
      : atSignal
        ? ''
        : ready
          ? 'Иди к красному огню'
          : aimed
            ? (touch ? 'Удерживай «Чистить»' : 'ЛКМ / Пробел · Удерживай') +
              '  ·  ' +
              Math.ceil(state.snow[aimed.index] / force[state.power]) +
              ' ×'
            : yard
              ? 'Жетоны · ' + state.tokens.length + ' / 15'
              : 'Наведи точку на снег'
}
function canStand(x, z) {
  const y = yardAt(Math.sign(x), -z, 0.32)
  if (Math.abs(x) > (z >= 3.35 ? 6.65 : y ? y.edge - 0.32 : 2.85)) return false
  if (state.locations.some((p, i) => i !== state.ride && Math.hypot(x - p.x, z - p.z) < (i ? 1.24 : 0.78)))
    return false
  if (signals.some((sig) => Math.hypot(x - sig.x, z - sig.z) < 0.39)) return false
  return !obstacles.some((o) => Math.abs(x - o.x) < o.hw && Math.abs(z - o.z) < o.hd)
}
function movePlayer(dx, dz, limit) {
  // Short axis-separated steps preserve sliding past corners at low frame rates.
  const n = Math.ceil(Math.hypot(dx, dz) / 0.12)
  for (let i = 0; i < n; i++) {
    const x = state.x + dx / n
    if (canStand(x, state.z)) state.x = x
    const z = clamp(state.z + dz / n, -limit + 0.06, 12.92)
    if (canStand(state.x, z)) state.z = z
  }
}
function collectTokens() {
  trail.forEach(({ m, yard }, i) => {
    if (state.tokens.includes(i) || Math.hypot(state.x - m.position.x, state.z - m.position.z) > 0.84) return
    state.tokens.push(i)
    state.coins += yard.pay
    state.earned += yard.pay
    m.visible = false
    tone(780, 0.15)
    tone(1170, 0.21, 0.08)
    message(yard.name + '  ·  +' + yard.pay + ' ₽  ·  ' + state.tokens.length + '/15')
    save()
  })
}
let eyeHeight = 1.58
function play(dt, t) {
  const z = zone()
  state.seconds += dt
  if ((autotime += dt) > 3) {
    autotime = 0
    save()
  }
  if (messageTime > 0 && (messageTime -= dt) <= 0) $('toast').textContent = ''
  if ((radioTime -= dt) <= 0) $('radio').hidden = true
  const key = (code) => Number(keys.has(code))
  rotate((key('ArrowRight') - key('ArrowLeft')) * dt * 650, (key('ArrowDown') - key('ArrowUp')) * dt * 440)
  const dx = key('KeyD') - key('KeyA') + joyX,
    dz = key('KeyS') - key('KeyW') + joyY
  const driving = state.ride >= 0
  if (driving) state.yaw -= dx * dt * 2.3
  const strafe = driving ? 0 : dx
  const moving = Math.min(1, Math.hypot(strafe, dz)),
    working = holding || keys.has('Space')
  // Instant start and stop. Neither the terrain nor the shovel changes speed.
  const sprint = key('ShiftLeft') || key('ShiftRight') || Math.hypot(joyX, joyY) > 0.96
  const speed = sprint ? 9 : 5.6
  const step = (speed * dt) / Math.max(1, Math.hypot(strafe, dz))
  const c = Math.cos(state.yaw),
    s = Math.sin(state.yaw)
  movePlayer((strafe * c + dz * s) * step, (dz * c - strafe * s) * step, z.end)
  collectTokens()
  const last = walk
  walk += speed * dt * moving * 1.85
  if (state.ride < 0 && Math.floor(walk / PI) !== Math.floor(last / PI)) crunch(0.18)
  rest -= dt
  delay = Math.max(0, delay - dt)
  if (rest <= 0) energy = Math.min(maxEnergy(), energy + dt * (23 + state.energy * 4))
  if (energy >= maxEnergy() * 0.54) exhausted = false
  collectPending()
  const mounted = state.ride >= 0
  eyeHeight +=
    ((mounted ? (state.ride ? 2.12 : 1.53) : 1.58) +
      Math.max(0, snowHeight(state.x, state.z)) * 0.77 -
      eyeHeight) *
    (1 - Math.exp(-dt * 9))
  camera.position.set(state.x, eyeHeight + 0.008 * moving * Math.sin(walk * 2), state.z)
  camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ')
  aimed = mounted ? null : nearby()
  if (mounted) {
    if (running && !delay) plow()
  } else if (!delay && aimed && (working || queued) && !exhausted && energy >= cost()) {
    dig(aimed)
    if (!state.snow[aimed.index]) aimed = null
  }
  queued = false
  phase = delay ? Math.max(0, 1 - delay / duration()) : 0
  const done = cleared(z),
    ready = done >= z.goal
  hud(z, done, ready)
  const sig = signals[state.stage]
  atSignal = ready && Math.hypot(state.x - sig.x, state.z - sig.z) < 2.22
  $('activate').hidden = !atSignal
  if (atSignal) $('direction').textContent = ''
  if (atSignal)
    $('task').textContent =
      done === z.cells.length ? 'Участок полностью очищен' : 'Включи сигнал или дочисти до 100%'
  baseHud()
  return moving
}
reshape()
const clock = new T.Clock()
let frameTime = 0,
  frameCount = 0
function draw() {
  const elapsed = clock.getDelta(),
    dt = Math.min(0.1, elapsed),
    t = clock.elapsedTime
  // Lower fill rate on slower devices while keeping text at native resolution.
  if (!menu.open && elapsed < 0.6) {
    frameTime += elapsed
    if (++frameCount === 50) {
      if (frameTime > 2.1 && resolution > 0.64) {
        resolution *= 0.82
        resize()
      }
      frameTime = frameCount = 0
    }
  }
  let moving = 0
  engineFrame()
  if (menu.open) {
    requestAnimationFrame(draw)
    return
  }
  if (mode === 'title') {
    camera.position.set(-1.66, 1.57, 3.12)
    camera.rotation.set(0.045, -0.074 + 0.048 * Math.sin(t * 0.19), 0, 'YXZ')
  } else if (mode === 'film') {
    film(dt)
  } else if (active()) moving = play(dt, t)
  updateBase(t)
  worldFrame(dt, t)
  if (!menu.open) floatFinds(dt, t)
  renderer.clear()
  renderer.render(scene, camera)
  if (mode === 'play') {
    if (state.ride >= 0) drawVehicle(moving, t)
    else if (state.z < 3) drawGear(phase, walk, moving, t)
  }
  requestAnimationFrame(draw)
}
draw()
