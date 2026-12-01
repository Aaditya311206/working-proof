import { solverNames, strategies } from './replay'
import type { AllocationFixture, Solver } from './replay'

export function RoomList({ fixture }: { fixture: AllocationFixture }) {
  return <dl className="room-list">{fixture.rooms.map(room => <div key={room.id}><dt>Room {room.id}</dt><dd>{room.capacity} seats · {room.features.includes('projector') ? 'Projector' : 'No projector'}</dd></div>)}</dl>
}

export function AllocationReading({ fixture }: { fixture: AllocationFixture }) {
  return <><RoomList fixture={fixture} />
    <table className="assignment-table static-assignments">
      <thead><tr><th scope="col">Request</th>{Object.values(solverNames).map(name => <th scope="col" key={name}>{name}</th>)}</tr></thead>
      <tbody>{fixture.requests.map((request, i) => <tr key={request.id}><th scope="row">{request.label}<small>{request.headcount} people</small></th>
        {Object.entries(fixture.solvers).map(([method, result]) => <td key={method}><span aria-hidden="true" className="mobile-label">{solverNames[method as Solver]}</span>{result.rooms[i] ? 'Room ' + result.rooms[i] : 'Unplaced'}</td>)}
      </tr>)}</tbody>
    </table>
    <ul className="plain-list">{Object.entries(fixture.solvers).map(([method, result]) => <li key={method}><strong>{solverNames[method as Solver]} · {result.placed} of 3 placed.</strong> {strategies[method as Solver]}</li>)}</ul>
    <p>For Coding Club in room B, capacity fit contributes 25 points before allocation. Required features are checked before the room receives a score.</p>
  </>
}
