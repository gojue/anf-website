import { halo } from './common.js'

// All poses share the same local axes. +z faces the viewer, y points down.
function orientation(yaw, pitch, roll = 0) {
  const a = Math.cos(yaw),
    b = Math.sin(yaw),
    c = Math.cos(pitch),
    d = Math.sin(pitch),
    e = Math.cos(roll),
    f = Math.sin(roll)
  return [
    a * e,
    -c * f - b * d * e,
    b * c * e - f * d,
    a * f,
    c * e - b * d * f,
    b * c * f + d * e,
    -b,
    -a * d,
    a * c
  ]
}
function turn(p) {
  return 0.49 * p.yaw
}
function tilt(p) {
  return p.roll - 0.356 * p.yaw
}
function headBasis(p) {
  return orientation(turn(p), 0.7 * p.pitch, tilt(p))
}
function faceDepth(x, y) {
  return (
    0.143 *
    Math.pow(
      Math.max(0.01, 1 - Math.pow(Math.abs(x / 0.177), 2.72) - Math.pow(Math.abs(y / 0.141), 2.72)),
      1 / 2.72
    )
  )
}
export function led(p, j) {
  const x = 0.058 * j + p.lookX * 0.013,
    y = 0.013 * p.lookY,
    z = faceDepth(x, y) + 0.006
  const m = headBasis(p)
  return [m[0] * x + m[1] * y + m[2] * z, -0.14 + m[3] * x + m[4] * y + m[5] * z]
}
export function buildRobot(makeCanvas) {
  const { max, min, abs, sin, cos, pow, hypot, exp, PI } = Math
  const cv = makeCanvas(),
    ctx = cv.getContext('2d')
  let N = 0,
    im,
    depth,
    pixels

  // Superellipsoids and their analytic surface normals. Build the mesh only once.
  function mesh(rows, cols, mat, sample) {
    const data = []
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        const [x, y, z, nx, ny, nz, shade = 1] = sample(i / rows, j / cols)
        const r = 1 / hypot(nx, ny, nz)
        data.push(x, y, z, nx * r, ny * r, nz * r, shade)
      }
    return { rows, cols, mat, v: new Float32Array(data), screen: new Float32Array(data.length) }
  }
  function ellipsoid(a, b, c, k, mat, n = 18) {
    const signed = (x, w) => Math.sign(x) * pow(abs(x), w)
    return mesh(n, n * 2, mat, (u, v) => {
      const lat = PI * (u - 0.5),
        lon = 2 * PI * v
      const x = signed(cos(lat) * sin(lon), 2 / k),
        y = signed(sin(lat), 2 / k),
        z = signed(cos(lat) * cos(lon), 2 / k)
      return [x * a, y * b, z * c, signed(x, k - 1) / a, signed(y, k - 1) / b, signed(z, k - 1) / c]
    })
  }
  const head = ellipsoid(0.177, 0.141, 0.143, 2.72, 0, 42)
  const torso = ellipsoid(0.079, 0.083, 0.081, 2.09, 2, 27)
  const arm = ellipsoid(0.059, 0.032, 0.034, 2.12, 0, 21)
  const joint = ellipsoid(0.009, 0.023, 0.022, 2.5, 0, 13)
  const chest = ellipsoid(0.021, 0.005, 0.004, 2.8, 4, 9)
  const earBase = ellipsoid(0.014, 0.064, 0.06, 2.65, 3, 18)
  const ear = ellipsoid(0.023, 0.066, 0.063, 2.5, 0, 24)
  const ring = ellipsoid(0.004, 0.052, 0.05, 2.2, 4, 20)
  const pad = ellipsoid(0.006, 0.048, 0.046, 2.2, 0, 21)
  const neck = ellipsoid(0.047, 0.024, 0.05, 2.5, 3, 12)
  const visor = mesh(39, 136, 1, (u, v) => {
    const cs = cos(2 * PI * v),
      sn = sin(2 * PI * v)
    const x = 0.148 * u * Math.sign(cs) * pow(abs(cs), 0.73),
      y = 0.1 * u * Math.sign(sn) * pow(abs(sn), 0.73)
    const z = faceDepth(x, y)
    const dx = (Math.sign(x) * pow(abs(x / 0.177), 1.72)) / 0.177
    const dy = (Math.sign(y) * pow(abs(y / 0.141), 1.72)) / 0.141
    const dz = pow(z / 0.143, 1.72) / 0.143
    return [x, y, z + 0.0045 + 0.002 * (1 - u * u), dx / dz + x * 1.3, dy / dz + y * 1.9, 1]
  })
  // Bake the curved lens reflections in visor-local coordinates. Only the
  // softbox offset and eye color change while the head turns.
  const lens = new Float32Array(visor.v.length)
  for (let i = 0; i < lens.length; i += 7) {
    const x = visor.v[i],
      y = visor.v[i + 1]
    const a = x / 0.148,
      b = y / 0.1
    const side = exp(-216 * (b - 0.78 * a - 1.175) ** 2 - 20 * (a + 0.795) ** 2)
    const strip = exp(-435 * (b + 0.908 + 0.37 * (a - 0.45)) ** 2 - 30 * (a - 0.47) ** 2)
    const trim = exp(7 * (abs(a) ** 2.74 + abs(b) ** 2.74 - 1))
    const sky = exp(-58 * (a * 0.49 + b + 1.02) ** 2 - 6 * (a + 0.46) ** 2)
    lens[i] = 1 + 5 * trim + 33 * side + 12 * strip + 18 * sky
    lens[i + 1] = 6 + 16 * trim + 54 * side + 39 * strip + 19 * sky
    lens[i + 2] = 18 + 53 * trim + 164 * side + 140 * strip + 48 * sky
    lens[i + 3] = a + 0.844 - 0.275 * b * b
    lens[i + 4] = 0.11 + 0.94 * exp(-13 * (b + 0.64) ** 2)
    lens[i + 5] = 9 * (b + 0.65) ** 2
    lens[i + 6] = exp(-250 * ((abs(x) - 0.057) ** 2 + y * y))
  }
  const edge = mesh(6, 136, 3, (u, v) => {
    const c = cos(2 * PI * v),
      s = sin(2 * PI * v)
    const x = (0.147 + 0.007 * u) * Math.sign(c) * pow(abs(c), 0.73),
      y = (0.099 + 0.006 * u) * Math.sign(s) * pow(abs(s), 0.73)
    const z = faceDepth(x, y) + 0.0029 + 0.0024 * sin(PI * u)
    return [x, y, z, c * (0.12 + u * 0.75), s * (0.15 + u * 0.81), 1, 0.42 + 0.58 * sin(PI * u)]
  })
  // The render target is small and independent of GPU availability.
  function tri(v, a, b, c) {
    const x0 = v[a],
      y0 = v[a + 1],
      x1 = v[b],
      y1 = v[b + 1],
      x2 = v[c],
      y2 = v[c + 1]
    const x10 = x1 - x0,
      y10 = y1 - y0,
      x20 = x2 - x0,
      y20 = y2 - y0
    const den = x10 * y20 - y10 * x20
    if (abs(den) < 0.00001) return
    const xl = max(0, Math.ceil(min(x0, x1, x2))),
      xr = min(N - 1, Math.floor(max(x0, x1, x2)))
    const yt = max(0, Math.ceil(min(y0, y1, y2))),
      yb = min(N - 1, Math.floor(max(y0, y1, y2)))
    const du = y20 / den,
      dv = -y10 / den
    for (let y = yt; y <= yb; y++) {
      let u = ((xl - x0) * y20 - (y - y0) * x20) / den
      let f = ((y - y0) * x10 - (xl - x0) * y10) / den
      for (let x = xl, idx = y * N + xl; x <= xr; x++, idx++, u += du, f += dv) {
        const w = 1 - u - f
        if (w < -0.0001 || u < -0.0001 || f < -0.0001) continue
        const z = w * v[a + 2] + u * v[b + 2] + f * v[c + 2]
        if (z <= depth[idx]) continue
        depth[idx] = z
        const o = idx * 4
        pixels[o] = w * v[a + 3] + u * v[b + 3] + f * v[c + 3]
        pixels[o + 1] = w * v[a + 4] + u * v[b + 4] + f * v[c + 4]
        pixels[o + 2] = w * v[a + 5] + u * v[b + 5] + f * v[c + 5]
        pixels[o + 3] = 255
      }
    }
  }
  let danger = 0,
    sheen = 0
  function part(shape, m, tx, ty, tz) {
    const { rows, cols, mat, v, screen: r } = shape
    const scale = N / 0.675
    for (let i = 0; i < v.length; i += 7) {
      const x = v[i],
        y = v[i + 1],
        z = v[i + 2]
      r[i] = N * 0.5 + scale * (tx + x * m[0] + y * m[1] + z * m[2])
      r[i + 1] = N * 0.5 + scale * (ty + 0.07 + x * m[3] + y * m[4] + z * m[5])
      r[i + 2] = tz + x * m[6] + y * m[7] + z * m[8]
      const a = v[i + 3],
        b = v[i + 4],
        c = v[i + 5]
      const X = a * m[0] + b * m[1] + c * m[2],
        Y = a * m[3] + b * m[4] + c * m[5],
        Z = a * m[6] + b * m[7] + c * m[8]
      r[i + 6] = Z
      if (Z < -0.38) continue
      let R, G, B
      if (mat === 1) {
        const q = lens[i + 3] + 0.04 * sheen
        const ribbon = exp(-485 * q * q) * lens[i + 4]
        const prism = exp(-41 * q * q - lens[i + 5])
        const glow = lens[i + 6]
        R = lens[i] + 80 * prism + 190 * ribbon + 64 * danger * glow
        G = lens[i + 1] + 32 * prism + 149 * ribbon + 8 * (1 - danger) * glow
        B = lens[i + 2] + 146 * prism + 221 * ribbon + 14 * (1 - danger) * glow + 14 * max(0, Y)
      } else if (mat === 4) {
        R = 75 + 180 * danger
        G = 250 - 168 * danger
        B = 255 - 154 * danger
      } else {
        // Pearl ceramic with a soft lavender key and a cool reflected light below.
        const key = max(0, -0.36 * X - 0.75 * Y + 0.53 * Z)
        const spec = pow(max(0, -0.54 * X - 0.56 * Y + 0.625 * Z), 24)
        const keyLeft = max(0, -0.76 * X - 0.58 * Y + 0.24 * Z)
        const keyRight = max(0, 0.834 * X - 0.46 * Y + 0.26 * Z)
        const cold = max(0, Y * 0.97 + 0.06 * Z)
        const box = exp(-370 * (Y + 0.688 + 0.18 * X) ** 2 - 1.75 * (X + 0.25) ** 2)
        const left = keyLeft * keyLeft
        const right = keyRight ** 4
        const k = key * 0.6 + left * 0.25 + spec * 0.32 + box * 0.21
        const edge = 1 - max(0, Z)
        const wire = edge ** 4 + 0.06 * edge
        const bright = cold ** 3
        R = 112 + 96 * k + 46 * right + 108 * wire + 57 * left - 12 * cold - 29 * bright
        G = 140 + 80 * k + 70 * right + 112 * wire + 23 * left + 21 * cold + 32 * bright
        B = 221 + 63 * k + 66 * right + 110 * wire + 21 * left + 21 * cold + 36 * bright
        // Roll off the brightest values before converting to 8-bit pixels.
        if (R > 224) R = 255 - 961 / (R - 193)
        if (G > 224) G = 255 - 961 / (G - 193)
        if (B > 224) B = 255 - 961 / (B - 193)
        if (mat === 3) {
          const f = v[i + 6]
          R *= 0.41 * f
          G *= 0.46 * f
          B *= 0.59 * f
        }
        if (mat === 2) {
          const ao = 0.3 + 0.7 * min(1, max(0, (y + 0.061) / 0.105))
          const panel = exp(-100 * ((X - m[2]) ** 2 + Y * Y)) * max(0, Z)
          R = R * ao + 15 * panel
          G = G * (0.84 * ao + 0.16) + 51 * panel + 18 * cold
          B = B * (0.65 * ao + 0.35) + 42 * panel + 10
        }
      }
      if (mat === 0) {
        const highlight = max(0, -Y * 0.77 - X * 0.636 + 0.08 * Z) ** 14
        const blue = max(0, -Y * 0.55 + X * 0.68 + 0.45 * Z) ** 6
        const glint = max(0, -Y * 0.68 + X * 0.73 + 0.065 * Z) ** 24
        R += 32 * highlight - 27 * blue + 28 * glint
        G += 25 * highlight - 20 * blue + 31 * glint
        B += 8 * highlight + 13 * glint
      }
      r[i + 3] = R
      r[i + 4] = G
      r[i + 5] = B
    }
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < cols; col++) {
        const a = (row * (cols + 1) + col) * 7,
          b = a + 7,
          c = a + (cols + 1) * 7,
          d = c + 7
        if (r[a + 6] < -0.09 && r[b + 6] < -0.09 && r[c + 6] < -0.09 && r[d + 6] < -0.09) continue
        tri(r, a, b, d)
        tri(r, a, d, c)
      }
  }
  return (g, S, p, quality = 1) => {
    const n = min(704, max(224, Math.ceil((S * quality * 0.99) / 4) * 4))
    if (n !== N) {
      N = n
      cv.width = N
      cv.height = N
      im = ctx.createImageData(N, N)
      pixels = im.data
      depth = new Float32Array(N * N)
    }
    depth.fill(-1)
    pixels.fill(0)
    danger = p.red
    sheen = Math.tanh(4 * p.yaw)
    const m = headBasis(p),
      body = orientation(p.body, 0.015 * sin(1.9 * p.t), p.roll * 0.68)
    part(torso, body, 0, 0.059, 0)
    part(neck, body, 0, -0.002, 0)
    for (const j of [-1, 1]) {
      const reach = j * sheen
      const outward = j * (0.16 + 0.006 * sin(p.t * 2.07 + j) + 0.011 * max(reach, 0))
      const swing = j * (-0.38 + 0.11 * sin(2.1 * p.t + j) - 0.19 * p.charge + 0.8 * max(-reach, 0))
      const wrist = orientation(p.body * 0.75, 0, swing),
        ax = body[0] * outward,
        ay = body[3] * outward + 0.043 + 0.008 * sin(p.t * 2.7 + j) - reach * 0.022,
        az = body[6] * outward
      part(arm, wrist, ax, ay, az)
      part(joint, body, j * 0.08 * body[0], 0.039, j * 0.08 * body[6])
      for (const [surface, offset] of [
        [earBase, 0.17],
        [ear, 0.191],
        [ring, 0.209],
        [pad, 0.21]
      ]) {
        part(surface, m, m[0] * j * offset, -0.14 + m[3] * j * offset, m[6] * j * offset)
      }
    }
    const chestX = body[2] * 0.081,
      chestY = 0.058
    part(chest, body, chestX, chestY, 0.081 * body[8])
    part(head, m, 0, -0.14, 0)
    part(edge, m, 0, -0.14, 0)
    part(visor, m, 0, -0.14, 0)
    ctx.putImageData(im, 0, 0)
    g.save()
    g.scale(S, S)
    g.imageSmoothingEnabled = true
    g.save()
    g.globalCompositeOperation = 'lighter'
    halo(g, -0.127, -0.224, 0.135, '#8943f4', 0.96)
    halo(g, 0.155, -0.186, 0.134, '#4286ff', 0.72)
    halo(g, 0, 0.105, 0.18, '#299aff', 0.57, 0.73)
    g.restore()
    g.drawImage(cv, -0.3375, -0.4075, 0.675, 0.675)
    g.save()
    g.globalCompositeOperation = 'lighter'
    halo(g, chestX, chestY, 0.051, p.red > 0.5 ? '#fd1b3a' : '#06cfff', 0.45, 0.63)
    g.restore()
    for (const j of [-1, 1]) {
      const [x, y] = led(p, j)
      g.save()
      g.translate(x, y)
      g.rotate(tilt(p))
      g.scale(max(0.47, cos(turn(p)) - j * sin(turn(p)) * 0.08), 1)
      const h = 0.068 * (1 - 0.86 * p.blink) * (1 - 0.31 * p.red),
        w = 0.0125 + 0.005 * p.red
      const light = p.red > 0.5 ? '#ff172d' : '#0acaff'
      g.globalCompositeOperation = 'lighter'
      halo(g, 0, 0, 0.068, light, 0.31 + p.charge * 0.39, 1.18)
      halo(g, 0, 0, 0.03, light, 0.44 + p.charge * 0.21, 1.63)
      g.globalCompositeOperation = 'source-over'
      g.transform(1, -j * 0.49 * p.red, j * 0.14 * p.red, 1, 0, 0)
      g.beginPath()
      g.roundRect(-w, -h / 2, 2 * w, h, 0.012 - 0.006 * p.red)
      g.fillStyle = p.red > 0.5 ? '#ff1d39' : '#30edff'
      g.fill()
      g.beginPath()
      g.roundRect(-w * 0.71, -h * 0.44, 1.42 * w, h * 0.88, 0.008 - 0.005 * p.red)
      g.fillStyle = p.red > 0.5 ? '#ff676d' : '#5ffaff'
      g.fill()
      g.restore()
    }
    g.restore()
    return [chestX * S, chestY * S]
  }
}
