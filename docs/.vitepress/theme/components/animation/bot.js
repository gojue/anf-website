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
function headBasis(p) {
  return orientation(p.yaw, p.pitch, p.roll)
}
function faceDepth(x, y) {
  return (
    0.143 *
    Math.pow(
      Math.max(0.01, 1 - Math.pow(Math.abs(x / 0.177), 3.1) - Math.pow(Math.abs(y / 0.141), 3.1)),
      1 / 3.1
    )
  )
}
export function led(p, j) {
  const x = 0.052 * j + p.lookX * 0.026,
    y = 0.026 * p.lookY,
    z = faceDepth(x, y) + 0.006
  const m = headBasis(p)
  return [m[0] * x + m[1] * y + m[2] * z, -0.14 + m[3] * x + m[4] * y + m[5] * z]
}
export function buildRobot(makeCanvas) {
  const { max, min, abs, sin, cos, pow, hypot, sqrt, exp, PI } = Math
  const cv = makeCanvas(),
    ctx = cv.getContext('2d')
  let N = 0,
    im,
    depth,
    pixels
  const parts = []
  // Superellipsoids and their analytic surface normals. Build the mesh only once.
  function mesh(rows, cols, mat, sample) {
    const data = []
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        let [x, y, z, nx, ny, nz, shade = 1] = sample(i / rows, j / cols)
        const r = 1 / hypot(nx, ny, nz)
        data.push(x, y, z, nx * r, ny * r, nz * r, shade)
      }
    const model = { rows, cols, mat, v: new Float32Array(data), screen: new Float32Array(data.length) }
    parts.push(model)
    return model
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
  const head = ellipsoid(0.177, 0.141, 0.143, 3.1, 0, 31)
  const torso = ellipsoid(0.084, 0.096, 0.081, 2.22, 2, 21)
  const arm = ellipsoid(0.069, 0.032, 0.038, 2.45, 0, 17)
  const hand = ellipsoid(0.043, 0.034, 0.041, 2.26, 0, 15)
  const joint = ellipsoid(0.012, 0.024, 0.022, 2.6, 3, 10)
  const chest = ellipsoid(0.021, 0.005, 0.004, 2.8, 4, 9)
  const ear = ellipsoid(0.021, 0.06, 0.052, 2.7, 3, 16)
  const ring = ellipsoid(0.014, 0.047, 0.039, 2.5, 1, 14)
  const pad = ellipsoid(0.013, 0.043, 0.034, 2.5, 0, 14)
  const neck = ellipsoid(0.047, 0.024, 0.05, 2.5, 3, 12)
  const visor = mesh(19, 96, 1, (u, v) => {
    const cs = cos(2 * PI * v),
      sn = sin(2 * PI * v)
    const x = 0.144 * u * Math.sign(cs) * pow(abs(cs), 0.69),
      y = 0.097 * u * Math.sign(sn) * pow(abs(sn), 0.69)
    const z = faceDepth(x, y)
    const dx = (Math.sign(x) * pow(abs(x / 0.177), 2.1)) / 0.177
    const dy = (Math.sign(y) * pow(abs(y / 0.141), 2.1)) / 0.141
    const dz = pow(z / 0.143, 2.1) / 0.143
    return [x, y, z + 0.0045 + 0.002 * (1 - u * u), dx / dz + x * 1.3, dy / dz + y * 1.9, 1]
  })
  const edge = mesh(4, 96, 3, (u, v) => {
    const c = cos(2 * PI * v),
      s = sin(2 * PI * v)
    const x = (0.143 + 0.007 * u) * Math.sign(c) * pow(abs(c), 0.69),
      y = (0.096 + 0.006 * u) * Math.sign(s) * pow(abs(s), 0.69)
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
  let danger = 0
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
      const fres = pow(1 - max(0, Z), 3)
      const key = max(0, -0.36 * X - 0.78 * Y + 0.51 * Z)
      const spec = pow(max(0, -0.38 * X - 0.61 * Y + 0.695 * Z), 24)
      const stripe = pow(max(0, 0.805 * X - 0.175 * Y + 0.566 * Z), 47)
      const bounce = max(0, 0.91 * Y - 0.29 * X + 0.29 * Z)
      const lit = max(0, X * 0.89 - Y * 0.46)
      const rim = pow(lit, 6)
      let R, G, B
      if (mat === 1) {
        const top = max(0, -Y)
        const gl = exp(-pow((Y + 0.13 + 0.38 * X) / 0.16, 2)) * max(0, 0.44 - X)
        const eyeGlow = exp(-98 * (pow(abs(x) - 0.052, 2) + y * y))
        R = 3 + 24 * top + 17 * gl + 19 * spec + 22 * stripe + 28 * fres + danger * eyeGlow * 52
        G = 9 + 34 * top + 28 * gl + 34 * spec + 32 * stripe + 50 * fres + (1 - danger) * eyeGlow * 7
        B =
          25 +
          68 * top +
          37 * gl +
          53 * spec +
          67 * stripe +
          55 * fres +
          19 * bounce +
          eyeGlow * (1 - danger) * 14
      } else {
        const ambience = mat === 2 ? 0.46 + 0.54 * min(1, max(0, (y + 0.066) / 0.125)) : 1
        const k = 0.69 * key + 0.15 * max(0, -Y) + spec * 0.58 + stripe * 0.55
        const side = pow(max(0, -X * 0.99 - 0.035 * Y + 0.08 * Z), 8)
        R = 122 + 129 * k + 35 * fres + 72 * rim - 34 * bounce + 80 * side
        G = 164 + 108 * k + 81 * fres + 75 * rim + 11 * bounce + 54 * side
        B = 236 + 47 * k + 91 * fres + 61 * rim + 34 * bounce + 50 * side
        if (mat === 3) {
          R = R * 0.56 + 100 * spec
          G *= 0.7
          B *= 0.83
        }
        if (mat === 2) {
          R -= 8
          G += 7
          B += 20
        }
        const f = ambience * v[i + 6]
        R *= f
        G *= f
        B *= f
        if (mat === 2) {
          const panel = exp(-62 * (X * X + pow(Y + 0.08, 2))) * max(0, Z)
          R += 75 * panel
          G += 54 * panel
          B += 48 * panel
          R *= 0.86 + 0.14 * f
          B += 30 * (1 - f)
        }
        if (mat === 4) {
          R = 62 + 193 * danger
          G = 245 - 201 * danger
          B = 250 - 193 * danger
        }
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
    const n = min(580, max(190, Math.ceil((S * quality * 0.85) / 4) * 4))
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
    const m = headBasis(p),
      body = orientation(p.body, 0.015 * sin(1.9 * p.t), p.roll * 0.68)
    part(torso, body, 0, 0.059, 0)
    part(neck, body, 0, -0.002, 0)
    for (const j of [-1, 1]) {
      const outward = j * (0.177 + 0.006 * sin(p.t * 2.07 + j))
      const swing = j * (-0.46 + 0.18 * sin(2.1 * p.t + j) - 0.19 * p.charge)
      const wrist = orientation(p.body, 0, swing),
        ax = body[0] * outward,
        ay = body[3] * outward + 0.026 + 0.009 * sin(p.t * 2.7 + j),
        az = body[6] * outward
      part(arm, wrist, ax, ay, az)
      part(hand, wrist, ax + j * 0.025 * wrist[0], ay + j * 0.025 * wrist[3], az + j * 0.025 * wrist[6])
      part(joint, body, j * 0.08 * body[0], 0.039, j * 0.08 * body[6])
      for (const [surface, offset] of [
        [ear, 0.171],
        [ring, 0.183],
        [pad, 0.188]
      ]) {
        part(surface, m, m[0] * j * offset, -0.14 + m[3] * j * offset, m[6] * j * offset)
      }
    }
    part(chest, body, body[2] * 0.081, 0.058, 0.081 * body[8])
    part(head, m, 0, -0.14, 0)
    part(edge, m, 0, -0.14, 0)
    part(visor, m, 0, -0.14, 0)
    ctx.putImageData(im, 0, 0)
    g.save()
    g.scale(S, S)
    g.imageSmoothingEnabled = true
    g.drawImage(cv, -0.3375, -0.4075, 0.675, 0.675)
    for (const j of [-1, 1]) {
      const [x, y] = led(p, j)
      g.save()
      g.translate(x, y)
      g.rotate(p.roll)
      g.scale(max(0.47, cos(p.yaw) - j * sin(p.yaw) * 0.08), 1)
      const h = 0.066 * (1 - 0.86 * p.blink) * (1 - 0.31 * p.red),
        w = 0.011 + 0.005 * p.red
      const light = p.red > 0.5 ? '#ff172d' : '#0acaff'
      g.globalCompositeOperation = 'lighter'
      halo(g, 0, 0, 0.068, light, 0.36 + p.charge * 0.43, 1.18)
      halo(g, 0, 0, 0.03, light, 0.54 + p.charge * 0.23, 1.63)
      g.globalCompositeOperation = 'source-over'
      g.transform(1, -j * 0.49 * p.red, j * 0.14 * p.red, 1, 0, 0)
      g.beginPath()
      g.roundRect(-w, -h / 2, 2 * w, h, 0.0108 - 0.006 * p.red)
      g.fillStyle = p.red > 0.5 ? '#ff1d39' : '#42eaff'
      g.fill()
      g.beginPath()
      g.roundRect(-w * 0.71, -h * 0.44, 1.42 * w, h * 0.88, 0.008 - 0.005 * p.red)
      g.fillStyle = p.red > 0.5 ? '#ff676d' : '#94ffff'
      g.fill()
      g.restore()
    }
    g.restore()
  }
}
