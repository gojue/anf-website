export function halo(g, x, y, r, hex, power = 1, ratio = 1) {
  g.save()
  g.translate(x, y)
  g.scale(r, r * ratio)
  const l = g.createRadialGradient(0, 0, 0, 0, 0, 1)
  l.addColorStop(0, hex)
  l.addColorStop(0.3, hex + '75')
  l.addColorStop(0.62, hex + '21')
  l.addColorStop(1, hex + '00')
  g.globalAlpha *= power
  g.fillStyle = l
  g.fillRect(-1, -1, 2, 2)
  g.restore()
}
export function ramp(a, b, x) {
  let u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export function mix(a, b, f) {
  return a + (b - a) * f
}
export function between(a, b, t) {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t)]
}
export function streak(g, pts, width, ink, fill) {
  g.beginPath()
  for (const p of pts) g.lineTo(...p)
  if (fill) {
    g.closePath()
    g.fillStyle = fill
    g.fill()
  }
  if (ink) {
    g.lineWidth = width
    g.strokeStyle = ink
    g.stroke()
  }
}
export function fillRamp(g, a, b, ...colors) {
  const grd = g.createLinearGradient(...a, ...b)
  colors.forEach((c, i) => grd.addColorStop(i / (colors.length - 1), c))
  return grd
}
export function dot(g, pos, r, c) {
  g.beginPath()
  g.arc(...pos, r, 0, Math.PI * 2)
  g.fillStyle = c
  g.fill()
}
