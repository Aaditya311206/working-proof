import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

// The motion layer. Loaded only when the visitor allows motion; without it, or without
// JavaScript, every element is already in its final place.
const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T & Element>(selector)) as T[]

export type TrackMotion = (animate: () => void) => void

export function startMotion() {
  gsap.registerPlugin(ScrollTrigger)
  const root = document.documentElement
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  const controller = new AbortController()
  const { signal } = controller
  const scope = gsap.context(() => {})
  const track: TrackMotion = animate => { scope.add(animate) }
  const map = document.querySelector<HTMLDetailsElement>('.starmap')
  // CSS locks the document while the map is open. Lenis leaves its wheel and touch events alone.
  const lenis = new Lenis({ lerp: .1, prevent: () => map?.open ?? false })
  const tick = (time: number) => lenis.raf(time * 1000)

  // Lazy studies and the proof reorder can move the scroll triggers.
  let pending = 0
  let height = 0
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(pending)
    pending = requestAnimationFrame(() => {
      const next = document.body.scrollHeight
      if (next === height) return
      height = next
      ScrollTrigger.refresh()
    })
  })

  function stop() {
    controller.abort()
    resize.disconnect()
    cancelAnimationFrame(pending)
    gsap.ticker.remove(tick)
    lenis.destroy()
    scope.revert()
    gsap.ticker.lagSmoothing(500, 33)
    delete root.dataset.motion
  }

  root.dataset.motion = fine ? 'fine' : 'touch'
  try {
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    anchors(lenis, signal)
    holdForIntro(lenis, signal)
    scope.add(() => {
      badge(lenis)
      const resetStatement = statement(track)
      stickers(track, signal)
      sheets()
      heroScroll()
      footer()
      return resetStatement
    })
    height = document.body.scrollHeight
    resize.observe(document.body)
  } catch (error) {
    stop()
    throw error
  }

  if (fine) {
    void import('./pointer').then(({ startPointerMotion }) => {
      if (!signal.aborted) track(() => startPointerMotion(signal, track))
    }).catch(error => {
      if (!signal.aborted) console.error('Could not start pointer motion', error)
    })
  }
  return stop
}

// Same-page anchors glide with Lenis, then the hash is set so :target, focus order and
// the page's own hash listeners behave exactly as a native jump would.
function anchors(lenis: Lenis, signal: AbortSignal) {
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null
    if (!link || link.origin !== location.origin || link.pathname !== location.pathname) return
    const id = decodeURIComponent(link.hash.slice(1))
    const target = id && id !== 'main' ? document.getElementById(id) : null
    if (!target) return
    event.preventDefault()
    // Something else (focus, a script, touch) may have moved the page since Lenis last
    // looked; sync first so the glide starts from where the page really is.
    lenis.scrollTo(window.scrollY, { immediate: true, force: true })
    // Measure from layout, not from the box on screen: the target may still be mid-entrance.
    let top = 0
    for (let el: HTMLElement | null = target; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    lenis.scrollTo(top - padding, {
      duration: 1.25, easing: t => 1 - Math.pow(1 - t, 4),
      onComplete: () => { if (location.hash !== link.hash) location.hash = link.hash },
    })
  }, { signal })
}

function holdForIntro(lenis: Lenis, signal: AbortSignal) {
  const intro = document.getElementById('press-intro') as HTMLDialogElement | null
  if (!intro?.open) return
  lenis.stop()
  intro.addEventListener('close', () => lenis.start(), { once: true, signal })
}

function badge(lenis: Lenis) {
  const ring = document.querySelector('.spin-badge svg')
  if (!ring) return
  const spin = gsap.to(ring, { rotation: 360, duration: 14, ease: 'none', repeat: -1, transformOrigin: '50% 50%' })
  const speed = gsap.quickTo(spin, 'timeScale', { duration: .3 })
  lenis.on('scroll', ({ velocity }: Lenis) => speed(1 + Math.min(Math.abs(velocity) / 2, 8)))
}

// Stickers slap on with a bounce as they scroll in.
function stickers(track: TrackMotion, signal: AbortSignal) {
  const items = $$('.sticker, .chapter-field, .experience-date, .credential-mark, .archive-no').filter(el => el.getBoundingClientRect().top > innerHeight * .9)
  gsap.set(items, { scale: 0, rotation: () => gsap.utils.random(-30, 30) })
  ScrollTrigger.batch(items, { start: 'top 92%', once: true, onEnter: batch => track(() => { gsap.to(batch, { scale: 1, rotation: 0, duration: .7, ease: 'back.out(2.6)', stagger: .07, clearProps: 'scale,rotation' }) }) })
  const hero = $$('.hero-stickers > *, .hero-accent .sticker').filter(el => !items.includes(el))
  const intro = document.querySelector<HTMLDialogElement>('#press-intro[open]')
  const entrance = gsap.from(hero, { scale: 0, rotation: () => gsap.utils.random(-50, 50), duration: .8, ease: 'back.out(2.4)', delay: .6, stagger: .12, paused: !!intro })
  intro?.addEventListener('close', () => entrance.paused(false), { once: true, signal })
}
// "i build ..." pins and clunks one word along per scroll step, like a slot machine.
function statement(track: TrackMotion) {
  const box = document.querySelector<HTMLElement>('.statement')
  const reel = box?.querySelector<HTMLElement>('.statement-reel')
  const now = box?.querySelector('.statement-now')
  const qed = box?.querySelector('.statement-qed')
  if (!box || !reel || !now || !qed) return
  const words = $$('.statement-reel li span', box)
  const count = words.length
  box.classList.add('is-reel')
  gsap.set(qed, { scale: 0, rotation: -45 })
  let shown = 0
  const show = (index: number) => {
    if (index === shown) return
    shown = index
    now.textContent = String(index + 1).padStart(2, '0')
    track(() => {
      gsap.to(reel, { yPercent: -100 * index / count, duration: .7, ease: 'back.out(1.7)', overwrite: true })
      gsap.fromTo(words[index], { scale: .55, rotation: index % 2 ? 14 : -14 }, { scale: 1, rotation: 0, duration: .7, ease: 'back.out(2.2)', overwrite: true })
      gsap.to(qed, { scale: index === count - 1 ? 1 : 0, rotation: index === count - 1 ? 0 : -45, duration: .4, ease: 'back.out(3)', overwrite: true })
    })
  }
  ScrollTrigger.create({
    trigger: box, start: 'top top', end: () => '+=' + innerHeight * (count - .4), pin: true,
    onUpdate: self => show(Math.min(count - 1, Math.floor(self.progress * count))),
  })
  return () => {
    box.classList.remove('is-reel')
    now.textContent = '01'
  }
}

// Coloured fields open from a rounded card to full bleed as they arrive.
function sheets() {
  for (const el of $$('.tally, .profile-band, .recognition, .work-preview.field-block, .work-preview.field-paper')) {
    gsap.fromTo(el, { clipPath: 'inset(0% 4% 0% 4% round 56px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: true } })
  }
  for (const num of $$('.chapter-number')) {
    gsap.fromTo(num, { yPercent: 40 }, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: num.closest('article'), start: 'top bottom', end: 'bottom top', scrub: true } })
  }
}

// Leaving the hero, the two halves of the name slide apart.
function heroScroll() {
  const lines = $$('.hero-name .split-line')
  if (lines.length < 2) return
  const trigger = { trigger: '#home', start: 'top top', end: 'bottom top', scrub: .6 }
  gsap.to(lines[0], { xPercent: -14, ease: 'none', scrollTrigger: trigger })
  gsap.to(lines[1], { xPercent: 10, ease: 'none', scrollTrigger: { ...trigger } })
  gsap.to('.proof-card', { yPercent: -18, rotation: 3, ease: 'none', scrollTrigger: { ...trigger } })
}

function footer() {
  const mark = document.querySelector('.footer-wordmark')
  if (!mark) return
  gsap.fromTo(mark, { yPercent: 45, scaleY: .6, transformOrigin: '50% 100%' }, { yPercent: 0, scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: true } })
}
