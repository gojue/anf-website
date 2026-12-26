import { makeDirector } from './pose.js'
import { buildRobot } from './bot.js'
import { makeSky } from './sky.js'
import { drawFlow } from './flow.js'
import { glass } from './glass.js'

// Anchor the track to the actual icon, independent of domain text and font metrics.
export function sceneLayout(bounds, icon) {
  const { width: W, height: H } = bounds
  const small = W / H < 1.3
  return {
    W,
    H,
    small,
    x: W / 2,
    y: small ? W * 0.51 : H * 0.4315,
    S: W * (small ? 0.474 : 0.299),
    siteX: icon.left - bounds.left + icon.width / 2,
    siteY: icon.top - bounds.top + icon.height / 2,
    orb: icon.width / 2
  }
}

export function makeStage(makeCanvas) {
  const bot = buildRobot(makeCanvas),
    sky = makeSky(),
    director = makeDirector()

  function render(g, layout, time, dpr = 1, light = false) {
    const { W, H, x, y, S, small } = layout
    const p = director.pose(time, small)
    g.save()
    // The backing store uses rounded device pixels for fractional layout sizes.
    g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0)
    sky(g, W, H, x, y, S, time, light)
    g.save()
    g.translate(x, y)
    g.scale(S, S)
    const box = glass(g, time, light)
    box.front()
    g.save()
    g.translate(p.dx, p.dy)
    bot(g, 1, p, Math.min(590, S * dpr * 1.23))
    g.restore()
    box.tag()
    g.restore()
    drawFlow(g, p, box, layout, light)
    g.restore()
    return p
  }
  return { render, trigger: director.trigger }
}
