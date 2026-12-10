/** Deterministic 0..1 noise for stable dissolve patterns. */
export function hash2(x, y, seed = 0) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 45.164) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Pastel-friendly but higher chroma — readable mid-crackle (not washed-out, not neon).
 * Per-phrase families: CREATE pink → YOUR OWN green → SOUNDSCAPE orange/yellow → ASYNC blue.
 */
export const DISSOLVE_PALETTE_PINK = [
  [245, 125, 175], // blush
  [245, 100, 160], // rose
  [250, 140, 190], // soft pink
  [235, 115, 165], // candy
  [255, 155, 195], // cotton
  [230, 95, 150], // deep blush
  [248, 170, 200], // petal
  [240, 130, 180], // flamingo
]

export const DISSOLVE_PALETTE_GREEN = [
  [72, 220, 170], // mint
  [55, 215, 170], // seafoam
  [90, 225, 150], // spring
  [120, 210, 130], // leaf
  [70, 200, 160], // jade
  [145, 225, 115], // lime leaf
  [55, 190, 140], // teal mint
  [100, 230, 180], // aqua green
]

export const DISSOLVE_PALETTE_WARM = [
  [250, 155, 105], // peach
  [245, 175, 80], // amber
  [255, 200, 90], // butter
  [240, 140, 90], // apricot
  [235, 190, 70], // gold
  [255, 165, 115], // coral peach
  [230, 160, 70], // mango
  [250, 210, 100], // sun
]

export const DISSOLVE_PALETTE_BLUE = [
  [70, 185, 245], // sky
  [100, 170, 245], // powder blue
  [115, 165, 235], // cool blue
  [80, 155, 240], // clear blue
  [130, 190, 250], // ice
  [90, 140, 230], // cornflower
  [60, 175, 235], // aqua sky
  [145, 175, 245], // soft periwinkle blue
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
