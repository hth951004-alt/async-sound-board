/** Deterministic 0..1 noise for stable dissolve patterns. */
export function hash2(x, y, seed = 0) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 45.164) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Per-chunk families: 1 pink, 2 green, 3 orange/yellow, 4 blue.
 * Soft pastel overall — light variation within each family, no deep/dark tones.
 */
export const DISSOLVE_PALETTE_PINK = [
  [255, 248, 252], // near-white blush
  [255, 240, 248], // powder
  [255, 228, 240], // soft petal
  [255, 214, 232], // cotton
  [255, 200, 224], // light rose
  [252, 188, 216], // soft candy
  [248, 178, 210], // pastel pink
  [255, 220, 236], // blush mid
  [255, 208, 228], // petal mid
  [250, 196, 220], // soft berry pastel
]

export const DISSOLVE_PALETTE_GREEN = [
  [242, 255, 248], // near-white mint
  [228, 252, 238], // powder mint
  [210, 248, 226], // soft seafoam
  [198, 244, 214], // light leaf
  [186, 240, 204], // pastel jade
  [174, 236, 196], // soft mint
  [200, 246, 210], // pale lime
  [216, 250, 224], // powder leaf
  [190, 242, 208], // soft spring
  [180, 238, 200], // pastel green
]

export const DISSOLVE_PALETTE_WARM = [
  [255, 252, 238], // near-white butter
  [255, 248, 220], // powder cream
  [255, 240, 200], // soft butter
  [255, 232, 180], // light gold
  [255, 224, 168], // pastel yellow
  [255, 214, 158], // soft peach
  [255, 226, 176], // cream mid
  [255, 236, 190], // powder apricot
  [255, 220, 170], // soft amber pastel
  [255, 230, 184], // light peach
]

export const DISSOLVE_PALETTE_BLUE = [
  [245, 250, 255], // near-white ice
  [232, 244, 255], // powder ice
  [218, 236, 255], // soft sky
  [204, 228, 255], // light powder
  [190, 220, 255], // pastel sky
  [180, 214, 252], // soft periwinkle
  [210, 232, 255], // pale azure
  [222, 240, 255], // powder blue
  [196, 224, 255], // soft cornflower pastel
  [186, 218, 252], // light blue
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
  // Full chroma through mid crackle; ease to ink only in the last ~8% assemble.
  const colorHold = Math.max(dissolve, pixelAmt)
  const colorAmt =
    colorHold > 0.08
      ? 1
      : Math.pow(Math.max(0, colorHold) / 0.08, 1.05)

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
