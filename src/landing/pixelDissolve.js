/** Deterministic 0..1 noise for stable dissolve patterns. */
export function hash2(x, y, seed = 0) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 45.164) * 43758.5453
  return n - Math.floor(n)
}

/** Soft pastel palette for assemble/dissolve blocks (low saturation). */
export const DISSOLVE_PALETTE = [
  [186, 228, 214], // mint
  [206, 208, 236], // lavender
  [240, 214, 224], // blush
  [230, 236, 196], // butter lime
  [188, 230, 224], // aqua
  [214, 210, 242], // periwinkle
  [198, 222, 238], // sky
  [242, 216, 200], // peach
  [224, 218, 236], // lilac mist
  [236, 204, 218], // rose
  [204, 232, 220], // seafoam
  [232, 222, 210], // sand
  [216, 226, 242], // powder blue
  [228, 236, 210], // pale celery
  [238, 212, 206], // apricot
  [210, 218, 232], // cool gray-blue
]

function parsePalette(colors) {
  return (colors || DISSOLVE_PALETTE).map((c) =>
    Array.isArray(c) ? c : [
      parseInt(c.slice(1, 3), 16),
      parseInt(c.slice(3, 5), 16),
      parseInt(c.slice(5, 7), 16),
    ],
  )
}

/**
 * Draw source canvas as chunky pixels that assemble (appear) or scatter (dissolve).
 * While pixelated, blocks pick 알록달록 palette colors; sharp end state uses source ink.
 * @param {CanvasRenderingContext2D} ctx
 * @param {CanvasImageSource} source
 * @param {number} sw
 * @param {number} sh
 * @param {{ appear?: number, dissolve?: number, seed?: number, colors?: number[][]|string[] }} opts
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

  // Fully assembled — skip block sampling (would be per-pixel and too heavy).
  if (pixelAmt < 0.035 && dissolve < 0.01) {
    ctx.drawImage(source, ox0, oy0, sw, sh)
    return
  }

  // Gentler block growth + softer scatter for smoother motion.
  const block = Math.max(2, Math.round(2 + pixelAmt * pixelAmt * 22))
  const scatter = dissolve * dissolve * Math.min(cw, ch) * 0.11
  // Pastels stay present while chunky; ease toward ink as it sharpens.
  const colorAmt = Math.min(1, Math.max(dissolve * 0.95, pixelAmt * 1.1))

  // Sample via temp draw if we need getImageData from HTMLCanvasElement only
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
      if (appear < 1 && noise > appear * 1.05) continue
      if (dissolve > 0 && noise < dissolve) continue

      const pick = Math.floor(hash2(x, y, seed + 19) * palette.length) % palette.length
      const [pr, pg, pb] = palette[pick]
      // Soft mix toward ink so the glyph still reads while colorful.
      const ink = 40
      const r = Math.round(pr * colorAmt + ink * (1 - colorAmt))
      const g = Math.round(pg * colorAmt + ink * (1 - colorAmt))
      const b = Math.round(pb * colorAmt + ink * (1 - colorAmt))

      const jx = (hash2(x, y, seed + 3) - 0.5) * 2 * scatter
      const jy = (hash2(x, y, seed + 7) - 0.5) * 2 * scatter
      ctx.fillStyle = `rgba(${r},${g},${b},${a * (1 - dissolve * 0.25)})`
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
