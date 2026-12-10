/** Deterministic 0..1 noise for stable dissolve patterns. */
export function hash2(x, y, seed = 0) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 45.164) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Pastel-friendly, higher chroma — multiple shades per family (not one flat tone).
 * CREATE pink → YOUR OWN green → SOUNDSCAPE orange/yellow → ASYNC blue.
 */
export const DISSOLVE_PALETTE_PINK = [
  [255, 210, 230], // pale blush
  [255, 175, 210], // soft pink
  [250, 140, 190], // mid pink
  [245, 110, 170], // rose
  [235, 85, 150], // deep rose
  [220, 70, 135], // magenta pink
  [255, 155, 195], // cotton
  [248, 120, 175], // candy
  [230, 95, 160], // berry
  [255, 190, 215], // petal light
]

export const DISSOLVE_PALETTE_GREEN = [
  [200, 245, 210], // pale mint
  [150, 235, 180], // light seafoam
  [90, 225, 160], // mint
  [55, 205, 145], // jade
  [40, 180, 120], // deep jade
  [120, 220, 100], // leaf
  [170, 235, 90], // lime
  [70, 195, 130], // forest mint
  [100, 230, 190], // aqua green
  [55, 160, 110], // deep green
]

export const DISSOLVE_PALETTE_WARM = [
  [255, 235, 180], // pale butter
  [255, 215, 120], // light yellow
  [255, 195, 80], // gold
  [250, 170, 70], // amber
  [245, 145, 75], // apricot
  [240, 120, 70], // tangerine
  [230, 100, 60], // deep orange
  [255, 185, 100], // peach gold
  [250, 155, 90], // coral peach
  [255, 220, 140], // cream yellow
]

export const DISSOLVE_PALETTE_BLUE = [
  [210, 230, 255], // pale ice
  [160, 205, 250], // light sky
  [110, 185, 245], // sky
  [70, 160, 235], // clear blue
  [50, 130, 220], // deep blue
  [90, 145, 230], // cornflower
  [130, 175, 245], // powder
  [60, 175, 230], // aqua sky
  [145, 165, 240], // periwinkle blue
  [40, 110, 200], // cobalt
]

/** Mixed fallback (unused by phrase steps; kept for callers). */
export const DISSOLVE_PALETTE = [
  ...DISSOLVE_PALETTE_PINK.slice(0, 2),
  ...DISSOLVE_PALETTE_GREEN.slice(0, 2),
  ...DISSOLVE_PALETTE_WARM.slice(0, 2),
  ...DISSOLVE_PALETTE_BLUE.slice(0, 2),
]

/** Phrase step 0..2 → family; logo uses blue. */
export const DISSOLVE_PALETTE_BY_STEP = [
  DISSOLVE_PALETTE_PINK,
  DISSOLVE_PALETTE_GREEN,
  DISSOLVE_PALETTE_WARM,
  DISSOLVE_PALETTE_BLUE,
]

function parsePalette(colors) {
  return (colors || DISSOLVE_PALETTE).map((c) =>
    Array.isArray(c)
      ? c
      : [
          parseInt(c.slice(1, 3), 16),
          parseInt(c.slice(3, 5), 16),
          parseInt(c.slice(5, 7), 16),
        ],
  )
}

/**
 * Draw source as chunky pixels that assemble (appear) or gently scatter (dissolve).
 * Pixelated phase uses pastel palette; sharp end state uses source ink.
 */
export function paintPixelDissolve(ctx, source, sw, sh, opts = {}) {
  const appear = opts.appear ?? 1
  const dissolve = opts.dissolve ?? 0
  const seed = opts.seed ?? 1
  const palette = parsePalette(opts.colors)
  const cw = ctx.canvas.width
  const ch = ctx.canvas.height
  ctx.clearRect(0, 0, cw, ch)

  if (appear < 0.01 && dissolve < 0.01) return
  if (dissolve > 0.995) return

  const ox0 = (cw - sw) / 2
  const oy0 = (ch - sh) / 2
  const pixelAmt = Math.max(1 - appear, dissolve)

  // Fully assembled — draw sharp source (skip per-pixel path).
  if (pixelAmt < 0.03 && dissolve < 0.01) {
    ctx.drawImage(source, ox0, oy0, sw, sh)
    return
  }

  // Softer block ramp + very light scatter (less jitter).
  // `blockScale` lets phrase intro run chunkier than the logo beat.
  const blockScale = opts.blockScale ?? 1
  const block = Math.max(
    3,
    Math.round((3 + pixelAmt * pixelAmt * 18) * blockScale),
  )
  const scatter = dissolve * dissolve * dissolve * Math.min(cw, ch) * 0.06
  // Hold chroma through mid crackle; ease to ink only in the last assemble beat.
  const colorHold = Math.max(dissolve, pixelAmt)
  const colorAmt =
    colorHold > 0.22
      ? Math.min(1, 0.92 + colorHold * 0.08)
      : Math.pow(Math.max(0, colorHold) / 0.22, 1.35)

  let srcCanvas = source
  if (!(source instanceof HTMLCanvasElement)) {
    const tmp = paintPixelDissolve._tmp || (paintPixelDissolve._tmp = document.createElement('canvas'))
    tmp.width = sw
    tmp.height = sh
    const tctx = tmp.getContext('2d', { willReadFrequently: true })
    tctx.clearRect(0, 0, sw, sh)
    tctx.drawImage(source, 0, 0, sw, sh)
    srcCanvas = tmp
  }

  const sctx = srcCanvas.getContext('2d', { willReadFrequently: true })
  let data
  try {
    data = sctx.getImageData(0, 0, sw, sh).data
  } catch {
    ctx.globalAlpha = Math.max(0, appear * (1 - dissolve))
    ctx.drawImage(source, ox0, oy0, sw, sh)
    ctx.globalAlpha = 1
    return
  }

  for (let y = 0; y < sh; y += block) {
    for (let x = 0; x < sw; x += block) {
      let a = 0
      let n = 0
      const yMax = Math.min(y + block, sh)
      const xMax = Math.min(x + block, sw)
      for (let py = y; py < yMax; py++) {
        for (let px = x; px < xMax; px++) {
          const i = (py * sw + px) * 4
          const alpha = data[i + 3]
          if (alpha < 8) continue
          a += alpha
          n++
        }
      }
      if (!n) continue
      a = a / n / 255

      const noise = hash2(x, y, seed)
      // Softer thresholds — fewer abrupt pop-in/out flecks.
      if (appear < 1 && noise > appear * appear * 0.92 + appear * 0.08) continue
      if (dissolve > 0 && noise < dissolve * dissolve * 0.85 + dissolve * 0.15) continue

      const pick = Math.floor(hash2(x, y, seed + 19) * palette.length) % palette.length
      const [pr, pg, pb] = palette[pick]
      const ink = 40
      const r = Math.round(pr * colorAmt + ink * (1 - colorAmt))
      const g = Math.round(pg * colorAmt + ink * (1 - colorAmt))
      const b = Math.round(pb * colorAmt + ink * (1 - colorAmt))

      const jx = (hash2(x, y, seed + 3) - 0.5) * 2 * scatter
      const jy = (hash2(x, y, seed + 7) - 0.5) * 2 * scatter
      ctx.fillStyle = `rgba(${r},${g},${b},${a * (1 - dissolve * 0.2)})`
      ctx.fillRect(ox0 + x + jx, oy0 + y + jy, block, block)
    }
  }
}

/** Rasterize text into a source canvas (reused). */
export function rasterizeText(text, { font, fill = '#282828', padding = 24 } = {}) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.font = font
  const metrics = ctx.measureText(text)
  const w = Math.ceil(Math.max(2, metrics.width + padding * 2))
  const ascent = metrics.actualBoundingBoxAscent || 80
  const descent = metrics.actualBoundingBoxDescent || 24
  const h = Math.ceil(Math.max(2, ascent + descent + padding * 2))
  canvas.width = w
  canvas.height = h
  ctx.font = font
  ctx.fillStyle = fill
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, w / 2, h / 2)
  return canvas
}

/** Rasterize an SVG element to a canvas at the given CSS pixel size. */
export function rasterizeSvgEl(svgEl, cssW, cssH) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(2, Math.round(cssW))
  canvas.height = Math.max(2, Math.round(cssH))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const clone = svgEl.cloneNode(true)
  clone.setAttribute('width', String(cssW))
  clone.setAttribute('height', String(cssH))
  const xml = new XMLSerializer().serializeToString(clone)
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas)
    }
    img.onerror = () => resolve(null)
    img.src = url
  })
}
