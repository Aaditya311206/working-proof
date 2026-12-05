import type { Screenshot, Study } from '../content/types'
import { Maximize2, PanelsTopLeft } from 'lucide-react'
import { SystemPath } from './SystemPath'

export function EvidenceFigure({ image, title, host, diagram }: { image: Screenshot; title: string; host: string; diagram?: Study['kind'] }) {
  return <figure className="evidence">
    <div className="capture-mat receipt">
      <a className="capture-window" href={image.path + '-1280.webp'} aria-label={host + ', open larger image: ' + image.alt}>
        <span className="capture-chrome receipt-head"><span className="eyebrow"><PanelsTopLeft size={14} strokeWidth={2} aria-hidden="true" />{host}</span><span className="chrome-title tag quiet">{title}<Maximize2 size={12} strokeWidth={2} aria-hidden="true" /></span></span>
        <img src={image.path + '-640.webp'} srcSet={image.path + '-640.webp 640w, ' + image.path + '-1280.webp 1280w'}
          sizes={diagram ? '(min-width: 1450px) 725px, (min-width: 880px) 50vw, 88vw' : '(min-width: 1300px) 960px, 85vw'}
          width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" />
      </a>
      {diagram && <SystemPath kind={diagram} compact />}
    </div>
    <figcaption><span>{image.caption}</span>{!diagram && <a href={image.url}>{image.label}</a>}</figcaption>
  </figure>
}
