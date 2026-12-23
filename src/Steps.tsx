import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { COLD, NO_NEED, NUMBERS, REST, STAIRS, TOP, VESSELS, canClimb, climb, count, inPerson, run, vesselsOf, type Climb, type Drawing, type Load, type Part, type Problem, type Run, type Walls } from './circulation.ts'
import { EXAMPLE, MIRROR, PART_NAMES, PROBLEMS, YOU, cardFor, identify, isAlmost, isHuman, nudge, swapEnds, unlocks, type Match, type OwnerId } from './owners.ts'
import { SOURCES, type SourceId } from './sources.ts'
import { Board, Silhouette, VesselList, keyOf, useDrawing } from './Board.tsx'
import { Choice, CopyButton, Icon, Modal, download, useCalm } from './ui.tsx'
import { laterVisit, toCode, visitOf, type Progress } from './session.ts'

export const SITE = 'https://anshpatel2007.github.io/whose-heart/'
type Set = (change: Partial<Progress>) => void
type Meet = (...owners: OwnerId[]) => void
const THIN: Walls = { right: 'thin', left: 'thin' }, FIT: Walls = { right: 'thin', left: 'thick' }

/* ---------- shared pieces ---------- */

export function Split({ head, board, art, hint, children }: { head: ReactNode; board: ReactNode; art?: OwnerId; hint?: ReactNode; children: ReactNode }) {
  return <main className="split">
    <section className="pane night"><div className="pane-head">{head}</div>
      <div className="stage">{art && <Silhouette key={art} of={art} />}{board}</div>
      {hint && <div className="hint">{hint}</div>}
    </section>
    <section className="panel"><div className="panel-body">{children}</div></section>
  </main>
}
/** How wide each name is when it's set in the largest type, in ems. Lets every name fill its line without overflowing. */
const WIDTH: Record<string, number> = { You: 1.55, 'Mirror you': 4.85, 'Almost you': 4.95, Trout: 2.45, Crab: 2.05, Frog: 2, Grasshopper: 5.6, Newborn: 4.1, 'You, before birth': 7.5, Galen: 2.5, Jellyfish: 3.9, Nobody: 3.15 }
let arrived = false
/** Moves focus to the heading when the screen changes, so keyboard and screen reader users aren't left behind. A quiet title doesn't. */
export function Title({ children, name, sub, quiet }: { children: ReactNode; name?: boolean; sub?: ReactNode; quiet?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null), text = String(children)
  useEffect(() => { if (quiet) return; if (arrived) ref.current?.focus({ preventScroll: true }); arrived = true; scrollTo(0, 0) }, [text])
  return <><h1 key={text} ref={ref} tabIndex={-1} className={name ? 'owner-name' : undefined} style={name ? { '--wide': WIDTH[text] ?? 5 } as CSSProperties : undefined}>{children}</h1>{sub && <p className="sub">{sub}</p>}</>
}
export function From({ sources }: { sources: readonly SourceId[] }) {
  const names = [...new Map(sources.map(s => [SOURCES[s].short, s]))]
  return <p className="from">Source{names.length > 1 ? 's' : ''}: {names.map(([short, id], i) => <span key={id}>{i > 0 && ', '}<a href={SOURCES[id].url} target="_blank" rel="noreferrer">{short}</a></span>)}</p>
}
/** The one thing to press next. On phones it stays at the bottom of the screen, within reach of a thumb. */
export const Go = ({ children }: { children: ReactNode }) => <div className="go">{children}</div>
export const Legend = ({ gills }: { gills?: boolean }) => <p className="legend"><span><i className="fresh" />Fresh from the {gills ? 'gills' : 'lungs'}</span><span><i className="used" />Back from the body</span></p>

export function Readings({ run: r, need }: { run: Run; need: number }) {
  if (r.problems.includes('still')) return null
  const rows: [string, number, boolean, string, string][] = [
    ['Push on the lungs', r.lungPressure / NUMBERS.lungLimit, r.lungPressure <= NUMBERS.lungLimit, 'Safe', 'Too strong'],
    ['Pressure in the veins', r.veinPressure / NUMBERS.veinLimit, r.veinPressure <= NUMBERS.veinLimit, 'Safe', 'Too high'],
    ['Oxygen for the body', r.oxygen / need, r.oxygen >= need, 'Enough', 'Too little']
  ]
  return <dl className="readings">{rows.map(([name, share, ok, good, bad]) => <div key={name} data-ok={ok}>
    <dt>{name}</dt><dd><span className="track" aria-hidden="true"><i style={{ width: Math.min(100, share * 50) + '%' }} /></span><b>{ok ? good : bad}</b></dd>
  </div>)}</dl>
}
export function explain(problem: Problem, d: Drawing) {
  if (problem === 'still' && identify(d).owner === 'jellyfish') return { title: 'Nothing moves', text: 'Without a heart, nothing pushes the blood along.' }
  if (problem === 'still' && !vesselsOf(d).some(v => v.to === 'body')) return { title: 'Nothing reaches the body', text: 'Blood keeps moving, but the body never gets any.' }
  return PROBLEMS[problem]
}
function problemText(r: Run, d: Drawing) {
  const [first, ...rest] = r.problems.map(x => explain(x, d))
  return { title: first.title, text: first.text + (rest.length ? ' Also: ' + rest.map(x => x.title[0].toLowerCase() + x.title.slice(1)).join(', ') + '.' : '') }
}

/** Galen's idea has to run the way he pictured it: blood flows out and gets used up. No real circuit does this. */
function asGalenSawIt(d: Drawing): Run {
  const fresh: Record<Part, number> = { right: 0, left: 0, lungs: 1, body: 0 }, all = { right: 3, left: 3, lungs: 3, body: 3 }
  for (let i = 0; i < 6; i++) for (const side of ['right', 'left'] as const) { const from = vesselsOf(d).filter(v => v.to === side); fresh[side] = from.length ? from.reduce((sum, v) => sum + fresh[v.from], 0) / from.length : 0 }
  return { vessels: VESSELS.map((_, i) => d >> i & 1 ? 3 : 0), flow: all, fresh, arriving: 1, oxygen: 250, lungPressure: 0, veinPressure: 0, problems: [], works: true }
}
export const hasGills = (owner: OwnerId) => owner === 'trout' || owner === 'crab'
/** How each owner's own body treats this heart. */
export function atHome(owner: OwnerId, d: Drawing): { run: Run; walls: Walls } {
  if (owner === 'galen') return { run: asGalenSawIt(d), walls: THIN }
  const cold: Partial<Record<OwnerId, Load>> = { trout: COLD, crab: COLD, frog: COLD, grasshopper: NO_NEED }, load = cold[owner]
  if (load) return { run: run(d, THIN, load), walls: THIN }
  if (owner === 'newborn') {
    const walls: Walls = vesselsOf(d).some(v => v.from === 'right' && v.to === 'body') ? { right: 'thick', left: 'thin' } : FIT
    return { run: run(d, walls, REST), walls }
  }
  const walls = canClimb(d)
  return walls ? { run: run(d, walls, REST), walls } : inPerson(d)
}
export const askHint = (from: Part | null, drawing: Drawing) => from ? <>Blood leaves the {PART_NAMES[from]}. <b>Tap where it goes.</b></>
  : drawing ? 'Tap a vessel to remove it.' : 'Drag from one part to another, or tap one and then the other.'

/* ---------- 1. draw ---------- */

export function DrawStep({ p, set, meet }: { p: Progress; set: Set; meet: Meet }) {
  const pen = useDrawing(p.board, board => set({ board })), [from, setFrom] = useState<Part | null>(null)
  const go = () => { set({ first: pen.drawing, board: pen.drawing, stage: 'meet' }); meet(unlocks(pen.drawing)) }
  return <Split head={<Title sub="Connect the parts from memory.">How does your blood travel?</Title>}
    board={<Board label="Drawing board. Choose a part, then choose where its blood goes." drawing={pen.drawing} change={pen.change} person waiting={setFrom} />}
    hint={askHint(from, pen.drawing)}>
    <h2>Draw a heart. Find out whose it is.</h2>
    <p>Show where blood goes, and in which direction. Leave out any part you don’t think it needs. The drawing faces you, so its right side is on your left.</p>
    <VesselList pen={pen} />
    <Go><button type="button" className="primary" disabled={!pen.drawing} onClick={go}><Icon name="play" />Start the heart</button></Go>
    <p className="small">About 8 minutes. No grade and no sign-up. A guess is fine.</p>
  </Split>
}

/* ---------- 2. meet the owner, then put it in a person ---------- */

export function MeetStep({ p, set }: { p: Progress; set: Set }) {
  const calm = useCalm(), [phase, setPhase] = useState<'wait' | 'owner' | 'person'>(calm ? 'owner' : 'wait')
  useEffect(() => { if (phase !== 'wait') return; const t = setTimeout(() => setPhase('owner'), 2100); return () => clearTimeout(t) }, [phase])
  const d = p.first, m = identify(d), card = cardFor(m), person = ['you', 'mirror', 'before-birth', 'newborn'].includes(m.owner)
  const next = () => set({ stage: 'stairs', board: d, walls: { right: 'medium', left: 'medium' } })

  if (phase !== 'person') {
    const home = atHome(m.owner, d), known = phase === 'owner'
    return <Split art={known ? m.owner : undefined} head={known ? <Title name>{card.name}</Title> : <Title>Whose heart is this?</Title>}
      board={<Board label={known ? 'Your drawing, running. ' + card.says : 'Your drawing, running'} drawing={d} run={home.run} walls={home.walls} gills={known && hasGills(m.owner)} />} hint={<Legend gills={known && hasGills(m.owner)} />}>
      {!known ? <><h2>Follow the blood</h2><p>Watch what it picks up, and where it goes next.</p></> : <>
        <OwnerText match={m} drawing={d} run={home.run} />
        {person ? <><p className="ask">{card.ask}</p><Go><button type="button" className="primary" onClick={next}>Take it up the stairs<Icon name="next" /></button></Go></>
          : <Go><button type="button" className="primary" onClick={() => setPhase('person')}>Now put it in a person<Icon name="next" /></button></Go>}</>}
    </Split>
  }
  const { run: r, walls } = inPerson(d), wrong = r.works ? null : problemText(r, d)
  return <Split head={<Title>Now it’s in a person, sitting still.</Title>}
    board={<Board label="Your drawing, running in a resting person" drawing={d} run={r} walls={walls} person />} hint={<Legend />}>
    <h2>{wrong?.title ?? 'At rest, it works'}</h2>
    <p>{wrong?.text ?? (m.owner === 'crab' ? 'People who have had a Fontan operation live with this path. Hard exercise is the difficult part.' : 'Someone could sit and read with this heart. Moving fast is another matter.')}</p>
    {r.works && m.owner === 'crab' && <From sources={['fontan', 'fontanExercise']} />}
    <Readings run={r} need={REST.need} />
    <p className="ask">{card.ask}</p>
    <Go><button type="button" className="primary" onClick={next}>Rebuild it<Icon name="next" /></button></Go>
  </Split>
}
/** What a drawing that only comes close does differently, so nothing on the board goes unexplained. */
function effect({ exact, owner }: Match, r: Run, d: Drawing) {
  if (exact || owner === 'nobody' || !r.problems.length) return null
  const { title, text } = problemText(r, d), words = ` In your drawing, ${title[0].toLowerCase() + title.slice(1)}. ${text}`
  return hasGills(owner) ? words.replaceAll('lungs', 'gills') : words
}
export function OwnerText({ match, drawing, run: r, brief }: { match: Match; drawing: Drawing; run: Run; brief?: boolean }) {
  const card = cardFor(match)
  return <><h2>{card.says}</h2>{!brief && card.about && <p>{card.about}</p>}
    {match.note && <p className="note">{match.note}{effect(match, r, drawing)}</p>}
    {!brief && card.sources.length > 0 && <From sources={card.sources} />}</>
}

/* ---------- 3. the stairs ---------- */

export function Stairs({ steps, moving }: { steps: number | null; moving: boolean }) {
  const w = 30, h = 9, x0 = 40, base = 118, at = steps ?? 0
  const treads = Array.from({ length: TOP }, () => `h${w}v-${h}`).join('')
  return <svg className="stairs" viewBox="0 0 380 124" role="img" aria-label={steps === null ? 'A person at the bottom of ten stairs' : `The person got up ${steps} of ${TOP} stairs`}>
    <path className="flight" d={`M2 ${base}h${x0 - w}${treads}h${376 - (x0 - w) - TOP * w}`} />
    <path className="flag" d="M362 28v-24l-22 8 22 8" />
    <g className="climber" data-moving={moving || undefined} data-tired={(!moving && steps !== null && steps < TOP) || undefined} data-top={(!moving && steps === TOP) || undefined}
      style={{ transform: `translate(${x0 - w / 2 - 10 + at * w}px, ${base - 2 - at * h}px)`, transitionDuration: moving ? .18 * Math.max(1, at) + 's' : '0s', transitionTimingFunction: `steps(${Math.max(1, at)}, end)` }}>
      <g><circle cx="0" cy="-34" r="6" /><path d="M0 -27V-14M0 -14L-6 -1M0 -14L7 -2M0 -24L-8 -16M0 -24L9 -20" /></g>
    </g>
  </svg>
}

export function StairsStep({ p, set, meet }: { p: Progress; set: Set; meet: Meet }) {
  const calm = useCalm(), [result, setResult] = useState<Climb | null>(null), [moving, setMoving] = useState(false), [hint, setHint] = useState(false)
  const [from, setFrom] = useState<Part | null>(null), [compared, setCompared] = useState(false), timer = useRef(0)
  const clear = () => { clearTimeout(timer.current); setResult(null); setMoving(false); setHint(false) }
  const pen = useDrawing(p.board, board => { set({ board }); clear() })
  useEffect(() => () => clearTimeout(timer.current), [])

  const go = (d: Drawing, walls: Walls) => {
    const r = climb(d, walls), quiet = calm || r.steps === 0
    clearTimeout(timer.current); setHint(false); setResult(r); setMoving(!quiet); meet(unlocks(d))
    if (!quiet) timer.current = window.setTimeout(() => setMoving(false), 180 * r.steps + 250)
    scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
  }
  const tryIt = () => { set({ stairsTries: p.stairsTries + 1 }); go(pen.drawing, p.walls) }
  const show = () => { pen.reset(YOU); set({ board: YOU, walls: FIT, shown: true }); go(YOU, FIT) }
  const settled = result && !moving, top = settled && result.steps === TOP, wrong = settled && !top ? problemText(result.run, pen.drawing) : null
  const heading = !result ? 'Get this person up the stairs, fast.' : moving ? 'Going up…' : top ? p.shown ? 'This is how a person’s heart does it.' : 'They made it to the top.' : result.resting ? 'They can’t even start.' : `${result.steps} of ${TOP} stairs.`
  const wall = (side: 'right' | 'left') => <Choice label={`Wall of the ${side} side`} options={['thin', 'medium', 'thick'] as const} value={p.walls[side]} change={v => { set({ walls: { ...p.walls, [side]: v } }); clear() }} />

  return <Split head={<div className="with-stairs"><div><Title quiet>{heading}</Title></div><Stairs steps={result ? result.steps : null} moving={moving} /></div>}
    board={<Board label="Drawing board. Change the vessels until the person can climb." drawing={pen.drawing} walls={p.walls} run={result?.run} hard={!!result && !result.resting} person change={top ? undefined : pen.change} waiting={setFrom} />}
    hint={from ? askHint(from, pen.drawing) : result ? <Legend /> : askHint(from, pen.drawing)}>
    {top ? <TopOfStairs p={p} set={set} compared={compared} setCompared={setCompared} drawing={pen.drawing} /> : <>
      <div role="status" className="outcome">
        {wrong ? <><h2>{wrong.title}</h2><p>{wrong.text}</p><span className="sr">{heading}</span></>
          : <><h2>{moving ? 'Watch the vessels' : 'Change what you like, then try it'}</h2><p>Move the vessels, change the walls, or both. A thicker wall pushes harder.</p></>}
      </div>
      {wrong && <Readings run={result!.run} need={result!.resting ? REST.need : STAIRS.need} />}
      <div className="walls">{wall('right')}{wall('left')}</div>
      {hint && <p className="ask" role="status">{nudge(pen.drawing, p.walls)}</p>}
      <Go><button type="button" className="primary" disabled={!pen.drawing || moving} onClick={tryIt}><Icon name="play" />Try the stairs</button>
        {p.stairsTries >= 2 && !hint && <button type="button" className="secondary" onClick={() => setHint(true)}><Icon name="bulb" />Hint</button>}</Go>
      <VesselList pen={pen} />
      {p.stairsTries >= 5 && <button type="button" className="link" onClick={show}>Show me how a person’s heart does it</button>}
    </>}
  </Split>
}
function TopOfStairs({ p, set, compared, setCompared, drawing }: { p: Progress; set: Set; compared: boolean; setCompared: (v: boolean) => void; drawing: Drawing }) {
  const extra = count(drawing) - 4
  if (!compared) return <>
    <h2>Why does a person need two pumps?</h2>
    <label className="field">Say it in your own words.<textarea rows={3} maxLength={600} value={p.words} onChange={e => set({ words: e.target.value })} /></label>
    <Go><button type="button" className="primary" onClick={() => setCompared(true)}>{p.words.trim() ? 'Compare with ours' : 'See our answer'}</button></Go>
    <p className="small">Your words stay on this device unless you copy them yourself.</p>
  </>
  return <>
    <h2>One trip, two pushes</h2>
    {p.words.trim() && <blockquote>{p.words.trim()}</blockquote>}
    <p>The lungs need a gentle push. The body needs a strong one. One pump can’t do both, so your heart is two pumps side by side. The thin side sends blood through the lungs, and the thick side sends it everywhere else.</p>
    {extra > 0 && <p className="note">Your drawing has {extra === 1 ? 'one vessel' : extra + ' vessels'} a person doesn’t need. {extra === 1 ? 'It isn’t' : 'They aren’t'} slowing this climb down.</p>}
    <From sources={['heart']} />
    <Go><button type="button" className="primary" onClick={() => set({ stage: 'newborn', board: EXAMPLE.newborn })}>Next: a newborn<Icon name="next" /></button></Go>
  </>
}

/* ---------- 4. the newborn ---------- */

export function NewbornStep({ p, set, meet }: { p: Progress; set: Set; meet: Meet }) {
  const [chosen, setChosen] = useState<string[]>([]), [after, setAfter] = useState<Drawing | null>(null)
  const born = EXAMPLE.newborn, vessels = vesselsOf(born)
  const toggle = (key: string) => setChosen(c => c.includes(key) ? c.filter(k => k !== key) : [...c.slice(-1), key])
  const [a, b] = chosen.map(key => vessels.find(v => keyOf(v) === key)!), next = a && b ? swapEnds(born, a, b) : null
  const swap = () => { if (next === null) return; set({ newbornTries: p.newbornTries + 1 }); setAfter(next); setChosen([]); meet('newborn', unlocks(next)) }
  const back = () => { setAfter(null); setChosen([]) }, done = () => set({ stage: 'again', board: 0 })
  const d = after ?? born, state = after === null ? atHome('newborn', born) : isHuman(after) ? atHome('you', after) : inPerson(after)

  return <Split head={<Title>{after === null ? 'Both loops are moving. Why is no oxygen reaching the body?' : isHuman(after) ? 'Oxygen is reaching the body.' : 'Oxygen gets there now, but there’s a new problem.'}</Title>}
    board={<Board label={after === null ? 'A newborn’s heart. Choose two vessels to swap.' : 'The newborn’s heart after the operation'} drawing={d} run={state.run} walls={state.walls} baby pick={after === null ? { chosen, toggle } : undefined} />}
    hint={after === null && chosen.length < 2 ? <>{chosen.length ? 'Now tap the other one.' : 'Tap two vessels to swap where they end.'}</> : <Legend />}>
    {after === null ? <>
      <h2>Plan the operation</h2>
      <p>This baby was born with the heart’s two main arteries switched. {identify(p.first).owner === 'newborn' && 'It’s the heart you drew at the start. '}Pick two vessels and swap where they end, so this child can grow up and run.</p>
      <fieldset className="picks"><legend className="sr">Choose two vessels</legend>{vessels.map(v => { const key = keyOf(v); return <label key={key}><input type="checkbox" checked={chosen.includes(key)} onChange={() => toggle(key)} /><span>{PART_NAMES[v.from]} <span aria-hidden="true">→</span><span className="sr"> to </span> {PART_NAMES[v.to]}</span></label> })}</fieldset>
      {chosen.length === 2 && next === null && <p className="note" role="status">Those two can’t swap. One part would end up feeding itself.</p>}
      <Go><button type="button" className="primary" disabled={next === null} onClick={swap}><Icon name="swap" />Swap their ends</button></Go>
      <From sources={['cdc']} />
    </> : after === YOU ? <>
      <h2>That’s the operation surgeons do</h2>
      <p>It’s called the arterial switch. It was first done successfully in 1975, and it’s usually done in the first month of life. Timing matters, because the left side loses strength when it only has to push through the lungs.</p>
      <From sources={['cdc', 'jatene', 'timing']} />
      <Go><button type="button" className="primary" onClick={done}>Last step<Icon name="next" /></button></Go>
    </> : after === MIRROR ? <>
      <h2>That works, and surgeons have used it</h2>
      <p>An older operation, the atrial switch, reroutes the blood coming back. The catch is that the right side, built for gentle work, then has to push blood to the whole body for life. Most babies now have their arteries swapped instead.</p>
      <From sources={['cdc', 'switches']} />
      <Go><button type="button" className="primary" onClick={done}>Last step<Icon name="next" /></button><button type="button" className="secondary" onClick={back}>Try the other way</button></Go>
    </> : <>
      <h2>{state.run.works ? 'Fine at rest, but not for running' : problemText(state.run, d).title}</h2>
      <p>{state.run.works ? 'Now it’s one loop, and nothing pushes the blood on after the body. When the child runs, it backs up.' : 'Now it’s one loop, and the lungs take the full push meant for the whole body.'}</p>
      <Readings run={state.run} need={REST.need} />
      <Go><button type="button" className="primary" onClick={back}><Icon name="undo" />Put it back</button></Go>
    </>}
  </Split>
}

/* ---------- 5. draw it again ---------- */

export function AgainStep({ p, set, meet }: { p: Progress; set: Set; meet: Meet }) {
  const pen = useDrawing(p.board, board => set({ board })), [from, setFrom] = useState<Part | null>(null), [seen, setSeen] = useState<Drawing | null>(null)
  if (seen === null) return <Split head={<Title sub="No peeking. Start from a blank board.">One more time, from memory.</Title>}
    board={<Board label="Drawing board. Draw how blood travels in a person." drawing={pen.drawing} change={pen.change} person waiting={setFrom} />} hint={askHint(from, pen.drawing)}>
    <h2>Draw how blood travels in a person</h2>
    <VesselList pen={pen} />
    <Go><button type="button" className="primary" disabled={!pen.drawing} onClick={() => { setSeen(pen.drawing); if (!p.again) set({ again: pen.drawing }); meet(unlocks(pen.drawing)) }}><Icon name="play" />Start the heart</button></Go>
  </Split>

  const m = identify(seen), right = isHuman(seen), home = atHome(m.owner, seen)
  return <Split art={m.owner} head={right ? <Title>This one could be yours.</Title> : <Title name>{cardFor(m).name}</Title>}
    board={<Board label={right ? 'A human heart with its vessels named' : 'Your drawing, running'} drawing={seen} run={home.run} walls={home.walls} names={right} />} hint={<Legend />}>
    {right ? <>
      <h2>Now it has its real names</h2>
      <p>Arteries carry blood away from the heart. Veins bring it back. So the arteries to your lungs carry used blood, and that’s normal.{seen === MIRROR && ' You drew the sides swapped, like someone seen in a mirror.'}</p>
      <From sources={['heart']} />
      <BeforeAfter first={p.first} now={p.again || seen} />
      <Go><button type="button" className="primary" onClick={() => set({ stage: 'done' })}>Finish<Icon name="next" /></button></Go>
    </> : <>
      <OwnerText match={m} drawing={seen} run={home.run} brief />
      <p className="ask">{cardFor(m).ask}</p>
      <Go><button type="button" className="primary" onClick={() => setSeen(null)}>Try again</button>
        <button type="button" className="secondary" onClick={() => { set({ shown: true, board: YOU }); setSeen(YOU) }}>Show me a person’s</button></Go>
    </>}
  </Split>
}
export function BeforeAfter({ first, now, labels = ['First drawing', 'From memory'] }: { first: Drawing; now: Drawing; labels?: [string, string] }) {
  return <div className="pair">{[first, now].map((d, i) => <figure key={i}><div className="mini night"><Board label={labels[i]} drawing={d} /></div><figcaption>{labels[i]}<strong>{cardFor(identify(d)).name}</strong></figcaption></figure>)}</div>
}

/* ---------- the end, and two days later ---------- */

const DREW: Record<OwnerId, string> = {
  you: 'one that works', mirror: 'one that works, but backwards', trout: 'a trout’s', crab: 'a crab’s', frog: 'a frog’s', grasshopper: 'a grasshopper’s', newborn: 'one that would need surgery',
  'before-birth': 'the one I had before I was born', galen: 'one from ancient Rome', jellyfish: 'a jellyfish’s, and they don’t even have one', nobody: 'one that no animal has'
}
const drew = (d: Drawing) => { const m = identify(d); return isAlmost(m) ? 'almost the right one' : DREW[m.owner] }
function remind() {
  const stamp = (t: Date) => t.toISOString().replace(/[-:]|\.\d+/g, ''), now = new Date(), when = new Date(now.getTime() + 2 * 864e5)
  download('draw-the-heart-again.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Whose Heart Is This//EN', 'BEGIN:VEVENT', 'UID:' + stamp(now) + '@whose-heart', 'DTSTAMP:' + stamp(now), 'DTSTART:' + stamp(when), 'DURATION:PT5M', 'SUMMARY:Draw the heart again from memory', 'DESCRIPTION:' + SITE + '#two-days', 'URL:' + SITE + '#two-days', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar')
}
export function DoneStep({ p, restart }: { p: Progress; restart: () => void }) {
  const code = toCode(visitOf(p)), [asking, ask] = useState(false)
  const message = `Whose Heart Is This? My code: ${code}` + (p.words.trim() ? `\nWhy a person needs two pumps: ${p.words.trim()}` : '')
  return <Split art="you" head={<Title sub={`You’ve met ${p.found.length} of 10 hearts.`}>One trip, two pushes.</Title>}
    board={<Board label="A human heart with its vessels named" drawing={YOU} run={run(YOU, FIT, REST)} walls={FIT} names />}>
    <h2>Find the other hearts</h2>
    <p>Each one is a riddle. Build it and it goes in your field guide.</p>
    <div className="row"><a className="primary" href="#guide">Open the field guide<Icon name="next" /></a>
      <CopyButton plain text={`I tried to draw a human heart from memory and drew ${drew(p.first)}. Whose do you get? ${SITE}`}>Dare a friend</CopyButton></div>
    <hr />
    <h2>Come back in two days</h2>
    <p>Draw it once more and see what you still remember.</p>
    <div className="row"><button type="button" className="secondary" onClick={remind}><Icon name="bell" />Add a reminder</button><a className="quiet" href="#two-days">Do it now</a></div>
    <hr />
    <h3>Here for a class or a test session?</h3>
    <div className="row"><p className="code" aria-label="Your result code">{code}</p><CopyButton text={message}>Copy my results</CopyButton></div>
    <details><summary>What’s in the code?</summary><p>Your first drawing, your drawing from memory, how many tries you took, and a random number that links your two visits. It has no name, no time and nothing about your device. Copying also adds your sentence about the two pumps, so edit it if you like.</p></details>
    <button type="button" className="link" onClick={() => ask(true)}>Start over</button>
    {asking && <Modal title="Start over?" close={() => ask(false)}><p>This clears your drawings, your field guide and your code from this device.</p>
      <div className="row"><button type="button" className="primary" onClick={restart}>Start over</button><button type="button" className="secondary" onClick={() => ask(false)}>Keep them</button></div></Modal>}
  </Split>
}

export function TwoDays({ p, meet }: { p: Progress; meet: Meet }) {
  const pen = useDrawing(0), [from, setFrom] = useState<Part | null>(null), [seen, setSeen] = useState<Drawing | null>(null)
  if (seen === null) return <Split head={<Title sub="Draw how blood travels in a person.">What do you still remember?</Title>}
    board={<Board label="Drawing board. Draw how blood travels in a person." drawing={pen.drawing} change={pen.change} person waiting={setFrom} />} hint={askHint(from, pen.drawing)}>
    <h2>Straight from memory</h2>
    <p>Don’t look anything up first. Whatever you remember is the right thing to draw.</p>
    <VesselList pen={pen} />
    <Go><button type="button" className="primary" disabled={!pen.drawing} onClick={() => { setSeen(pen.drawing); meet(unlocks(pen.drawing)) }}><Icon name="play" />Start the heart</button></Go>
  </Split>
  const m = identify(seen), right = isHuman(seen), home = atHome(m.owner, seen), code = toCode(laterVisit(p.pair, seen))
  return <Split art={m.owner} head={<Title name>{cardFor(m).name}</Title>}
    board={<Board label="Your drawing, running" drawing={seen} run={home.run} walls={home.walls} names={right} />} hint={<Legend />}>
    <OwnerText match={m} drawing={seen} run={home.run} brief />
    {!right && <><p className="ask">{cardFor(m).ask}</p><a className="secondary" href="#">Work through it again</a></>}
    {p.first > 0 ? <BeforeAfter first={p.first} now={seen} labels={['First drawing', 'Two days later']} />
      : <p className="note">This device has no first visit on it, so this code can’t be linked to one. If you can, use the device you started on.</p>}
    <h3>Your two-day code</h3>
    <div className="row"><p className="code">{code}</p><CopyButton text={`Whose Heart Is This? My two-day code: ${code}`}>Copy my results</CopyButton></div>
  </Split>
}
