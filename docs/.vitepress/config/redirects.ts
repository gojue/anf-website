import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { SiteConfig } from 'vitepress'
import { themeInit } from '../appearance'

// Keep bookmarked /en/ links working on static hosts, including subpath deployments.
export async function writeEnglishRedirects({ rewrites, outDir, site }: SiteConfig) {
  for (const [source, page] of Object.entries(rewrites.map)) {
    if (!source.startsWith('en/') || !page) continue
    const file = join(outDir, source.replace(/\.md$/, '.html'))
    const url =
      site.base +
      page
        .replace(/(^|\/)index\.md$/, '$1')
        .replace(/\.md$/, '.html')
        .split('/')
        .map(encodeURIComponent)
        .join('/')
    await mkdir(dirname(file), { recursive: true })
    await writeFile(
      file,
      `<!doctype html>
<html lang="en-US"><head><meta charset="utf-8">
<meta name="color-scheme" content="dark light">
<script id="anf-theme">${themeInit}</script>
<style>html{color-scheme:light;background:#f5f9ff;color:#132846}a{color:#165cbe}
html.dark{color-scheme:dark;background:#010416;color:#edf4ff}.dark a{color:#9ce4ff}</style>
<title>AgentNetFence</title>
<link rel="canonical" href="${url}">
<script>location.replace(document.querySelector('link[rel=canonical]').href + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${url}"></noscript>
</head><body><a href="${url}">Continue to AgentNetFence</a></body></html>`
    )
  }
}
