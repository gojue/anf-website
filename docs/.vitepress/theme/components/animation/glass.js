import { halo, between, streak, fillRamp, dot } from './common.js'

export function glass(g, t, light) {
  const { sin, cos, PI } = Math
  const theta = PI / 4 + 0.075 * sin(0.67 * t)
  const s = sin(theta),
    c = cos(theta),
    height = 0.376,
    depth = 0.108 + 0.007 * sin(0.71 * t)
  const verts = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1]
  ]
  function ring(r, y) {
    return verts.map(([x, z]) => [
      r * 0.35355 * (c * x - s * z),
      y * height + r * depth * (s * x + c * z)
    ])
  }
  const top = ring(1, -1),
    bottom = ring(1, 1)
  const wall = (i, j) => [top[i], top[j], bottom[j], bottom[i]]
  function fill(pts, ...colors) {
    streak(g, pts, 0.0016, '#83bdff65', fillRamp(g, pts[0], pts[2], ...colors))
  }
  g.save()
  g.lineJoin = 'round'
  g.globalCompositeOperation = light ? 'source-over' : 'lighter'
  if (light) fill(bottom, '#195ddd59', '#3998f981', '#91ddffa3')
  else fill(bottom, '#0337b52d', '#0984ff22', '#449cff45')
  for (let i of [0, 3])
    streak(
      g,
      wall(i, (i + 1) % 4),
      0,
      null,
      light
        ? fillRamp(g, top[i], bottom[(i + 1) % 4], '#226ae469', '#398bf13d', '#2878e047', '#4ea4ff66')
        : fillRamp(g, top[i], bottom[(i + 1) % 4], '#1263ed47', '#142cdc14', '#2157fe12', '#398eff38')
    )
  for (let i of [0, 3]) streak(g, [bottom[i], bottom[(i + 1) % 4]], 0.003, '#72bdff3c')
  streak(
    g,
    [top[0], bottom[0]],
    0.0023,
    fillRamp(g, top[0], bottom[0], '#427fff74', '#427fff28', '#427fff00')
  )
  halo(g, 0, -0.032, 0.51, '#104fd7', light ? 0.52 : 0.33)
  // Two independent crystal plates with polished side walls.
  for (let k = 0; k < 2; k++) {
    const y = k ? 0.84 : 0.928,
      r = k ? 0.43 : 0.542
    const cap = ring(r, y),
      base = ring(r, y + 0.085)
    g.globalAlpha = light ? 1 : 0.74
    for (let j of [1, 2]) {
      const pts = [cap[j], cap[j + 1], base[j + 1], base[j]]
      streak(
        g,
        pts,
        0.002,
        '#85deffda',
        light
          ? fillRamp(g, cap[j], cap[j + 1], '#369cfb', '#1361da', '#448df0')
          : fillRamp(g, cap[j], cap[j + 1], '#3387ff97', '#1239c27f', '#488fff7a')
      )
      streak(g, [base[j], base[j + 1]], 0.008, '#236fff85')
    }
    streak(
      g,
      cap,
      0.0029,
      '#98edffdc',
      light
        ? fillRamp(g, cap[0], cap[2], '#b9efff', '#48e3ff', '#2d91ff')
        : fillRamp(g, cap[0], cap[2], '#095cff6b', '#48b6ff99', '#257fff35')
    )
    halo(g, 0, y * height, 0.22, light ? '#fffaff' : '#279dff', 0.63, 0.22)
    halo(g, 0, y * height, 0.128, '#57dfff', 0.65, 0.195)
  }
  g.restore()
  function front() {
    g.save()
    g.globalCompositeOperation = light ? 'source-over' : 'lighter'
    g.lineCap = 'round'
    for (let i of [1, 2]) {
      const face = wall(i, i + 1)
      if (light) fill(face, '#eefbff63', '#85cbff22', '#bce7ff1f', '#5caeff25', '#e4fbff6b')
      else fill(face, '#4589fe37', '#1935be0d', '#1536a509', '#3568f80d', '#358eff35')
      const vx = i === 1 ? 1 : 3
      const q = top[vx],
        b = bottom[vx]
      const inner = between(q, top[2], 0.04)
      const pts = [q, inner, between(b, bottom[2], 0.04), b]
      streak(g, pts, 0, null, fillRamp(g, q, inner, '#65c1ff58', '#257dff31', '#5dd3ff04'))
    }
    if (light) fill(top, '#77b6ffb3', '#ceedffbf', '#80cbff92', '#ebfaffaf')
    else fill(top, '#1869eb87', '#134eaa47', '#05378842', '#1663e240', '#50b9ff4e')
    for (const edge of [top, bottom])
      for (let i = 0; i < 4; i++) {
        const a = edge[i],
          b = edge[(i + 1) % 4],
          f = i === 1 || i === 2
        const l = edge === top && f ? 0.5 : edge === top || f ? 0.89 : 0.33
        g.globalAlpha = l
        const pair = [a, b]
        streak(g, pair, 0.015, '#1279ff31')
        streak(g, pair, 0.008, '#3698ff3c')
        const edgeInk = light
          ? fillRamp(g, a, b, '#1478f5', '#1271f2', '#1a6ee8', '#219cff')
          : fillRamp(g, a, b, '#affaff', '#599dffc6', '#4385ff95', '#acddff')
        streak(g, pair, 0.0036, edgeInk)
        const d = edge === top ? 0.013 : -0.012
        streak(
          g,
          [
            [a[0] * 0.979, a[1] + d],
            [b[0] * 0.979, b[1] + d]
          ],
          0.0017,
          light ? '#ffffffae' : '#70d5ff53'
        )
        const q = (t * 0.31 + i * 0.267 + (edge === top ? 0 : 0.67)) % 1
        const start = between(a, b, Math.max(0, q - 0.28)),
          end = between(a, b, q)
        streak(g, [start, end], 0.0039, fillRamp(g, start, end, '#66aaff00', '#acf1ff'))
        halo(g, ...end, 0.029, '#50aaff', 0.5)
        if (i !== 0 || edge === top) {
          halo(g, ...a, 0.065, '#208bff', 0.64)
          halo(g, ...a, 0.023, '#76cbff', 0.91)
          dot(g, a, i === 2 ? 0.009 : 0.008, '#d9ffff')
        }
      }
    g.globalAlpha = 1
    for (const i of [1, 2, 3]) {
      const a = top[i],
        b = bottom[i]
      if (i === 2) {
        // Keep the center seam unobtrusive in front of the agent.
        streak(
          g,
          [between(a, b, 0.68), b],
          0.0018,
          fillRamp(g, a, b, '#4a9eff00', '#5f97ff00', '#447aff00', '#66aeff00', '#64c1ff8d')
        )
      } else {
        streak(g, [a, b], 0.013, '#006fff2a')
        const edgeInk = light
          ? fillRamp(g, a, b, '#0763dd', '#51bcff', '#2484f0', '#0262e2')
          : fillRamp(g, a, b, '#93ddff', '#409cffe0', '#4d89ffcb', '#8ae3ff')
        streak(g, [a, b], 0.0044, edgeInk)
      }
    }
    halo(g, 0, bottom[2][1] + 0.007, 0.14, '#2db7ff', 0.56, 0.2)
    g.restore()
  }
  function tag() {
    g.save()
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.scale(0.001, 0.001)
    g.font = '700 73px "Helvetica Neue", Arial, sans-serif'
    g.shadowColor = light ? '#d6f4ff' : '#001642'
    g.shadowBlur = 6
    g.fillStyle = light ? '#062b68' : '#f3fbff'
    g.fillText('AI Agent', 0, 209, 365)
    g.restore()
  }
  return { front, tag, top, bottom, wall }
}
