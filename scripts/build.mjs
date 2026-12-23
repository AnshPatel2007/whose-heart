// Builds one HTML file that works from disk, in a classroom with no internet, or on a web host.
// Every source file sits directly in src/. Only the pinned production runtimes are bundled with them.
import ts from 'typescript'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const read = name => readFileSync(name, 'utf8')
const packages = {
  'react': 'react/cjs/react.production.js',
  'react/jsx-runtime': 'react/cjs/react-jsx-runtime.production.js',
  'react-dom': 'react-dom/cjs/react-dom.production.js',
  'react-dom/client': 'react-dom/cjs/react-dom-client.production.js',
  'scheduler': 'scheduler/cjs/scheduler.production.js'
}
const fonts = {
  TEXT_FONT: ['@fontsource-variable/atkinson-hyperlegible-next', 'atkinson-hyperlegible-next-latin-wght-normal.woff2'],
  SIGN_FONT: ['@fontsource-variable/big-shoulders', 'big-shoulders-latin-wght-normal.woff2']
}
const styles = ['base.css', 'board.css', 'screens.css']

export function build() {
  const files = readdirSync('src').sort() // the same order on every system, so every build is identical
  const missed = files.filter(name => name.endsWith('.css') && !styles.includes(name))
  if (missed.length) throw new Error('Not in the build: ' + missed.join(', '))

  const code = Object.fromEntries(Object.entries(packages).map(([id, path]) => [id, read('node_modules/' + path)]))
  for (const file of files.filter(name => /\.tsx?$/.test(name))) {
    code['./' + file] = ts.transpileModule(read('src/' + file), {
      fileName: file,
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX }
    }).outputText
  }
  const js = '(function(){const modules={' +
    Object.entries(code).map(([id, body]) => JSON.stringify(id) + ':function(module,exports,require){\n' + body + '\n}').join(',\n') +
    '},cache=Object.create(null);function load(id){if(!cache[id]){const m=cache[id]={exports:{}};modules[id](m,m.exports,load)}return cache[id].exports}load("./main.tsx")})()'

  let css = styles.map(name => read('src/' + name)).join('\n')
  for (const [slot, [pack, file]] of Object.entries(fonts)) css = css.replace(slot, () => 'data:font/woff2;base64,' + readFileSync(`node_modules/${pack}/files/${file}`).toString('base64'))
  const notices = ['react', 'react-dom', 'scheduler', ...Object.values(fonts).map(f => f[0])].map(name => name + '\n' + read('node_modules/' + name + '/LICENSE')).join('\n').replaceAll('-->', '-- >')

  const page = read('src/index.html')
    .replace('/* CSS */', () => css)
    .replace('/* JS */', () => js.replace(/<\/script/gi, '<\\/script'))
    .replace('<!-- NOTICES -->', () => '<!--\n' + notices + '\n-->')
  mkdirSync('dist', { recursive: true })
  writeFileSync('dist/index.html', page)
  if (existsSync('images/share.png')) copyFileSync('images/share.png', 'dist/share.png') // only for link previews; the page never loads it
  console.log('Built dist/index.html (' + Math.ceil(Buffer.byteLength(page) / 1024) + ' KB)')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) build()
