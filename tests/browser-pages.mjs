// The field guide, riddles, teacher page, About page and odd situations.
import assert from 'node:assert/strict'
import { draw } from '../src/circulation.ts'
import { CARDS, EXAMPLE, HEARTS, YOU } from '../src/owners.ts'
import { laterVisit, toCode } from '../src/session.ts'
import { button, drag, finish, heading, inspect, press, saved, see, visit } from './browser-tools.mjs'

// Field guide and riddles
let page = await visit({ calm: true, saved: { stage: 'done', first: EXAMPLE.trout, again: YOU, found: ['you', 'trout'] }, hash: 'guide' })
await see(page, 'You’ve met 2 of 10 hearts.')
assert.equal(await page.getByRole('link', { name: 'Build it' }).count(), 8)
await inspect(page, 'guide')
await press(page, 'Trout')
await page.getByRole('dialog', { name: 'Trout' }).waitFor()
await inspect(page, 'guide-card')
await page.keyboard.press('Escape')
await page.getByRole('link', { name: CARDS.crab.riddle }).click()
await inspect(page, 'riddle')
await drag(page, 'right>lungs lungs>right right>body body>right')
await press(page, 'Start the heart')
await heading(page, 'Frog'); await see(page, 'A different heart'); await see(page, 'Field guide 3/10')
await inspect(page, 'riddle-other')
await press(page, 'Try again')
await press(page, 'Clear')
await drag(page, 'right>body body>lungs lungs>right')
await press(page, 'Start the heart')
await heading(page, 'Crab'); await see(page, 'That’s the one')
await page.getByRole('link', { name: 'Field guide (4 of 10)' }).click()
await see(page, 'You’ve met 4 of 10 hearts.')
assert.equal((await saved(page)).stage, 'done', 'riddles leave the main visit alone')
await page.context().close()
// Riddles notice a near miss: an animal's is close enough, but a human heart has to be exact
page = await visit({ calm: true, saved: { stage: 'done', first: EXAMPLE.trout, again: YOU, found: [] }, hash: 'build/trout' })
await drag(page, 'right>lungs lungs>body body>right right>body')
await press(page, 'Start the heart')
await heading(page, 'Trout'); await see(page, 'Close enough'); await see(page, 'This is closest to a trout’s heart.')
await page.context().close()
page = await visit({ calm: true, saved: { stage: 'done', first: EXAMPLE.trout, again: YOU, found: [] }, hash: 'build/you' })
await drag(page, 'right>lungs lungs>left left>body body>right left>lungs')
await press(page, 'Start the heart')
await heading(page, 'Almost you'); await see(page, 'So close'); await see(page, 'the lungs flood')
assert.deepEqual((await saved(page)).found, [])
await button(page, 'Try again').waitFor()
await page.context().close()
page = await visit({ calm: true, saved: { stage: 'done', first: YOU, again: YOU, found: HEARTS }, hash: 'guide' })
await see(page, 'You’ve met all ten hearts.'); await inspect(page, 'guide-full')
await page.context().close()

// Teacher page: real codes, a typo, a duplicate and junk
page = await visit({ calm: true, hash: 'teachers' })
await inspect(page, 'teachers')
const visit1 = (pair, first, again) => toCode({ version: 1, later: false, pair, first, again, stairsTries: 2, newbornTries: 1, shown: false })
const almost = YOU | draw('right>left')
const good = [visit1(1, EXAMPLE.trout, YOU), visit1(2, EXAMPLE.trout, EXAMPLE.trout), visit1(3, YOU, YOU), visit1(4, almost, almost), toCode(laterVisit(1, YOU))]
const typo = good[0].slice(0, -1) + (good[0].endsWith('0') ? '1' : '0')
await page.getByLabel('Student codes').fill(`Hi! Mine is ${good[0].toLowerCase()}, thanks\n${good.join('\n')}\n${typo}\n<img src=x onerror=alert(1)>`)
await press(page, 'Show the class')
await see(page, '1 of 4 drew a human heart at first. From memory at the end, 2 of 4 did.')
await see(page, 'Of the 3 who started with something else, 1 drew it right from memory.')
await see(page, 'Two days later, 1 of 1 drew a human heart. 1 of those codes matches a first visit.')
await page.getByRole('row', { name: /^Almost you 1 1 0$/ }).waitFor()
await see(page, 'The most common other heart was')
await see(page, CARDS.trout.ask)
await see(page, typo)
await inspect(page, 'teachers-class')
await press(page, 'Try a made-up class')
await see(page, 'Made-up example, not real students')
await inspect(page, 'teachers-example')
await page.getByLabel('Student codes').fill('nothing here')
await press(page, 'Show the class')
await see(page, 'No codes found.')
await page.context().close()

// The human path plus a wrong extra vessel: never called a human heart, and the app says what the extra vessel does
page = await visit({ calm: true, saved: { stage: 'again', first: EXAMPLE.trout } })
await drag(page, 'right>lungs lungs>left left>body body>right right>left')
await press(page, 'Start the heart')
await heading(page, 'Almost you'); await see(page, 'This is closest to a human heart.')
await see(page, 'A person doesn’t have your extra vessel from the right side to the left side. In your drawing, used blood goes around again.')
assert.deepEqual((await saved(page)).found, [], 'it doesn’t unlock the human heart')
await inspect(page, 'almost-you')
await page.context().close()
page = await visit({ calm: true, saved: { stage: 'meet', first: almost, board: almost } })
await heading(page, 'Almost you'); await see(page, 'What does it miss?')
await press(page, 'Take it up the stairs')
for (let i = 0; i < 2; i++) await press(page, 'Try the stairs')
await heading(page, 'They can’t even start.')
await press(page, 'Hint'); await see(page, 'You have every vessel a person needs, and something extra.')
await page.context().close()

// About page: every link goes somewhere safe
page = await visit({ calm: true, hash: 'about' })
await inspect(page, 'about')
const links = await page.locator('main a[href^=http]').evaluateAll(as => as.map(a => [a.href, a.target, a.rel]))
assert.ok(links.length >= 20 && links.every(([href, target, rel]) => href.startsWith('https://') && target === '_blank' && rel === 'noreferrer'))
await page.context().close()

// Two-day link on a device that was never used before
page = await visit({ calm: true, hash: 'two-days' })
await drag(page, 'right>lungs lungs>left left>body body>right')
await press(page, 'Start the heart')
await see(page, 'This device has no first visit on it')
await page.context().close()

// Saved progress that makes no sense is ignored, and an unknown address still opens the app
for (const broken of [{ stage: 'nonsense' }, { stage: 'stairs', first: 0 }, { board: 99999 }, { walls: null }]) {
  page = await visit({ calm: true, saved: broken })
  await heading(page, 'How does your blood travel?')
  await page.context().close()
}
page = await visit({ calm: true, hash: 'build/unicorn' })
await heading(page, 'How does your blood travel?')
assert.ok(await button(page, 'Start the heart').isDisabled())
await finish('Guide, riddles, teachers, About and odd cases')
