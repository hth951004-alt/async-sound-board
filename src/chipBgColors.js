/** Soft pastel RGB per chip source — readable as page wash, not neon. */
const SOURCE_SOFT = {
  whale: [255, 168, 205],
  birds: [255, 158, 198],
  stone: [236, 196, 148],
  soil: [228, 182, 132],
  bamboo: [168, 214, 158],
  leaf: [158, 216, 164],
  reed: [174, 208, 150],
  waves: [158, 206, 232],
  water: [148, 200, 236],
}

export const DEFAULT_EXP_STOPS = {
  a: '#cae6ea',
  b: '#fdf0ff',
  c: '#f7efe6',
}

function mixRgb(colors) {
  const n = colors.length
  const out = [0, 0, 0]
  for (const c of colors) {
    out[0] += c[0]
    out[1] += c[1]
    out[2] += c[2]
  }
  return [Math.round(out[0] / n), Math.round(out[1] / n), Math.round(out[2] / n)]
}

/** Pull toward white so the wash stays light like the default Experience gradient. */
function wash(rgb, amount = 0.52) {
  return rgb.map((ch) => Math.round(ch + (255 - ch) * amount))
}

function toCss(rgb) {
  return `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`
}

function parseHex(hex) {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/**
 * Build three gradient stops from seated chip sources.
 * @param {string[]} sources — chip `source` values (duplicates weight the mix)
 * @returns {{ a: string, b: string, c: string } | null} null → keep default
 */
export function experienceStopsFromSources(sources) {
  const rgbs = sources.map((s) => SOURCE_SOFT[s]).filter(Boolean)
  if (!rgbs.length) return null

  const mid = wash(mixRgb(rgbs), 0.48)
  const top = wash(mixRgb([mid, parseHex(DEFAULT_EXP_STOPS.a)]), 0.28)
  const bot = wash(mixRgb([mid, parseHex(DEFAULT_EXP_STOPS.c)]), 0.32)
  // Keep a whisper of lilac in the mid stop so multi-chip mixes still feel soft.
  const midSoft = wash(mixRgb([mid, parseHex(DEFAULT_EXP_STOPS.b)]), 0.22)

  return {
    a: toCss(top),
    b: toCss(midSoft),
    c: toCss(bot),
  }
}
