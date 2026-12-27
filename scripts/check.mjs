import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'
import { runInNewContext } from 'node:vm'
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
let redirects = 0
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

// Test the actual pre-paint scripts emitted for the site and legacy redirects.
const checkedScripts = new Set()
function checkTheme(name, body) {
  const boot = body.split('</head>')[0].match(/<script id="anf-theme">([^<]+)<\/script>/)?.[1]
  assert.ok(boot, 'Missing theme initialization: ' + name)
  if (checkedScripts.has(boot)) return
  checkedScripts.add(boot)
  for (const saved of [null, 'light', 'dark', 'blocked']) {
    const localStorage = {
      getItem(key) {
        if (saved === 'blocked') throw Error('Storage disabled')
        return key === 'agentnetfence-theme' ? saved : null
      }
    }
    let dark
    const classList = {
      toggle(key, value) {
        if (key === 'dark') dark = value
      }
    }
    runInNewContext(boot, { localStorage, document: { documentElement: { classList } } })
    assert.equal(dark, saved !== 'light', 'Wrong initial theme for ' + saved + ': ' + name)
  }
}

for (const [name, body] of html) {
  checkTheme(name, body)
  if (name === '404.html') continue
  if (name.startsWith('en/')) {
    const target = base + name.slice(3).replace(/(^|\/)index\.html$/, '$1')
    assert.ok(body.includes('<link rel="canonical" href="' + target + '">'), name)
    checkLink(name, target)
    redirects++
    continue
  }
  assert.equal(
    body.match(/class="anf-appearance"/g)?.length,
    1,
    'Missing or duplicate theme button: ' + name
  )
  const zh = name.startsWith('zh/')
  const lang = zh ? 'zh-CN' : 'en-US'
  assert.ok(body.includes('<html lang="' + lang + '"'), 'Wrong page language: ' + name)
  if (!zh) assert.ok(html.has('en/' + name), 'Missing legacy link: ' + name)
  const peer = zh ? name.slice(3) : 'zh/' + name
  if (!html.has(peer)) failures.add('Missing translation: ' + peer)
  const alternate = base + peer.replace(/(^|\/)index\.html$/, '$1')
  const localeLink = body.match(/<a [^>]*href="([^"]+)"[^>]*>文\/A<\/a>/)
  assert.equal(localeLink?.[1], alternate, 'Wrong language destination: ' + name)
  const header = body.match(/<header class="VPNav"[^>]*>([\s\S]*?)<\/header>/)?.[1]
  assert.ok(header, 'Missing shared navigation: ' + name)
  for (const key of ['features', 'architecture', 'comparisons', 'guide']) {
    assert.ok(
      header.includes('aria-controls="bar-' + key + '"'),
      'Missing menu toggle: ' + name + ' ' + key
    )
    assert.ok(header.includes('id="bar-' + key + '"'), 'Missing menu links: ' + name + ' ' + key)
  }
  if (name === 'index.html' || name === 'zh/index.html') {
    for (const section of ['features', 'architecture']) {
      assert.ok(header.includes('href="#anf-' + section + '"'), 'Missing homepage shortcut: ' + section)
    }
  } else {
    const path = name.replace(/^zh\//, '')
    const section = path.split('/')[0]
    const crumb = body.match(/<nav class="[^"]*\bdoc-intro\b[^"]*"[^>]*>([\s\S]*?)<\/nav>/)?.[1]
    const sectionHref = base + (zh ? 'zh/' : '') + section + '/'
    assert.ok(crumb?.includes('href="' + sectionHref + '"'), 'Wrong section link: ' + name)
    const source = (zh ? 'zh/' : 'en/') + path.replace(/\.html$/, '.md')
    assert.ok(
      body.includes('href="https://github.com/gojue/anf-website/edit/master/docs/' + source + '"'),
      'Wrong article edit link: ' + name
    )
    assert.ok(
      body.includes('id="VPSidebarNav"') && body.includes('pager-link'),
      'Missing document navigation: ' + name
    )
    if (path === 'features/index.html') {
      assert.ok(
        body.includes('id="' + (zh ? '核心功能' : 'core-features') + '"'),
        'Missing original feature anchor: ' + name
      )
    }
  }
  if (!/<h1\b/.test(body)) failures.add('Missing title: ' + name)
  for (const m of body.matchAll(/<(?:a|img|script|link)\b[^>]*?\s(?:href|src)="([^"]+)"/g))
    checkLink(name, m[1])
}
const videoIds = new Set()
for (const locale of ['root', 'zh']) {
  const prefix = locale === 'root' ? '' : 'zh/'
  const index = [...files].find((f) => f.includes('@localSearchIndex' + locale + '.'))
  assert.ok(index, 'Missing local search index: ' + locale)
  assert.ok(
    read(join(dist, index)).includes('"' + base + prefix + 'guide/quick-start.html#'),
    'Wrong search result path: ' + locale
  )
  const main = html.get(prefix + 'index.html')
  assert.ok(main.includes(prefix ? '你的沙箱' : 'Your sandbox,'), 'Wrong homepage: ' + locale)
  const players = main.match(/<iframe\b[^>]*>/g) || []
  assert.equal(players.length, 1, 'Expected a single homepage video: ' + locale)
  const player = players[0]
  const videoId = player.match(/src="https:\/\/player\.mux\.com\/([a-zA-Z0-9]+)\?title=0"/)?.[1]
  assert.ok(videoId && !videoIds.has(videoId), 'Missing or duplicate Mux playback ID: ' + locale)
  videoIds.add(videoId)
  assert.ok(player.includes('loading="lazy"') && player.includes('allowfullscreen'))
  assert.ok(player.includes(prefix ? 'title="AgentNetFence 项目介绍"' : 'title="Meet AgentNetFence"'))
  assert.ok(
    main.indexOf('id="anf-docs"') < main.indexOf(player) &&
      main.indexOf(player) < main.indexOf('id="anf-faq"')
  )
  for (const id of [
    'anf-home',
    'anf-features',
    'anf-architecture',
    'anf-experiment',
    'anf-comparison',
    'anf-start',
    'anf-docs',
    'anf-video',
    'anf-faq'
  ]) {
    assert.ok(main.includes('id="' + id + '"'), 'Section ' + id)
  }
  for (const page of JSON.parse(
    read('docs/.vitepress/theme/components/home/reading.' + (prefix ? 'zh' : 'en') + '.json')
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
for (const file of ['index.html', 'zh/index.html']) {
  const hero = html.get(file).split('id="anf-home"')[1].split('<main>')[0]
  assert.ok(
    hero.includes('href="#anf-video"') &&
      hero.includes(file.startsWith('zh/') ? '观看视频' : 'Watch video'),
    'Missing hero video shortcut: ' + file
  )
  for (const id of ['anf-features', 'anf-start', 'anf-architecture']) {
    assert.ok(hero.includes('href="#' + id + '"'), file + ' missing hero shortcut ' + id)
  }
  const zh = file.startsWith('zh/')
  for (const [name, result] of [
    ['admin.example.test', zh ? '已拦截' : 'Blocked'],
    ['docs.example.test', zh ? '已放行' : 'Allowed']
  ]) {
    const button = hero
      .match(/<button\b[^>]*>[\s\S]*?<\/button>/g)
      ?.find((tag) => tag.includes('>' + name + '<'))
    assert.ok(button?.includes(result), file + ' missing policy result for ' + name)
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
  html.size - 1 - redirects,
  'pages,',
  redirects,
  'redirects and',
  refs,
  'internal references. Both search indexes and animation states passed.'
)
