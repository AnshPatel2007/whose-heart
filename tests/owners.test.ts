import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ALL_DRAWINGS, canClimb, draw, inPerson, loops, swapSides, vesselsOf } from '../src/circulation.ts'
import { CARDS, EXAMPLE, HEARTS, MIRROR, YOU, cardFor, identify, isAlmost, isHuman, nudge, pathWorks, swapEnds, unlocks, vesselNames, whatWentWrong } from '../src/owners.ts'
import { SOURCES } from '../src/sources.ts'

const owner = (text: string) => identify(draw(text)).owner

test('each heart in the field guide matches its own example exactly', () => {
  for (const h of HEARTS) assert.deepEqual(identify(EXAMPLE[h]).owner, h), assert.ok(identify(EXAMPLE[h]).exact, h)
})

test('every drawing gets exactly one owner, and swapping sides only trades you for your mirror image', () => {
  const tally: Record<string, number> = {}
  for (let d = 1; d < ALL_DRAWINGS; d++) {
    const m = identify(d), other = identify(swapSides(d))
    tally[m.owner] = (tally[m.owner] ?? 0) + 1
    if (m.owner === 'you' && (d & MIRROR) !== MIRROR) assert.equal(other.owner, 'mirror')
    else if (m.owner !== 'you' && m.owner !== 'mirror') assert.equal(other.owner, m.owner, vesselsOf(d).map(v => v.from + '>' + v.to).join(' '))
    assert.equal(m.exact, !m.note || m.owner === 'galen')
    assert.ok(!/undefined|NaN/.test(m.note))
  }
  assert.equal(Object.values(tally).reduce((a, b) => a + b), 4095)
  for (const h of HEARTS) assert.ok(tally[h] > 0, h)
})

test('the wrong drawings that studies report land on the owner we say they do', () => {
  // Pelaez 2005: heart to lungs to body, body to lungs, one trip around the body, sides reversed. Chi 1994: no return, single loops.
  assert.equal(owner('right>lungs lungs>body body>right'), 'trout')
  assert.equal(owner('left>lungs lungs>body body>left'), 'trout')
  assert.equal(owner('right>body body>lungs lungs>right'), 'crab')
  assert.equal(owner('left>body body>left'), 'grasshopper')
  assert.equal(owner('left>lungs lungs>right right>body body>left'), 'mirror')
  assert.equal(owner('left>body'), 'galen')
  assert.equal(owner('right>lungs lungs>right left>body body>left'), 'newborn', 'one side for the lungs and one for the body')
})

test('extra vessels are named, not punished', () => {
  assert.deepEqual(identify(YOU | draw('right>left')), { owner: 'you', exact: false, note: 'A person doesn’t have your extra vessel from the right side to the left side.' })
  assert.equal(owner('right>lungs lungs>left left>body body>right body>left'), 'before-birth')
  assert.match(identify(draw('right>lungs lungs>body body>right right>body')).note, /A trout doesn’t have your vessel from the right side to the body\./)
  assert.match(identify(draw('right>left left>lungs lungs>body body>right')).note, /work like one pump/)
  assert.match(identify(draw('right>lungs lungs>left left>body')).note, /reaches the body and has no way out/)
})

test('only the exact human path is ever called a human heart', () => {
  for (let d = 1; d < ALL_DRAWINGS; d++) {
    const m = identify(d), card = cardFor(m)
    if (isHuman(d)) { assert.ok(m.exact); assert.equal(card, CARDS[m.owner]); assert.equal(unlocks(d), m.owner); continue }
    assert.ok(!['You', 'Mirror you'].includes(card.name)); assert.ok(!['you', 'mirror'].includes(unlocks(d)))
    if (!m.exact && m.owner !== 'nobody') assert.match(card.says, /^This is closest to a|^You once had a heart like this/)
    if (isAlmost(m)) {
      assert.equal(card.name, 'Almost you'); assert.ok(m.note)
      if (!canClimb(d)) assert.match(nudge(d, { right: 'thin', left: 'thick' }), /something extra/)
    }
  }
  assert.equal(cardFor(identify(YOU | draw('right>left'))).says, 'This is closest to a human heart.')
})

test('nudges depend on the drawing and the walls, and never give a vessel to draw', () => {
  const medium = { right: 'medium', left: 'medium' } as const
  assert.match(nudge(YOU, medium), /side that pushes into the lungs/)
  assert.match(nudge(YOU, { right: 'thin', left: 'medium' }), /pushes to the whole body/)
  assert.match(nudge(EXAMPLE.trout, medium), /isn’t doing anything yet/)
  assert.match(nudge(draw('right>lungs lungs>left left>body body>right right>body body>left'), medium), /^Where can blood skip/, 'true for one shortcut or two')
  for (const h of HEARTS) assert.doesNotMatch(nudge(EXAMPLE[h], medium), /(right|left) side to|connect the/i)
})

test('when the body gets no blood, the words match what the blood is doing', () => {
  const seen: Record<string, number> = {}
  for (let d = 1; d < ALL_DRAWINGS; d++) {
    const { run } = inPerson(d); if (run.problems[0] !== 'still') continue
    // Blood can only keep moving where a loop goes through one of the pumps.
    const pump = vesselsOf(d).some(v => v.from === 'right' || v.from === 'left' || v.to === 'right' || v.to === 'left')
    const turning = vesselsOf(loops(d)).some(v => v.from === 'right' || v.from === 'left'), { title } = whatWentWrong(run, d)
    assert.equal(title, turning ? 'Nothing reaches the body' : pump ? 'The heart runs dry' : 'Nothing moves', vesselsOf(d).map(v => v.from + '>' + v.to).join(' '))
    seen[title] = (seen[title] ?? 0) + 1
  }
  assert.equal(Object.keys(seen).length, 3)
})

test('names fit both the usual heart and its mirror image', () => {
  assert.equal(vesselNames(YOU)['right>lungs'], 'Pulmonary arteries')
  assert.equal(vesselNames(MIRROR)['right>body'], 'Aorta')
  for (const d of [YOU, MIRROR]) assert.deepEqual(vesselsOf(d).map(v => v.from + '>' + v.to).sort(), Object.keys(vesselNames(d)).sort())
})

test('a part can never be made to feed itself', () => {
  assert.equal(swapEnds(EXAMPLE.newborn, { from: 'right', to: 'body' }, { from: 'body', to: 'right' }), null)
  assert.equal(swapEnds(EXAMPLE.newborn, { from: 'right', to: 'body' }, { from: 'left', to: 'lungs' }), YOU)
})

test('every card has a source, and every source has a secure link and says what it backs', () => {
  for (const h of HEARTS) { assert.ok(CARDS[h].sources.length, h); assert.ok(CARDS[h].riddle, h) }
  for (const [id, s] of Object.entries(SOURCES)) { assert.match(s.url, /^https:\/\//, id); assert.ok(s.backs && s.short && s.title, id) }
})
test('only a drawing with the whole human path is told that its path works', () => {
  let told = 0
  for (let d = 1; d < ALL_DRAWINGS; d++) if (pathWorks(d)) {
    told++
    assert.ok((d & YOU) === YOU || (d & MIRROR) === MIRROR); assert.ok(canClimb(d))
  }
  assert.equal(told, 16)
  assert.ok(pathWorks(YOU) && pathWorks(MIRROR) && !pathWorks(EXAMPLE['before-birth']) && !pathWorks(EXAMPLE.trout))
})
