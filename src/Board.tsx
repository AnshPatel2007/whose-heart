import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from 'react'
import { PARTS, VESSELS, bit, vesselsOf, type Drawing, type Part, type Run, type Vessel, type Walls } from './circulation.ts'
import { PART_NAMES, trip, vesselNames, type OwnerId } from './owners.ts'
import { AIRWAYS, AIR_SACS, ART, GILL, GILL_ARCH, GILL_THREADS, HEART, LUNG, TINY_VESSELS, TISSUE, WALL, pump } from './art.ts'
import { Icon } from './ui.tsx'

export const keyOf = (v: Vessel) => v.from + '>' + v.to

/** Only 12 vessels are possible, so each has its own route and none of them ever cross. Blood arrives in a top chamber and leaves from a pump. */
type Route = { d: string; arrow: [x: number, y: number, turn: number] }
const ROUTES: Record<string, Route> = {
  'right>lungs': { d: 'M239.5 264V112', arrow: [239.5, 170, -90] },
  'left>lungs': { d: 'M280.5 264V112', arrow: [280.5, 170, -90] },
  'lungs>right': { d: 'M174 112V232', arrow: [174, 170, 90] },
  'lungs>left': { d: 'M346 112V232', arrow: [346, 170, 90] },
  'right>body': { d: 'M217 302V486', arrow: [217, 412, 90] },
  'left>body': { d: 'M303 302V486', arrow: [303, 412, 90] },
  'body>right': { d: 'M206 482H170Q147 482 147 459V230', arrow: [147, 386, -90] },
  'body>left': { d: 'M314 482H350Q373 482 373 459V230', arrow: [373, 386, -90] },
  'right>left': { d: 'M212 290H308', arrow: [262, 290, 0] },
  'left>right': { d: 'M300 320H220', arrow: [258, 320, 180] },
  'lungs>body': { d: 'M376 88H462Q486 88 486 112V486Q486 510 462 510H326', arrow: [486, 300, 90] },
  'body>lungs': { d: 'M194 510H58Q34 510 34 486V112Q34 88 58 88H144', arrow: [34, 300, -90] }
}
const CENTER: Record<Part, [number, number]> = { lungs: [260, 62], right: [212, 306], left: [312, 306], body: [218, 509] }

const flip = 'translate(520 0) scale(-1 1)'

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
  person?: boolean                                           // the body is a person
  baby?: boolean                                             // the body is a newborn
  names?: boolean                                            // show the medical names
  gills?: boolean                                            // the owner breathes with gills
  change?: (d: Drawing) => void                              // present when the learner may draw
  pick?: { chosen: string[]; toggle: (key: string) => void } // present when the learner may choose vessels
  waiting?: (from: Part | null) => void
}

export function Board({ drawing, label, run, walls, hard, person, baby, names, gills, change, pick, waiting }: Props) {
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
  const center = (p: Part) => p === 'body' && !person && !baby ? [218, 494] : CENTER[p] // the plain body sits higher than a person's shirt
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
    const shape = HEART[side], x = shape.valve, hollow = pump(shape, WALL[walls?.[side] ?? 'medium'])
    return part(side, <g data-blood={bloodAt(run, side)}>
      <path className="catch" d={shape.outline} /><path className="muscle" d={shape.outline} />
      <path className="blood" d={shape.top} />
      {/* The same shape twice: browsers that can animate it use the style, and the rest use the attribute. */}
      <path className="blood pump" d={hollow} style={{ d: `path("${hollow}")` } as CSSProperties} />
      <path className="blood gap" d={`M${x - 9} 256H${x + 9}V286H${x - 9}Z`} />
      <path className="valve" d={`M${x - 11} 266C${x - 9} 276 ${x - 5} 280 ${x - 3} 289M${x + 11} 266C${x + 9} 276 ${x + 5} 280 ${x + 3} 289`} />
      <path className="rim" d={shape.outline} />
    </g>, run ? 'beating' : undefined)
  }
  const labels = names ? vesselNames(drawing) : {}
  const mood: Mood = !run ? 'calm' : run.works ? 'well' : 'unwell'
  const vessels = vesselsOf(drawing).map(v => {
    const key = keyOf(v), blood = bloodIn(run, v), route = ROUTES[key]
    const look = { className: 'vessel', 'data-blood': blood, 'data-chosen': pick?.chosen.includes(key) || undefined, 'data-swollen': (backed && v.from === 'body') || undefined, style: { '--pace': pace(run?.vessels[VESSELS.indexOf(v)] ?? 1) } as CSSProperties }
    const tube = <><path className="tube" d={route.d} />{blood === 'mixed' && <path className="swirl" d={route.d} />}{run && blood !== 'still' && <path className="cells" d={route.d} />}</>
    const press = change ? () => change(drawing & ~bit(v.from, v.to)) : pick ? () => pick.toggle(key) : undefined
    return { key, route, look, tube, press }
  })

  return <svg ref={svg} viewBox="0 0 520 532" className={'board' + (change ? ' drawing' : '') + (run ? ' running' : '') + (hard ? ' hard' : '')} role="group" aria-label={label}>
    <defs>
      {/* A hair larger than the heart, so no line shows where a vessel crosses its edge. A running heart swells by 3% with each beat, so it gets more room. */}
      <clipPath id={id + 'h'}>{[HEART.right, HEART.left].map(s => <path key={s.valve} d={s.outline} transform={run ? 'translate(-11.7 -12.6) scale(1.045)' : 'translate(-3.9 -4.3) scale(1.015)'} />)}{run && <rect x="250" y="200" width="20" height="150" />}</clipPath>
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
      <text x="116" y="232" className="side end">RIGHT<tspan x="116" dy="1.050em">SIDE</tspan></text>
      <text x="406" y="232" className="side start">LEFT<tspan x="406" dy="1.050em">SIDE</tspan></text>
    </g>
    {part('body', person ? <Person mood={mood} /> : baby ? <Baby mood={mood} />
      : <><path className="organ" d={TISSUE} />{[undefined, flip].map((t, i) => <path key={i} className="tiny" d={TINY_VESSELS} transform={t} />)}</>, body)}
    <g className="over" aria-hidden="true"><text x="260" y={person ? 516 : baby ? 512 : 501} className={'ink ' + (person || baby ? 'worn' : 'big')}>BODY</text></g>
    {/* Drawn again where a vessel opens into a chamber, so its blood runs into the heart instead of behind it. */}
    <g className="over" aria-hidden="true">
      <g clipPath={`url(#${id}h)`}>{vessels.map(({ key, look, tube }) => <g key={key} {...look}>{tube}</g>)}</g>
      {vessels.map(({ key, route: { arrow: [x, y, turn] }, look, press }) => <g key={key} data-arrow={key} {...look}>
        <path className="arrow" d="M-9 -11L11 0L-9 11Z" transform={`translate(${x} ${y}) rotate(${turn})`} />
        {press && <circle className="hit" cx={x} cy={y} r="17" onClick={press} />}
      </g>)}
      {change && !drawing && from === null && !drag && PARTS.map(p => <circle key={p} className="begin" cx={center(p)[0]} cy={center(p)[1]} r="9" />)}
      {drag && <path className="reach" d={`M${center(drag.from).join(' ')}L${drag.x} ${drag.y}`} />}
    </g>
    {Object.entries(labels).map(([key, name]) => {
      const [x, y] = ROUTES[key].arrow, left = x < 260, at = x + (left ? -19 : 19), [a, b] = name!.split(' ')
      return <text key={key} className={'name ' + (left ? 'end' : 'start')} x={at} y={y - 3}>{a}{b && <tspan x={at} dy="18">{b}</tspan>}</text>
    })}
  </svg>
}

/* ---------- the two people on the board, drawn by hand ---------- */

type Mood = 'calm' | 'well' | 'unwell'
const PEOPLE = 'translate(0 14)'
function Person({ mood }: { mood: Mood }) {
  return <g transform={PEOPLE}>
    <path className="catch" d="M230 413C224 387 236 373 260 372C284 373 296 387 290 413L281 449C294 453 312 456 324 463C339 472 343 490 344 514H176C177 490 181 472 196 463C208 456 226 453 239 449Z" />
    <g transform="translate(0 7)"><path className="hair" d="M230 408C225 383 237 367 260 366C283 367 295 383 290 408C289 415 285 417 283 411H237C235 417 231 415 230 408Z" />
    </g>
    <path className="skin" d="M249 422V441C249 447 244 449 238 451L260 470L282 451C276 449 271 447 271 441V422Z" /><path className="skin dim" d="M249 435C254 443 266 443 271 435V442C266 449 254 449 249 442Z" />
    <path className="organ cloth" d="M239 449C226 453 208 456 196 463C181 472 177 490 176 514H344C343 490 339 472 324 463C312 456 294 453 281 449C278 459 270 465 260 465C250 465 242 459 239 449Z" />
    <path className="seam" d="M239 449C242 460 250 466 260 466C270 466 278 460 281 449M201 514C199 502 200 493 204 485M319 514C321 502 320 493 316 485" />
    <g transform="translate(0 7)"><ellipse className="skin dim" cx="235" cy="405" rx="4.500" ry="6.500" /><ellipse className="skin dim" cx="285" cy="405" rx="4.500" ry="6.500" />
    <path className="skin" d="M236 398C236 381 246 374 260 374C274 374 284 381 284 398C284 414 277 425 268 429.500C263 432 257 432 252 429.500C243 425 236 414 236 398Z" />
    <path className="hair" d="M234 401C231 386 240 373 257 372C274 371 288 381 286 401C284 396 282 391 277 387C269 391 257 391 249 385C243 389 237 393 234 401Z" />
    <Face mood={mood} /></g>
  </g>
}
function Baby({ mood }: { mood: Mood }) {
  return <g transform={PEOPLE}>
    <path className="organ cloth" d="M196 512C190 472 212 446 260 446C308 446 330 472 324 512Z" />
    <path className="seam" d="M205 474C232 480 262 470 286 451M315 474C303 466 294 459 286 451" />
    <ellipse className="skin dim" cx="231" cy="424" rx="4.500" ry="6" /><ellipse className="skin dim" cx="289" cy="424" rx="4.500" ry="6" />
    <path className="skin" d="M260 387C279 387 290 400 290 418C290 438 278 451 260 451C242 451 230 438 230 418C230 400 241 387 260 387Z" />
    <path className="curl" d="M258 389C256 379 268 375 270 382C271 387 264 388 263 384" />
    <g transform="translate(0 19)"><Face mood={mood} asleep /></g>
  </g>
}
function Face({ mood, asleep }: { mood: Mood; asleep?: boolean }) {
  const shut = asleep || mood === 'unwell'
  return <g className="face">
    {mood === 'well' && <><circle className="cheek" cx="245.500" cy="412" r="4.600" /><circle className="cheek" cx="274.500" cy="412" r="4.600" /></>}
    {shut ? <path d={mood === 'unwell' ? 'M246.500 403Q251 406.500 255.500 403M264.500 403Q269 406.500 273.500 403' : 'M246.500 402Q251 406 255.500 402M264.500 402Q269 406 273.500 402'} />
      : <><ellipse className="eye" cx="251" cy="403" rx="2.700" ry="3.500" /><ellipse className="eye" cx="269" cy="403" rx="2.700" ry="3.500" /><circle className="glint" cx="252" cy="401.700" r=".9" /><circle className="glint" cx="270" cy="401.700" r=".9" /></>}
    {(!asleep || mood === 'unwell') && <path className="brow" d={mood === 'unwell' ? 'M245 397.500Q249 393.500 254 392.500M275 397.500Q271 393.500 266 392.500' : mood === 'well' ? 'M245.500 395Q250 391.500 255 393.500M274.500 395Q270 391.500 265 393.500' : 'M245.500 396Q250 393.500 255 395M274.500 396Q270 393.500 265 395'} />}
    <path className="nose" d="M260.500 405.500Q263 410 259 411" />
    {mood === 'well' && !asleep ? <><path className="grin" d="M251.500 416Q260 419.500 268.500 416Q267 425 260 425Q253 425 251.500 416Z" /><path className="teeth" d="M253.500 417.200Q260 419.800 266.500 417.200L265.700 419Q260 421 254.300 419Z" /></>
      : <path d={mood === 'unwell' ? 'M253.500 422.500Q260 417 266.500 422.500' : mood === 'well' ? 'M253 417Q260 423 267 417' : 'M254 418.500Q260 422 266 418.500'} />}
  </g>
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
