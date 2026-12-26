import { makeDirector } from './pose.js'
import { buildRobot } from './bot.js'
import { makeSky } from './sky.js'
import { pulse } from './beam.js'
import { glass } from './glass.js'

export function makeStage(makeCanvas, random) {
  const bot = buildRobot(makeCanvas),
    sky = makeSky(),
    director = makeDirector(random)

  function render(g, W, H, time, dpr = 1) {
    const compact = W / H < 1.3,
      cx = W * 0.5,
      cy = compact ? W * 0.535 : H * 0.4315,
      S = W * (compact ? 0.538 : 0.299)
    const p = director.pose(time)
    g.save()
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    sky(g, W, H, cx, cy, S, time)
    g.save()
    g.translate(cx, cy)
    g.scale(S, S)
    const box = glass(g, time)
    box.front()
    g.save()
    g.translate(p.dx, p.dy)
    bot(g, 1, p, Math.min(590, S * dpr * 1.23))
    g.restore()
    box.tag()
    pulse(g, p, box, compact)
    g.restore()

    g.restore()
    return p
  }
  return { render, trigger: director.trigger }
}
