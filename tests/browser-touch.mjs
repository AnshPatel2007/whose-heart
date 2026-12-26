// A visit on a phone with taps only, by someone who starts with a crab's heart and needs help along the way.
import assert from 'node:assert/strict'
import { fromCode } from '../src/session.ts'
import { EXAMPLE } from '../src/owners.ts'
import { button, finish, heading, inView, press, see, tap, vessels, visit } from './browser-tools.mjs'

const page = await visit({ size: 'phone', touch: true })
const reachable = async name => { // the main button is on screen without scrolling, and big enough for a thumb
  const box = await button(page, name).boundingBox(), { height } = page.viewportSize()
  assert.ok(box.height >= 44 && box.y >= 0 && box.y + box.height <= height, name + ' is within reach')
}
const big = async () => { // every button and link that stands on its own is easy to hit
  const small = await page.locator('button:visible, .panel a.primary:visible, .panel a.secondary:visible, nav a:visible, .choice label:visible, .picks label:visible').evaluateAll(es => es.map(e => [e.textContent || e.getAttribute('aria-label'), e.getBoundingClientRect()]).filter(([, r]) => r.width < 24 || r.height < 24).map(([t]) => t))
  assert.deepEqual(small, [])
}
await reachable('Start the heart'); await big()
await tap(page, 'right>body body>lungs')
await see(page, 'Tap a vessel to remove it.')
await page.touchscreen.tap(...Object.values(await page.locator('[data-part=lungs]').boundingBox()).slice(0, 2).map((v, i) => v + [110, 60][i]))
await see(page, 'Blood leaves the lungs.')
await page.locator('[data-part=right]').tap()
assert.deepEqual(await vessels(page), ['body>lungs', 'lungs>right', 'right>body'])
await press(page, 'Start the heart')
await heading(page, 'Crab')
await see(page, 'Fontan operation')
await press(page, 'Now put it in a person')
await see(page, 'At rest, it works')
await reachable('Rebuild it')
await press(page, 'Rebuild it')

// Five tries without changing anything: the hint and then the answer become available
await heading(page, 'Get this person up the stairs, fast.')
await reachable('Try the stairs')
assert.equal(await button(page, 'Hint').count(), 0)
await press(page, 'Try the stairs')
await heading(page, /of 10 stairs/)
for (let i = 0; i < 4; i++) { await page.waitForFunction(() => !document.querySelector('.go .primary').disabled); await press(page, 'Try the stairs') }
await page.waitForFunction(() => !document.querySelector('.go .primary').disabled)
await press(page, 'Hint')
await see(page, 'What could push the blood into the lungs? One side of the heart isn’t doing anything yet.')
await press(page, 'Show me how a person’s heart does it')
await heading(page, 'This is how a person’s heart does it.')
await reachable('See our answer'); await big()
await press(page, 'See our answer')
await see(page, 'One trip, two pushes')
await press(page, 'Next: a newborn')

// Swapping the veins works too, and the app says why surgeons moved on
await page.getByText('lungs → left side').or(page.locator('.picks label').filter({ hasText: /^lungs/ })).first().tap()
await page.locator('.picks label').filter({ hasText: /^body/ }).tap()
await reachable('Swap their ends')
await press(page, 'Swap their ends')
await see(page, 'That works, and surgeons have used it')
await press(page, 'Try the other way')
await heading(page, /Why is no oxygen reaching the body/)
// Two vessels that can't be swapped
await page.locator('.picks label').filter({ hasText: /^right/ }).tap()
await page.locator('.picks label').filter({ hasText: /^body/ }).tap()
await see(page, 'Those two can’t swap.')
assert.ok(await button(page, 'Swap their ends').isDisabled())
await page.locator('.picks label').filter({ hasText: /^body/ }).tap()
await page.locator('.picks label').filter({ hasText: /^left/ }).tap()
await press(page, 'Swap their ends')
await press(page, 'Last step')

// A wrong redraw is kept as it was, even after seeing the answer
await tap(page, 'right>lungs lungs>right right>body body>right')
await press(page, 'Start the heart')
await heading(page, 'Frog')
await see(page, 'How could the lungs and the body each get their own push?')
await press(page, 'Show me a person’s')
await heading(page, 'This one could be yours.')
await press(page, 'Finish')
const visitCode = fromCode(await page.locator('.code').textContent())
assert.deepEqual([visitCode.first, visitCode.again, visitCode.stairsTries, visitCode.newbornTries, visitCode.shown], [EXAMPLE.crab, EXAMPLE.frog, 5, 2, true])
await big()

// On small phones too, the reason a heart failed and the hint are on screen without scrolling. A right path is told so.
for (const size of ['small', 'phone']) {
  const p = await visit({ size, touch: true })
  await tap(p, 'right>lungs lungs>body body>right')
  await press(p, 'Start the heart'); await press(p, 'Now put it in a person')
  await see(p, 'The lungs flood'); await inView(p, '.panel h2'); await inView(p, '.panel h2 + p')
  await press(p, 'Rebuild it')
  await press(p, 'Try the stairs'); await see(p, 'The lungs flood'); await inView(p, '.outcome h2'); await inView(p, '.outcome p')
  assert.equal(await p.getByText('Your path works.').count(), 0, 'a trout’s path is not a person’s')
  await p.getByRole('button', { name: 'Remove the vessel from the lungs to the body' }).click(); await p.evaluate(() => scrollTo(0, 0))
  await tap(p, 'lungs>left left>body')
  await press(p, 'Try the stairs'); await see(p, 'Your path works. Now look at the walls.'); await inView(p, '.outcome h2'); await inView(p, '.outcome p')
  await press(p, 'Hint'); await see(p, 'The path works. Look at the side'); await inView(p, '.panel .ask')
}
await finish('Phone with taps')
