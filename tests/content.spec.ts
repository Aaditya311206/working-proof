import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { projects } from '../src/content/projects'
import { profile } from '../src/content/profile'
import { homeSections } from '../src/routes'
import replay from '../src/studies/allotiq/replay.json' with { type: 'json' }
import { echoFixture, priorityScore } from '../src/studies/echo/fixture'
import { documentFixture } from '../src/studies/legalease/fixture'

test('approved fixtures keep their provenance and observable outputs', () => {
  expect(replay.revision).toBe('37adf74f5f9672d6637f308f4455755ccb0402f0')
  expect(replay.solvers).toEqual({
    fcfs: { rooms: ['B', 'A', null], placed: 2, timedOut: false },
    greedy: { rooms: ['C', 'B', 'A'], placed: 3, timedOut: false },
    bnb: { rooms: ['C', 'B', 'A'], placed: 3, timedOut: false },
  })
  expect(Object.keys(replay.weights)).toHaveLength(6)
  expect(Object.values(replay.weights).reduce((a, b) => a + b, 0)).toBeCloseTo(1)
  expect((replay.scores[0][1]?.capacityFit ?? 0) * replay.weights.capacityFit * 100).toBe(25)
  expect(replay.scores[2][1]).toBeNull()
  expect(echoFixture.samples.library.redacted).toBe(echoFixture.samples.library.raw.replace('reader@example.org', '[EMAIL]'))
  expect(echoFixture.samples.held.approved).toBe(false)
  expect(priorityScore).toBe(7)
  expect(new Set(documentFixture.clauses.map(item => item.quote)).size).toBe(3)
  expect(documentFixture.clauses.every(item => item.note.length > 0)).toBe(true)
})

test('content has unique routes, linked contributions and real responsive evidence', () => {
  expect(new Set(homeSections).size).toBe(homeSections.length)
  expect(new Set(projects.map(item => item.slug)).size).toBe(projects.length)
  for (const project of projects) {
    expect(project.personalContribution).toMatch(/^I /)
    if (project.status === 'Public source') expect(project.sourceUrl).toMatch(/^https:\/\/github\.com\//)
    else expect(project.sourceUrl).toBeUndefined()
    if (['allocation','document','feedback'].includes(project.study.kind)) expect(project.evidence.some(item => item.kind === 'commit')).toBe(true)
    expect(project.categories.length).toBeGreaterThan(0)
    for (const item of project.evidence) {
      expect(new URL(item.url).protocol).toBe('https:')
      if (item.kind !== 'screenshot') continue
      expect(item.date || item.revision).toBeTruthy()
      for (const width of [640, 1280]) {
        const file = readFileSync('public' + item.path + '-' + width + '.webp')
        expect(file.subarray(8, 12).toString()).toBe('WEBP')
        expect(file.length).toBeLessThan(180 * 1024)
      }
    }
  }
  expect(createHash('sha256').update(readFileSync('public' + profile.resume)).digest('hex')).toBe(profile.resumeHash)
})
