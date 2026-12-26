// Shared helpers for the browser tests. Each test file runs in its own process, so they can all run at once.
import { existsSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import axe from 'axe-core'

const local = join(homedir(), 'AppData', 'Local', 'ms-playwright')
if (process.platform === 'win32' && existsSync(local)) process.env.PLAYWRIGHT_BROWSERS_PATH ??= local
const browsers = await import('playwright')
const patience = process.env.CI ? 3 : 1 // shared build machines are slower

export const SIZES = { laptop: [1366, 768], tablet: [960, 850], phone: [390, 844], small: [360, 640], zoomed: [683, 340] } // zoomed: a small laptop at 200%
const file = pathToFileURL('dist/index.html').href, dir = '.test-output'
mkdirSync(dir, { recursive: true })
const browser = await browsers[process.env.BROWSER || 'chromium'].launch()
const errors = []
let shots = 0, scans = 0

/** A fresh visitor with the network off. `saved` puts progress in the browser first, as if they'd been here before. */
export async function visit({ size = 'laptop', touch = false, calm = false, saved, hash = '', slow = false } = {}) {
  const [width, height] = SIZES[size]
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, offline: true, reducedMotion: calm ? 'reduce' : 'no-preference' })
  const page = await context.newPage()
  page.setDefaultTimeout((slow ? 12000 : 6000) * patience)
  page.on('pageerror', e => errors.push('Error: ' + e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push('Console: ' + m.text()) })
  page.on('request', r => { if (/^https?:/.test(r.url())) errors.push('Tried to reach the network: ' + r.url()) })
  // Copying goes to a stand-in, so running the tests never touches the real clipboard.
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.copied = text } } }) })
  if (saved) await page.addInitScript(text => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('whose-heart', text) } },
    JSON.stringify({ stage: 'draw', pair: 77, first: 0, again: 0, board: 0, walls: { right: 'medium', left: 'medium' }, stairsTries: 0, newbornTries: 0, shown: false, words: '', found: [], ...saved }))
  await page.goto(file + (hash ? '#' + hash : ''))
  await page.evaluate(() => document.fonts.ready)
  return page
}
export const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' })
export const press = (page, name) => button(page, name).click()
export async function heading(page, text) {
  try { await page.getByRole('heading', { level: 1, name: text }).waitFor() } catch {
    throw new Error(`Expected the heading ${text} but found ${await page.locator('h1').allTextContents()} with ${await vessels(page)}`)
  }
}
export const see = async (page, text) => { await page.getByText(text).first().waitFor() }
export const vessels = page => page.locator('.stage [data-vessel]').evaluateAll(vs => vs.map(v => v.dataset.vessel).sort())
export const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('whose-heart')))

/** The middle of a part on the board, in page coordinates. */
async function spot(page, part) {
  const box = await page.locator(`.stage [data-part=${part}]`).boundingBox()
  return part === 'body' ? [box.x + box.width / 2, box.y + box.height * .55] : [box.x + box.width / 2, box.y + box.height * (part === 'lungs' ? .7 : .4)]
}
export async function drag(page, text) {
  for (const pair of text.split(' ')) {
    const [a, b] = await Promise.all(pair.split('>').map(p => spot(page, p)))
    await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); await page.mouse.move(...b, { steps: 4 }); await page.mouse.up()
  }
}
export async function tap(page, text) {
  for (const pair of text.split(' ')) for (const p of pair.split('>')) { const [x, y] = await spot(page, p); await page.touchscreen.tap(x, y) }
}
/** On screen right now, without scrolling, and not under the button that phones keep at the bottom. */
export const inView = (page, selector) => page.waitForFunction(q => {
  const box = document.querySelector(q)?.getBoundingClientRect(), bar = document.querySelector('.go')
  const floor = bar && getComputedStyle(bar).position === 'fixed' && !bar.matches(q.split(' ')[0]) ? bar.getBoundingClientRect().top : innerHeight
  return box && box.height > 0 && box.top >= 0 && box.bottom <= floor + 1
}, selector).catch(() => { throw new Error(selector + ' is not on screen') })
/** Clicks a vessel on the board, at its arrow. */
export async function clickVessel(page, key) {
  const box = await page.locator(`.stage [data-arrow="${key}"] .arrow`).boundingBox()
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
}
/** Anything drawn that the edge of its own picture cuts off, such as a climber who loses their head at the top of the stairs. */
const cutOff = page => page.evaluate(() => [...document.querySelectorAll('svg')].flatMap(svg => {
  const frame = svg.getBoundingClientRect(), painted = color => !['none', 'transparent', 'rgba(0, 0, 0, 0)'].includes(color)
  if (!frame.width || getComputedStyle(svg).overflow === 'visible') return []
  return [...svg.querySelectorAll('path, circle, ellipse, rect, text')].filter(shape => {
    const look = getComputedStyle(shape), box = shape.getBoundingClientRect()
    if (shape.closest('defs, clipPath, [clip-path]') || look.display === 'none' || look.visibility === 'hidden' || look.opacity === '0' || !(painted(look.fill) || painted(look.stroke)) || !(box.width || box.height)) return false
    return box.top < frame.top - 1.5 || box.left < frame.left - 1.5 || box.right > frame.right + 1.5 || box.bottom > frame.bottom + 1.5
  }).map(shape => `${svg.getAttribute('class')}: ${shape.getAttribute('class') || shape.parentElement.closest('[class]').getAttribute('class') + ' ' + shape.tagName}`)
}))
/** Accessibility scan, checks for sideways scrolling and cut-off drawings, and a picture at one or more sizes. */
export async function inspect(page, name, sizes = ['laptop', 'tablet', 'phone', 'small', 'zoomed']) {
  const was = page.viewportSize()
  for (const size of sizes) {
    const [width, height] = SIZES[size]
    await page.setViewportSize({ width, height })
    await page.evaluate(async () => { scrollTo(0, 0); await Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))) })
    const wide = await page.evaluate(() => document.documentElement.scrollWidth)
    assert.ok(wide <= width, `${name} is ${wide} wide on a ${width} screen`)
    assert.deepEqual(await cutOff(page), [], `${name} at ${size}: part of a drawing is cut off`)
    if (size === sizes[0] || size === 'phone') {
      if (!await page.evaluate(() => !!window.axe)) await page.evaluate(axe.source)
      const found = await page.evaluate(async () => (await window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map(v => v.id + ': ' + v.nodes.slice(0, 3).map(n => n.target.join(' ') + ' ' + n.failureSummary.replace(/\s+/g, ' ')).join(' | ')))
      assert.deepEqual(found, [], `${name} at ${size}`); scans++
    }
    await page.screenshot({ path: join(dir, `${name}-${size}.png`) }); shots++
  }
  await page.setViewportSize(was)
  await page.waitForFunction(w => innerWidth === w, was.width)
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
}
export async function finish(name) {
  await browser.close()
  assert.deepEqual(errors, [])
  console.log(`${name}: passed (${shots} screens captured, ${scans} accessibility scans)`)
}
