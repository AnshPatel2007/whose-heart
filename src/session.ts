// Progress stays on this device. A result code holds drawings and counts, never a name or a time.
import { ALL_DRAWINGS, WALLS, type Drawing, type Walls } from './circulation.ts'
import { HEARTS, identify, isAlmost, isHuman, type HeartId, type OwnerId } from './owners.ts'

export const VERSION = 1

export type Visit = {
  version: number
  later: boolean       // true for the redraw two days later
  pair: number         // random number that links one person's two visits
  first: Drawing       // first drawing, 0 if there isn't one
  again: Drawing       // first redraw from memory, 0 if there isn’t one
  stairsTries: number  // 15 means 15 or more
  newbornTries: number // 7 means 7 or more
  shown: boolean       // asked to see how a person's heart does it
}

const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ' // no I, L, O or U
const PAIRS = 2 ** 15, CHECK = 9
const FIELDS: [keyof Visit, number][] = [['version', 3], ['later', 1], ['pair', 15], ['first', 12], ['again', 12], ['stairsTries', 4], ['newbornTries', 3], ['shown', 1]]

/** Nine check bits. Any single wrong character, or two neighbors swapped, changes them. */
function check(bits: string): string {
  const a = [...bits, ...'0'.repeat(CHECK)].map(Number), rule = [1, 0, 0, 0, 0, 1, 0, 0, 0, 1]
  for (let i = 0; i < bits.length; i++) if (a[i]) rule.forEach((r, k) => { a[i + k] ^= r })
  return a.slice(-CHECK).join('')
}

export function toCode(v: Visit): string {
  const data = FIELDS.map(([key, size]) => Math.min(Number(v[key]), 2 ** size - 1).toString(2).padStart(size, '0')).join('')
  const bits = data + check(data)
  return bits.match(/.{5}/g)!.map(five => LETTERS[parseInt(five, 2)]).join('').replace(/(.{4})(?=.)/g, '$1-')
}
export function fromCode(text: string): Visit | null {
  const code = text.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '')
  if (code.length !== 12 || [...code].some(c => !LETTERS.includes(c))) return null
  const bits = [...code].map(c => LETTERS.indexOf(c).toString(2).padStart(5, '0')).join('')
  if (check(bits.slice(0, -CHECK)) !== bits.slice(-CHECK)) return null
  let at = 0
  const v = Object.fromEntries(FIELDS.map(([key, size]) => [key, parseInt(bits.slice(at, at += size), 2)])) as Record<keyof Visit, number>
  return { ...v, later: !!v.later, shown: !!v.shown }
}
/** Finds every code in pasted text: a list, emails, or a spreadsheet column. */
export function findCodes(text: string): { visits: Visit[]; unread: string[] } {
  const visits: Visit[] = [], unread: string[] = [], seen = new Set<string>()
  for (const raw of text.match(/\b[0-9A-Za-z]{4}-[0-9A-Za-z]{4}-[0-9A-Za-z]{4}\b/g) ?? []) {
    const visit = fromCode(raw), key = visit ? toCode(visit) : raw
    if (seen.has(key)) continue
    seen.add(key)
    if (visit) visits.push(visit); else unread.push(raw)
  }
  return { visits, unread }
}

export const STAGES = ['draw', 'meet', 'stairs', 'newborn', 'again', 'done'] as const
export type Stage = typeof STAGES[number]
export type Progress = {
  stage: Stage
  pair: number
  first: Drawing
  again: Drawing
  board: Drawing            // what's on the board right now
  walls: Walls
  stairsTries: number
  newbornTries: number
  shown: boolean
  words: string             // the learner's own explanation; never part of the code
  found: HeartId[]
}

const KEY = 'whose-heart'
export const start = (): Progress => ({
  stage: 'draw', pair: crypto.getRandomValues(new Uint16Array(1))[0] % PAIRS, first: 0, again: 0, board: 0,
  walls: { right: 'medium', left: 'medium' }, stairsTries: 0, newbornTries: 0, shown: false, words: '', found: []
})

/** Reads saved progress, and ignores anything that isn't what this app would have written. */
export function restore(text: string | null): Progress | null {
  try {
    const p = JSON.parse(text ?? 'null') as Progress | null
    const number = (n: unknown, limit: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < limit
    if (!p || !STAGES.includes(p.stage) || !number(p.pair, PAIRS) || ![p.first, p.again, p.board].every(d => number(d, ALL_DRAWINGS))
      || ![p.stairsTries, p.newbornTries].every(n => number(n, 1e6)) || !WALLS.includes(p.walls?.right) || !WALLS.includes(p.walls?.left)
      || typeof p.words !== 'string' || !Array.isArray(p.found)) return null
    if (p.stage !== 'draw' && !p.first) return null
    return {
      stage: p.stage, pair: p.pair, first: p.first, again: p.again, board: p.board, walls: { right: p.walls.right, left: p.walls.left },
      stairsTries: p.stairsTries, newbornTries: p.newbornTries, shown: p.shown === true, words: p.words.slice(0, 600), found: HEARTS.filter(h => p.found.includes(h))
    }
  } catch { return null }
}
export function load(): Progress {
  try { return restore(localStorage.getItem(KEY)) ?? start() } catch { return start() }
}
export function save(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* private windows may refuse; the visit still works */ }
}

export const visitOf = (p: Progress): Visit => ({
  version: VERSION, later: false, pair: p.pair, first: p.first, again: p.again, stairsTries: p.stairsTries, newbornTries: p.newbornTries, shown: p.shown
})
export const laterVisit = (pair: number, again: Drawing): Visit => ({
  version: VERSION, later: true, pair, first: 0, again, stairsTries: 0, newbornTries: 0, shown: false
})

/* ---------- a class ---------- */

/** "almost" is the human path with extra vessels. It gets its own row, because it isn't a human heart. */
export type Kind = OwnerId | 'almost'
const KINDS: readonly Kind[] = ['you', 'mirror', 'almost', ...HEARTS.slice(2), 'nobody']
const kind = (d: Drawing): Kind => { const m = identify(d); return isAlmost(m) ? 'almost' : m.owner }
export function tally(visits: readonly Visit[]) {
  const students = visits.filter(v => !v.later), later = visits.filter(v => v.later)
  const drawn = { first: students.map(v => v.first).filter(Boolean), again: students.map(v => v.again).filter(Boolean), later: later.map(v => v.again).filter(Boolean) }
  const of = (ds: Drawing[], k: Kind) => ds.filter(d => kind(d) === k).length, right = (ds: Drawing[]) => ds.filter(isHuman).length
  const rows = KINDS.map(k => ({ kind: k, first: of(drawn.first, k), again: of(drawn.again, k), later: of(drawn.later, k) })).filter(r => r.first + r.again + r.later)
  rows.sort((x, y) => y.first - x.first || y.again - x.again)
  const wrong = students.filter(v => v.first && !isHuman(v.first) && v.again), pairs = new Set(students.map(v => v.pair))
  return {
    rows, students: students.length, drewAgain: drawn.again.length, laterCount: drawn.later.length,
    right: { first: right(drawn.first), again: right(drawn.again), later: right(drawn.later) },
    startedWrong: wrong.length, fixed: wrong.filter(v => isHuman(v.again)).length, linked: later.filter(v => pairs.has(v.pair)).length
  }
}
