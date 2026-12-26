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
  const alternate = base + peer.replace(/(^|\/)index\.html$/, '$1')
  const localeLink = body.match(/<a [^>]*href="([^"]+)"[^>]*>文\/A<\/a>/)
  assert.equal(localeLink?.[1], alternate, 'Wrong language destination: ' + name)
  const menu = /^(en\/)?index\.html$/.test(name) ? 'home' : 'bar'
  for (const key of ['features', 'architecture', 'comparisons', 'guide']) {
    assert.ok(
      body.includes('aria-controls="' + menu + '-' + key + '"'),
      'Missing menu toggle: ' + name + ' ' + key
    )
    assert.ok(body.includes('id="' + menu + '-' + key + '"'), 'Missing menu links: ' + name + ' ' + key)
  }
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

// Both hero endpoints are local simulation buttons in each locale.
for (const file of ['index.html', 'en/index.html']) {
  const hero = html.get(file).split('id="anf-home"')[1].split('<main>')[0]
  for (const name of ['admin.example.test', 'docs.example.test']) {
    assert.ok(hero.includes('>' + name + '<'), file + ' missing ' + name)
    assert.ok(!hero.includes('href="https://' + name), 'The simulation must stay local')
  }
}
const director = makeDirector()
const phases = []
for (let i = 0; i < 480; i++) {
  const p = director.pose(i / 40)
  if (phases.at(-1) !== p.phase) phases.push(p.phase)
  if (p.target === 'admin') {
    assert.ok(!p.lit)
    assert.ok(p.outbound <= 1, 'Blocked data crossed the wall')
    assert.equal(p.returnTime, 0, 'Blocked site sent a response')
    assert.ok(['admin', 'blocked'].includes(p.phase))
  }
  if (p.phase === 'response') assert.ok(p.lit && p.outbound === 2 && p.returnTime > 0)
}
assert.deepEqual(phases, ['docs', 'allowed', 'received', 'response', 'done', 'admin', 'blocked', 'docs'])
// Interrupt a live request, then switch sites without resuming animation.
director.trigger(12, 'admin')
const denied = director.pose(14.28, true)
assert.equal(denied.phase, 'blocked')
assert.ok(denied.red > 0.95 && denied.yaw < -0.4)
director.trigger(14.28, 'docs', true)
const response = director.pose(14.28, true)
assert.equal(response.phase, 'response')
assert.ok(response.lit && response.yaw > 0.4 && !response.red)
director.trigger(14.28, 'admin', true)
assert.equal(director.pose(14.28).phase, 'blocked')
if (failures.size) throw Error([...failures].sort().join('\n'))
console.log(
  'Checked',
  html.size - 1,
  'pages and',
  refs,
  'internal references. Both search indexes and animation states passed.'
)
