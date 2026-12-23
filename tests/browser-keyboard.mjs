// A visit with only a keyboard, with motion turned down, and with the page reloaded halfway.
import assert from 'node:assert/strict'
import { fromCode } from '../src/session.ts'
import { EXAMPLE, YOU } from '../src/owners.ts'
import { finish, heading, saved, see, vessels, visit } from './browser-tools.mjs'

const page = await visit({ size: 'tablet', calm: true })
const at = () => page.evaluate(() => { const e = document.activeElement; return (e?.getAttribute('aria-label') || e?.closest('label')?.textContent || e?.textContent || '').trim().slice(0, 90) })
/** Tabs until something with this name has focus, and checks that the focus can be seen. */
async function to(name, key = 'Tab') {
  for (let i = 0; i < 60; i++) {
    const now = await at()
    if (typeof name === 'string' ? now === name : name.test(now)) {
      const seen = await page.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e), next = e.nextElementSibling && getComputedStyle(e.nextElementSibling), inner = e.querySelector?.('.organ,.rim'); return s.outlineStyle !== 'none' || next?.outlineStyle !== 'none' || (inner && getComputedStyle(inner).stroke !== 'none') })
      assert.ok(seen, 'focus is visible on ' + now)
      return
    }
    await page.keyboard.press(key)
  }
  throw new Error('Could not reach ' + name + ' with ' + key)
}
const go = async name => { await to(name); await page.keyboard.press('Enter') }
const connect = async (from, to2) => { await go(from); await go(to2) }

// Escape lets go of a part
await go('Heart, right side')
await see(page, 'Blood leaves the right side.')
await page.keyboard.press('Escape')
await see(page, 'Drag from one part to another')
await connect('Heart, right side', 'body')
await connect('body', 'Heart, right side')
assert.deepEqual(await vessels(page), ['body>right', 'right>body'])

// The menus do the same job as the picture, and vessels can be removed from the list
await go('Use menus instead')
await to(/^From/); await page.keyboard.type('lungs')
await to(/^To/); await page.keyboard.type('left')
await go('Add vessel')
assert.deepEqual(await vessels(page), ['body>right', 'lungs>left', 'right>body'])
await page.keyboard.press('Shift+Tab')
await to('Remove the vessel from the lungs to the left side', 'Shift+Tab'); await page.keyboard.press('Enter')
assert.deepEqual(await vessels(page), ['body>right', 'right>body'])

// Reload halfway: nothing is lost
await page.reload()
assert.deepEqual(await vessels(page), ['body>right', 'right>body'], 'the drawing survives a reload')
await go('Start the heart')
await heading(page, 'Grasshopper') // no wait for the reveal when motion is turned down
assert.equal(await at(), 'Grasshopper', 'focus moves to the new heading')
await go('Now put it in a person')
await see(page, 'Used blood goes around again')
await go('Rebuild it')

await connect('Heart, right side', 'lungs'); await connect('lungs', 'Heart, left side'); await connect('Heart, left side', 'body')
await to('Remove the vessel from the right side to the body'); await page.keyboard.press('Enter')
await to(/medium/i); await page.keyboard.press('ArrowLeft')                       // right side: thin
await page.keyboard.press('Tab'); await page.keyboard.press('ArrowRight')         // left side: thick
await page.reload()
assert.deepEqual((await saved(page)).walls, { right: 'thin', left: 'thick' })
await go('Try the stairs')
await heading(page, 'They made it to the top.')
await go('See our answer')
await go('Next: a newborn')
await to(/right side.*body/); await page.keyboard.press('Space')
await to(/left side.*lungs/); await page.keyboard.press('Space')
await go('Swap their ends')
await go('Last step')
await connect('Heart, right side', 'lungs'); await connect('lungs', 'Heart, left side'); await connect('Heart, left side', 'body'); await connect('body', 'Heart, right side')
await go('Start the heart')
await heading(page, 'This one could be yours.')
await go('Finish')
const code = fromCode(await page.locator('.code').textContent())
assert.deepEqual([code.first, code.again], [EXAMPLE.grasshopper, YOU])

// Start over asks first, and Escape backs out
await go('Start over')
await page.getByRole('dialog').waitFor()
await page.keyboard.press('Escape')
await page.getByRole('dialog').waitFor({ state: 'detached' })
assert.equal(await at(), 'Start over', 'focus goes back to the button')
await page.keyboard.press('Enter')
await page.getByRole('dialog').getByRole('button', { name: 'Start over' }).press('Enter')
await heading(page, 'How does your blood travel?')
assert.equal((await saved(page)).found.length, 0)
await finish('Keyboard only, reduced motion, reload')
