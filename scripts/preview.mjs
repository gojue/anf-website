// VitePress 1.x preview ignores --host. Serve the same static output on loopback only.
export default {
  base: process.env.SITE_BASE || '/',
  appType: 'mpa',
  build: { outDir: 'docs/.vitepress/dist' },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true }
}
