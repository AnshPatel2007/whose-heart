// Steady blood flow through one-way vessels.
// Pressure is in mmHg, flow in liters per minute, resistance in mmHg per L/min, oxygen in mL per minute.

export const PARTS = ['right', 'left', 'lungs', 'body'] as const
export type Part = typeof PARTS[number]
export type Side = 'right' | 'left'
export type Vessel = { from: Part; to: Part }

/** Every vessel a learner can draw. A drawing is a 12-bit number: bit i is on when VESSELS[i] is there. */
export const VESSELS: readonly Vessel[] = PARTS.flatMap(from => PARTS.filter(to => to !== from).map(to => ({ from, to })))
export const ALL_DRAWINGS = 2 ** VESSELS.length
export type Drawing = number

export const bit = (from: Part, to: Part) => 1 << VESSELS.findIndex(v => v.from === from && v.to === to)
export const has = (d: Drawing, from: Part, to: Part) => (d & bit(from, to)) !== 0
export const vesselsOf = (d: Drawing) => VESSELS.filter((_, i) => d >> i & 1)
export const count = (d: Drawing) => vesselsOf(d).length
/** draw('right>lungs lungs>left') */
export const draw = (text: string): Drawing =>
  text.split(' ').reduce((d, v) => { const [from, to] = v.split('>') as [Part, Part]; return d | bit(from, to) }, 0)

const other = (p: Part): Part => p === 'right' ? 'left' : p === 'left' ? 'right' : p
export const swapSides = (d: Drawing): Drawing => vesselsOf(d).reduce((m, v) => m | bit(other(v.from), other(v.to)), 0)

/** Can blood get from one part to another without passing through the parts in `avoid`? */
export function reaches(d: Drawing, from: Part, to: Part, avoid: readonly Part[] = []): boolean {
  const seen = new Set<Part>([from]), queue: Part[] = [from]
  while (queue.length) {
    const at = queue.pop()!
    for (const v of vesselsOf(d)) if (v.from === at) {
      if (v.to === to) return true
      if (!seen.has(v.to) && !avoid.includes(v.to)) { seen.add(v.to); queue.push(v.to) }
    }
  }
  return false
}
/** Only vessels on a closed loop can carry blood for more than a moment. */
export const loops = (d: Drawing): Drawing => vesselsOf(d).reduce((m, v) => reaches(d, v.to, v.from) ? m | bit(v.from, v.to) : m, 0)

export type Wall = 'thin' | 'medium' | 'thick'
export type Walls = Record<Side, Wall>
export const WALLS: readonly Wall[] = ['thin', 'medium', 'thick']
export type Load = { lungs: number; body: number; need: number }

export type Numbers = {
  push: Record<Wall, number>; tube: number; filling: number
  carries: number; full: number; canUse: number
  lungLimit: number; veinLimit: number; freshLimit: number
}
/** Rounded human values. Sources and reasons are on the About page. */
export const NUMBERS: Numbers = {
  push: { thin: 20, medium: 50, thick: 95 }, // pressure each side of the heart adds
  tube: .15,       // resistance of each vessel, and of each side of the heart
  filling: 5,      // lowest pressure where blood enters the heart
  carries: 200,    // mL of oxygen in a liter of completely full blood
  full: .98,       // how full blood is when it leaves the lungs
  canUse: .8,      // share of the arriving oxygen the body can take
  lungLimit: 35,   // above this, fluid leaks into the lungs
  veinLimit: 15,   // above this, blood backs up behind the heart
  freshLimit: .85  // below this, arriving blood is too stale
}
export const REST: Load = { lungs: 1.5, body: 18, need: 250 }
export const STAIRS: Load = { lungs: .9, body: 5, need: 2200 }
/** The same heart in a cold-blooded animal, which uses about 1/24 of the oxygen. */
export const COLD: Load = { ...REST, need: REST.need / 24 }
/** An animal whose blood doesn't deliver its oxygen. */
export const NO_NEED: Load = { ...REST, need: 0 }

export type Problem = 'still' | 'lungs-flood' | 'veins-back-up' | 'stale' | 'too-little'
export type Run = {
  vessels: number[]             // flow in each vessel, in VESSELS order
  flow: Record<Part, number>    // flow through each part
  fresh: Record<Part, number>   // share of the blood leaving a part that has been to the lungs since it last fed the body
  arriving: number              // how full of oxygen the blood is when it reaches the body
  oxygen: number                // most oxygen the body can take from it
  lungPressure: number
  veinPressure: number
  problems: Problem[]
  works: boolean
}

const byPart = <T,>(f: (p: Part, i: number) => T) => Object.fromEntries(PARTS.map((p, i) => [p, f(p, i)])) as Record<Part, T>
const FROM = VESSELS.map(v => PARTS.indexOf(v.from)), TO = VESSELS.map(v => PARTS.indexOf(v.to))
const LUNGS = 2, BODY = 3, CLOSED = 1e-7, MOVING = 1e-3

/** Pressures at the entrance (2p) and exit (2p + 1) of every part, once each one-way valve has settled open or shut. */
function settle(ids: number[], push: number[], load: Load, tube: number) {
  const resist = [tube, tube, load.lungs, load.body]
  const flow = new Array<number>(VESSELS.length).fill(0), P = new Float64Array(8)
  let open = ids.map(() => true)
  for (let round = 0; round < 80; round++) {
    const A = Array.from({ length: 8 }, (_, i) => { const row = new Float64Array(9); row[i] = CLOSED; return row })
    const join = (a: number, b: number, g: number, source = 0) => {
      A[a][a] += g; A[b][b] += g; A[a][b] -= g; A[b][a] -= g; A[a][8] -= g * source; A[b][8] += g * source
    }
    resist.forEach((r, p) => join(2 * p, 2 * p + 1, 1 / r, push[p]))
    ids.forEach((v, k) => join(2 * FROM[v] + 1, 2 * TO[v], (open[k] ? 1 : CLOSED) / tube))
    for (let i = 0; i < 8; i++) { // solve by elimination
      let top = i
      for (let k = i + 1; k < 8; k++) if (Math.abs(A[k][i]) > Math.abs(A[top][i])) top = k
      ;[A[i], A[top]] = [A[top], A[i]]
      for (let k = i + 1; k < 8; k++) { const c = A[k][i] / A[i][i]; if (c) for (let j = i; j < 9; j++) A[k][j] -= c * A[i][j] }
    }
    for (let i = 7; i >= 0; i--) { let v = A[i][8]; for (let j = i + 1; j < 8; j++) v -= A[i][j] * P[j]; P[i] = v / A[i][i] }
    const drop = ids.map(v => P[2 * FROM[v] + 1] - P[2 * TO[v]])
    const next = drop.map((d, k) => open[k] ? d > -1e-7 : d > 1e-5)
    const change = next.findIndex((o, k) => o !== open[k])
    if (change < 0) { ids.forEach((v, k) => { flow[v] = open[k] ? Math.max(0, drop[k] / tube) : 0 }); return { P, flow } }
    // Move every valve at once. If that ever circles, move them one at a time.
    open = round < 30 ? next : open.map((o, k) => k === change ? !o : o)
  }
  throw new Error('The valves did not settle')
}

/** How fresh the blood leaving each part is, when the lungs and the body send out blood of known freshness. */
function mix(flow: number[], through: number[], lungs: number, body: number): number[] {
  const from = (part: number, source: number) => {
    const v = flow.findIndex((_, i) => FROM[i] === source && TO[i] === part)
    return through[part] > MOVING ? flow[v] / through[part] : 0
  }
  // Each side of the heart mixes what it gets from the lungs, the body and the other side.
  const [right, left] = [0, 1].map(p => from(p, LUNGS) * lungs + from(p, BODY) * body)
  const [toRight, toLeft] = [from(0, 1), from(1, 0)], closed = 1 - toRight * toLeft
  const r = closed > 1e-12 ? (right + toRight * left) / closed : 0
  const out = [r, left + toLeft * r, lungs, body]
  return out.map((x, p) => through[p] > MOVING ? x : 0)
}
const arrivingAt = (part: number, flow: number[], through: number[], out: number[]) =>
  through[part] > MOVING ? flow.reduce((sum, f, v) => TO[v] === part ? sum + f * out[FROM[v]] : sum, 0) / through[part] : 0

export function run(d: Drawing, walls: Walls, load: Load, n: Numbers = NUMBERS): Run {
  const ring = loops(d), ids = VESSELS.flatMap((_, i) => ring >> i & 1 ? [i] : [])
  const { P, flow } = ids.length ? settle(ids, [n.push[walls.right], n.push[walls.left], 0, 0], load, n.tube) : { P: new Float64Array(8), flow: VESSELS.map(() => 0) }
  const through = PARTS.map((_, p) => flow.reduce((sum, f, v) => TO[v] === p ? sum + f : sum, 0))

  // Pressure is measured from the pump entrance with the lowest pressure that shares moving blood with this part.
  const moving = flow.reduce((d, f, v) => f > MOVING ? d | 1 << v : d, 0)
  const pressure = (part: number, node: number) => {
    if (through[part] < MOVING) return 0
    const linked = PARTS.map((p, i) => i === part || reaches(moving, PARTS[part], p))
    const entrances = [0, 1].filter(p => linked[p] && through[p] > MOVING).map(p => P[2 * p])
    return P[node] - Math.min(...entrances) + n.filling
  }
  const lungPressure = pressure(LUNGS, 2 * LUNGS), veinPressure = pressure(BODY, 2 * BODY + 1)

  const fresh = mix(flow, through, 1, 0)
  // Oxygen reaching the body is a part that comes straight from the lungs, plus a share of what the body sent out last time.
  const reaching = (lungs: number, body: number) => arrivingAt(BODY, flow, through, mix(flow, through, lungs, body))
  const direct = reaching(n.full, 0), share = reaching(0, 1), used = load.need / (through[BODY] * n.carries)
  const left = share < 1 - 1e-9 ? Math.max(0, (direct - used) / (1 - share)) : 0
  const arriving = through[BODY] > MOVING ? direct + share * left : 0, oxygen = through[BODY] * n.carries * arriving * n.canUse

  const problems: Problem[] = []
  if (through[BODY] < MOVING) problems.push('still')
  else {
    if (lungPressure > n.lungLimit) problems.push('lungs-flood')
    if (veinPressure > n.veinLimit) problems.push('veins-back-up')
    if (load.need && arriving < n.freshLimit) problems.push('stale')
    if (oxygen < load.need) problems.push('too-little')
  }
  return {
    vessels: flow, flow: byPart((_, i) => through[i]), fresh: byPart((_, i) => fresh[i]),
    arriving, oxygen, lungPressure, veinPressure, problems, works: !problems.length
  }
}

const pairs: Walls[] = WALLS.flatMap(right => WALLS.map(left => ({ right, left })))
const effort = (w: Walls) => NUMBERS.push[w.right] + NUMBERS.push[w.left]

/** The gentlest walls that keep a resting person going or, failing that, the gentlest that move enough blood. */
export function inPerson(d: Drawing): { walls: Walls; run: Run } {
  const tries = [...pairs].sort((a, b) => effort(a) - effort(b)).map(walls => ({ walls, run: run(d, walls, REST) }))
  const enough = REST.need / (NUMBERS.carries * NUMBERS.full * NUMBERS.canUse)
  const middle = tries.find(t => t.walls.right === 'medium' && t.walls.left === 'medium')!
  return tries.find(t => t.run.works) ?? tries.find(t => t.run.flow.body >= enough) ?? middle // nothing moves, whatever the walls
}

export type Climb = { steps: number; resting: boolean; run: Run }
export const TOP = 10
/** How far up the stairs this heart gets a person. Zero means it can't keep them going at rest. */
export function climb(d: Drawing, walls: Walls): Climb {
  const rest = run(d, walls, REST)
  if (!rest.works) return { steps: 0, resting: true, run: rest }
  const r = run(d, walls, STAIRS)
  if (r.works) return { steps: TOP, resting: false, run: r }
  const n = NUMBERS
  const share = Math.min(1, n.lungLimit / r.lungPressure, n.veinLimit / r.veinPressure, r.arriving / n.freshLimit, r.oxygen / STAIRS.need)
  return { steps: Math.min(TOP - 1, Math.max(1, Math.floor(share * TOP))), resting: false, run: r }
}
/** The walls grow to fit the work each side does. */
export const canClimb = (d: Drawing) => pairs.find(walls => climb(d, walls).steps === TOP) ?? null
