import { useEffect, useRef } from 'react'

/** Soft pastels in hue order (blush → cool → lemon) for harmonic wash. */
const HERO_PASTEL_FILLS = [
  '#f9d3e0', // blush
  '#ffecf4', // soft pink
  '#f1c9fe', // lavender
  '#d4e3fe', // periwinkle
  '#caf0fe', // sky
  '#d5ffdd', // mint
  '#f8fadb', // butter
  '#fff995', // lemon
]

/** Spatial band index — neighbors share a pastel; no hash scramble. */
function pastelIndexAt(i, j, n) {
  // Gentle diagonal bands (~3 cells wide) through the ordered palette.
  return Math.floor((i + j) / 3) % n
}

/** User Dot pattern state — Layer 6 (Dot / Fractal) is the visible hero circle field. */
export const DOT_PATTERN_STATE = {
  W: 1024,
  H: 768,
  background: '#ededed',
  transparent: false,
  seed: 2147,
  playing: true,
  layers: [
    {
      shape: 'Rectangle',
      mode: 'Drift',
      fill: '#18462b',
      stroke: '#17271d',
      width: 0,
      union: false,
      hollow: false,
      size: 15,
      gap: -1,
      range: 0,
      density: 91,
      x: 0,
      y: 0,
      aspect: 1,
      rounding: 0,
      speed: 1,
      phase: 1.9305599999999958,
      scale: 74,
      cut: 42,
      visible: false,
      mouseEnabled: false,
      mouseStrength: 50,
      chars: '@%#*+=-:.',
      zone: 'Diagonal',
      name: 'Pixel current',
      salt: 0,
      image: null,
    },
    {
      shape: 'Rectangle',
      mode: 'Snakes',
      fill: '#95ab70',
      stroke: '#17271d',
      width: 0,
      union: false,
      hollow: false,
      size: 6,
      gap: 1,
      range: 0,
      density: 100,
      x: 0,
      y: 0,
      aspect: 1,
      rounding: 0,
      speed: 1,
      phase: 1.514559999999998,
      scale: 155,
      cut: 66,
      visible: false,
      mouseEnabled: false,
      mouseStrength: 50,
      chars: '@%#*+=-:.',
      zone: 'Full canvas',
      name: 'Contour',
      salt: 101,
      image: null,
    },
    {
      shape: 'Dot',
      mode: 'Connected blobs',
      fill: '#18462b',
      stroke: '#17271d',
      width: 0,
      union: false,
      hollow: false,
      size: 6,
      gap: 2,
      range: 32,
      density: 100,
      x: 0,
      y: 0,
      aspect: 1,
      rounding: 0,
      speed: 1,
      phase: 1.4079999999999986,
      scale: 72,
      cut: 46,
      visible: false,
      mouseEnabled: false,
      mouseStrength: 50,
      chars: '@%#*+=-:.',
      zone: 'Lower island',
      name: 'Satellite dots',
      salt: 202,
      image: null,
    },
    {
      shape: 'Triangle',
      mode: 'Fractal',
      fill: '#18462b',
      stroke: '#17271d',
      width: 0,
      union: false,
      hollow: false,
      size: 24,
      gap: -4,
      range: 0,
      density: 69,
      x: 0,
      y: 0,
      aspect: 1,
      rounding: 0,
      speed: 1,
      phase: 1.2691199999999994,
      scale: 120,
      cut: 46,
      visible: false,
      mouseEnabled: false,
      mouseStrength: 50,
      chars: '@%#*+=-:.',
      zone: 'Crosscurrent',
      name: 'Triangle field',
      salt: 303,
      image: null,
    },
    {
      shape: 'Dot',
      mode: 'Smooth noise',
      fill: '#95ab70',
      stroke: '#17271d',
      width: 0,
      union: false,
      hollow: false,
      size: 19,
      gap: 2,
      range: 0,
      density: 45,
      x: 9,
      y: 8,
      aspect: 1,
      rounding: 0,
      speed: 1,
      phase: 1.16256,
      scale: 105,
      cut: 57,
      visible: false,
      mouseEnabled: false,
      mouseStrength: 50,
      chars: '@%#*+=-:.',
      zone: 'Crosscurrent',
      name: 'Accent dots',
      salt: 404,
      image: null,
    },
    {
      shape: 'Dot',
      mode: 'Fractal',
      fill: '#f1c9fe',
      fills: HERO_PASTEL_FILLS,
      stroke: '#17271d',
      width: 0,
      union: false,
      hollow: false,
      size: 18,
      gap: 3,
      range: 75,
      density: 100,
      x: 0,
      y: 0,
      aspect: 1,
      rounding: 0,
      speed: 2.8,
      phase: 34.14496000000121,
      scale: 110,
      cut: 18,
      visible: true,
      mouseEnabled: false,
      mouseStrength: 0,
      chars: '@%#*+=-:.',
      zone: 'Full canvas',
      name: 'Layer 6',
      salt: 718653,
      image: null,
    },
  ],
}

function restoreLayers(state, images) {
  return state.layers.map(({ image, ...l }) => {
    const layer = { ...l }
    if (layer.shape === 'Rounded square') {
      layer.shape = 'Rectangle'
      layer.aspect = 1
      layer.rounding = 56
    }
    layer.rounding ??= 0
    layer.mouseEnabled ??= state.mouseEnabled ?? false
    layer.mouseStrength ??= state.mouseStrength ?? 50
    if (image) {
      images.set(layer, {
        w: image.w,
        h: image.h,
        data: Uint8Array.from(atob(image.data), (c) => c.charCodeAt(0)),
      })
    }
    return layer
  })
}

/**
 * Runs the Dot pattern engine on a canvas element.
 * Returns a cleanup function.
 * @param {{ cover?: boolean }} [options] — cover=true fills the CSS box (hero full-bleed); false letterboxes like the standalone demo.
 */
export function mountDotPattern(art, state = DOT_PATTERN_STATE, options = {}) {
  const cover = options.cover === true
  const { W, H, background, transparent, seed } = state
  const ctx = art.getContext('2d')
  const images = new WeakMap()
  const cache = new WeakMap()
  const dirty = new WeakSet()
  const layers = restoreLayers(
    { ...state, layers: state.layers.map((l) => ({ ...l })) },
    images,
  )
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = state.playing && !motion.matches
  let frame = 0
  let lastPaint = 0
  let needsDraw = true
  let pointer = null

  const clamp = (v) => Math.max(0, Math.min(1, v))

  function hash(x, y, s) {
    let v = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 144269)
    v = Math.imul(v ^ (v >>> 13), 1274126177)
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296
  }

  function noise(x, y, s) {
    const i = Math.floor(x)
    const j = Math.floor(y)
    let u = x - i
    let v = y - j
    u = u * u * (3 - 2 * u)
    v = v * v * (3 - 2 * v)
    const a = hash(i, j, s)
    const b = hash(i + 1, j, s)
    const c = hash(i, j + 1, s)
    const d = hash(i + 1, j + 1, s)
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v
  }

  function field(l, x, y, s, i, j) {
    if (l.mode === 'Random') return hash(i, j, s + 19)
    if (l.mode === 'Image') {
      const im = images.get(l)
      if (!im) return 0
      return (
        im.data[
          Math.min(im.h - 1, Math.max(0, Math.floor((y / H) * im.h))) * im.w +
            Math.min(im.w - 1, Math.max(0, Math.floor((x / W) * im.w)))
        ] / 255
      )
    }
    const u = x / l.scale + l.phase
    const v = y / l.scale + l.phase * 0.41
    const n = noise(u, v, s)
    switch (l.mode) {
      case 'Smooth noise':
        return n
      case 'Fractal':
        return n * 0.62 + noise(u * 2, v * 2, s + 8) * 0.26 + noise(u * 4, v * 4, s + 12) * 0.12
      case 'Connected blobs':
        return clamp((n + 0.25 * noise(u * 2, v * 2, s + 3) - 0.41) * 2.3)
      case 'Snakes':
        return clamp(1 - Math.abs(n + 0.16 * noise(u * 2, v * 2, s + 9) - 0.56) * 6)
      case 'Drift':
        return clamp(0.55 + 0.33 * Math.sin(3 * v + u + 5 * n) + 0.35 * (n - 0.5))
      case 'Gradient':
        return clamp(1.18 - (1.55 * y) / H + 1.15 * (n - 0.5))
      default:
        return n
    }
  }

  function inside(l, x, y, s) {
    if (l.zone === 'Full canvas') return true
    let u = x / W
    let v = y / H
    const wobble = 0.085 * (noise(u * 7, v * 7, s) - 0.5)
    u += wobble
    v += wobble
    switch (l.zone) {
      case 'Diagonal':
        return Math.abs(v - (0.19 + 0.65 * u + 0.1 * Math.sin(u * 8))) < 0.06 + 0.1 * Math.sin(u * 3) ** 2
      case 'Upper island':
        return ((u - 0.43) / 0.41) ** 2 + ((v - 0.2) / 0.22) ** 2 < 1
      case 'Lower island':
        return ((u - 0.51) / 0.39) ** 2 + ((v - 0.71) / 0.19) ** 2 < 1
      case 'Crosscurrent':
        return Math.abs(v - (0.64 - 0.28 * u + 0.11 * Math.sin(u * 9))) < 0.1
      case 'Orbit':
        return ((u - 0.51) / 0.42) ** 2 + ((v - 0.48) / 0.34) ** 2 < 1
      default:
        return true
    }
  }

  function mark(p, l, x, y, w, h) {
    const a = w / 2
    const b = h / 2
    switch (l.shape) {
      case 'Dot':
        p.moveTo(x + a, y)
        p.arc(x, y, a, 0, Math.PI * 2)
        break
      case 'Triangle':
        p.moveTo(x, y - b)
        p.lineTo(x + a, y + b)
        p.lineTo(x - a, y + b)
        p.closePath()
        break
      case 'Rectangle':
        if (l.rounding) p.roundRect(x - a, y - b, w, h, (Math.min(w, h) * l.rounding) / 200)
        else p.rect(x - a, y - b, w, h)
        break
      case 'Rounded star':
        p.moveTo(x - a * 0.12, y - b * 0.9)
        p.quadraticCurveTo(x, y - b * 1.09, x + a * 0.12, y - b * 0.9)
        p.quadraticCurveTo(x + a * 0.19, y - b * 0.2, x + a * 0.9, y - b * 0.12)
        p.quadraticCurveTo(x + a * 1.09, y, x + a * 0.9, y + b * 0.12)
        p.quadraticCurveTo(x + a * 0.2, y + b * 0.19, x + a * 0.12, y + b * 0.9)
        p.quadraticCurveTo(x, y + b * 1.09, x - a * 0.12, y + b * 0.9)
        p.quadraticCurveTo(x - a * 0.19, y + b * 0.2, x - a * 0.9, y + b * 0.12)
        p.quadraticCurveTo(x - a * 1.09, y, x - a * 0.9, y - b * 0.12)
        p.quadraticCurveTo(x - a * 0.2, y - b * 0.19, x - a * 0.12, y - b * 0.9)
        p.closePath()
        break
      default:
        break
    }
  }

  function renderLayer(l, target, mouse) {
    let c = target || cache.get(l)
    if (!c) {
      c = document.createElement('canvas')
      cache.set(l, c)
    }
    if (!target && (c.width !== art.width || c.height !== art.height)) {
      c.width = art.width
      c.height = art.height
    }
    const g = c.getContext('2d')
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, c.width, c.height)
    const zoom = cover ? Math.max(c.width / W, c.height / H) : Math.min(c.width / W, c.height / H)
    g.setTransform(zoom, 0, 0, zoom, (c.width - W * zoom) / 2, (c.height - H * zoom) / 2)
    g.globalCompositeOperation = 'source-over'
    if (!l.density || (l.mode === 'Image' && !images.has(l))) return c
    const s = seed + l.salt
    const w = l.size * (l.shape === 'Rectangle' || l.shape === 'ASCII' ? l.aspect : 1)
    const h = l.size
    const dx = Math.max(3, w + l.gap)
    const dy = Math.max(3, h + l.gap)
    g.lineWidth = l.width || 1
    g.strokeStyle = l.stroke
    g.fillStyle = l.fill
    g.lineJoin = 'round'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const glyph = l.shape === 'Binary' || l.shape === 'ASCII'
    const chars = Array.from(l.shape === 'Binary' ? '01' : l.chars || '@')
    /* Smaller pointer field (was 0.18) so mouse reaction stays local/subtle */
    const radius = Math.min(W, H) * 0.1
    const radiusSq = radius * radius
    const strength = mouse && respondsToMouse(l) ? l.mouseStrength / 100 : 0
    const density = l.density / 100
    const cut = l.cut / 100
    const weight = l.width || (l.hollow ? 1 : 0)
    const batches = []
    const texts = []
    let path = new Path2D()
    let count = 0

    function paint(p) {
      if (weight) g.stroke(p)
      if (!l.hollow) g.fill(p)
    }

    function boostAt(x, y) {
      if (!strength) return 0
      const mx = x - mouse.x
      const my = y - mouse.y
      const d2 = mx * mx + my * my
      return d2 < radiusSq ? strength * (1 - Math.sqrt(d2) / radius) ** 2 : 0
    }

    const pastelFills = Array.isArray(l.fills) && l.fills.length > 0 ? l.fills : null

    function addMark(x, y, i, j, threshold) {
      const f = field(l, x, y, s, i, j)
      if (f < threshold) return
      const k = 1 - (1 - f) * (l.range / 100)
      if (h * k < 0.35) return
      if (glyph) {
        texts.push([
          chars[Math.floor(hash(i, j, s + 34) * chars.length)],
          x,
          y,
          Math.max(1, Math.round(h * k)),
          w * k,
        ])
        return
      }
      // Harmonic pastel wash: spatial/index bands (not hash scramble).
      if (pastelFills) {
        const p = new Path2D()
        mark(p, l, x, y, w * k, h * k)
        g.fillStyle = pastelFills[pastelIndexAt(i, j, pastelFills.length)]
        paint(p)
        g.fillStyle = l.fill
        return
      }
      mark(path, l, x, y, w * k, h * k)
      if (weight && !l.union) {
        paint(path)
        path = new Path2D()
      } else if (++count % 400 === 0) {
        batches.push(path)
        path = new Path2D()
      }
    }

    for (let j = Math.floor((-h - l.y) / dy); j <= (H + h - l.y) / dy; j++) {
      const y = j * dy + l.y
      for (let i = Math.floor((-w - l.x) / dx); i <= (W + w - l.x) / dx; i++) {
        const x = i * dx + l.x
        const boost = boostAt(x, y)
        const inRegion = inside(l, x, y, s)
        if (!inRegion && !boost) continue
        const nearbyDensity = density + (1 - density) * boost
        if (hash(i, j, s + 1) >= (inRegion ? nearbyDensity : nearbyDensity * boost)) continue
        addMark(x, y, i, j, l.mode === 'Image' ? cut : cut * (1 - 0.65 * boost))
      }
    }

    if (strength && cut < 1) {
      const x0 = l.x + dx / 2
      const y0 = l.y + dy / 2
      const chance = density * density * (1 - cut)
      for (
        let j = Math.ceil((Math.max(0, mouse.y - radius) - y0) / dy);
        j <= (Math.min(H, mouse.y + radius) - y0) / dy;
        j++
      ) {
        for (
          let i = Math.ceil((Math.max(0, mouse.x - radius) - x0) / dx);
          i <= (Math.min(W, mouse.x + radius) - x0) / dx;
          i++
        ) {
          const x = i * dx + x0
          const y = j * dy + y0
          if (hash(i, j, s + 59) < chance * boostAt(x, y)) addMark(x, y, i + 6187, j + 4051, cut)
        }
      }
    }

    batches.push(path)

    function pass(op) {
      for (const p of batches) g[op](p)
      let last = 0
      for (const [ch, x, y, hh, ww] of texts) {
        if (hh !== last) {
          g.font = `bold ${hh}px monospace`
          last = hh
        }
        g[`${op}Text`](ch, x, y, ww)
      }
    }

    if (glyph && !l.union) {
      let last = 0
      for (const [ch, x, y, hh, ww] of texts) {
        if (hh !== last) {
          g.font = `bold ${hh}px monospace`
          last = hh
        }
        if (weight) g.strokeText(ch, x, y, ww)
        if (!l.hollow) g.fillText(ch, x, y, ww)
      }
    } else if (l.union && weight) {
      pass('stroke')
      if (l.hollow) g.globalCompositeOperation = 'destination-out'
      pass('fill')
    } else if (!l.hollow) {
      pass('fill')
    }
    return c
  }

  function animated(l) {
    return (
      l.visible &&
      l.speed > 0 &&
      l.density > 0 &&
      (l.cut > 0 || l.range > 0) &&
      l.mode !== 'Random' &&
      l.mode !== 'Image'
    )
  }

  function drawBackground(context, width, height) {
    if (transparent) context.clearRect(0, 0, width, height)
    else {
      context.fillStyle = background
      context.fillRect(0, 0, width, height)
    }
  }

  function draw() {
    if (!art.width || !art.height) return
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    drawBackground(ctx, art.width, art.height)
    for (const layer of layers) {
      if (!layer.visible) continue
      if (dirty.has(layer) || !cache.has(layer)) renderLayer(layer, null, pointer)
      dirty.delete(layer)
      ctx.drawImage(cache.get(layer), 0, 0)
    }
    needsDraw = false
  }

  function tick(now) {
    frame = 0
    const moving = playing && layers.some(animated)
    if (needsDraw || (moving && now - lastPaint >= 32)) {
      const dt = lastPaint ? Math.min((now - lastPaint) / 1000, 0.1) : 0
      if (moving) {
        for (const l of layers) {
          if (animated(l)) {
            l.phase += dt * l.speed * 0.32
            dirty.add(l)
          }
        }
      }
      draw()
      lastPaint = now
    }
    if (moving) frame = requestAnimationFrame(tick)
  }

  function schedule(l) {
    if (l) dirty.add(l)
    needsDraw = true
    if (!frame) frame = requestAnimationFrame(tick)
  }

  function respondsToMouse(l) {
    return l.mouseEnabled && l.mouseStrength > 0 && l.density > 0
  }

  function invalidateMouseLayers() {
    let redraw = false
    for (const l of layers) {
      if (respondsToMouse(l)) {
        dirty.add(l)
        redraw ||= l.visible
      }
    }
    if (redraw) schedule()
  }

  function clearPointer() {
    if (!pointer) return
    pointer = null
    invalidateMouseLayers()
  }

  function onPointerMove(e) {
    if (e.pointerType === 'touch') return
    const rect = art.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    pointer = {
      x: ((e.clientX - rect.left) * W) / rect.width,
      y: ((e.clientY - rect.top) * H) / rect.height,
    }
    invalidateMouseLayers()
  }

  function fit() {
    clearPointer()
    const dpr = Math.min(devicePixelRatio || 1, 2)
    art.width = Math.max(1, Math.round(art.clientWidth * dpr))
    art.height = Math.max(1, Math.round(art.clientHeight * dpr))
    layers.forEach((l) => dirty.add(l))
    schedule()
  }

  function onMotionChange() {
    playing = state.playing && !motion.matches
    lastPaint = 0
    schedule()
  }

  const wantsMouse = layers.some(respondsToMouse)

  const ro = new ResizeObserver(fit)
  ro.observe(art)
  motion.addEventListener('change', onMotionChange)
  if (wantsMouse) {
    art.addEventListener('pointermove', onPointerMove)
    art.addEventListener('pointerleave', clearPointer)
    art.addEventListener('pointercancel', clearPointer)
    window.addEventListener('blur', clearPointer)
  } else {
    art.style.pointerEvents = 'none'
  }
  fit()

  return () => {
    if (frame) cancelAnimationFrame(frame)
    ro.disconnect()
    motion.removeEventListener('change', onMotionChange)
    if (wantsMouse) {
      art.removeEventListener('pointermove', onPointerMove)
      art.removeEventListener('pointerleave', clearPointer)
      art.removeEventListener('pointercancel', clearPointer)
      window.removeEventListener('blur', clearPointer)
    }
  }
}

export default function DotPatternCanvas({ className = '', style }) {
  const ref = useRef(null)

  useEffect(() => {
    const art = ref.current
    if (!art) return undefined
    return mountDotPattern(art, DOT_PATTERN_STATE, { cover: true })
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={className} style={style} />
}
