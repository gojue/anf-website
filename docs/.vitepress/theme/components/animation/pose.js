import { ramp, mix } from './common.js'

export function makeDirector(random) {
  let look = { start: 0, x: 0.04, y: -0.07, fromX: 0.04, fromY: -0.07 },
    next = 0.39
  let blinkAt = 1.18,
    first = true,
    second = true,
    prevColor = 0,
    repeat = 1
  let shot = { at: 3.15, side: 1, red: false, slope: 0.53 }
  function aim(t, v) {
    return mix(look['from' + v.toUpperCase()], look[v], ramp(look.start + 0.105, look.start + 0.77, t))
  }
  function choose(t, x, y) {
    look = { start: t, fromX: aim(t, 'x'), fromY: aim(t, 'y'), x, y }
  }
  function nextShot(t, manual) {
    if (!manual && second) {
      second = false
      prevColor = 1
      repeat = 1
      shot = { at: 7.6, side: -1, red: true, slope: -0.283 }
      return
    }
    second = false
    const red = manual ? manual === 'red' : repeat >= 2 ? !prevColor : random() < 0.44
    const side = manual ? (red ? -1 : 1) : random() < 0.5 ? -1 : 1
    repeat = Number(red) === prevColor ? repeat + 1 : 1
    prevColor = Number(red)
    shot = {
      at: t + (manual ? 1.01 : 2.65 + random() * 2.45),
      red,
      side,
      slope: random() < 0.5 ? -0.29 - random() * 0.083 : 0.44 + random() * 0.17
    }
  }
  function pose(t) {
    if (t > shot.at + 1.49) nextShot(t)
    if (t > next) {
      if (first) {
        choose(t, -0.88, -0.5)
        first = false
      } else {
        const r = random()
        choose(
          t,
          r < 0.18 ? (random() - 0.5) * 0.33 : (look.x > 0 ? -1 : 1) * (0.38 + 0.62 * random()),
          (random() - 0.52) * 1.9
        )
      }
      next = t + 0.83 + random() * 0.91
    }
    const u = t - shot.at,
      side = shot.side,
      pitch = shot.slope * 0.41
    const focus = ramp(-0.91, -0.33, u) * (1 - ramp(0.8, 1.52, u))
    const eyes = ramp(-0.99, -0.74, u) * (1 - ramp(0.77, 1.14, u))
    const body = ramp(-0.71, -0.055, u) * (1 - ramp(0.91, 1.53, u))
    const x = aim(t, 'x'),
      y = aim(t, 'y')
    const lx = mix(look.fromX, look.x, ramp(look.start, look.start + 0.185, t))
    const ly = mix(look.fromY, look.y, ramp(look.start, look.start + 0.16, t))
    const charge = ramp(-0.53, -0.02, u) * (1 - ramp(0.43, 0.83, u))
    const recoil = ramp(-0.015, 0.087, u) * (1 - ramp(0.087, 0.46, u))
    const red = shot.red ? ramp(-0.995, -0.73, u) * (1 - ramp(0.97, 1.3, u)) : 0
    if (t > blinkAt + 0.11) blinkAt = t + 1.26 + random() * 2.7
    let blink = (1 - ramp(0.012, 0.097, Math.abs(t - blinkAt))) * (1 - focus)
    if (shot.red) blink = Math.max(blink, 1 - ramp(0, 0.092, Math.abs(u + 0.863)))
    return {
      t,
      shot,
      u,
      red,
      charge,
      blink,
      yaw: mix(0.74 * x + 0.068 * Math.sin(t * 1.85), side * (0.804 - 0.055 * recoil), focus),
      body: mix(0.61 * aim(t - 0.19, 'x') + 0.09 * Math.sin(t * 1.63), side * 0.625, body),
      pitch: mix(0.185 * y + 0.047 * Math.sin(t * 1.15), pitch - 0.06 * recoil, focus),
      roll: mix(0.074 * Math.sin(t * 1.91) + 0.045 * x, side * 0.033, focus),
      lookX: mix(lx + 0.1 * Math.sin(t * 4.12), side * 0.67, eyes),
      lookY: mix(ly + 0.12 * Math.sin(t * 5.6), 0.77 * shot.slope, eyes),
      dx: 0.015 * Math.sin(t * 1.53) + 0.012 * x - side * 0.018 * recoil,
      dy: 0.017 * Math.sin(t * 2.66) + 0.009 * Math.sin(t * 1.38) - 0.015 * charge
    }
  }
  return {
    pose,
    trigger: (t, key) => {
      nextShot(t, key)
      first = false
    }
  }
}
