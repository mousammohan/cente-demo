import { build } from 'vite'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const result = await build({
  publicDir: false,
  configFile: false,
  logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    target: 'safari16',
    write: false,
    minify: true,
    lib: { entry: 'pages.tsx', formats: ['iife'], name: 'Cente' },
  },
})
const { output } = Array.isArray(result) ? result[0] : result
const script = output
  .find((file) => file.type === 'chunk')
  .code.replace(/<\/script/gi, '<\\/script')
const read = (path) => readFileSync(path, 'utf8')
const data = (file, mime) =>
  'data:' + mime + ';base64,' + readFileSync(file).toString('base64')
const media = {}
for (const file of readdirSync('public/a').sort()) {
  const type = file.endsWith('mp4')
    ? 'video/mp4'
    : 'image/' + file.split('.').pop()
  media[file] = data('public/a/' + file, type)
}
const html = `<!doctype html>
<html lang="en"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#fbf1e4">
<title>CÉNTE — Beyond the Ordinary</title>
<meta name="description" content="Explore the CÉNTE streetwear collection, campaign stories and coordinated looks. Demonstration catalogue.">
<meta name="robots" content="noindex">
<link rel="icon" href="${data('public/favicon.svg', 'image/svg+xml')}">
<style>${read('app/globals.css')}</style>
</head>
<body>
<div id="root"></div><noscript>Enable JavaScript to browse CÉNTE.</noscript>
<script>window.centeMedia=${JSON.stringify(media)}</script>
<script>${script}</script>
<script type="text/plain" id="third-party-notices">${read('ThirdPartyNotices.txt')}</script></body></html>`
writeFileSync('index.html', html)
console.log(
  'Exported index.html with ' +
    Object.keys(media).length +
    ' assets, ' +
    Buffer.byteLength(html) +
    ' bytes',
)
