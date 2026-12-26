import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'
import { makeDirector } from '../docs/.vitepress/theme/components/animation/pose.js'

const dist = 'docs/.vitepress/dist'
const read = (file) => readFileSync(file, 'utf8')
const files = new Set(
  readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) =>
      join(e.parentPath, e.name)
        .slice(dist.length + 1)
        .split(sep)
        .join('/')
    )
)
const html = new Map([...files].filter((f) => f.endsWith('.html')).map((f) => [f, read(join(dist, f))]))
const base = process.env.SITE_BASE || '/'
const origin = 'https://website.test'
const failures = new Set()
let refs = 0
function checkLink(source, link) {
  if (!link || link.startsWith('data:')) return
  const url = new URL(link, origin + base + source)
  if (url.origin !== origin) return
  const path = decodeURIComponent(url.pathname)
  if (!path.startsWith(base)) {
    failures.add(source + ' outside base path: ' + link)
    return
  }
  const file = path.slice(base.length) + (path.endsWith('/') ? 'index.html' : '')
  if (!files.has(file)) failures.add(source + ' missing target: ' + link)
  if (url.hash && html.has(file)) {
    const id = decodeURIComponent(url.hash.slice(1))
    if (!html.get(file).includes('id="' + id + '"')) failures.add(source + ' missing anchor: ' + link)
  }
  refs++
}

for (const [name, body] of html) {
  if (name === '404.html') continue
  const peer = name.startsWith('en/') ? name.slice(3) : 'en/' + name
  if (!html.has(peer)) failures.add('Missing translation: ' + peer)
  if (!/<h1\b/.test(body)) failures.add('Missing title: ' + name)
  for (const m of body.matchAll(/<(?:a|img|script|link)\b[^>]*?\s(?:href|src)="([^"]+)"/g))
    checkLink(name, m[1])
}
for (const locale of ['root', 'en']) {
  assert.ok(
    [...files].some((f) => f.includes('@localSearchIndex' + locale + '.')),
    'Missing local search index: ' + locale
  )
  const prefix = locale === 'root' ? '' : 'en/'
  const main = html.get(prefix + 'index.html')
  for (const id of [
    'anf-home',
    'anf-features',
    'anf-architecture',
    'anf-experiment',
    'anf-comparison',
    'anf-start',
    'anf-docs',
    'anf-faq'
  ]) {
    assert.ok(main.includes('id="' + id + '"'), 'Section ' + id)
  }
  for (const page of JSON.parse(
    read('docs/.vitepress/theme/components/home/reading.' + (prefix ? 'en' : 'zh') + '.json')
  )) {
    checkLink(prefix + 'index.html', base + prefix + page.path + '.html')
  }
}

const demo = JSON.parse(read('docs/.vitepress/theme/components/home/commands.json'))
const config = JSON.parse(read('docs/public/examples/slots.json'))
const { rules } = config.bindings.find((b) => b.vm === 'vm-a')
assert.ok(rules.internal_domains.includes('docs.example.test'))
assert.ok(!rules.internal_domains.includes('admin.example.test'))
for (const host of ['docs.example.test', 'admin.example.test']) assert.ok(demo[1].includes(host))

// The opening sequence demonstrates both outcomes before later shots become random.
const director = makeDirector(() => 0.6)
let turns = new Set(),
  shots = new Set()
for (let i = 0; i < 600; i++) {
  const pose = director.pose(i / 40)
  if (Math.abs(pose.yaw) > 0.35) turns.add(Math.sign(pose.yaw))
  if (pose.u >= 0 && pose.u < 0.4) shots.add(pose.red > 0.5 ? 'blocked' : 'allowed')
}
assert.equal(turns.size, 2)
assert.equal(shots.size, 2)
if (failures.size) throw Error([...failures].sort().join('\n'))
console.log(
  'Checked',
  html.size - 1,
  'pages and',
  refs,
  'internal references. Both search indexes and animation states passed.'
)
