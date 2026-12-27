import { halo, between, streak, fillRamp, dot } from './common.js'

export function glass(g, t, light) {
  const { sin, cos, PI } = Math
  const theta = PI / 4 + 0.053 * sin(0.67 * t)
  const s = sin(theta),
    c = cos(theta),
    height = 0.373,
    depth = 0.107 + 0.004 * sin(0.71 * t)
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
  halo(g, 0, -0.032, 0.51, '#104fd7', light ? 0.52 : 0.19)
  // Two independent crystal plates with polished side walls.
  g.globalCompositeOperation = 'source-over'
  for (let k = 0; k < 2; k++) {
    const y = k ? 0.82 : 0.9,
      r = k ? 0.443 : 0.664
    const cap = ring(r, y),
      base = ring(r, y + (k ? 0.08 : 0.113))
    const sides = light
      ? ['#369cfb', '#1361da', '#448df0']
      : k
        ? ['#4dedff', '#0181fa', '#0364ec', '#409efe']
        : ['#09329b', '#010834', '#03144c', '#031442', '#145aba']
    const surface = light
      ? ['#b9efff', '#48e3ff', '#2d91ff']
      : k
        ? ['#1bbdff', '#71ebff', '#3bbaff']
        : ['#000830', '#06267d', '#0c49a8']
    for (let j of [1, 2]) {
      const pts = [cap[j], cap[j + 1], base[j + 1], base[j]]
      streak(g, pts, 0.002, '#85deffda', fillRamp(g, cap[j], cap[j + 1], ...sides))
      streak(g, [base[j], base[j + 1]], 0.005, '#236fff85')
    }
    streak(g, cap, 0.003, k ? '#deffff' : '#68c2ff', fillRamp(g, cap[0], cap[2], ...surface))
    if (k) {
      halo(g, 0, y * height, 0.22, '#fffaff', 0.55, 0.22)
      halo(g, ...cap[2], 0.052, '#77eeff', 0.66)
    }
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
      const inner = between(q, top[2], 0.054)
      const pts = [q, inner, between(b, bottom[2], 0.054), b]
      streak(g, pts, 0, null, fillRamp(g, q, inner, '#65c1ff5a', '#2565ff0a', '#439dff35', '#5dd3ff00'))
    }
    if (light) fill(top, '#77b6ffb3', '#ceedffbf', '#80cbff92', '#ebfaffaf')
    else fill(top, '#1c69eb48', '#17489a2f', '#17358030', '#1553e222', '#50b9ff39')
    for (const edge of [top, bottom])
      for (let i = 0; i < 4; i++) {
        const a = edge[i],
          b = edge[(i + 1) % 4],
          f = i === 1 || i === 2
        const l = edge === top && f ? 0.65 : edge === top || f ? 0.93 : 0.4
        g.globalAlpha = l
        const pair = [a, b]
        streak(g, pair, 0.015, '#1279ff31')
        streak(g, pair, 0.008, '#3698ff3c')
        const edgeInk = light
          ? fillRamp(g, a, b, '#1478f5', '#1271f2', '#1a6ee8', '#219cff')
          : fillRamp(g, a, b, '#affaff', '#599dffc6', '#4385ff95', '#acddff')
        streak(g, pair, 0.0036, edgeInk)
        // Project an inset facet so the refracted edge tracks the rotating cube.
        const d = edge === top ? 0.019 : -0.024
        const ia = [a[0] * 0.958, a[1] + d],
          ib = [b[0] * 0.958, b[1] + d]
        streak(
          g,
          [a, b, ib, ia],
          0,
          null,
          fillRamp(g, a, b, '#65d6ff64', '#036dfe27', '#3278ff2f', '#65d6ff50')
        )
        streak(g, [ia, ib], 0.002, light ? '#ffffffae' : '#70d5ff76')
        const q = (t * 0.31 + i * 0.267 + (edge === top ? 0 : 0.67)) % 1
        const start = between(a, b, Math.max(0, q - 0.28)),
          end = between(a, b, q)
        streak(g, [start, end], 0.0039, fillRamp(g, start, end, '#66aaff00', '#acf1ff'))
        halo(g, ...end, 0.029, '#50aaff', 0.5)
        if (i !== 0 || edge === top) {
          halo(g, ...a, 0.065, '#208bff', 0.64)
          halo(g, ...a, 0.023, '#76cbff', 0.91)
          dot(g, a, i === 2 ? 0.0065 : 0.0055, '#d9ffff')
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
        streak(g, [a, b], 0.016, '#006fff2a')
        const edgeInk = light
          ? fillRamp(g, a, b, '#0763dd', '#51bcff', '#2484f0', '#0262e2')
          : fillRamp(g, a, b, '#93ddff', '#409cffe0', '#4d89ffcb', '#8ae3ff')
        streak(g, [a, b], 0.0044, edgeInk)
      }
    }
    halo(g, 0, bottom[2][1] + 0.007, 0.24, '#2db7ff', 0.56, 0.2)
    g.restore()
  }
  return { front, top, bottom, wall }
}
