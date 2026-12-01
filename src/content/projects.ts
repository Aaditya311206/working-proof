import replay from '../studies/allotiq/replay.json' with { type: 'json' }
import { echoFixture } from '../studies/echo/fixture'
import { documentFixture } from '../studies/legalease/fixture'
import type { Project, ProjectDefinition } from './types'
import { additionalProjects } from './additionalProjects'

const allotiq = 'https://github.com/Nikhil210206/Allotiq'
const echo = 'https://github.com/Nikhil210206/Echo'
const legal = 'https://github.com/Aaditya311206/LegalEase'
const echoRevision = '01ef3748dffb8774f46ca0ba31900f8b5b13894a'
const legalRevision = '3cce4c0fc16e1cb775ef3393ed69401560390692'

const definitions: ProjectDefinition[] = [
  {
    slug: 'allotiq', title: 'Allotiq', question: 'Three bookings. Two projectors.',
    proof: { input: replay.requests.length+' sample bookings', method:'Branch & bound', result:replay.solvers.bnb.placed+' of '+replay.requests.length+' placed' },
    placement: 'selected', categories: ['Algorithms and Optimization', 'Full-Stack Development'], status: 'Public source',
    summary: 'The first club fits every room. Its choice decides who else gets in.',
    personalContribution: 'I built the deterministic allocation engine and worked on its server adapter and AI integration.',
    teamContext: 'My teammates built the interface and handled the database and platform work.',
    technologies: ['Next.js', 'TypeScript', 'Zod', 'Supabase / PostgreSQL', 'Groq'],
    system: 'Hard constraints eliminate unsuitable rooms before scoring. The TypeScript engine chooses the assignment. Optional Groq integration helps interpret requests and explain results.',
    tradeoff: 'Branch and bound starts from a greedy solution and searches for a better feasible plan. The default budget is 1,500 ms or 200,000 nodes. In this fixture, greedy and branch and bound reach the same assignment.',
    sourceUrl: allotiq, liveUrl: 'https://allotiq.skipp.life/',
    evidence: [
      { kind: 'screenshot', label: 'Original score screenshot', url: allotiq + '/blob/' + replay.revision + '/docs/screenshots/how-it-decides.png', revision: replay.revision, path: '/media/allotiq/application', width: 1420, height: 1178, alt: 'Allotiq’s score explanation ranks TP 401 Lab first at 91 out of 100.', caption: 'Application screenshot · score explanation on Allotiq’s public landing page. The 91/100 score is for a different booking.' },
      { kind: 'source', label: 'Fixture and expected assignments', url: allotiq + '/blob/' + replay.revision + '/src/engine/__tests__/fixture.test.ts' },
      { kind: 'source', label: 'Team responsibilities', url: allotiq + '/blob/' + replay.revision + '/docs/CONTRACTS.md' },
      { kind: 'commit', label: 'Allocation engine contribution', url: allotiq + '/commit/b6112392ed716a5f40814787ede970f69d5e6c16' },
      { kind: 'commit', label: 'Voice and counterfactual contribution', url: allotiq + '/commit/0313b265cad72b3f2cc54acd4ff2dccb62346924' },
    ],
    study: { kind: 'allocation', fixture: replay },
  },
  ...additionalProjects,
  {
    slug: 'echo', title: 'Echo', question: 'What survives after a report is redacted?',
    proof: { input:'Sample campus report', method:'Email redaction', result:'Address masked' },
    placement: 'selected', categories: ['Artificial Intelligence', 'Full-Stack Development'], status: 'Public source',
    summary: 'Campus feedback becomes a prioritised issue while the reporter’s contact details are removed.',
    personalContribution: 'I worked on backend analysis and intelligence, including the report analysis services and semantic search.',
    teamContext: 'My teammates built the frontend and owned the platform API.',
    technologies: ['React / Vite', 'FastAPI', 'PostgreSQL', 'Groq / Gemini', 'VADER', 'FastEmbed'],
    system: 'The analysis service redacts and moderates feedback, extracts aspects and clusters eligible reports. Groq is the documented default for model analysis, with Gemini available as an option.',
    tradeoff: 'Aspect extraction keeps evidence for individual topics. A VADER and keyword fallback keeps the pipeline useful when model analysis fails. Moderation can hold a report before it changes issue priority.',
    sourceUrl: echo, liveUrl: 'https://echo.skipp.life/',
    evidence: [
      { kind: 'screenshot', label: 'Original dashboard screenshot', url: echo + '/blob/' + echoRevision + '/docs/screenshots/admin-dashboard.webp', revision: echoRevision, path: '/media/echo/application', width: 2000, height: 1018, alt: 'Echo admin dashboard shows a spike alert, impact figures, a priority queue and live feed.', caption: 'Application screenshot · Echo admin dashboard and priority queue.' },
      { kind: 'source', label: 'Team and system architecture', url: echo + '/blob/' + echoRevision + '/README.md' },
      { kind: 'source', label: 'Analysis pipeline', url: echo + '/blob/' + echoRevision + '/backend/app/services/analysis.py' },
      { kind: 'commit', label: 'Analysis services contribution', url: echo + '/commit/60c6f17a49a065f573980a430112b1a8d369618f' },
      { kind: 'commit', label: 'Semantic search contribution', url: echo + '/commit/3c3e52efb809aa7cd5133f8f230898833d10fcce' },
    ],
    study: { kind: 'feedback', fixture: echoFixture },
  },
  {
    slug: 'legalease', title: 'LegalEase', question: 'Which sentence produced this explanation?',
    proof: { input:'Sample agreement', method:'Clause annotation', result:'14-day notice linked' },
    placement: 'selected', categories: ['Artificial Intelligence', 'Full-Stack Development'], status: 'Public source',
    summary: 'Read a clause alongside the source sentence that prompted its explanation.',
    personalContribution: 'I worked on the document uploader, clause suggestions and multilingual interface.',
    teamContext: 'The application connects a React checker and policy pages with a Supabase-backed sign-in flow and an Express analysis service.',
    technologies: ['React / Vite', 'Express', 'Supabase', 'pdf-parse', 'Tesseract', 'Gemini'],
    system: 'The service extracts text from PDFs or runs English OCR on images. Gemini returns structured clause output with requested source quotations. Document-context chat receives the structured analysis.',
    tradeoff: 'The analysis prompt takes up to 8,000 extracted characters. On longer files, that leaves later clauses outside that request.',
    sourceUrl: legal, liveUrl: 'https://legalease-six.vercel.app/',
    evidence: [
      { kind: 'screenshot', label: 'Visit the captured page', url: 'https://legalease-six.vercel.app/', date: '2026-11-30', path: '/media/legalease/application', width: 1440, height: 900, alt: 'LegalEase public home shows its document analysis introduction and the Start Analyzing Now action.', caption: 'Application screenshot · LegalEase public home.' },
      { kind: 'source', label: 'PDF and OCR analysis service', url: legal + '/blob/' + legalRevision + '/backend/server.js' },
      { kind: 'commit', label: 'Document uploader contribution', url: legal + '/commit/d300b7599cabad971241a16a3c3aea3ac3092d1f' },
      { kind: 'commit', label: 'Clause suggestions contribution', url: legal + '/commit/c05427b208b0dae59e40a813c5e9276968464749' },
      { kind: 'commit', label: 'Language switcher contribution', url: legal + '/commit/e770cc4e1d6809982c8f955b0cf86958bfd6d411' },
    ],
    study: { kind: 'document', fixture: documentFixture },
  },
]
export const projects: Project[] = definitions.map(project=>({
  ...project, study:project.study ?? {kind:'static',reading:project.summary}, evidence:project.evidence ?? []
}))
export const selectedProjects = projects.filter(project => project.placement === 'selected')
export const archiveProjects = projects.filter(project => project.placement === 'archive')
