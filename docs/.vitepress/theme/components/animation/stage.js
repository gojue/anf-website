import { makeDirector } from './pose.js'
import { buildRobot } from './bot.js'
import { makeSky } from './sky.js'
import { drawFlow } from './flow.js'
import { glass } from './glass.js'
import { halo } from './common.js'

// The two site buttons are mirrored. The route meets their inner edges on desktop
// and the top of the cards below the sandbox on narrow layouts.
export function sceneLayout(bounds, card) {
  const { width: W, height: H } = bounds
  const small = W / H < 1.3
  return {
    W,
    H,
    small,
    x: W / 2,
    y: small ? W * 0.614 : H * 0.429,
    S: W * (small ? 0.525 : 0.296),
    siteX: card.left - bounds.left + card.width * (small ? 0.32 : 0.93),
    siteY: card.top - bounds.top + card.height * (small ? 0.12 : 0.5),
    orb: card.height * 0.34
  }
}

const robotScale = 1.44
const robotOffset = 0.06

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
    if (!light) {
      g.save()
      g.globalCompositeOperation = 'lighter'
      halo(g, -0.135, -0.135, 0.42, '#6938fd', 0.5)
      halo(g, 0.168, 0.03, 0.47, '#1b4ef2', 0.42)
      halo(g, 0, 0.274, 0.39, '#2869f8', 0.55, 0.4)
      halo(g, 0, 0.3, 0.19, '#69deff', 0.76, 0.25)
      g.restore()
    }
    g.translate(p.dx, p.dy + robotOffset)
    const [cx, cy] = bot(g, robotScale, p, Math.min(490, S * dpr))
    g.restore()
    // Project the chest light through the same transform as the robot.
    const chestX = x + (p.dx + cx) * S
    const chestY = y + (p.dy + robotOffset + cy) * S
    drawFlow(g, p, box, layout, light, chestX, chestY)
    g.restore()
    return p
  }
  return { render, trigger: director.trigger }
}
