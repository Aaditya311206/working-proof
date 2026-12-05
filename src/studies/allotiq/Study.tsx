import { useState } from 'react'
import { AssignmentDiagram } from './AssignmentDiagram'
import { RoomList } from './Reading'
import { solverNames, strategies, weightNames } from './replay'
import type { AllocationFixture, Solver } from './replay'

export default function Study({ fixture }: { fixture: AllocationFixture }) {
  const [solver, setSolver] = useState<Solver>('fcfs')
  const [selectedRequest, setSelectedRequest] = useState(0)
  const result = fixture.solvers[solver]
  const request = fixture.requests[selectedRequest]
  const weights = Object.entries(weightNames) as [keyof AllocationFixture['weights'], string][]
  return <>
    <RoomList fixture={fixture} />
    <fieldset className="choice-row"><legend>Allocation method</legend><div className="segments">
      {(Object.entries(solverNames) as [Solver, string][]).map(([value, label]) => <label key={value}><input type="radio" name="solver" checked={solver === value} onChange={() => setSolver(value)} />{label}</label>)}
    </div></fieldset>
    <div className="allocation-result" key={solver}>
      <div className="allocation-spread"><table className="assignment-table live-assignment">
        <thead><tr><th scope="col">Request</th><th scope="col">Requirement</th><th scope="col">Allocation</th></tr></thead>
        <tbody>{fixture.requests.map((item, i) => <tr key={item.id}>
          <th scope="row">{item.label}<small>{item.headcount} people</small></th>
          <td><span aria-hidden="true" className="mobile-label">Requirement</span>{item.features.includes('projector') ? 'Projector' : 'Any room'}</td>
          <td className={result.rooms[i] ? 'teal-text' : 'red-text'}><span aria-hidden="true" className="mobile-label">Allocation</span><span className="connection" aria-hidden="true" />{result.rooms[i] ? 'Room ' + result.rooms[i] : 'Unplaced'}</td>
        </tr>)}</tbody>
      </table><AssignmentDiagram fixture={fixture} assignments={result.rooms} /></div>
      <p>{strategies[solver]}</p>
    </div>
    <p className="result-count mono" role="status">{result.placed} of 3 placed · {solverNames[solver]}</p>
    <div className="score-inset">
      <label className="select-label">Inspect a request <select value={selectedRequest} onChange={event => setSelectedRequest(Number(event.target.value))}>{fixture.requests.map((item, i) => <option key={item.id} value={i}>{item.label}</option>)}</select></label>
      <p>Eligibility and scores for {request.label} before any assignments.</p>
      <dl className="score-list">{fixture.rooms.map((room, i) => {
        const score = fixture.scores[selectedRequest][i]
        return <div key={room.id}><dt>Room {room.id}</dt><dd>{score ? <><strong>{score.total} / 100</strong><span>{+(score.capacityFit * fixture.weights.capacityFit * 100).toFixed(2)} points for capacity fit</span></> : <span className="red-text">Ineligible · {[room.capacity < request.headcount && 'too few seats', request.features.includes('projector') && !room.features.includes('projector') && 'no projector'].filter(Boolean).join(', ')}</span>}</dd></div>
      })}</dl>
      <details><summary>Six scoring factors</summary><dl className="weights">{weights.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{Math.round(fixture.weights[key] * 100)}%</dd></div>)}</dl></details>
    </div>
  </>
}
