import { ramp, mix } from './common.js'
const { sin } = Math
function pose(u, bad, side, t, small) {
  const end = bad ? 3.92 : 5.93
  const turn = ramp(0.15, 0.98, u) * (1 - ramp(end - 0.2, end + 0.56, u))
  const body = ramp(0.37, 1.18, u) * (1 - ramp(end, end + 0.69, u))
  const glance = ramp(0.015, 0.29, u) * (1 - ramp(end - 0.27, end + 0.24, u))
  const nod = bad ? 0 : ramp(5.02, 5.26, u) * (1 - ramp(5.26, 5.58, u))
  const accept = bad ? 0 : ramp(4.38, 4.91, u) * (1 - ramp(4.91, 5.81, u))
  const blink = Math.max(
    1 - ramp(0.01, 0.12, Math.abs(u - 0.36)),
    1 - ramp(0.01, 0.11, Math.abs(u - (bad ? 3.77 : 5.25)))
  )
  return {
    u,
    bad,
    side,
    t,
    red: bad ? ramp(0.3, 0.7, u) * (1 - ramp(3.17, 3.83, u)) : 0,
    blink,
    yaw: mix(0.24 * sin(t * 1.9), side * (0.78 - 0.31 * accept + 0.018 * sin(t * 3)), turn),
    body: mix(0.13 * sin(t * 1.6), side * 0.49, body),
    charge: 0.15 * turn + 0.35 * accept,
    pitch: mix(0.06 * sin(t * 2.18), small ? 0.174 : 0.098, turn) + nod * 0.15,
    roll: 0.036 * sin(t * 2.4) + side * 0.026 * turn,
    lookX: mix(Math.sin(t * 3.3) * 0.82, side * (0.84 - 0.45 * accept), glance),
    lookY: mix(Math.cos(t * 4) * 0.46, small ? 0.82 : 0.51, glance),
    dx: 0.012 * sin(t * 1.47) + 0.012 * side * body,
    dy: 0.014 * sin(t * 2.8) + 0.007 * sin(t * 1.4) + nod * 0.017
  }
}

// Distances are shared by the route, the moving marks and the status text.
// One unit reaches the wall. The second unit is available only after approval.
function requestState(p) {
  const { u, bad } = p
  const check = 1.97,
    forward = 2.13,
    arrive = 3.04,
    reply = 3.64
  p.outbound = ramp(0.94, check, u)
  p.returnTime = 0
  p.lit = false
  if (bad) {
    p.phase = u < check ? 'admin' : 'blocked'
    return
  }
  p.outbound += ramp(forward, arrive, u)
  p.lit = u >= arrive && u < 6.01
  p.returnTime = Math.max(0, u - reply)
  if (u < check) p.phase = 'docs'
  else if (u < arrive) p.phase = 'allowed'
  else if (u < reply) p.phase = 'received'
  else p.phase = u < 5.16 ? 'response' : 'done'
}

// The animation clock stops offscreen or on pause. u is local to a single request.
export function makeDirector() {
  let target = 'docs',
    start = -0.45
  let previous, last
  function trigger(t, next, still = false) {
    // Selecting a site while paused shows its outcome without resuming motion.
    previous = still ? null : last
    target = next
    start = t - (still ? (next === 'docs' ? 4.02 : 2.45) : 0.12)
  }
  function frame(t, small = false) {
    if (t - start >= (target === 'docs' ? 6.86 : 4.7)) {
      target = target === 'docs' ? 'admin' : 'docs'
      start = t
    }
    const u = t - start
    const bad = target === 'admin'
    const p = pose(u, bad, bad ? -1 : 1, t, small)
    if (previous) {
      // Preserve the current pose when a click interrupts a turn.
      const progress = ramp(0.12, 0.57, u)
      for (const key of ['yaw', 'pitch', 'roll', 'body', 'lookX', 'lookY', 'dx', 'dy', 'red']) {
        p[key] = mix(previous[key], p[key], progress)
      }
      if (progress === 1) previous = null
    }
    requestState(p)
    p.target = target
    last = p
    return p
  }
  return { pose: frame, trigger }
}
