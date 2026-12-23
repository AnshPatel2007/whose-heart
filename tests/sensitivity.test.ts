// The model's numbers are rounded human values. This asks whether the lesson survives when they're wrong.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_DRAWINGS, NUMBERS, REST, STAIRS, WALLS, loops, run, swapSides, vesselsOf, type Drawing, type Load, type Numbers, type Walls } from '../src/circulation.ts'
import { EXAMPLE, MIRROR, YOU } from '../src/owners.ts'

const pairs: Walls[] = WALLS.flatMap(right => WALLS.map(left => ({ right, left })))
// Swapping sides changes nothing (see circulation.test.ts), so one of each mirrored pair is enough.
const drawings = [...new Set(Array.from({ length: ALL_DRAWINGS }, (_, d) => Math.min(loops(d), swapSides(loops(d)))))].filter(d => {
  const parts = new Set(vesselsOf(d).flatMap(v => [v.from, v.to]))
  return parts.has('lungs') && parts.has('body') && (parts.has('right') || parts.has('left'))
})
const pumps = (d: Drawing) => new Set(vesselsOf(d).flatMap(v => [v.from, v.to]).filter(p => p === 'right' || p === 'left'))
/** The wall of an unused side makes no difference. */
const wallsFor = (d: Drawing) => { const p = pumps(d); return pairs.filter(w => (p.has('right') || w.right === 'thin') && (p.has('left') || w.left === 'thin')) }
const figureEight = (d: Drawing) => (d & YOU) === YOU || (d & MIRROR) === MIRROR

const others = drawings.filter(d => !figureEight(d)).map(d => ({ d, walls: wallsFor(d) }))

export function shifted(versions: number, spread: number, seed: number) {
  const random = () => { seed = seed * 1103515245 + 12345 & 0x7fffffff; return seed / 0x7fffffff }
  const move = (v: number) => v * (1 - spread + 2 * spread * random())
  const moved = (l: Load): Load => ({ lungs: move(l.lungs), body: move(l.body), need: move(l.need) })
  const total = { versions, human: 0, onlyFigureEight: 0, onePumpClimbs: 0, troutRests: 0, crabRests: 0, crabClimbs: 0, frogRests: 0 }
  for (let k = 0; k < versions; k++) {
    const n: Numbers = {
      ...NUMBERS, tube: move(NUMBERS.tube), carries: move(NUMBERS.carries), lungLimit: move(NUMBERS.lungLimit), veinLimit: move(NUMBERS.veinLimit),
      freshLimit: .8 + .1 * random(), push: { thin: move(NUMBERS.push.thin), medium: move(NUMBERS.push.medium), thick: move(NUMBERS.push.thick) }
    }
    const rest = moved(REST), stairs = moved(STAIRS), human: Walls = { right: 'thin', left: 'thick' }
    if (!run(YOU, human, rest, n).works || !run(YOU, human, stairs, n).works) continue // not a model of a person anymore
    total.human++
    const climbs = others.filter(o => o.walls.some(w => run(o.d, w, stairs, n).works)).map(o => o.d)
    if (!climbs.length) total.onlyFigureEight++
    if (climbs.some(d => pumps(d).size < 2)) total.onePumpClimbs++
    const any = (d: Drawing, l: Load) => pairs.some(w => run(d, w, l, n).works)
    if (any(EXAMPLE.trout, rest)) total.troutRests++
    if (any(EXAMPLE.crab, rest)) total.crabRests++
    if (any(EXAMPLE.crab, stairs)) total.crabClimbs++
    if (any(EXAMPLE.frog, rest)) total.frogRests++
  }
  return total
}

if (process.argv.includes('--report')) for (const spread of [.1, .2, .3]) console.log('each number moved up to ' + spread * 100 + '%', shifted(200, spread, 23))
else test('with every number moved by up to 20%, the human heart is still the kind that climbs', () => {
  const t = shifted(60, .2, 23)
  console.log(t)
  assert.ok(t.human >= t.versions * .6, 'the human heart should survive most versions')
  assert.ok(t.onlyFigureEight >= t.human * .97, 'almost nothing else should climb')
  assert.equal(t.onePumpClimbs, 0, 'one pump should never be enough')
  assert.ok(t.crabRests >= t.human * .97 && t.crabClimbs <= t.human * .02)
  assert.ok(t.troutRests <= t.human * .1 && t.frogRests <= t.human * .1)
})
