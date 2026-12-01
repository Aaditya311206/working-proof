import type replay from './replay.json'

export type AllocationFixture = typeof replay
export type Solver = keyof AllocationFixture['solvers']
export const solverNames: Record<Solver, string> = { fcfs: 'First come', greedy: 'Greedy', bnb: 'Branch & bound' }
export const weightNames: Record<keyof AllocationFixture['weights'], string> = {
  capacityFit: 'Capacity fit', proximity: 'Proximity', scarcity: 'Scarcity', featureMatch: 'Optional features', preference: 'Preference', energy: 'Energy',
}
export const strategies: Record<Solver, string> = {
  fcfs: 'The first club gets the smallest suitable room. Workshop uses room A, leaving AI Club without a room large enough.',
  greedy: 'With priorities tied, the least flexible bookings go first. AI Club takes A and Workshop takes B, leaving C for Coding Club.',
  bnb: 'The search starts with the greedy assignment and checks what alternatives could improve it. This fixture ends with the same three rooms.',
}
