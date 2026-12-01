import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Layers } from 'lucide-react'

// The header retains the original pen mark. The sculpture expands its two
// gestures into separate, extruded printing plates.
const signature = 'M19 193 83 42 148 193 M44 136 H131 C148 136 156 123 163 114 M207 64 C187 36 145 35 127 55 C107 78 123 101 151 110 L174 118 C201 128 211 146 204 166 C192 199 151 205 124 186'
const letterA = 'M42 312 C60 309 68 296 79 267 L166 43 L188 39 L275 269 C283 291 291 299 311 300 L310 309 L214 314 L214 305 C235 301 235 293 228 272 L211 224 Q172 222 117 230 L101 275 C94 296 98 304 119 305 L117 314 L42 320 Z M124 210 Q163 201 203 203 L165 99 Z'
const letterS = 'M395 109 C386 78 366 57 338 57 C305 57 286 77 287 99 C288 125 316 135 345 144 C394 159 425 180 424 222 C423 273 379 310 322 312 C286 313 254 302 238 289 L249 232 L255 232 C261 272 284 295 322 294 C356 293 379 273 378 244 C376 216 350 202 316 192 C268 177 237 156 239 116 C241 71 282 36 338 36 C365 36 388 41 410 51 L400 108 Z'
const slices = Array.from({ length: 28 }, (_, i) => (28 - i) / 28)
function engrave(horizontal: number, vertical: number) {
  return Array.from({ length: 86 }, (_, i) => {
    const y = -128 + i * 6
    const curl = Math.round(22 * horizontal * Math.sin(i / 17 + vertical))
    return 'M-55 ' + y + ' C122 ' + (y - 69 + curl) + ' 249 ' + (y + 149 - curl + Math.round(vertical * 28)) + ' 526 ' + (y + 34)
  }).join(' ')
}
const restingEtch = engrave(0, 0)

function Sculpture({ id }: { id: string }) {
  const paint = (name: string) => 'url(#' + id + name + ')'
  function plate(letter: 'a' | 's') {
    const path = '#' + id + letter
    return <g className={'ink-plate plate-' + letter}>
      {slices.map((depth, i) => <use key={i} href={path} className="ink-stratum"
        style={{ '--depth': depth } as CSSProperties}
        fill={paint(letter + '-edge')} stroke={i % 4 === 0 ? (letter === 'a' ? '#a0b9a4' : '#d8af72') : (letter === 'a' ? '#243f33' : '#634c35')}
        strokeWidth={i % 4 === 0 ? .9 : .6} />)}
      <use href={path} fill={paint(letter + '-face')} stroke={letter === 'a' ? '#d7e8c9' : '#f0ce92'} strokeWidth="1.25" />
      <use href={'#' + id + 'hatch'} clipPath={paint(letter + '-cut')} fill="none" stroke={letter === 'a' ? '#233e31' : '#624831'} strokeWidth="1.08" opacity=".7" />
      <use href={path} fill="none" stroke={letter === 'a' ? '#ecf1d4' : '#fbe4aa'} strokeWidth=".72" />
    </g>
  }
  return <svg className="monogram-art" viewBox="0 0 610 435" aria-hidden="true" focusable="false">
    <defs>
      <path id={id + 'a'} d={letterA} fillRule="evenodd" clipRule="evenodd" />
      <path id={id + 's'} d={letterS} />
      <path id={id + 'hatch'} data-etching="" d={restingEtch} />
      {(['a','s'] as const).map(letter => <clipPath id={id + letter + '-cut'} key={letter}><use href={'#' + id + letter} /></clipPath>)}
      <linearGradient data-foil="" id={id + 'a-face'} x1=".1" x2=".9" y1="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#f1efd3" /><stop offset=".22" stopColor="#afc4a1" /><stop offset=".42" stopColor="#72957d" />
        <stop offset=".58" stopColor="#dde2bf" /><stop offset=".76" stopColor="#90ac92" /><stop offset="1" stopColor="#486c58" />
      </linearGradient>
      <linearGradient data-foil="" id={id + 's-face'} x1=".05" x2=".95" y1="0" y2="1">
        <stop stopColor="#7d6542" /><stop offset=".19" stopColor="#c3a068" /><stop offset=".34" stopColor="#f9dda1" />
        <stop offset=".56" stopColor="#b79160" /><stop offset=".72" stopColor="#ead29a" /><stop offset="1" stopColor="#8f714b" />
      </linearGradient>
      <linearGradient id={id + 'a-edge'} x2="1" y2=".65">
        <stop stopColor="#192f27" /><stop offset=".38" stopColor="#718d74" /><stop offset=".57" stopColor="#324e40" /><stop offset=".84" stopColor="#90a28b" /><stop offset="1" stopColor="#384d3b" />
      </linearGradient>
      <linearGradient id={id + 's-edge'} x2="1" y2=".85">
        <stop stopColor="#47362b" /><stop offset=".25" stopColor="#ae8c60" /><stop offset=".55" stopColor="#584731" /><stop offset=".81" stopColor="#a78557" /><stop offset="1" stopColor="#625038" />
      </linearGradient>
    </defs>
    <g className="construction-lines" fill="none">
      <ellipse cx="312" cy="218" rx="248" ry="164" transform="rotate(-17 312 218)" />
      <ellipse cx="312" cy="218" rx="255" ry="146" transform="rotate(12 312 218)" strokeDasharray="2 7" />
      <path d="M29 300 L578 135 M156 399 L462 31" strokeDasharray="3 8" />
      <path d="M27 218h25m-13-6v12 M561 218h25m-13-6v12 M307 27v13m-5-6h10 M307 394v13m-5-6h10" />
    </g>
    <g className="orbit-points" fill="#c4ad75"><circle cx="83" cy="303" r="2.8" /><circle cx="548" cy="150" r="2.5" /><circle cx="228" cy="56" r="2" /></g>
    <g className="register-view"><g transform="translate(55 29) rotate(-11 230 190) skewX(-4)">{plate('a')}{plate('s')}</g></g>
  </svg>
}

export function Monogram({ small = false }: { small?: boolean }) {
  const [separated, setSeparated] = useState(false)
  const figure = useRef<HTMLElement>(null)
  const id = 'plate-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  useEffect(() => {
    const node = figure.current
    if (!node || small) return
    const media = matchMedia('(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)')
    let cleanup: (() => void) | undefined
    let alive = true
    const connect = () => {
      cleanup?.()
      cleanup = undefined
      if (media.matches) void import('../interactions/registerInks').then(({ registerInks }) => {
        if (alive && media.matches && !cleanup) cleanup = registerInks(node, engrave)
      }).catch(() => {})
    }
    connect()
    media.addEventListener('change', connect)
    return () => { alive = false; cleanup?.(); media.removeEventListener('change', connect) }
  }, [small])
  if (small) return <svg viewBox="12 32 205 174" className="small-mark" aria-hidden="true"><path d={signature} /></svg>
  return <figure className="monogram" ref={figure} data-separated={separated ? 'yes' : 'no'} aria-label="Interactive sculpture of Aaditya’s initials">
    <div className="sculpture-stage"><Sculpture id={id} /></div>
    <figcaption>
      <span className="plate-label"><i className="ink-swatches" aria-hidden="true" />Ink register</span>
      <span className="tilt-hint" data-needs-js>Move to tilt</span>
      <button data-needs-js type="button" className="ink-button" aria-pressed={separated} onClick={() => setSeparated(!separated)}><Layers size={15} aria-hidden="true" />{separated ? 'Align inks' : 'Separate inks'}</button>
    </figcaption>
  </figure>
}
