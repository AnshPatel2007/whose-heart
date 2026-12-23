import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from 'react'
import { PARTS, VESSELS, bit, vesselsOf, type Drawing, type Part, type Run, type Vessel, type Walls } from './circulation.ts'
import { PART_NAMES, trip, vesselNames, type OwnerId } from './owners.ts'
import { AIRWAYS, AIR_SACS, ART, GILL, GILL_ARCH, GILL_THREADS, LUNG, PERSON, SIDE, TOP_CHAMBER, pump } from './art.ts'
import { Icon } from './ui.tsx'

export const keyOf = (v: Vessel) => v.from + '>' + v.to

/** Only 12 vessels are possible, so each has its own route and none of them ever cross. Blood arrives in a top chamber and leaves from a pump. */
type Route = { d: string; arrow: [x: number, y: number, turn: number] }
const ROUTES: Record<string, Route> = {
  'right>lungs': { d: 'M239.5 264V112', arrow: [239.5, 170, -90] },
  'left>lungs': { d: 'M280.5 264V112', arrow: [280.5, 170, -90] },
  'lungs>right': { d: 'M174 112V232', arrow: [174, 170, 90] },
  'lungs>left': { d: 'M346 112V232', arrow: [346, 170, 90] },
  'right>body': { d: 'M217 302V470', arrow: [217, 400, 90] },
  'left>body': { d: 'M303 302V470', arrow: [303, 400, 90] },
  'body>right': { d: 'M206 466H170Q147 466 147 443V230', arrow: [147, 378, -90] },
  'body>left': { d: 'M314 466H350Q373 466 373 443V230', arrow: [373, 378, -90] },
  'right>left': { d: 'M212 290H308', arrow: [262, 290, 0] },
  'left>right': { d: 'M300 320H220', arrow: [258, 320, 180] },
  'lungs>body': { d: 'M376 88H462Q486 88 486 112V470Q486 494 462 494H330', arrow: [486, 292, 90] },
  'body>lungs': { d: 'M190 494H58Q34 494 34 470V112Q34 88 58 88H144', arrow: [34, 292, -90] }
}
const CENTER: Record<Part, [number, number]> = { lungs: [260, 62], right: [221, 296], left: [299, 296], body: [260, 455] }

const flip = 'translate(520 0) scale(-1 1)'
const MUSCLE = { thin: 7, medium: 14, thick: 22 }

export type Blood = 'idle' | 'still' | 'fresh' | 'used' | 'mixed'
export function bloodIn(run: Run | undefined, vessel: Vessel): Blood {
  if (!run) return 'idle'
  if (run.vessels[VESSELS.indexOf(vessel)] < .05) return 'still'
  const fresh = run.fresh[vessel.from]
  return fresh > .97 ? 'fresh' : fresh < .03 ? 'used' : 'mixed'
}
/** What a side of the heart is holding. */
function bloodAt(run: Run | undefined, side: 'right' | 'left'): Blood {
  if (!run) return 'idle'
  if (run.flow[side] < .05) return 'still'
  return run.fresh[side] > .97 ? 'fresh' : run.fresh[side] < .03 ? 'used' : 'mixed'
}
const pace = (flow: number) => (1.08 / Math.max(flow, .3) ** .55).toFixed(2) + 's'

type Props = {
  drawing: Drawing
  label: string
  run?: Run
  walls?: Walls
  hard?: boolean                                             // the heart is racing
  person?: boolean                                           // the body is a person instead of a plain shape
  names?: boolean                                            // show the medical names
  gills?: boolean                                            // the owner breathes with gills
  change?: (d: Drawing) => void                              // present when the learner may draw
  pick?: { chosen: string[]; toggle: (key: string) => void } // present when the learner may choose vessels
  waiting?: (from: Part | null) => void
}

export function Board({ drawing, label, run, walls, hard, person, names, gills, change, pick, waiting }: Props) {
  const svg = useRef<SVGSVGElement>(null), id = useId()
  const [from, setFrom] = useState<Part | null>(null)
  const [drag, setDrag] = useState<{ from: Part; x: number; y: number } | null>(null)
  const press = useRef<{ from: Part; x: number; y: number } | null>(null)
  const latest = useRef({ drawing, change })
  latest.current = { drawing, change }

  useEffect(() => { waiting?.(from) }, [from])
  useEffect(() => { if (!change) setFrom(null) }, [!change])

  const connect = (a: Part, b: Part) => { setFrom(null); if (a !== b) latest.current.change?.(latest.current.drawing | bit(a, b)) }
  const tap = (p: Part) => { if (!change) return; if (from === null) setFrom(p); else if (from === p) setFrom(null); else connect(from, p) }

  useEffect(() => {
    if (!change) return
    const at = (e: PointerEvent) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse())
    const move = (e: PointerEvent) => {
      const start = press.current
      if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) < 9) return
      const p = at(e); setFrom(null); setDrag({ from: start.from, x: p.x, y: p.y })
    }
    const up = (e: PointerEvent) => {
      const start = press.current; press.current = null; setDrag(null)
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-part]')?.getAttribute('data-part') as Part | null | undefined
      if (start && over && over !== start.from) connect(start.from, over)
    }
    const stop = () => { press.current = null; setDrag(null) }
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', stop)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop) }
  }, [!change])

  const flooded = !!run?.problems.includes('lungs-flood'), backed = !!run?.problems.includes('veins-back-up')
  const body = !run ? 'idle' : run.works ? 'fed' : run.problems.some(p => p === 'stale' || p === 'too-little' || p === 'still') ? 'starved' : 'fed'

  const part = (p: Part, shape: ReactNode, state?: string) => {
    const act = change ? {
      role: 'button', tabIndex: 0, 'aria-pressed': from === p, 'aria-label': (p === 'right' || p === 'left' ? 'Heart, ' : '') + PART_NAMES[p],
      onClick: () => tap(p),
      onPointerDown: (e: Press) => { if (e.button === 0) press.current = { from: p, x: e.clientX, y: e.clientY } },
      onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(p) } else if (e.key === 'Escape') setFrom(null) }
    } : {}
    return <g className="part" data-part={p} data-state={state} data-unused={(run && !vesselsOf(drawing).some(v => v.from === p || v.to === p)) || undefined} data-from={from === p || drag?.from === p || undefined} data-target={(from !== null && from !== p) || undefined} {...act}>{shape}</g>
  }
  const half = (side: 'right' | 'left') => {
    const hollow = pump(MUSCLE[walls?.[side] ?? 'medium'])
    return part(side, <g transform={side === 'left' ? flip : undefined} data-blood={bloodAt(run, side)}>
      <path className="catch" d={SIDE} />
      <path className="muscle" d={SIDE} />
      <path className="blood" d={TOP_CHAMBER} />
      {/* The same shape twice: browsers that can animate it use the style, and the rest use the attribute. */}
      <path className="blood pump" d={hollow} style={{ d: `path("${hollow}")` } as CSSProperties} />
      <path className="blood gap" d="M193 252H211V267H193Z" />
      <path className="valve" d="M191 262l8 14M213 262l-8 14" />
      <path className="rim" d={SIDE} />
    </g>, run ? 'beating' : undefined)
  }
  const labels = names ? vesselNames(drawing) : {}
  const mood = !run ? 'M252 415H268' : run.works ? 'M250 411Q260 422 270 411' : 'M251 418Q260 409 269 418'
  const vessels = vesselsOf(drawing).map(v => {
    const key = keyOf(v), blood = bloodIn(run, v), route = ROUTES[key]
    const look = { className: 'vessel', 'data-blood': blood, 'data-chosen': pick?.chosen.includes(key) || undefined, 'data-swollen': (backed && v.from === 'body') || undefined, style: { '--pace': pace(run?.vessels[VESSELS.indexOf(v)] ?? 1) } as CSSProperties }
    const tube = <><path className="tube" d={route.d} />{blood === 'mixed' && <path className="swirl" d={route.d} />}{run && blood !== 'still' && <path className="cells" d={route.d} />}</>
    const press = change ? () => change(drawing & ~bit(v.from, v.to)) : pick ? () => pick.toggle(key) : undefined
    return { key, route, look, tube, press }
  })

  return <svg ref={svg} viewBox="0 0 520 514" className={'board' + (change ? ' drawing' : '') + (run ? ' running' : '') + (hard ? ' hard' : '')} role="group" aria-label={label}>
    <defs>
      <clipPath id={id + 'h'}><path d={SIDE} /><path d={SIDE} transform={flip} /></clipPath>
      <clipPath id={id + 'l'}><path d={LUNG} /><path d={LUNG} transform={flip} /></clipPath>
    </defs>
    <g aria-hidden="true">
      {vessels.map(({ key, route, look, tube, press }) => <g key={key} data-vessel={key} {...look}>
        <path className="edge" d={route.d} />{tube}{press && <path className="hit" d={route.d} onClick={press} />}
      </g>)}
    </g>
    {part('lungs', gills
      ? [undefined, flip].map((t, i) => <g key={i} transform={t}><path className="organ gill" d={GILL} /><path className="threads" d={GILL_THREADS} /><path className="arch" d={GILL_ARCH} /></g>)
      : <>
        <path className="catch" d={LUNG} /><path className="catch" d={LUNG} transform={flip} /><rect className="catch" x="240" y="4" width="40" height="130" />
        <path className="organ" d={LUNG} /><path className="organ" d={LUNG} transform={flip} />
        <g className="air"><path d="M260 4V46" strokeWidth="19" />
          {[undefined, flip].map((t, i) => <g key={i} transform={t}>{AIRWAYS.map(([d, width]) => <path key={d} d={d} strokeWidth={width} />)}{AIR_SACS.map(([x, y]) => <circle key={x + ' ' + y} cx={x} cy={y} r="4.500" />)}</g>)}
          <path className="rings" d="M251 10H269M251 19H269M251 28H269M251 37H269" /></g>
      </>, flooded ? 'flood' : undefined)}
    {/* Outside the button, so rising water doesn't change where the lungs can be tapped. */}
    <g className="over" data-state={flooded ? 'flood' : undefined} aria-hidden="true">
      <g clipPath={`url(#${id}l)`}><path className="flood" d="M100 70q20 -12 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V160H100Z" /></g>
      <text x="456" y="62" className="big">{gills ? 'GILLS' : 'LUNGS'}</text>
    </g>
    {half('right')}{half('left')}
    <g className="over" aria-hidden="true">
      <text x="122" y="292" className="side end">RIGHT<tspan x="122" dy="1.050em">SIDE</tspan></text>
      <text x="398" y="292" className="side start">LEFT<tspan x="398" dy="1.050em">SIDE</tspan></text>
    </g>
    {part('body', person
      ? <><path className="catch" d={PERSON} /><circle className="catch" cx="260" cy="404" r="25" /><path className="organ" d={PERSON} /><circle className="organ" cx="260" cy="404" r="25" /><path className="face" d={`M251 400V404M269 400V404${mood}`} /></>
      : <rect className="organ" x="172" y="442" width="176" height="68" rx="34" />, body)}
    <g className="over" aria-hidden="true"><text x="260" y={person ? 494 : 486} className="big ink">BODY</text></g>
    {/* Drawn again where a vessel opens into a chamber, so its blood runs into the heart instead of behind it. */}
    <g className="over" aria-hidden="true">
      <g clipPath={`url(#${id}h)`}>{vessels.map(({ key, look, tube }) => <g key={key} {...look}>{tube}</g>)}</g>
      {vessels.map(({ key, route: { arrow: [x, y, turn] }, look, press }) => <g key={key} data-arrow={key} {...look}>
        <path className="arrow" d="M-9 -11L11 0L-9 11Z" transform={`translate(${x} ${y}) rotate(${turn})`} />
        {press && <circle className="hit" cx={x} cy={y} r="17" onClick={press} />}
      </g>)}
      {change && !drawing && from === null && !drag && PARTS.map(p => <circle key={p} className="begin" cx={CENTER[p][0]} cy={CENTER[p][1]} r="9" />)}
      {drag && <path className="reach" d={`M${CENTER[drag.from].join(' ')}L${drag.x} ${drag.y}`} />}
    </g>
    {Object.entries(labels).map(([key, name]) => {
      const [x, y] = ROUTES[key].arrow, left = x < 260, at = x + (left ? -19 : 19), [a, b] = name!.split(' ')
      return <text key={key} className={'name ' + (left ? 'end' : 'start')} x={at} y={y - 3}>{a}{b && <tspan x={at} dy="18">{b}</tspan>}</text>
    })}
  </svg>
}

export function Silhouette({ of }: { of: OwnerId }) {
  const art = ART[of]
  if (!art) return null
  const bust = of === 'you' || of === 'mirror' || of === 'galen'
  return <svg className={'silhouette of-' + of} viewBox={art.box} aria-hidden="true" preserveAspectRatio={bust ? 'xMidYMax meet' : 'xMidYMid meet'}>
    <g transform={art.move}><path d={art.d} /></g>
    {art.limbs?.map(([d, width]) => <path key={d} className="limb" d={d} strokeWidth={width} />)}
    {art.cuts?.map(([d, width]) => <path key={d} className="cut" d={d} strokeWidth={width} />)}
  </svg>
}

/** A drawing with undo, plus the same thing as a list for people who would rather not use the picture. */
export function useDrawing(start: Drawing, onChange?: (d: Drawing) => void) {
  const [past, setPast] = useState<Drawing[]>([]), [drawing, setDrawing] = useState(start), [said, say] = useState('')
  const put = (d: Drawing) => { setDrawing(d); onChange?.(d) }
  const change = (d: Drawing) => {
    if (d === drawing) return
    const added = vesselsOf(d & ~drawing), gone = vesselsOf(drawing & ~d)
    say(added.length === 1 && !gone.length ? 'Added a vessel from ' + trip(added[0]) : gone.length === 1 && !added.length ? 'Removed the vessel from ' + trip(gone[0]) : d ? 'Drawing changed' : 'Board cleared')
    setPast([...past, drawing]); put(d)
  }
  const undo = () => { if (past.length) { put(past[past.length - 1]); setPast(past.slice(0, -1)); say('Undone') } }
  return { drawing, change, undo, canUndo: past.length > 0, said, reset: (d: Drawing) => { setPast([]); put(d) } }
}

export function VesselList({ pen }: { pen: ReturnType<typeof useDrawing> }) {
  const [from, setFrom] = useState<Part>('right'), [to, setTo] = useState<Part>('lungs')
  const list = vesselsOf(pen.drawing)
  const options = (skip?: Part) => PARTS.filter(p => p !== skip).map(p => <option key={p} value={p}>{PART_NAMES[p]}</option>)
  return <div className="vessel-list">
    {list.length > 0 && <ul aria-label="Your vessels">{list.map(v => <li key={keyOf(v)}>
      <span>{PART_NAMES[v.from]} <span aria-hidden="true">→</span><span className="sr"> to </span> {PART_NAMES[v.to]}</span>
      <button type="button" className="icon-button small" aria-label={'Remove the vessel from ' + trip(v)} onClick={() => pen.change(pen.drawing & ~bit(v.from, v.to))}><Icon name="close" size={15} /></button>
    </li>)}</ul>}
    <div className="row">
      <button type="button" className="quiet" disabled={!pen.canUndo} onClick={pen.undo}><Icon name="undo" />Undo</button>
      <button type="button" className="quiet" disabled={!pen.drawing} onClick={() => pen.change(0)}>Clear</button>
      <details className="menus"><summary>Use menus instead</summary>
        <div className="row">
          <label>From<select value={from} onChange={e => { const p = e.target.value as Part; setFrom(p); if (p === to) setTo(PARTS.find(q => q !== p)!) }}>{options()}</select></label>
          <label>To<select value={to} onChange={e => setTo(e.target.value as Part)}>{options(from)}</select></label>
          <button type="button" className="secondary" onClick={() => pen.change(pen.drawing | bit(from, to))}>Add vessel</button>
        </div>
      </details>
    </div>
    <p className="sr" role="status">{pen.said}</p>
  </div>
}
