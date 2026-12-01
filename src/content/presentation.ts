import type { Study } from './types'

type Presentation = { field: string; capture: string; path: string[] }
export const presentation: Record<Study['kind'], Presentation> = {
  allocation: { field: 'Allocation algorithms', capture: 'Room scoring', path: ['Filter rooms', 'Score rooms', 'Assign bookings'] },
  feedback: { field: 'Feedback intelligence', capture: 'Admin dashboard', path: ['Redact & moderate', 'Extract aspects', 'Cluster issues'] },
  document: { field: 'Document intelligence', capture: 'Public interface', path: ['Extract text', 'Identify clauses', 'Link quotations'] },
  static: { field: 'Engineering study', capture: 'Application', path: [] },
}
