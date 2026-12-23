import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findCodes, fromCode, laterVisit, restore, start, tally, toCode, visitOf, type Visit } from '../src/session.ts'
import { EXAMPLE, MIRROR, YOU } from '../src/owners.ts'
import { draw } from '../src/circulation.ts'

const pick = (n: number) => Math.floor(Math.random() * n)
const visit = (): Visit => ({ version: pick(8), later: !!pick(2), pair: pick(2 ** 15), first: pick(4096), again: pick(4096), stairsTries: pick(16), newbornTries: pick(8), shown: !!pick(2) })

test('a code survives the trip there and back, however it is typed', () => {
  for (let i = 0; i < 3000; i++) {
    const v = visit(), code = toCode(v)
    assert.match(code, /^[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/)
    assert.deepEqual(fromCode(code), v)
    assert.deepEqual(fromCode(' ' + code.toLowerCase().replaceAll('-', ' ')), v)
    assert.deepEqual(fromCode(code.replaceAll('0', 'O').replaceAll('1', 'l')), v)
  }
})

test('one wrong character, or two neighbors swapped, is always caught', () => {
  const letters = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
  for (let i = 0; i < 150; i++) {
    const code = toCode(visit()).replaceAll('-', '')
    for (let k = 0; k < 12; k++) {
      for (const c of letters) if (c !== code[k]) assert.equal(fromCode(code.slice(0, k) + c + code.slice(k + 1)), null)
      if (k && code[k] !== code[k - 1]) assert.equal(fromCode(code.slice(0, k - 1) + code[k] + code[k - 1] + code.slice(k + 1)), null)
    }
  }
})

test('large counts are capped instead of spilling into other fields', () => {
  const v = fromCode(toCode({ ...visitOf(start()), first: EXAMPLE.trout, again: YOU, stairsTries: 99, newbornTries: 40 }))!
  assert.deepEqual([v.stairsTries, v.newbornTries, v.first, v.again], [15, 7, EXAMPLE.trout, YOU])
})

test('codes are found inside messy text, repeats count once, and unreadable ones are listed', () => {
  const a = toCode({ ...visitOf(start()), first: EXAMPLE.crab, again: YOU }), b = toCode(laterVisit(77, YOU))
  const { visits, unread } = findCodes(`Hi! My code: ${a}.\n${a}\nCode ${b} (two days later), and 1234-ABCD-WXYZ`)
  assert.equal(visits.length, 2)
  assert.deepEqual(visits.map(v => v.later), [false, true])
  assert.deepEqual(unread, ['1234-ABCD-WXYZ'])
})

test('saved progress is only restored when it makes sense', () => {
  const p = { ...start(), stage: 'stairs' as const, first: EXAMPLE.frog, board: EXAMPLE.frog, words: 'two pushes', found: ['frog' as const] }
  assert.deepEqual(restore(JSON.stringify(p)), p)
  for (const bad of [null, '', '{', '[]', '{}', JSON.stringify({ ...p, board: 9999 }), JSON.stringify({ ...p, stage: 'x' }), JSON.stringify({ ...p, walls: { right: 'huge', left: 'thin' } }), JSON.stringify({ ...p, first: 0 })]) assert.equal(restore(bad), null, String(bad))
  assert.deepEqual(restore(JSON.stringify({ ...p, found: ['frog', 'dragon'] }))!.found, ['frog'])
})

test('a class is counted by the rule in docs/testing.md: only the exact path or its mirror image is right', () => {
  const extra = YOU | draw('right>left'), one = (pair: number, first: number, again: number): Visit => ({ version: 1, later: false, pair, first, again, stairsTries: 1, newbornTries: 1, shown: false })
  const t = tally([one(1, EXAMPLE.trout, YOU), one(2, extra, extra), one(3, YOU, YOU), one(4, extra, MIRROR), one(5, YOU, EXAMPLE.trout), laterVisit(1, YOU), laterVisit(2, extra), laterVisit(99, MIRROR)])
  assert.deepEqual(t.right, { first: 2, again: 3, later: 2 })
  assert.deepEqual([t.students, t.drewAgain, t.laterCount, t.linked, t.startedWrong, t.fixed], [5, 5, 3, 2, 3, 2])
  assert.deepEqual(t.rows.find(r => r.kind === 'almost'), { kind: 'almost', first: 2, again: 1, later: 1 })
  assert.equal(t.rows.find(r => r.kind === 'you')!.first, 2)
  for (const step of ['first', 'again', 'later'] as const) assert.equal(t.rows.reduce((sum, r) => sum + r[step], 0), { first: 5, again: 5, later: 3 }[step])
  assert.deepEqual(tally([]).rows, [])
})
