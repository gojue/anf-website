import { halo, ramp, mix, streak, dot } from './common.js'
import { led } from './bot.js'

export function pulse(g, p, box, compact) {
  const {
    u,
    shot: { red, side, slope }
  } = p
  if (u < -0.58 || u > 1.31) return
  const { sin, abs, max, min, cos, PI } = Math
  const hue = red ? '#ff1634' : '#00c8ff',
    tint = red ? '#ff5265' : '#62edff'
  const glow = red ? '#ff1220' : '#006bff'
  const eye = led(p, side)
  const start = [eye[0] + p.dx, eye[1] + p.dy]
  const wallIndex = side === 1 ? 1 : 3
  const xWall = box.top[wallIndex][0]
  const distance = Math.abs(xWall - start[0])
  // The optical path intersects the near edge at this projected point.
  const endY = start[1] + distance * slope
  const hit = [xWall, endY]
  const maxDist = red ? distance : compact ? 1.18 : 2.13
  const advance = 8.4
  const lead = min(maxDist, max(0, u * advance))
  const back = min(maxDist, max(0, (u - 0.58) * advance))
  const point = (d) => [start[0] + side * d, start[1] + slope * d]
  const since = u - distance / advance
  const linger = ramp(-0.012, 0.044, since) * (1 - ramp(0.511, 1.15, since))
  const power = (0.94 + 0.06 * sin(u * 49)) * p.charge
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.lineCap = 'round'
  for (const j of [-1, 1]) {
    const a = led(p, j)
    halo(g, a[0] + p.dx, a[1] + p.dy, 0.107, glow, power * 0.74)
    halo(g, a[0] + p.dx, a[1] + p.dy, 0.043, tint, power * 0.83)
  }
  if (u < 0.07) {
    const k = ramp(-0.55, 0, u)
    g.globalAlpha = k * (1 - ramp(-0.008, 0.068, u))
    const r = 0.108 * (1 - k) + 0.016
    for (let i = 0; i < 10; i++) {
      const a = i * 2.399 + u * 3
      const dx = 0.72 * cos(a),
        dy = 0.72 * sin(a)
      const v = r * (1 + (i % 3) * 0.24)
      dot(g, [start[0] + v * dx, start[1] + v * dy], 0.0032, tint)
    }
    g.globalAlpha = 1
  }
  if (lead > back) {
    const begin = point(back),
      end = point(lead)
    // Saturated edge, coloured core and a thin white glint along the moving pulse.
    g.save()
    g.globalCompositeOperation = 'source-over'
    g.globalAlpha = 0.9
    streak(g, [begin, end], 0.02, hue)
    g.restore()
    for (const [width, color] of [
      [0.105, glow + '16'],
      [0.064, glow + '2e'],
      [0.034, hue + '52'],
      [0.012, hue],
      [0.0055, '#ffffff']
    ]) {
      streak(g, [begin, end], width, color)
    }
    if (lead < maxDist || red) {
      halo(g, ...end, 0.093, hue, 0.84)
      dot(g, end, 0.01, '#fffafa')
    }
    for (let j = 0; j < 11; j++) {
      const r = (j * 0.618 + u * 3.1) % 1
      const a = point(mix(back, lead, r))
      a[1] += 0.026 * sin(j * 23 + 0.54)
      dot(g, a, 0.002 * (1 + 0.51 * cos(j)), tint)
    }
  }
  if (linger > 0) {
    const facet = side === 1 ? box.wall(1, 2) : box.wall(2, 3)
    g.save()
    g.beginPath()
    facet.forEach((pt) => g.lineTo(...pt))
    g.closePath()
    g.clip()
    const opacity = (red ? 1 : 0.46) * linger
    g.globalAlpha = opacity
    halo(g, ...hit, 0.325, glow, 0.94)
    // A reflected hexagonal grid lights up only at a blocked request.
    if (red) {
      g.save()
      g.translate(...hit)
      g.transform(-side, 0.3, 0, 1, 0, 0)
      const radius = 0.034
      for (let i = 0; i < 6; i++)
        for (let j = -6; j <= 6; j++) {
          const x = 1.5 * radius * i,
            y = Math.sqrt(3) * radius * (j + (i % 2) * 0.5)
          const r = Math.hypot(x, y)
          const a = opacity * max(0, 1 - r / 0.3) * (0.42 + 0.51 * sin(since * 16 - r * 32))
          if (a < 0.025 || r > since * 1.52) continue
          g.globalAlpha = a
          const pts = Array.from({ length: 7 }, (_, n) => [
            x + radius * cos((n * PI) / 3),
            y + radius * sin((n * PI) / 3)
          ])
          streak(g, pts, 0.0022, '#ff5d69', '#ff121d4d')
        }
      g.restore()
    }
    for (let i = 0; i < 3; i++) {
      const rad = (since - 0.173 * i) * 1.73
      if (rad < 0 || rad >= 1) continue
      g.globalAlpha = (1 - rad) * opacity
      g.beginPath()
      g.ellipse(...hit, 0.012 + rad * 0.18, 0.019 + rad * 0.28, 0.085 * side, 0, PI * 2)
      g.lineWidth = 0.004
      g.strokeStyle = tint
      g.stroke()
    }
    g.restore()
    g.globalAlpha = linger
    if (red) {
      const top = box.top[wallIndex],
        bottom = box.bottom[wallIndex]
      streak(g, [top, bottom], 0.014, '#ff222e6b')
      streak(g, [top, bottom], 0.005, '#ff6773')
      g.save()
      g.beginPath()
      facet.forEach((pt) => g.lineTo(...pt))
      g.closePath()
      g.clip()
      for (let i = 0; i < 96; i++) {
        const life = (since - 0.0058 * i) / (0.29 + 0.42 * abs(sin(i * 747.7)))
        if (life < 0 || life >= 1) continue
        const dx = 0.045 + 0.246 * abs(sin(i * 21.0314)),
          dy = 0.253 * sin(i * 13.614) - slope * 0.215
        const speed = (f) => 1 - (1 - f) ** 2
        const bounce = (f) => [xWall - side * dx * speed(f), endY + dy * speed(f) + 0.089 * f * f]
        const a = bounce(life),
          b = bounce(max(0, life - 0.044))
        g.globalAlpha = (1 - life) * 0.93
        streak(g, [b, a], 0.0019 + 0.0033 * abs(sin(i * 92)), i % 3 ? '#ff4246' : '#ffb595')
        if (i % 5 === 0) halo(g, ...a, 0.023, hue, 0.84)
      }
      g.restore()
    }
    g.globalAlpha = linger
    halo(g, ...hit, 0.139, glow, 0.93)
    halo(g, ...hit, 0.061, tint, 0.94)
    if (!red) halo(g, ...hit, 0.17, tint, 0.54, 0.041)
    halo(g, ...hit, 0.006, tint, 0.54, 14)
    dot(g, hit, 0.011, '#ffffff')
  }
  g.restore()
}
