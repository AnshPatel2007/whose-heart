import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

export const devServer = () => createServer((request, response) => {
  if (!['/', '/index.html'].includes(request.url.split('?')[0])) return void response.writeHead(404).end()
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
  response.end(readFileSync('dist/index.html'))
})
