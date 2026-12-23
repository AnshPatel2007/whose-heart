// Runs every browser test at the same time and reports each one.
import { spawn } from 'node:child_process'

const jobs = [['browser-mouse.mjs'], ['browser-touch.mjs'], ['browser-keyboard.mjs'], ['browser-hearts.mjs', 'a'], ['browser-hearts.mjs', 'b'], ['browser-pages.mjs']]
const results = await Promise.all(jobs.map(([file, ...args]) => new Promise(done => {
  const child = spawn(process.execPath, ['tests/' + file, ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
  let text = ''
  child.stdout.on('data', d => { text += d }); child.stderr.on('data', d => { text += d })
  const late = setTimeout(() => { text += '\nStopped: took too long'; child.kill() }, process.env.CI ? 360000 : 120000)
  child.on('close', code => { clearTimeout(late); console.log((code ? 'FAILED ' + file + '\n' : '') + text.trim().slice(0, 2500)); done(code) })
})))
process.exitCode = results.some(Boolean) ? 1 : 0
