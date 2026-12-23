// Every heart in the field guide, first as a first drawing and then as a riddle.
import assert from 'node:assert/strict'
import { CARDS, EXAMPLE, HEARTS } from '../src/owners.ts'
import { draw } from '../src/circulation.ts'
import { finish, heading, inspect, press, see, visit } from './browser-tools.mjs'

const people = ['you', 'mirror', 'newborn', 'before-birth']
const odd = { nobody: draw('right>lungs lungs>body body>lungs lungs>right') }
async function meet(id) {
  const page = await visit({ calm: true, saved: { stage: 'meet', first: EXAMPLE[id] ?? odd[id], board: EXAMPLE[id] ?? odd[id], found: [id] } })
  await heading(page, CARDS[id].name)
  await see(page, CARDS[id].says); await see(page, CARDS[id].about)
  if (id !== 'nobody') assert.equal(await page.locator('.silhouette.of-' + id).count(), 1)
  await inspect(page, 'meet-' + id)
  if (!people.includes(id)) {
    await press(page, 'Now put it in a person')
    await see(page, { trout: 'The lungs flood', crab: 'At rest, it works', frog: 'The lungs flood', grasshopper: 'Used blood goes around again', galen: 'The heart runs dry', jellyfish: 'Nothing moves', nobody: 'Nothing reaches the body' }[id])
    await see(page, CARDS[id].ask)
    await inspect(page, 'person-' + id, ['laptop', 'phone'])
    await press(page, 'Rebuild it')
  } else await press(page, 'Take it up the stairs')
  await heading(page, 'Get this person up the stairs, fast.')
  await page.context().close()
}
const all = [...HEARTS, 'nobody'].slice(process.argv[2] === 'b' ? 6 : 0, process.argv[2] === 'a' ? 6 : undefined)
for (const id of all) await meet(id)
await finish('Hearts: ' + all.join(', '))
