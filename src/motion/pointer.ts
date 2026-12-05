import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import type { TrackMotion } from './motion'

const $$ = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector))

export function startPointerMotion(signal: AbortSignal, track: TrackMotion) {
  gsap.registerPlugin(Draggable)
  magnetic(signal, track)
  cursor(signal)
  bouncyName(signal, track)
  draggable($$('.credentials li'), '.recognition', 6, 1.05, signal, track)
  draggable($$('.hero-stickers .clock-sticker, .hero-stickers .tag-sticker'), '#home', 4, 1.08, signal, track)
}

function magnetic(signal: AbortSignal, track: TrackMotion) {
  for (const el of $$('.button-primary, .availability, .open-proof, .header-resume, .graph-projects a')) {
    const x = gsap.quickTo(el, 'x', { duration: .45, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: .45, ease: 'power3' })
    el.addEventListener('pointermove', event => {
      const box = el.getBoundingClientRect()
      x((event.clientX - box.left - box.width / 2) * .3)
      y((event.clientY - box.top - box.height / 2) * .4)
    }, { signal })
    el.addEventListener('pointerleave', () => track(() => {
      gsap.to(el, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1, .35)' })
    }), { signal })
  }
}

// The cursor is a little rocket. A star marks the exact pointer and the rocket chases it nose
// first: it turns into its direction of travel, the flame stretches with speed and exhaust puffs
// out behind it. Clicking sets off sparks. Native cursors return over dropdowns and sliders.
const rocketSvg = '<svg viewBox="0 0 24 48" aria-hidden="true">'
  + '<g class="cr-flame"><path d="M8 38c0 6 2.5 10 4 15 1.5-5 4-9 4-15Z" fill="#ff5f2e"/><path d="M10 38c0 3.5 1 6 2 9 1-3 2-5.5 2-9Z" fill="#f1eadd"/></g>'
  + '<path d="M6 24 1 33v4l5-3ZM18 24l5 9v4l-5-3Z" fill="#ff5f2e" stroke="#100e0c" stroke-width="1"/>'
  + '<path d="M8 35h8l-1 3H9Z" fill="#4a4038"/>'
  + '<path d="M12 1c5 4.5 6.5 12 6.5 20v14h-13V21C5.5 13 7 5.5 12 1Z" fill="#f1eadd" stroke="#100e0c" stroke-width="1.5"/>'
  + '<path d="M12 1.8c2.5 2.3 4 5.2 5 8.2H7c1-3 2.5-5.9 5-8.2Z" fill="#ff5f2e"/>'
  + '<circle cx="12" cy="18" r="3" fill="#0e3b37" stroke="#100e0c" stroke-width="1.2"/></svg>'

type Puff = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; grow: number; color: string }

function cursor(signal: AbortSignal) {
  const root = document.documentElement
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string) => {
    const el = document.createElement(tag)
    el.className = name
    el.setAttribute('aria-hidden', 'true')
    document.body.append(el)
    return el
  }
  const trail = make('canvas', 'cursor-trail')
  const rocket = make('div', 'cursor-rocket')
  rocket.innerHTML = rocketSvg
  const star = make('div', 'cursor-star')
  const label = make('div', 'cursor-label')
  root.classList.add('has-cursor')
  const context = trail.getContext('2d')
  const ratio = Math.min(devicePixelRatio || 1, 2)
  const size = () => { trail.width = innerWidth * ratio; trail.height = innerHeight * ratio }
  size()
  addEventListener('resize', size, { signal })

  rocket.style.transformOrigin = '50% 0'
  const starX = gsap.quickSetter([star, label], 'x', 'px'), starY = gsap.quickSetter([star, label], 'y', 'px')
  let px = -200, py = -200, rx = -200, ry = -200, angle = -32, boost = 0, state = '', placed = false
  const puffs: Puff[] = []
  const show = (on: boolean) => { if (on) root.dataset.cursorOn = ''; else delete root.dataset.cursorOn }

  addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    px = event.clientX; py = event.clientY
    if (!placed) { rx = px + 14; ry = py + 22; placed = true }
    starX(px); starY(py)
    show(true)
  }, { passive: true, signal })
  document.addEventListener('mouseout', event => { if (!event.relatedTarget) show(false) }, { signal })
  addEventListener('blur', () => show(false), { signal })
  addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') return
    root.dataset.cursorDown = ''
    boost = 1
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 4
      puffs.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 22 + Math.random() * 14, size: 2.5, grow: -.06, color: i % 3 ? '#ff5f2e' : '#f1eadd' })
    }
  }, { signal })
  addEventListener('pointerup', () => { delete root.dataset.cursorDown }, { signal })

  let painted = false
  const tick = () => {
    if (!placed) return
    const mx = (px - rx) * .26, my = (py - ry) * .26
    rx += mx; ry += my
    const speed = Math.hypot(mx, my)
    const target = speed > .8 ? Math.atan2(my, mx) * 180 / Math.PI + 90 : -32
    const turn = ((target - angle + 540) % 360) - 180
    angle += turn * (speed > .8 ? .3 : .07)
    boost *= .9
    const flame = Math.min(.35 + speed * .09 + boost * 1.2 + (state === 'link' ? .3 : 0), 2)
    rocket.style.transform = `translate(-50%, 0) translate3d(${rx}px, ${ry}px, 0) rotate(${angle}deg)`
    rocket.style.setProperty('--f', flame.toFixed(3))

    if (!context) return
    if (speed > 1.2 && root.dataset.cursorOn !== undefined && state !== 'native') {
      const r = angle * Math.PI / 180, nx = Math.sin(r), ny = -Math.cos(r)
      const tx = rx - nx * 41, ty = ry - ny * 41
      for (let i = 0; i < Math.min(3, Math.ceil(speed / 6)); i++) {
        const fire = Math.random() < .6
        puffs.push({
          x: tx + (Math.random() - .5) * 4, y: ty + (Math.random() - .5) * 4,
          vx: -nx * (1 + Math.random()) + (Math.random() - .5) * .8, vy: -ny * (1 + Math.random()) + (Math.random() - .5) * .8,
          life: 0, max: fire ? 18 + Math.random() * 10 : 34 + Math.random() * 16,
          size: fire ? 3.2 : 2.4, grow: fire ? -.1 : .14, color: fire ? (Math.random() < .5 ? '#ff5f2e' : '#ff7d52') : '#f1eadd',
        })
      }
    }
    if (puffs.length > 160) puffs.splice(0, puffs.length - 160)
    if (!puffs.length && !painted) return
    painted = puffs.length > 0
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, innerWidth, innerHeight)
    for (let i = puffs.length - 1; i >= 0; i--) {
      const puff = puffs[i]
      puff.life++
      if (puff.life > puff.max || puff.size <= 0) { puffs.splice(i, 1); continue }
      puff.x += puff.vx; puff.y += puff.vy; puff.vx *= .93; puff.vy *= .93
      puff.size += puff.grow
      context.globalAlpha = (1 - puff.life / puff.max) * (puff.color === '#f1eadd' ? .35 : .9)
      context.fillStyle = puff.color
      context.beginPath()
      context.arc(puff.x, puff.y, Math.max(puff.size, 0), 0, Math.PI * 2)
      context.fill()
    }
    context.globalAlpha = 1
  }
  gsap.ticker.add(tick)

  document.addEventListener('pointerover', event => {
    const el = event.target as Element
    state = el.closest('select, input[type=range]') ? 'native'
      : el.closest('.credentials li, .clock-sticker, .tag-sticker') ? 'drag'
      : el.closest('.work-preview h3 a, .archive-list > li, .next-case') ? 'open'
      : el.closest('a, button, summary, label, [data-tool]') ? 'link' : ''
    root.dataset.cursor = state
    if (state === 'open' || state === 'drag') label.textContent = state === 'open' ? 'open ↗' : 'drag me'
  }, { signal })

  signal.addEventListener('abort', () => {
    gsap.ticker.remove(tick)
    root.classList.remove('has-cursor')
    delete root.dataset.cursorOn
    delete root.dataset.cursorDown
    delete root.dataset.cursor
    for (const element of [trail, rocket, star, label]) element.remove()
  }, { once: true })
}

// The letters of the name hop when the pointer runs across them.
function bouncyName(signal: AbortSignal, track: TrackMotion) {
  for (const ch of $$('.hero-name .ch')) {
    ch.addEventListener('pointerenter', () => {
      if (gsap.isTweening(ch)) return
      track(() => {
        gsap.timeline()
          .to(ch, { yPercent: -16, rotation: gsap.utils.random(-10, 10), color: '#ff7d52', duration: .18, ease: 'power2.out' })
          .to(ch, { yPercent: 0, rotation: 0, color: '', duration: .9, ease: 'elastic.out(1.1, .3)' })
      })
    }, { signal })
  }
}

// The clock, tag and recognition cards retain their original drag behavior.
function draggable(elements: HTMLElement[], bounds: string, minimumMovement: number, scale: number, signal: AbortSignal, track: TrackMotion) {
  if (!elements.length) return
  const stacking = elements.map(element => element.style.zIndex)
  gsap.set(elements, { x: '+=0', y: '+=0' })
  const drags = Draggable.create(elements, {
    bounds, zIndexBoost: true, minimumMovement,
    onPress() { track(() => { gsap.to(this.target, { scale, duration: .2 }) }) },
    onRelease() { track(() => { gsap.to(this.target, { scale: 1, duration: .6, ease: 'elastic.out(1, .4)' }) }) },
  })
  signal.addEventListener('abort', () => {
    drags.forEach(drag => drag.kill())
    elements.forEach((element, index) => { element.style.zIndex = stacking[index] })
  }, { once: true })
}
