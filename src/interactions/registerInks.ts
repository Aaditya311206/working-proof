export function registerInks(figure: HTMLElement, engrave: (x: number, y: number) => string) {
  const hatch = figure.querySelector('[data-etching]')
  const foils = figure.querySelectorAll('[data-foil]')
  let lastU = NaN, lastV = NaN
  let frame = 0
  let visible = true
  let x = 0, y = 0, targetX = 0, targetY = 0
  const paint = () => {
    figure.style.setProperty('--pointer-x', (x * 8).toFixed(2) + 'px')
    figure.style.setProperty('--pointer-y', (y * 5).toFixed(2) + 'px')
    figure.style.setProperty('--yaw', (x * 8).toFixed(2) + 'deg')
    figure.style.setProperty('--pitch', (y * -7).toFixed(2) + 'deg')
    // Resample only when the pointer crosses a visible engraving interval.
    const separate = figure.dataset.separated === 'yes'
    const u = separate ? 12 : Math.round(x * 16)
    const v = separate ? -6 : Math.round(y * 16)
    if (u !== lastU || v !== lastV) {
      hatch?.setAttribute('d', engrave(u / 16, v / 16))
      foils.forEach(foil => foil.setAttribute('gradientTransform', 'rotate(' + (u * 1.6 + v * .8) + ' .5 .5)'))
      lastU = u
      lastV = v
    }
  }
  const stop = () => { cancelAnimationFrame(frame); frame = 0 }
  const reset = () => { stop(); x = y = targetX = targetY = 0; paint() }
  const tick = () => {
    frame = 0
    if (!visible || document.hidden || figure.dataset.separated === 'yes') return
    x += (targetX - x) * .16
    y += (targetY - y) * .16
    const settled = Math.abs(targetX - x) * 8 < .2 && Math.abs(targetY - y) * 5 < .2
    if (settled) { x = targetX; y = targetY }
    paint()
    if (!settled) frame = requestAnimationFrame(tick)
  }
  const schedule = () => {
    if (!frame && visible && !document.hidden && figure.dataset.separated !== 'yes') frame = requestAnimationFrame(tick)
  }
  const move = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || figure.dataset.separated === 'yes') return
    const bounds = figure.getBoundingClientRect()
    const normalize = (value: number) => Math.max(-1, Math.min(1, value * 2 - 1))
    targetX = normalize((event.clientX - bounds.left) / bounds.width)
    targetY = normalize((event.clientY - bounds.top) / bounds.height)
    schedule()
  }
  const leave = () => { targetX = targetY = 0; schedule() }
  const visibility = () => { if (document.hidden) reset() }
  const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (!visible) reset() })
  const toggle = new MutationObserver(reset)
  viewport.observe(figure)
  toggle.observe(figure, { attributes: true, attributeFilter: ['data-separated'] })
  figure.addEventListener('pointermove', move)
  figure.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', visibility)
  paint()
  return () => {
    reset()
    viewport.disconnect()
    toggle.disconnect()
    figure.removeEventListener('pointermove', move)
    figure.removeEventListener('pointerleave', leave)
    document.removeEventListener('visibilitychange', visibility)
  }
}
