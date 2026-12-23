// Makes the pictures for the README, link previews and the project page from the real app. Run after a build.
import { homedir } from 'node:os'
import { join } from 'node:path'
import { mkdirSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { EXAMPLE, YOU } from '../src/owners.ts'

const local = join(homedir(), 'AppData', 'Local', 'ms-playwright')
if (process.platform === 'win32' && existsSync(local)) process.env.PLAYWRIGHT_BROWSERS_PATH ??= local
const { chromium } = await import('playwright')
const browser = await chromium.launch(), page = pathToFileURL('dist/index.html').href
mkdirSync('images', { recursive: true })

async function take(name, saved, { hash = '', width = 1200, height = 800, scale = 1.25, act } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, offline: true, reducedMotion: 'reduce' }), tab = await context.newPage()
  await tab.addInitScript(text => localStorage.setItem('whose-heart', text), JSON.stringify({ stage: 'draw', pair: 77, first: 0, again: 0, board: 0, walls: { right: 'medium', left: 'medium' }, stairsTries: 0, newbornTries: 0, shown: false, words: '', found: [], ...saved }))
  await tab.goto(page + (hash && '#' + hash))
  await tab.evaluate(() => document.fonts.ready)
  await act?.(tab)
  await tab.waitForTimeout(300)
  await tab.evaluate(() => new Promise(done => { document.querySelector('svg')?.getBoundingClientRect(); requestAnimationFrame(() => requestAnimationFrame(done)) })) // so the picture shows the latest layout
  await tab.screenshot({ path: `images/${name}.png` })
  await context.close()
}
const poster = lines => tab => tab.evaluate(text => {
  document.querySelector('.top').remove(); document.querySelector('.panel').remove(); document.querySelector('.hint').remove()
  document.querySelector('.split').style.gridTemplateColumns = '1fr'
  document.querySelector('.pane').style.cssText = 'display:block;padding:0;height:100vh'
  const stage = document.querySelector('.stage'), wide = innerWidth / innerHeight > 1.7
  stage.style.cssText = `position:absolute;inset:${wide ? '4vh 1vw 4vh 45vw' : '25vh 0 4vh 34vw'};display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);justify-items:center`
  document.querySelector('.silhouette').style.cssText = `inset:auto;margin:0;opacity:1;animation:none;${wide ? 'left:-43vw;top:16vh;width:97vw;height:76vh' : 'left:-34vw;top:7vh;width:100vw;height:64vh'}`
  for (const el of document.querySelectorAll('.board .side')) el.remove()
  for (const el of document.querySelectorAll('[data-unused]')) el.style.opacity = 1
  document.querySelector('.pane-head').innerHTML = `<div style="position:absolute;left:4.500vw;top:${wide ? '8vh' : '5vh'};font:900 ${wide ? '10.500vw' : '13.200vw'}/.84 var(--sign);text-transform:uppercase;letter-spacing:-.01em">${text}</div>`
}, lines)

const trout = { stage: 'meet', first: EXAMPLE.trout, board: EXAMPLE.trout, found: ['trout'] }
const press = name => tab => tab.getByRole('button', { name }).click()
await Promise.all([
  take('draw', { board: EXAMPLE.trout }),
  take('trout', trout),
  take('in-a-person', trout, { act: press('Now put it in a person') }),
  take('stairs', { stage: 'stairs', first: EXAMPLE.trout, board: YOU, walls: { right: 'thin', left: 'medium' }, found: ['trout'], stairsTries: 2 }, { act: async tab => { await press('Try the stairs')(tab); await press('Hint')(tab) } }),
  take('newborn', { stage: 'newborn', first: EXAMPLE.trout, board: EXAMPLE.newborn, found: ['trout', 'you'] }, { act: async tab => { for (const start of [/^right/, /^left/]) await tab.locator('.picks label').filter({ hasText: start }).locator('input').check() } }),
  take('teachers', {}, { hash: 'teachers', act: press('Try a made-up class') }),
  take('cover', trout, { act: poster('Whose<br>heart is<br><span style="color:var(--fresh)">this?</span>') }),
  take('share', trout, { width: 1200, height: 630, scale: 1, act: poster('Whose<br>heart<br>is <span style="color:var(--fresh)">this?</span>') })
])
await browser.close()
console.log('Pictures saved in images/')
