import type { AllocationFixture } from './replay'

export function AssignmentDiagram({ fixture, assignments, compact = false }: { fixture: AllocationFixture; assignments: Array<string | null>; compact?: boolean }) {
  const lane = (index: number) => compact ? 41 + index * 36 : 63 + index * 47
  return <figure className="allocation-diagram" aria-hidden="true">
    <svg viewBox={compact ? '0 0 380 136' : '0 0 380 199'}>
      <text x="0" y="18" className="diagram-guide">REQUEST</text><text x="380" y="18" textAnchor="end" className="diagram-guide">ROOM</text>
      {fixture.requests.map((request, index) => {
        const target = fixture.rooms.findIndex(room => room.id === assignments[index])
        const y = lane(index)
        return <g key={request.id} className={target < 0 ? 'red-text' : 'teal-text'}>
          <text x="0" y={y + 4}>{request.label}</text>
          <circle cx="112" cy={y} r="3" />
          {target < 0
            ? <><path d={'M112 ' + y + ' H195'} strokeDasharray="4 5" /><text x="204" y={y + 4}>Unplaced</text></>
            : <path className="assignment-curve" pathLength="1" d={'M112 ' + y + ' C185 ' + y + ' 220 ' + lane(target) + ' 302 ' + lane(target)} />}
        </g>
      })}
      {fixture.rooms.map((room, index) => <g key={room.id} className="teal-text"><circle cx="302" cy={lane(index)} r="3" /><text x="380" y={lane(index) + 4} textAnchor="end">Room {room.id}</text></g>)}
    </svg>
  </figure>
}
