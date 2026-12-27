// Keep VitePress's heading offsets and scroll positions in the same coordinate system.
// Scale CSS lengths at build time instead of applying zoom to the document.
const scale = 0.9

// Leave URLs, quoted strings and 1px hairlines intact.
const pixels = /url\([^)]*\)|"[^"]*"|'[^']*'|(?<![\w.])(\d+(?:\.\d+)?)px\b/g

function scalePixels(value) {
  return value.replace(pixels, (token, px) =>
    Number(px) > 1 ? Number((px * scale).toFixed(3)) + 'px' : token
  )
}

export default {
  plugins: [
    {
      postcssPlugin: 'anf-site-scale',
      Once(root) {
        root.walkDecls((decl) => {
          if (decl.value.includes('px')) decl.value = scalePixels(decl.value)
        })
        // Scale container thresholds, but keep media queries aligned with VitePress's JS breakpoints.
        root.walkAtRules('container', (rule) => {
          rule.params = scalePixels(rule.params)
        })
      }
    }
  ]
}
