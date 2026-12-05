import { useEffect, useState } from 'react'
import { Download, Copy } from 'lucide-react'
import { profile } from '../content/profile'

export function ResumeLink({ inert }: { inert?: boolean }) {
  return <a className="action-link resume-link" inert={inert} href={profile.resume} download={profile.resumeName}><Download size={15} aria-hidden="true" />Résumé PDF</a>
}

export function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a className="action-link" href={href}>{children}</a>
}

export function ContactLinks() {
  const [ready, setReady] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setMessage('Email copied.')
    } catch {
      setMessage('Select and copy the address above.')
    }
  }
  return <div>
    <a className="email" href={'mailto:' + profile.email}>{profile.email}</a>
    {ready && <button className="quiet-button copy-email" type="button" aria-label="Copy email address" title="Copy email address" onClick={() => void copy()}><Copy size={16} aria-hidden="true" /></button>}
    <p className="copy-status mono" role="status">{message}</p>
    <div className="action-list"><ExternalLink href={profile.github}>GitHub</ExternalLink><ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink><ResumeLink /></div>
  </div>
}
