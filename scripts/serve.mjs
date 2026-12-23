import { watch } from 'node:fs'
import { build } from './build.mjs'
import { devServer } from './dev-server.mjs'

build()
if (process.argv.includes('--watch')) {
  let timer
  watch('src', () => {
    clearTimeout(timer)
    timer = setTimeout(() => { try { build() } catch (err) { console.error(err.message) } }, 120)
  })
}
const server = devServer()
server.listen(Number(process.env.PORT || 4190), '127.0.0.1', () => console.log('Open http://127.0.0.1:' + server.address().port + '/'))
