import type replay from '../studies/allotiq/replay.json'
import type { echoFixture } from '../studies/echo/fixture'
import type { documentFixture } from '../studies/legalease/fixture'
import type { ComponentType } from 'react'

export type Screenshot = {
  kind: 'screenshot'
  label: string
  url: string
  revision?: string
  date?: string
  path: string
  width: number
  height: number
  alt: string
  caption: string
}
type Citation = { kind: 'source' | 'commit'; label: string; url: string; revision?: string }

export type Category = 'Systems Engineering' | 'Artificial Intelligence' | 'Machine Learning' | 'Cybersecurity' | 'Algorithms and Optimization' | 'Full-Stack Development' | 'Developer Tools'

export type Architecture = {
  title: string
  nodes: string[]
  steps: { label: string; detail: string; trace: string; route: number[] }[]
}

export type Study =
  | { kind: 'allocation'; fixture: typeof replay }
  | { kind: 'feedback'; fixture: typeof echoFixture }
  | { kind: 'document'; fixture: typeof documentFixture }
  | { kind: 'static'; reading: string }

export type Project = {
  proof?: { input: string; method: string; result: string }
  placement: 'selected' | 'archive'
  categories: Category[]
  status: 'Public source' | 'Local project'
  sourceName?: string
  verification?: string
  pipeline?: string[]
  architecture?: Architecture
  demo?: ComponentType<{ project: Project }>
  slug: string
  title: string
  question: string
  summary: string
  personalContribution: string
  teamContext: string
  technologies: string[]
  system: string
  tradeoff: string
  sourceUrl?: string
  liveUrl?: string
  evidence: Array<Citation | Screenshot>
  study: Study
}

export type ProjectDefinition = Omit<Project,'study'|'evidence'> & Partial<Pick<Project,'study'|'evidence'>>
