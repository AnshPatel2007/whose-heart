import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_DRAWINGS, COLD, NO_NEED, NUMBERS, PARTS, REST, STAIRS, TOP, VESSELS, WALLS, bit, canClimb, climb, count, draw, inPerson, loops, run, swapSides, vesselsOf, type Drawing, type Load, type Walls } from '../src/circulation.ts'
import { EXAMPLE, MIRROR, YOU, swapEnds } from '../src/owners.ts'

const pairs: Walls[] = WALLS.flatMap(right => WALLS.map(left => ({ right, left })))
const everyDrawing = Array.from({ length: ALL_DRAWINGS - 1 }, (_, i) => i + 1)
const figureEight = (d: Drawing) => (d & YOU) === YOU || (d & MIRROR) === MIRROR
const near = (a: number, b: number, why: string, by = 1e-3) => assert.ok(Math.abs(a - b) <= by, `${why}: ${a} and ${b}`)
const text = (d: Drawing) => vesselsOf(d).map(v => v.from + '>' + v.to).join(' ')

test('there are 12 possible vessels and 4,095 drawings that are not blank', () => {
  assert.equal(VESSELS.length, 12)
  assert.equal(everyDrawing.length, 4095)
  assert.equal(count(YOU), 4)
})

test('in every heart, blood in equals blood out, oxygen stays in range, and swapping sides changes nothing else', () => {
  for (const d of everyDrawing) for (const walls of [pairs[0], pairs[2], pairs[4], pairs[6]]) for (const load of [REST, STAIRS]) {
    const r = run(d, walls, load), m = run(swapSides(d), { right: walls.left, left: walls.right }, load)
    for (const p of PARTS) {
      const inn = VESSELS.reduce((s, v, i) => v.to === p ? s + r.vessels[i] : s, 0), out = VESSELS.reduce((s, v, i) => v.from === p ? s + r.vessels[i] : s, 0)
      near(inn, out, text(d) + ' ' + p)
      assert.ok(r.fresh[p] >= -1e-9 && r.fresh[p] <= 1 + 1e-9)
    }
    assert.ok(r.vessels.every(f => f >= 0) && r.arriving >= 0 && r.arriving <= NUMBERS.full + 1e-9)
    assert.deepEqual(m.problems, r.problems, text(d))
    near(m.flow.body, r.flow.body, 'mirrored flow'); near(m.lungPressure, r.lungPressure, 'mirrored lungs', .01); near(m.veinPressure, r.veinPressure, 'mirrored veins', .01)
    if (!loops(d)) assert.deepEqual(r.problems, ['still'], 'no loop, no blood: ' + text(d))
  }
})

test('336 drawings keep a resting person going. 32 do the stairs, and all 32 contain the figure eight', () => {
  const rest = everyDrawing.filter(d => pairs.some(w => run(d, w, REST).works))
  const stairs = everyDrawing.filter(d => pairs.some(w => run(d, w, STAIRS).works))
  assert.equal(rest.length, 336)
  assert.equal(stairs.length, 32)
  assert.ok(stairs.every(figureEight))
  const fewest = Math.min(...stairs.map(count))
  assert.equal(fewest, 4)
  assert.deepEqual(stairs.filter(d => count(d) === fewest).sort(), [YOU, MIRROR].sort())
})

test('each animal heart works in its owner and fails in a person for the reason on its card', () => {
  const thin: Walls = { right: 'thin', left: 'thin' }
  const owners: [keyof typeof EXAMPLE, Load][] = [['trout', COLD], ['crab', COLD], ['frog', COLD], ['grasshopper', NO_NEED]]
  for (const [id, load] of owners) assert.ok(run(EXAMPLE[id], thin, load).works, id + ' should work in its owner')

  assert.deepEqual(inPerson(EXAMPLE.trout).run.problems, ['lungs-flood'])
  assert.deepEqual(inPerson(EXAMPLE.frog).run.problems, ['lungs-flood'])
  assert.ok(inPerson(EXAMPLE.frog).run.fresh.right < .97, 'a frog mixes used and fresh blood')
  for (const id of ['grasshopper', 'newborn'] as const) {
    const { run: r } = inPerson(EXAMPLE[id])
    assert.ok(r.flow.body > 1 && r.arriving < .01 && r.problems.includes('stale'), id)
  }
  for (const id of ['galen', 'jellyfish'] as const) assert.deepEqual(inPerson(EXAMPLE[id]).run.problems, ['still'], id)

  assert.ok(inPerson(EXAMPLE.crab).run.works, 'a person can rest with the crab path, as after a Fontan operation')
  for (const walls of pairs) assert.ok(climb(EXAMPLE.crab, walls).steps < TOP)
  assert.deepEqual(climb(EXAMPLE.crab, { right: 'thick', left: 'thick' }).run.problems, ['veins-back-up'])
  assert.ok(inPerson(YOU).run.works && inPerson(MIRROR).run.works)
})

test('a thin wall for the lungs and a thick wall for the body reach the top, and nothing else does', () => {
  assert.deepEqual(pairs.filter(w => climb(YOU, w).steps === TOP), [{ right: 'thin', left: 'thick' }])
  assert.deepEqual(pairs.filter(w => climb(MIRROR, w).steps === TOP), [{ right: 'thick', left: 'thin' }])
  const human = run(YOU, { right: 'thin', left: 'thick' }, REST)
  near(human.flow.body, 5.6, 'a resting heart pumps about 5 liters a minute', .1)
  assert.equal(climb(YOU, { right: 'thick', left: 'thick' }).run.problems[0], 'lungs-flood')
  assert.equal(climb(YOU, { right: 'thin', left: 'thin' }).run.problems[0], 'too-little')
})

test('one pump never gets a person up the stairs', () => {
  for (const d of everyDrawing) {
    const pumps = new Set(vesselsOf(loops(d)).flatMap(v => [v.from, v.to]).filter(p => p === 'right' || p === 'left'))
    if (pumps.size < 2) assert.equal(canClimb(d), null, text(d))
  }
})

test('exactly two single swaps let the newborn run one day: the two arteries, or the two veins', () => {
  const vs = vesselsOf(EXAMPLE.newborn), works: Drawing[] = []
  for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) {
    const after = swapEnds(EXAMPLE.newborn, vs[i], vs[j])
    if (after !== null && canClimb(after)) works.push(after)
  }
  assert.deepEqual(works.sort(), [YOU, MIRROR].sort())
  assert.equal(canClimb(EXAMPLE.newborn), null)
})

test('walls and vessels are independent choices', () => {
  assert.equal(draw('right>lungs lungs>left left>body body>right'), YOU)
  assert.equal(bit('right', 'left'), 1)
  assert.equal(swapSides(swapSides(1234)), 1234)
})
