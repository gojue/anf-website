export function makeSky() {
  const { min, max, sin, PI } = Math
  let seed = 29613
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const stars = Array.from({ length: 76 }, () => [random(), random(), random(), random() * 2 * PI])
  // Fibre height at the glass, crest, crossover and exit, in sandbox widths.
  // The last two strands carry narrow, travelling reflections.
  const strands = [
    [0.366, 0.365, 0.336, 0.272, -0.12, 0, 0.9, 0.51],
    [0.362, 0.358, 0.358, 0.3, -0.22, 0, 1, 0.6],
    [0.369, 0.38, 0.354, 0.334, -0.02, 0, 1, 0.55],
    [0.375, 0.405, 0.389, 0.399, 0.3, 0, 1.2, 0.65],
    [0.365, 0.398, 0.416, 0.444, 0.32, 0, 1.4, 0.6],
    [0.383, 0.459, 0.399, 0.372, 0.23, 2, 1, 0.48],
    [0.376, 0.417, 0.367, 0.316, 0.16, 2, 1, 0.45],
    [0.382, 0.439, 0.374, 0.346, 0.29, 0, 1.45, 0.72],
    [0.366, 0.388, 0.386, 0.418, 0.29, 1, 1.18, 0.65],
    [0.371, 0.372, 0.389, 0.448, 0.3, 0, 1.45, 0.73],
    [0.367, 0.388, 0.367, 0.289, -0.02, 1, 1.9, 0.98],
    [0.382, 0.438, 0.386, 0.364, 0.33, 1, 2.4, 1]
  ]
  const daylight = ['#3867db', '#0793cf', '#7267cb']
  const colors = ['#326fff', '#1b9bff', '#645dff']
  const tracks = [-1, 1].map((side) => ({
    side,
    fibers: strands.map((spec, index) => ({
      spec,
      index,
      phase: random() * 6.28,
      drift: random() * 0.05 - 0.025,
      weight: random() * 0.28 + 0.72
    }))
  }))
  function haze(g, x, y, rx, ry, color, strength = 1, angle = 0) {
    g.save()
    g.translate(x, y)
    if (angle) g.rotate(angle)
    g.scale(rx, ry)
    const light = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    light.addColorStop(0, color)
    light.addColorStop(0.31, color + '88')
    light.addColorStop(0.68, color + '23')
    light.addColorStop(1, color + '00')
    g.globalAlpha *= strength
    g.fillStyle = light
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  function backdrop(g, W, H, cx, cy, S, light) {
    g.fillStyle = light ? '#f5f9ff' : '#000314'
    // Cover the entire cached bitmap, including the last fractional CSS pixel.
    g.fillRect(0, 0, Math.ceil(W), Math.ceil(H))
    if (light) {
      // Blue refraction and a soft contact shadow under the glass.
      haze(g, cx, cy - 0.1 * S, 1.35 * S, 1.5 * S, '#8fcfff', 0.54)
      haze(g, cx, cy + 0.21 * S, 1.12 * S, S, '#659eff', 0.39)
      haze(g, cx, cy + 0.445 * S, 1.35 * S, 0.23 * S, '#3988ec', 0.55)
      haze(g, cx, cy + 0.49 * S, 0.65 * S, 0.14 * S, '#1dd3ef', 0.57)
    } else {
      g.globalCompositeOperation = 'lighter'
      haze(g, cx, cy - 0.095 * S, 1.25 * S, 1.29 * S, '#031954', 0.6)
      haze(g, cx, cy + 0.2 * S, S, S, '#101c65', 0.64)
      haze(g, cx, cy + 0.42 * S, W * 0.74, S * 0.74, '#021449', 0.64)
      haze(g, cx, cy + 0.47 * S, S * 1.56, S * 0.27, '#0642b5', 0.43)
      haze(g, cx, cy + 0.495 * S, S * 0.66, S * 0.19, '#087fff', 0.42)
      haze(g, cx, cy + 0.525 * S, S * 0.13, S * 0.122, '#50acff', 0.54)
      // The reflections on the floor stay fixed while the glass catches the light.
      for (const side of [-1, 1]) {
        haze(g, cx + side * 0.49 * S, cy + 0.411 * S, S * 0.018, S * 0.134, '#43c2ff', 0.72)
      }
    }
    for (const side of [-1, 1]) {
      haze(g, cx + side * 0.552 * S, cy + 0.406 * S, S * 0.54, S * 0.025, '#478fff', 0.36, side * 0.206)
      haze(g, cx + side * 0.476 * S, cy + 0.422 * S, S * 0.096, S * 0.181, '#407af3', 0.44)
    }
    for (const [u, v, q] of stars) {
      if (v > 0.68) continue
      g.globalAlpha = 0.09 + 0.29 * q * q
      const radius = (0.42 + q * 0.96) * max(0.53, min(1.18, S / 480))
      g.fillStyle = q > 0.88 ? '#62beff' : '#437cff'
      g.beginPath()
      g.arc(u * W, v * H, radius, 0, 2 * PI)
      g.fill()
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
  }
  let layer = null,
    signature = ''
  return function sky(g, W, H, cx, cy, S, t, light) {
    if (!(W > 0 && H > 0 && S > 0)) return
    g.save()
    // Cache the atmospheric gradients in CSS pixels. Moving points and
    // filaments retain the caller's full device-pixel resolution.
    const key = [W, H, cx, cy, S, light].join('/')
    if (!layer && typeof document !== 'undefined' && document.createElement) {
      layer = document.createElement('canvas')
      if (!layer?.getContext?.('2d')) layer = null
    }
    if (layer) {
      if (key !== signature) {
        layer.width = Math.ceil(W)
        layer.height = Math.ceil(H)
        backdrop(layer.getContext('2d'), W, H, cx, cy, S, light)
        signature = key
      }
      g.drawImage(layer, 0, 0, W, H)
    } else backdrop(g, W, H, cx, cy, S, light)
    const brightness = light ? 0.53 : 0.7
    const palette = light ? daylight : colors
    g.globalCompositeOperation = light ? 'source-over' : 'lighter'
    g.lineCap = 'round'
    const px = max(0.48, min(1.32, S / 475)),
      wall = 0.495 * S
    for (let i = 0; i < stars.length; i += 5) {
      const [u, v, r, p] = stars[i]
      if (v > 0.67) continue
      g.globalAlpha = (0.46 + 0.42 * sin(t * (0.52 + r) + p)) * 0.88
      g.fillStyle = light ? '#2f78ed' : '#63baff'
      g.beginPath()
      g.arc(u * W, v * H, (0.7 + r) * px, 0, 2 * PI)
      g.fill()
    }
    g.globalAlpha = 1
    for (const { side, fibers } of tracks) {
      const span = max(S * 0.31, (side < 0 ? cx : W - cx) - wall)
      g.save()
      g.translate(cx, cy)
      g.scale(side, 1)
      haze(g, wall + span * 0.43, S * 0.38, span * 0.61, S * 0.105, '#133dac', brightness * 0.26)
      for (const { spec, index, phase, drift, weight } of fibers) {
        const [enter, first, mid, exit, slope, type, width, alpha] = spec
        const color = palette[type],
          wave = t * 0.54 + phase
        const y0 = S * (enter + 0.008 * sin(wave))
        const y1 = S * (first + 0.021 * sin(wave + 0.9) + 0.007 * side)
        const y2 = S * (mid + 0.022 * sin(0.59 * t + side * 0.87 + index * 0.25))
        const y3 = S * (exit + drift + 0.029 * sin(wave + 1.3))
        const tension = side === 1 ? 0.33 : 0.283
        const d0 = (y1 - y0) * 0.6,
          d1 = (y2 - y1) * 0.28
        const d2 = (y3 - y1) * 0.255,
          d3 = slope * S * 0.14
        const x1 = wall + span * tension,
          x2 = wall + span * 0.56
        const inside = max(0, wall - S * 0.332)
        const insideTangent = min(S * 0.082, (d0 * S * 0.332) / (span * tension))
        g.beginPath()
        g.moveTo(inside, 0.306 * S)
        g.bezierCurveTo(inside + 0.113 * S, 0.34 * S, wall - 0.111 * S, y0 - insideTangent, wall, y0)
        g.strokeStyle = color
        g.lineWidth = width * px * 0.85
        g.globalAlpha = alpha * brightness * 0.057
        g.stroke()
        g.beginPath()
        g.moveTo(wall, y0)
        g.bezierCurveTo(wall + (span * tension) / 3, y0 + d0, x1 - (span * tension) / 3, y1 - d1, x1, y1)
        g.bezierCurveTo(
          x1 + (span * (0.56 - tension)) / 3,
          y1 + d1,
          x2 - (span * (0.56 - tension)) / 3,
          y2 - d2,
          x2,
          y2
        )
        g.bezierCurveTo(
          x2 + (span * 0.44) / 3,
          y2 + d2,
          wall + span * (1 - 0.44 / 3),
          y3 - d3,
          wall + span,
          y3
        )
        if (index >= 7) {
          const ink = g.createLinearGradient(wall, 0, wall + span, 0)
          ink.addColorStop(0, light ? color : '#75efff')
          ink.addColorStop(0.06, color)
          if (!light && index >= 10) {
            const glint = 0.5 + 0.39 * sin(0.84 * t + phase)
            ink.addColorStop(glint - 0.048, color)
            ink.addColorStop(glint, '#efffff')
            ink.addColorStop(glint + 0.048, color)
          }
          ink.addColorStop(1, color + '70')
          g.strokeStyle = ink
          g.lineWidth = 14 * px
          g.globalAlpha = 0.037 * alpha * brightness
          g.stroke()
          g.lineWidth = 5.6 * px
          g.globalAlpha = 0.12 * alpha * brightness
          g.stroke()
        }
        g.lineWidth = width * px
        g.globalAlpha = alpha * brightness * weight * (type === 0 ? 0.7 : 0.93)
        g.stroke()
      }
      g.restore()
    }
    g.restore()
  }
}
