import { halo, ramp, mix } from './common.js'
const { sin, PI } = Math
const clamp = (x) => Math.max(0, Math.min(1, x))
const night = { request: '#61ddff', response: '#61ffe6', denied: '#ff6479' }
const daylight = { request: '#0658d6', response: '#008576', denied: '#db1641' }
function guard(g, px, py, r, bad, a, flash, ink) {
  if (a <= 0) return
  g.save()
  g.translate(px, py)
  g.globalAlpha = a
  halo(g, 0, 0, 3.35 * r, bad ? '#ff254f' : '#08bfff', 0.56)
  if (flash > 0 && flash < 1) {
    g.save()
    g.globalAlpha *= 1 - flash
    g.beginPath()
    g.ellipse(0, 0, r * (1.03 + flash), r * (1.1 + 2 * flash), 0, 0, PI * 2)
    g.strokeStyle = ink
    g.lineWidth = 1.5
    g.stroke()
    g.restore()
  }
  g.scale(r, r)
  g.lineWidth = 0.112
  g.strokeStyle = bad ? '#ffacb7' : '#9cffff'
  g.fillStyle = bad ? '#74162f' : '#004d9b'
  g.beginPath()
  g.moveTo(0, -1.1)
  g.lineTo(0.94, -0.75)
  g.lineTo(0.94, -0.07)
  g.quadraticCurveTo(0.94, 0.69, 0, 1.14)
  g.quadraticCurveTo(-0.94, 0.69, -0.94, -0.07)
  g.lineTo(-0.94, -0.75)
  g.closePath()
  g.fill()
  g.stroke()
  g.lineWidth = 0.185
  g.strokeStyle = '#f8ffff'
  g.beginPath()
  if (bad) {
    g.moveTo(-0.36, -0.37)
    g.lineTo(0.36, 0.35)
    g.moveTo(0.36, -0.37)
    g.lineTo(-0.36, 0.35)
  } else {
    g.moveTo(-0.48, -0.055)
    g.lineTo(-0.115, 0.31)
    g.lineTo(0.46, -0.36)
  }
  g.stroke()
  g.restore()
}
export function drawFlow(g, p, box, layout, light) {
  const { u, bad, side } = p
  const { W, H, x, y, S, siteX, siteY, orb } = layout
  // A denied route terminates at the moving glass edge.
  const gate = box.top[side === 1 ? 1 : 3][0] * S + x
  const end = side > 0 ? W - siteX : siteX
  const Y = y + 0.115 * S
  const start = x + (p.dx + sin(p.body) * 0.081) * S
  const startY = y + (p.dy + 0.058) * S
  const palette = light ? daylight : night
  const line = bad ? palette.denied : palette.request
  const ice = palette.response
  const R = Math.max(8, Math.min(18, S * 0.052))
  const scale = Math.max(0.8, Math.min(1.38, S / 220))
  const range = bad ? 4.21 : 6.41
  const fade = 1 - ramp(range - 0.74, range, u)
  const arrived = ramp(3.04, 3.24, u)
  const ack = ramp(0, 1.58, p.returnTime)
  // 0 is the chest, 1 the policy boundary, and 2 the remote site.
  const point = (q) => {
    if (q <= 1) {
      const k = clamp(q)
      return [mix(start, gate, k), mix(startY, Y, k * k * (3 - 2 * k)) + 0.052 * S * sin(PI * k)]
    }
    const k = clamp(q - 1)
    return [mix(gate, end, k), mix(Y, siteY, k * k * (3 - 2 * k)) - 0.027 * S * sin(PI * k)]
  }
  function segment(lo, hi, alpha, width, ink) {
    if (hi <= lo || alpha <= 0) return
    const n = Math.max(3, Math.ceil((hi - lo) * 32))
    g.globalAlpha = alpha * fade
    g.beginPath()
    for (let i = 0; i <= n; i++) g.lineTo(...point(mix(lo, hi, i / n)))
    g.lineWidth = width * scale
    g.strokeStyle = ink
    g.stroke()
  }
  function path(lo, hi, ink, power) {
    segment(lo, hi, 0.08 * power, 11, ink)
    segment(lo, hi, 0.22 * power, 4.4, ink)
    segment(lo, hi, 0.94 * power, 1.4, ink)
  }
  // Directional marks stay on a continuous route. No free-flying particles.
  function train(q, back, count, ink) {
    const sign = back ? -1 : 1
    const stop = bad ? 1 : 2
    for (let i = 0; i < count; i++) {
      const v = q - i * sign * (back ? 0.167 : 0.137)
      if (v <= 0 || v >= stop) continue
      const [a, b] = point(v),
        [c, d] = point(v + sign * 0.01)
      const power = clamp(Math.min(v, stop - v) * 15)
      g.save()
      g.translate(a, b)
      g.rotate(Math.atan2(d - b, c - a))
      g.globalAlpha = fade * power * (1 - i / (count + 0.9))
      halo(g, 0, 0, 12 * scale, ink, 0.85, 0.8)
      g.scale(scale, scale)
      g.beginPath()
      g.lineWidth = 2.45
      g.strokeStyle = i ? '#daffff' : '#ffffff'
      if (i === 0) {
        g.moveTo(-3, -3.9)
        g.lineTo(1.4, 0)
        g.lineTo(-3, 3.9)
      } else {
        g.moveTo(-2.9, 0)
        g.lineTo(1.75, 0)
      }
      g.stroke()
      g.restore()
    }
  }
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.save()
  if (bad) {
    g.beginPath()
    g.rect(gate, 0, W - gate, H)
    g.clip()
  }
  const r = bad ? 1 - ramp(2.55, 3.45, u) : 1
  path(0, 1, line, 0.23 * ramp(0.5, 0.88, u) * r)
  path(0, p.outbound, line, 0.91 * r)
  if (p.returnTime > 0) {
    path(2 - 2 * ack, 2, ice, 0.95)
    train(2 - p.returnTime * 1.65, true, 6, ice)
    train(2 - (p.returnTime - 0.55) * 1.65, true, 4, ice)
  } else {
    // The last few marks disappear into the shield or server behind the arrow.
    const tail = Math.max(0, u - (bad ? 1.97 : 3.04))
    train(p.outbound + tail, false, 4, line)
  }
  g.globalAlpha = fade * (ramp(0.54, 0.93, u) * r)
  halo(g, start, startY, 0.069 * S, line, 0.84)
  if (!bad) {
    const received = ramp(4.66, 4.95, u) * (1 - ramp(5.05, 5.87, u))
    halo(g, start, startY, 0.132 * S, ice, received * 0.95)
    if (received > 0.03) {
      g.globalAlpha = received * 0.85
      g.beginPath()
      g.arc(start, startY, (0.047 + 0.024 * sin(PI * received)) * S, 0, 2 * PI)
      g.lineWidth = 1.3 * scale
      g.strokeStyle = ice
      g.stroke()
    }
  }
  g.restore()
  if (!bad && arrived > 0) {
    g.globalAlpha = fade * arrived
    halo(g, end, siteY, orb * 2.45, '#20efff', 0.62)
    const k = clamp((u - 3.03) / 0.92)
    g.globalAlpha *= 1 - k
    g.beginPath()
    g.arc(end, siteY, orb * (1.01 + 1.12 * k), 0, PI * 2)
    g.strokeStyle = ice
    g.lineWidth = 1.7
    g.stroke()
  }
  if (bad && u > 1.86) {
    const hold = fade * ramp(1.86, 2.05, u)
    g.globalAlpha = hold
    const grad = g.createLinearGradient(gate, Y - 0.3 * S, gate, Y + 0.3 * S)
    grad.addColorStop(0, '#ff1a4e00')
    grad.addColorStop(0.5, '#ff496a')
    grad.addColorStop(1, '#ff1a4e00')
    g.strokeStyle = grad
    g.lineWidth = 3 * scale
    g.beginPath()
    g.moveTo(gate, Y - 0.3 * S)
    g.lineTo(gate, Y + 0.3 * S)
    g.stroke()
  }
  guard(g, gate, Y, R, bad, fade * ramp(1.85, 2.12, u), clamp((u - 1.94) / 0.89), line)
  g.restore()
}
