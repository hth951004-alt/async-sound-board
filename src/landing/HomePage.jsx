import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import SiteNav from '../SiteNav.jsx'
import {
  DEFAULT_CHIP_MIX,
  didUserMuteChipAudio,
  getChipAudioSelection,
  tryAutoplayChipAudio,
  unlockAudibleChipAudio,
} from '../chipAudio.js'
import {
  THEME_VIDEOS,
  attachThemeVideoSrc,
  pauseThemeVideo,
  playThemeVideo,
  registerThemeVideo,
  unlockThemeVideos,
} from '../themeVideos.js'
import {
  DISSOLVE_PALETTE_BY_STEP,
  DISSOLVE_PALETTE_BLUE,
  paintPixelDissolve,
  rasterizeSvgEl,
  rasterizeText,
} from './pixelDissolve.js'
import './home.css'

const A = `${import.meta.env.BASE_URL}landing/slide44`

const FRAME_W = 1920
const FRAME_H = 1080
const Z_LOGO = 50
const Z_BEHIND = 20
const Z_FRONT = 60
const Z_PIXEL = 25
const PIXEL_SIZE = 22
/** Soft drift for every shape + light cursor magnet */
const DRIFT_PX = 12
const PIXEL_DRIFT_PX = 6
const PIXEL_DRIFT_SPEED = 1.18
const LOGO_MAGNET_R = 340
const LOGO_MAGNET_FORCE = 8.5
const MAGNET_R = 300
const MAGNET_FORCE = 18
const MAGNET_PIXEL = 12
const MAGNET_SMOOTH = 3.2
/**
 * First-load intro:
 * 0) Phrase chunks: Create → Your Own → Soundscape
 * 1) ASYNC logo beat (large) — phrase clears into the logo
 * 2) Logo begins shrinking; shapes join mid-shrink
 */
const INTRO_PHRASE_TOKENS = ['CREATE', 'YOUR OWN', 'SOUNDSCAPE']
/** One chunk on screen at a time, then ASYNC logo (4th beat). */
const INTRO_WORD_STAGGER_MS = 1300
const INTRO_WORD_IN_MS = 920
const INTRO_WORD_OUT_MS = 980
const INTRO_PHRASE_OUT_MS = 1100
const INTRO_PHRASE_CLEAR_AT = INTRO_PHRASE_TOKENS.length * INTRO_WORD_STAGGER_MS
/** ASYNC logo is the 4th beat after the three phrase chunks. */
const INTRO_LOGO_AT = INTRO_PHRASE_CLEAR_AT
const INTRO_LOGO_REVEAL_MS = 1100
const INTRO_LOGO_SOLO_MS = 700
const INTRO_PHRASE_FONT_PX = 106.628 * 2.55 * 0.92
const INTRO_PHRASE_FONT = `400 ${INTRO_PHRASE_FONT_PX}px "Google Sans Flex", "Instrument Sans", Manrope, sans-serif`
const INTRO_SHRINK_AT = INTRO_LOGO_AT + INTRO_LOGO_SOLO_MS
const INTRO_SHRINK_MS = 1680
const INTRO_JOIN_START = INTRO_SHRINK_AT + 380
const INTRO_JOIN_STAGGER_SHAPE = 34
const INTRO_JOIN_STAGGER_PIXEL = 20
const INTRO_JOIN_FADE_MS = 200
/** White→gradient fade duration; hue drift starts after this. */
const INTRO_GRADIENT_FADE_MS = 2600
/** Chip hover video only after shrink + join settle. */
const INTRO_BOARD_READY_AT = INTRO_SHRINK_AT + INTRO_SHRINK_MS + 420
const INTRO_LOGO_FROM = 2.55
/** Extra scale above 1 while joining — keep “큰 편” but not logo-burying. */
const INTRO_SCALE_SHAPE = 0.72
const INTRO_SCALE_PIXEL = 0.48
/** Push field centers outward from the wordmark during the shrink. */
const INTRO_SPREAD = 0.62
const INTRO_LOGO_CX = FRAME_W / 2
const INTRO_LOGO_CY = FRAME_H / 2

function asset(name) {
  return `${A}/${name}`
}

/**
 * Organic / blob shapes — Figma 1855:2.
 * Almost every cluster shape is painted AFTER the ASYNC wordmark → above letters.
 * `inset` = glow overflow matching Figma.
 */
/**
 * Organic shapes — Figma 2104:636 (Slide 16:9 - 448)
 * Groups: 390 stone/brown, 392 whale/pink, 391 leaf/green, blue wave keepers.
 * Positions from Figma metadata; assets re-exported from that frame.
 */
const SHAPES = [
  // —— Group 390 / 393 stone / brown ——
  // Rectangle 332 — flipped in Figma (dark end up); place at pre-flip top
  { kind: 'grad', variant: 'sand', size: 44.682, x: 1245.04, y: 632, front: true, square: true, brown: true },
  { kind: 'grad', variant: 'ember', size: 44.682, x: 728.98, y: 723.91, front: true, square: true, glow: true, brown: true },
  { kind: 'circle', src: 'ellipse18.svg', size: 20.568, x: 1037.63, y: 776, front: true, inset: '-115.71%', brown: true },
  // 4 soil — two-hump mound (chip Soil 001)
  { kind: 'img', src: 'union4.svg', w: 159.036, h: 75.973, x: 618.5, y: 430, front: true, brown: true, soilTrigger: true },
  // Yellow/orange triangle tucked behind magenta pink square (690,352) — hide on pink themes
  { kind: 'tri', src: 'polygon5.svg', size: 46.101, x: 728.77, y: 338.43, front: true, inset: '-51.63% -44.93% -26.63% -44.93%', brown: true, hideOnPink: true },
  // Larger orange→red triangle near right pink square — hide on pink themes
  { kind: 'tri', src: 'polygon6.svg', size: 70.924, x: 1152.98, y: 539.14, front: true, inset: '-33.56% -26.86% -8.56% -26.86%', brown: true, hideOnPink: true },
  { kind: 'circle', src: 'ellipse5.svg', size: 114.897, x: 939.98, y: 220.34, front: true, inset: '-14.91%', brown: true },
  // 2 stone/rock (chip Stone 001)
  { kind: 'img', src: 'union6.svg', w: 78, h: 89.662, x: 1062.63, y: 282.93, front: true, brown: true, stoneTrigger: true },

  // —— Group 392 pink: 1 bird + 8 whale ——
  { kind: 'circle', src: 'ellipse7.png', size: 35.462, x: 662.1, y: 687.38, front: true, inset: '-67.11%', pink: true },
  { kind: 'circle', src: 'ellipse15.png', size: 20.568, x: 1082.13, y: 666, front: true, inset: '-115.71%', pink: true },
  { kind: 'grad', variant: 'pink', size: 20.568, x: 1038, y: 373.89, glow: true, front: true, pink: true },
  // 1 bird — pink fan (chip Birds 001); NOT whale
  { kind: 'img', src: 'union3.svg', w: 194, h: 145.083, x: 1091.13, y: 340.92, front: true, inset: '-21.55% -16.12%', pink: true, birdTrigger: true },
  { kind: 'circle', src: 'ellipse8.svg', size: 20.568, x: 780.54, y: 446.95, front: true, inset: '-115.71%', pink: true },
  // 8 whale — pink long-tip silhouette (chip Whale 001); whale-bg.mp4, NOT bird
  { kind: 'img', src: 'union7.svg', w: 153.342, h: 86.759, x: 1015.13, y: 756, front: true, inset: '-27.43% -15.52%', pink: true, whaleTrigger: true },
  { kind: 'grad', variant: 'pink', size: 34.753, x: 1267.73, y: 520.04, front: true, square: true, pink: true },
  { kind: 'grad', variant: 'magenta', size: 54.502, x: 690.99, y: 352.53, front: true, square: true, pink: true },

  // —— Group 391 green: 5 leaf + 6 bamboo + 7 reed ——
  { kind: 'img', src: 'union1.svg', w: 73, h: 91.5, x: 974.37, y: 398, front: true, inset: '-31.43% -39.34%', green: true, leafTrigger: true },
  { kind: 'img', src: 'union2.svg', w: 91.004, h: 155.999, x: 679.12, y: 542, front: true, inset: '-17.8% -30.51%', green: true, bambooTrigger: true },
  { kind: 'circle', src: 'ellipse12.png', size: 20.568, x: 1197.57, y: 312.19, front: true, inset: '-115.71%', green: true },
  { kind: 'circle', src: 'ellipse12.png', size: 20.568, x: 908.2, y: 301.55, front: true, inset: '-115.71%', green: true },
  { kind: 'img', src: 'union5.svg', w: 199.918, h: 157.999, x: 771.74, y: 698, front: true, inset: '-19.79% -15.64%', green: true, reedTrigger: true },
  { kind: 'grad', variant: 'leaf', size: 24.27, x: 821.71, y: 679.67, front: true, square: true, glow: true, green: true },
  { kind: 'circle', src: 'ellipse9-green.png', size: 43.295, x: 1202.52, y: 768.23, front: true, inset: '-54.97%', green: true },
  { kind: 'grad', variant: 'lime', size: 34.43, x: 1208.68, y: 579.61, front: true, square: true, glow: true, green: true },
  { kind: 'circle', src: 'ellipse17.png', size: 20.568, x: 887.51, y: 651.21, front: true, inset: '-115.71%', green: true },

  // —— Blue: 3 wave + 9 water-drop ——
  // 3 wave — concave bite (chip Waves 001) → water.mp4
  { kind: 'img', src: 'wave-subtract.svg', w: 108, h: 74, x: 778, y: 268, front: true, inset: '-28.9% -28.9%', blue: true, waveTrigger: true },
  { kind: 'circle', src: 'ellipse3.svg', size: 104.259, x: 994.13, y: 555, front: true, inset: '-22.83%', blue: true },
  { kind: 'tri', src: 'polygon3.svg', w: 79, h: 77, x: 807.13, y: 388, front: true, inset: '-30.91% -23.43% -5.91% -23.43%', blue: true },
  { kind: 'tri', src: 'polygon9.svg', size: 21.986, x: 1082.32, y: 413.46, front: true, inset: '-108.25% -101.55% -83.25% -101.55%', blue: true },
  { kind: 'tri', src: 'polygon2.svg', size: 149.65, x: 1093.32, y: 618.58, front: true, inset: '-15.9% -9.21% 9.1% -9.21%', blue: true },
  { kind: 'circle', src: 'ellipse13.svg', size: 20.568, x: 1178.43, y: 291.62, front: true, inset: '-115.71%', blue: true },
  { kind: 'circle', src: 'ellipse18-blue.svg', size: 20.568, x: 793.13, y: 596.84, front: true, inset: '-115.71%', blue: true },
  { kind: 'circle', src: 'ellipse13.svg', size: 20.568, x: 714.75, y: 338, front: true, inset: '-115.71%', blue: true },
  // 9 water-drop — only one stacked-circles object (no lower duplicate circle)
  { kind: 'img', src: 'union-wave-stack.svg', w: 67.4, h: 104.8, x: 930, y: 620, front: true, inset: '-29.8% -46.4%', blue: true, dropTrigger: true },
  { kind: 'circle', src: 'ellipse19.svg', size: 12, x: 775.13, y: 328, front: true, inset: '-198.33%', blue: true },
]

/** Chip shapes 1–9 → Home hover themes (keep tone / video). */
const THEME_DEFS = [
  { id: 'bird', trigger: 'birdTrigger', keep: 'pink', video: THEME_VIDEOS.bird },
  { id: 'stone', trigger: 'stoneTrigger', keep: 'brown', video: THEME_VIDEOS.stone },
  { id: 'wave', trigger: 'waveTrigger', keep: 'blue', video: THEME_VIDEOS.wave },
  { id: 'soil', trigger: 'soilTrigger', keep: 'brown', video: THEME_VIDEOS.soil },
  { id: 'leaf', trigger: 'leafTrigger', keep: 'green', video: THEME_VIDEOS.leaf },
  { id: 'bamboo', trigger: 'bambooTrigger', keep: 'green', video: THEME_VIDEOS.bamboo },
  { id: 'reed', trigger: 'reedTrigger', keep: 'green', video: THEME_VIDEOS.reed },
  { id: 'whale', trigger: 'whaleTrigger', keep: 'pink', video: THEME_VIDEOS.whale },
  { id: 'drop', trigger: 'dropTrigger', keep: 'blue', video: THEME_VIDEOS.drop },
]
const THEME_TRIGGER_KEYS = THEME_DEFS.map((t) => t.trigger)
const THEME_TRIGGER_INDEX = Object.fromEntries(
  THEME_DEFS.map((t) => [t.id, SHAPES.findIndex((s) => s[t.trigger])]),
)
const THEME_HOVER_R = 108
const THEME_FADE_SPEED = 4.2

/**
 * Colored 22px pixels — Figma 2156:1803…1850.
 * Former translucent fills are baked opaque over the home gradient
 * (180deg #cae6ea → #fdf0ff@43.75% → #f7efe6) sampled at each pixel y.
 */
const PIXELS = [
  { color: '#a4efd2', x: 206.47, y: 160, group: 'left-top-h', circle: true },
  { color: '#a6efd3', x: 284.01, y: 196.08, circle: true },
  { color: '#41f89a', x: 579.01, y: 218.08, circle: true },
  { color: '#41f89a', x: 556.62, y: 487.72, circle: true },
  { color: '#8285fc', x: 421, y: 582.49, group: 'left-mid-stack' },
  { color: '#c4b8fc', x: 243.66, y: 545.66, circle: true },
  { color: '#b4b5f7', x: 1679.65, y: 229.19, group: 'right-top-h', circle: true },
  { color: '#f8cdbc', x: 104.79, y: 816.09, group: 'left-low-h' },
  { color: '#e6fc5a', x: 616.81, y: 932.5, group: 'low-center-h' },
  { color: '#f7b4ca', x: 126.79, y: 816.09, group: 'left-low-h', circle: true },
  { color: '#e6fc5a', x: 638.81, y: 932.5, group: 'low-center-h', circle: true },
  { color: '#37fec4', x: 733.96, y: 950.5, circle: true },
  { color: '#4f45ff', x: 1206.15, y: 951.99, circle: true },
  { color: '#36cdff', x: 1608.87, y: 400.84, group: 'right-mid-v' },
  { color: '#51fcd0', x: 1499, y: 875.25, circle: true },
  { color: '#51fcd0', x: 1500.25, y: 739 },
  { color: '#f98d5b', x: 1676.59, y: 564.34, circle: true },
  { color: '#f98d5b', x: 601, y: 867, circle: true },
  { color: '#c2b7fa', x: 1698.59, y: 564.34, circle: true },
  { color: '#5a51f8', x: 801, y: 243 },
  { color: '#e7fa4b', x: 1303.27, y: 621, group: 'center-right-h3', circle: true },
  { color: '#e4f0b7', x: 1701.65, y: 229.19, group: 'right-top-h', circle: true },
  { color: '#ef196d', x: 1325.27, y: 621, group: 'center-right-h3', circle: true },
  { color: '#e9a0c4', x: 1679.65, y: 251.19, circle: true },
  { color: '#27baf8', x: 1347.27, y: 621, group: 'center-right-h3', circle: true },
  { color: '#27baf8', x: 1381.82, y: 487.58 },
  { color: '#3df4c6', x: 1381.82, y: 274.51, circle: true },
  { color: '#e1abca', x: 1241, y: 149 },
  { color: '#e0c9bb', x: 1207.02, y: 127, circle: true },
  { color: '#a1efd2', x: 1499, y: 133 },
  { color: '#27baf8', x: 1302, y: 410.02, circle: true },
  { color: '#3bc7fa', x: 1697.88, y: 812.28, group: 'right-low-h4', circle: true },
  { color: '#b2f4d4', x: 1758, y: 812.28, group: 'right-low-h4', circle: true },
  { color: '#cef2e7', x: 1758, y: 834.28, group: 'right-low-v' },
  { color: '#46facb', x: 830, y: 272, circle: true },
  { color: '#f47ca6', x: 1719.88, y: 812.28, group: 'right-low-h4', circle: true },
  { color: '#e3daf3', x: 1780, y: 812.28, group: 'right-low-h4', circle: true },
  { color: '#f9cfb9', x: 1619.87, y: 970.86, circle: true },
  { color: '#ecfe7f', x: 1608.87, y: 422.84, group: 'right-mid-v', circle: true },
  { color: '#e6fc5a', x: 1087, y: 856.28, circle: true },
  { color: '#f77938', x: 493, y: 838.09, group: 'left-low-v', circle: true },
  { color: '#f77938', x: 493, y: 860.09, group: 'left-low-v', circle: true },
  { color: '#eafd87', x: 421, y: 604.49, group: 'left-mid-stack', circle: true },
  { color: '#a8efd3', x: 284.01, y: 218.08, group: 'left-top-h3', circle: true },
  { color: '#dddbe8', x: 184.47, y: 160, group: 'left-top-h', circle: true },
  { color: '#e9abc8', x: 262.01, y: 218.08, group: 'left-top-h3', circle: true },
  { color: '#acb0f5', x: 240.01, y: 218.08, group: 'left-top-h3' },
]

const PIXEL_GROUP_INDEX = new Map()
for (let i = 0; i < PIXELS.length; i++) {
  const group = PIXELS[i].group
  if (group && !PIXEL_GROUP_INDEX.has(group)) PIXEL_GROUP_INDEX.set(group, i + 1000)
}

function shapeSize(s) {
  if (s.size != null) return { w: s.size, h: s.size }
  return { w: s.w, h: s.h }
}

function FieldShape({ shape, elRef }) {
  const { w, h } = shapeSize(shape)
  const zIndex = shape.front ? Z_FRONT : Z_BEHIND
  const isThemeTrigger = THEME_TRIGGER_KEYS.some((key) => shape[key])
  const tone = [
    shape.pink ? 'home-shape--pink' : '',
    shape.green ? 'home-shape--green' : '',
    shape.brown ? 'home-shape--brown' : '',
    shape.blue ? 'home-shape--blue' : '',
    shape.hideOnPink ? 'home-shape--hide-pink' : '',
    isThemeTrigger ? 'home-shape--theme-trigger' : '',
  ]
    .filter(Boolean)
    .join(' ')
  const toneCls = tone ? ` ${tone}` : ''
  if (shape.kind === 'img' || shape.kind === 'tri' || shape.kind === 'circle') {
    const cls =
      shape.kind === 'tri' ? 'home-tri' : shape.kind === 'circle' ? 'home-circle' : 'home-blob'
    const media = <img src={asset(shape.src)} alt="" draggable={false} />
    return (
      <div
        ref={elRef}
        className={`${cls}${toneCls}`}
        style={{ left: shape.x, top: shape.y, width: w, height: h, zIndex }}
      >
        {shape.kind === 'tri' ? (
          <div className="home-tri-inner" style={shape.inset ? { inset: shape.inset } : undefined}>
            {media}
          </div>
        ) : shape.inset ? (
          <div className="home-asset-glow" style={{ inset: shape.inset }}>
            {media}
          </div>
        ) : (
          media
        )}
      </div>
    )
  }
  return (
    <div
      ref={elRef}
      className={`home-grad home-grad--${shape.variant}${shape.square ? ' home-grad--square' : ''}${shape.glow ? ' home-grad--glow' : ''}${toneCls}`}
      style={{ left: shape.x, top: shape.y, width: w, height: h, zIndex }}
    />
  )
}

export default function HomePage() {
  const [scale, setScale] = useState(1)
  const [themeMode, setThemeMode] = useState(null)
  const [gradientIn, setGradientIn] = useState(false)
  const [gradientDrift, setGradientDrift] = useState(false)
  const scaleRef = useRef(1)
  const stageRef = useRef(null)
  const themeVideoRefs = useRef(Object.fromEntries(THEME_DEFS.map((t) => [t.id, null])))
  const themeActiveRef = useRef(null)
  const themeFadeRef = useRef(Object.fromEntries(THEME_DEFS.map((t) => [t.id, 0])))
  const logoLetterRefs = useRef([])
  const viewportRef = useRef(null)
  const wordmarkScaleRef = useRef(null)
  const wordmarkRootRef = useRef(null)
  const wordmarkSvgRef = useRef(null)
  const logoDissolveCanvasRef = useRef(null)
  const logoRasterRef = useRef(null)
  const phraseCanvasRefs = useRef([])
  const phraseRasterRef = useRef([])
  const phraseRootRef = useRef(null)
  const shapeRefs = useRef([])
  const pixelRefs = useRef([])
  const mouseRef = useRef({ x: FRAME_W / 2, y: FRAME_H / 2, active: false })
  const logoMagRef = useRef(Array.from({ length: 5 }, () => ({ x: 0, y: 0 })))
  const shapeMagRef = useRef(SHAPES.map(() => ({ x: 0, y: 0 })))
  const pixelMagRef = useRef(PIXELS.map(() => ({ x: 0, y: 0 })))

  const syncThemePlayback = (wantTheme) => {
    for (const theme of THEME_DEFS) {
      const video = themeVideoRefs.current[theme.id]
      if (!video) continue
      if (wantTheme === theme.id) playThemeVideo(video)
      else pauseThemeVideo(video)
    }
  }

  // Home entry: try audible chip mix ASAP (default Sound On). Sound Off preference sticks.
  // Prefer current selection (Experience continuity); fall back to light DEFAULT_CHIP_MIX.
  useEffect(() => {
    let cancelled = false
    const selection = getChipAudioSelection()
    const mix = selection.length ? selection : DEFAULT_CHIP_MIX
    tryAutoplayChipAudio(mix).then(() => {
      if (cancelled) return
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Safari: set muted/playsinline BEFORE assigning src (src not in JSX).
  useLayoutEffect(() => {
    const unregs = []
    for (const theme of THEME_DEFS) {
      const video = themeVideoRefs.current[theme.id]
      if (!video) continue
      attachThemeVideoSrc(video, theme.video)
      unregs.push(registerThemeVideo(video))
    }
    return () => {
      for (const off of unregs) off()
    }
  }, [])

  // First gesture: unlock theme videos + finish chip unmute if autoplay was blocked.
  // Sound control unlocks itself in SoundOnButton — skip it here WITHOUT consuming once.
  useEffect(() => {
    const unlock = (event) => {
      const t = event?.target
      if (t?.closest?.('.site-sound-on')) return
      unlockThemeVideos()
      if (!didUserMuteChipAudio()) unlockAudibleChipAudio()
      window.removeEventListener('pointerdown', unlock, { capture: true })
      window.removeEventListener('touchstart', unlock, { capture: true })
      window.removeEventListener('keydown', unlock, { capture: true })
    }
    window.addEventListener('pointerdown', unlock, { capture: true })
    window.addEventListener('touchstart', unlock, { capture: true })
    window.addEventListener('keydown', unlock, { capture: true })
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true })
      window.removeEventListener('touchstart', unlock, { capture: true })
      window.removeEventListener('keydown', unlock, { capture: true })
    }
  }, [])

  useEffect(() => {
    syncThemePlayback(themeMode)
  }, [themeMode])

  useEffect(() => {
    const update = () => {
      const next = Math.min(window.innerWidth / FRAME_W, window.innerHeight / FRAME_H)
      scaleRef.current = next
      setScale(next)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    // Track on viewport so hits that pass through transparent stage areas still count.
    const root = stage.parentElement || stage

    const toLocal = (clientX, clientY) => {
      const rect = stage.getBoundingClientRect()
      const s = scaleRef.current || 1
      return { x: (clientX - rect.left) / s, y: (clientY - rect.top) / s }
    }

    const onMove = (e) => {
      const p = toLocal(e.clientX, e.clientY)
      mouseRef.current.x = p.x
      mouseRef.current.y = p.y
      mouseRef.current.active = true
    }
    const onLeave = (e) => {
      // Ignore leave when the pointer merely moves onto a child (video/dim/stage).
      const next = e.relatedTarget
      if (next && root.contains(next)) return
      mouseRef.current.active = false
    }

    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerleave', onLeave)
    return () => {
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const introStart = performance.now()
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let gradientStarted = false
    let gradientDriftTimer = 0
    let logoRasterPending = false

    const bakePhraseRasters = () => {
      phraseRasterRef.current = INTRO_PHRASE_TOKENS.map((token) =>
        rasterizeText(token, { font: INTRO_PHRASE_FONT, fill: '#282828', padding: 28 }),
      )
    }
    bakePhraseRasters()
    if (document.fonts?.ready) {
      document.fonts.ready.then(bakePhraseRasters)
    }

    const ensureLogoRaster = () => {
      if (logoRasterRef.current || logoRasterPending) return
      const svg = wordmarkSvgRef.current
      if (!svg) return
      logoRasterPending = true
      const cssW = 456.834 * INTRO_LOGO_FROM
      const cssH = 106.628 * INTRO_LOGO_FROM
      rasterizeSvgEl(svg, cssW, cssH).then((canvas) => {
        logoRasterRef.current = canvas
        logoRasterPending = false
      })
    }
    ensureLogoRaster()

    const easeOutCubic = (t) => 1 - (1 - t) ** 3
    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
    /** Soft in/out for pixel assemble & dissolve. */
    const easeSoft = (t) => t * t * t * (t * (t * 6 - 15) + 10)

    const introProgress = (now, delayMs, durationMs, ease = easeOutCubic) => {
      if (reduceMotion) return 1
      const t = (now - introStart - delayMs) / durationMs
      if (t <= 0) return 0
      if (t >= 1) return 1
      return ease(t)
    }

    const drift = (i, now, ampBase, speed = 1) => {
      const seed = i * 2.183
      const amp = ampBase * (0.75 + (i % 5) * 0.1)
      const fx = 0.00014 + (i % 5) * 0.000035
      const fy = 0.00011 + (i % 4) * 0.00004
      const gx = 0.00006 + ((i * 3) % 5) * 0.00002
      const gy = 0.00008 + ((i * 2) % 4) * 0.000025
      const tt = now * speed + seed * 1000
      return {
        x: Math.sin(tt * fx + seed) * amp + Math.sin(tt * gx + seed * 1.7) * amp * 0.4,
        y: Math.cos(tt * fy + seed * 1.3) * amp + Math.sin(tt * gy + seed * 2.1) * amp * 0.35,
      }
    }

    const pullToward = (ox, oy, tx, ty, radius, strength) => {
      const dx = tx - ox
      const dy = ty - oy
      const dist = Math.hypot(dx, dy)
      if (dist < 0.001 || dist > radius) return { x: 0, y: 0 }
      const falloff = 1 - dist / radius
      const w = falloff * falloff * strength
      return { x: (dx / dist) * w, y: (dy / dist) * w }
    }

    const pushAway = (ox, oy, tx, ty, radius, strength) => {
      const pull = pullToward(ox, oy, tx, ty, radius, strength)
      return { x: -pull.x, y: -pull.y }
    }

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const mouse = mouseRef.current
      const ease = 1 - Math.exp(-MAGNET_SMOOTH * dt)

      // 0) Pixel assemble/dissolve chunks → 1) ASYNC logo → 2) shrink → 3) join.
      let phraseAnyVisible = false
      for (let i = 0; i < INTRO_PHRASE_TOKENS.length; i++) {
        const canvas = phraseCanvasRefs.current[i]
        const src = phraseRasterRef.current[i]
        if (!canvas || !src) continue
        const inT = introProgress(now, i * INTRO_WORD_STAGGER_MS, INTRO_WORD_IN_MS, easeSoft)
        const leaveAt =
          i === INTRO_PHRASE_TOKENS.length - 1
            ? INTRO_PHRASE_CLEAR_AT
            : (i + 1) * INTRO_WORD_STAGGER_MS
        const outMs = i === INTRO_PHRASE_TOKENS.length - 1 ? INTRO_PHRASE_OUT_MS : INTRO_WORD_OUT_MS
        const outT = introProgress(now, leaveAt, outMs, easeSoft)
        const active = inT > 0.01 && outT < 0.995
        if (active) phraseAnyVisible = true
        canvas.style.visibility = active ? 'visible' : 'hidden'
        if (!active) continue
        const pad = 80
        const needW = src.width + pad
        const needH = src.height + pad
        if (canvas.width !== needW || canvas.height !== needH) {
          canvas.width = needW
          canvas.height = needH
        }
        const ctx = canvas.getContext('2d')
        if (reduceMotion) {
          ctx.clearRect(0, 0, needW, needH)
          ctx.globalAlpha = inT * (1 - outT)
          ctx.drawImage(src, pad / 2, pad / 2)
          ctx.globalAlpha = 1
        } else {
          paintPixelDissolve(ctx, src, src.width, src.height, {
            appear: inT,
            dissolve: outT,
            seed: 11 + i * 17,
            blockScale: 1.55,
            colors: DISSOLVE_PALETTE_BY_STEP[i] ?? DISSOLVE_PALETTE_BY_STEP[0],
          })
        }
      }
      if (phraseRootRef.current) {
        phraseRootRef.current.style.visibility = phraseAnyVisible ? 'visible' : 'hidden'
      }

      const logoReveal = introProgress(now, INTRO_LOGO_AT, INTRO_LOGO_REVEAL_MS, easeSoft)
      const shrinkT = introProgress(now, INTRO_SHRINK_AT, INTRO_SHRINK_MS, easeInOutCubic)
      const logoScale = 1 + (1 - shrinkT) * (INTRO_LOGO_FROM - 1)
      const boardReady = reduceMotion || now - introStart >= INTRO_BOARD_READY_AT
      ensureLogoRaster()

      // Gradient one-shot at mid-shrink join; then soft looping hue drift.
      if (!gradientStarted && (reduceMotion || now - introStart >= INTRO_JOIN_START)) {
        gradientStarted = true
        setGradientIn(true)
        if (!reduceMotion) {
          gradientDriftTimer = window.setTimeout(() => {
            setGradientDrift(true)
          }, INTRO_GRADIENT_FADE_MS)
        }
      }

      // Proximity hover on chip shape triggers 1–9 — only after intro settle.
      const nearTrigger = (index) => {
        if (!boardReady || !mouse.active || index < 0) return false
        const trigger = SHAPES[index]
        const { w, h } = shapeSize(trigger)
        const mag = shapeMagRef.current[index]
        const d = drift(index, now, DRIFT_PX)
        const cx = trigger.x + w / 2 + d.x + mag.x
        const cy = trigger.y + h / 2 + d.y + mag.y
        return Math.hypot(mouse.x - cx, mouse.y - cy) < THEME_HOVER_R
      }
      let wantTheme = null
      if (boardReady) {
        for (const theme of THEME_DEFS) {
          if (nearTrigger(THEME_TRIGGER_INDEX[theme.id])) {
            wantTheme = theme.id
            break
          }
        }
      }
      if (wantTheme !== themeActiveRef.current) {
        themeActiveRef.current = wantTheme
        setThemeMode(wantTheme)
        // Kick playback immediately — don't wait for the React themeMode effect.
        syncThemePlayback(wantTheme)
      }
      const fadeEase = 1 - Math.exp(-THEME_FADE_SPEED * dt)
      const fades = themeFadeRef.current
      for (const theme of THEME_DEFS) {
        const target = wantTheme === theme.id ? 1 : 0
        fades[theme.id] += (target - fades[theme.id]) * fadeEase
        if (Math.abs(fades[theme.id] - target) < 0.001) fades[theme.id] = target
      }
      const themeFade = Math.max(...THEME_DEFS.map((t) => fades[t.id]))
      const pinkFade = Math.max(fades.bird, fades.whale)
      const greenFade = Math.max(fades.leaf, fades.bamboo, fades.reed)
      const brownFade = Math.max(fades.stone, fades.soil)
      const blueFade = Math.max(fades.wave, fades.drop)

      if (wordmarkScaleRef.current) {
        wordmarkScaleRef.current.style.transform = `scale(${logoScale})`
      }
      // Logo beat: assemble from pixels, then hand off to sharp SVG for shrink/magnet.
      const logoCanvas = logoDissolveCanvasRef.current
      const logoRaster = logoRasterRef.current
      const logoPixelating =
        !reduceMotion && logoReveal > 0.01 && logoReveal < 0.995 && !!logoRaster
      const logoSharp = reduceMotion || logoReveal >= 0.995 || (logoReveal > 0.02 && !logoRaster)
      if (logoCanvas) {
        if (logoPixelating) {
          const needW = logoRaster.width + 100
          const needH = logoRaster.height + 100
          if (logoCanvas.width !== needW || logoCanvas.height !== needH) {
            logoCanvas.width = needW
            logoCanvas.height = needH
          }
          const lctx = logoCanvas.getContext('2d')
          paintPixelDissolve(lctx, logoRaster, logoRaster.width, logoRaster.height, {
            appear: logoReveal,
            dissolve: 0,
            seed: 91,
            blockScale: 1.55,
            colors: DISSOLVE_PALETTE_BLUE,
          })
          logoCanvas.style.visibility = 'visible'
          logoCanvas.style.opacity = String(1 - themeFade)
        } else {
          logoCanvas.style.visibility = 'hidden'
        }
      }
      if (wordmarkRootRef.current) {
        const showSvg = logoSharp && logoReveal > 0.02
        wordmarkRootRef.current.style.opacity = String(showSvg ? 1 - themeFade : 0)
        wordmarkRootRef.current.style.visibility = showSvg ? 'visible' : 'hidden'
        wordmarkRootRef.current.style.clipPath = 'none'
      }

      // Soften magnet until co-shrink has mostly finished.
      const magnetGate = shrinkT

      for (let i = 0; i < logoLetterRefs.current.length; i++) {
        const letter = logoLetterRefs.current[i]
        if (!letter) continue
        let mx = 0
        let my = 0
        if (mouse.active && magnetGate > 0.55) {
          const box = letter.getBBox()
          const pull = pullToward(
            FRAME_W / 2 - 459.548 / 2 + (459.548 - 456.834) / 2 + box.x + box.width / 2,
            FRAME_H / 2 - 108.93 / 2 + (108.93 - 106.628) / 2 + box.y + box.height / 2,
            mouse.x,
            mouse.y,
            LOGO_MAGNET_R,
            LOGO_MAGNET_FORCE * magnetGate
          )
          mx = pull.x
          my = pull.y
        }
        const mag = logoMagRef.current[i]
        mag.x += (mx - mag.x) * ease
        mag.y += (my - mag.y) * ease
        // Keep magnetic motion inside a soft pad so letters don't feel clipped.
        const pad = 14
        const bx = Math.max(-pad, Math.min(pad, mag.x))
        const by = Math.max(-pad, Math.min(pad, mag.y))
        letter.setAttribute('transform', `translate(${bx} ${by})`)
      }

      for (let i = 0; i < SHAPES.length; i++) {
        const el = shapeRefs.current[i]
        if (!el) continue
        const s = SHAPES[i]
        const { w, h } = shapeSize(s)
        const d = drift(i, now, DRIFT_PX)
        const cx = s.x + w / 2 + d.x
        const cy = s.y + h / 2 + d.y
        let mx = 0
        let my = 0
        // Keep theme triggers still under the cursor so hover doesn't flick.
        const isTrigger = THEME_TRIGGER_KEYS.some((key) => s[key])
        if (mouse.active && magnetGate > 0.7 && !isTrigger) {
          const push = pushAway(cx, cy, mouse.x, mouse.y, MAGNET_R, MAGNET_FORCE * magnetGate)
          mx = push.x
          my = push.y
        }
        const mag = shapeMagRef.current[i]
        mag.x += (mx - mag.x) * ease
        mag.y += (my - mag.y) * ease
        // Appear one-by-one after shrink has begun; scale + radial spread ease to board.
        const joinRank = (i * 17) % SHAPES.length
        const joinT = introProgress(
          now,
          INTRO_JOIN_START + joinRank * INTRO_JOIN_STAGGER_SHAPE,
          INTRO_JOIN_FADE_MS
        )
        const scale = 1 + (1 - shrinkT) * INTRO_SCALE_SHAPE
        const radial = 1 + (1 - shrinkT) * INTRO_SPREAD
        const finalCx = s.x + w / 2
        const finalCy = s.y + h / 2
        const spreadCx = INTRO_LOGO_CX + (finalCx - INTRO_LOGO_CX) * radial
        const spreadCy = INTRO_LOGO_CY + (finalCy - INTRO_LOGO_CY) * radial
        let keep = 1
        if (pinkFade > 0.001) {
          // polygon6 and other hideOnPink shapes vanish on bird/whale
          if (s.hideOnPink) keep = 0
          else keep = Math.min(keep, s.pink ? 1 : 1 - pinkFade)
        }
        if (greenFade > 0.001) keep = Math.min(keep, s.green ? 1 : 1 - greenFade)
        if (brownFade > 0.001) keep = Math.min(keep, s.brown ? 1 : 1 - brownFade)
        if (blueFade > 0.001) keep = Math.min(keep, s.blue ? 1 : 1 - blueFade)
        el.style.left = `${spreadCx - w / 2 + d.x + mag.x}px`
        el.style.top = `${spreadCy - h / 2 + d.y + mag.y}px`
        el.style.opacity = String(joinT * keep)
        // Drop non-keepers from hit/paint once faded (e.g. polygon6 on pink)
        el.style.visibility = keep < 0.02 ? 'hidden' : 'visible'
        el.style.pointerEvents = keep < 0.02 ? 'none' : isTrigger ? 'auto' : 'none'
        el.style.transform = `scale(${scale})`
        // Keep ASYNC readable while shapes are still oversized.
        el.style.zIndex = shrinkT < 0.88 ? String(Z_BEHIND) : String(s.front ? Z_FRONT : Z_BEHIND)
      }

      for (let i = 0; i < PIXELS.length; i++) {
        const el = pixelRefs.current[i]
        if (!el) continue
        const px = PIXELS[i]
        const driftIndex = px.group ? PIXEL_GROUP_INDEX.get(px.group) : i + 40
        const d = drift(driftIndex, now, PIXEL_DRIFT_PX, PIXEL_DRIFT_SPEED)
        const cx = px.x + PIXEL_SIZE / 2 + d.x
        const cy = px.y + PIXEL_SIZE / 2 + d.y
        let mx = 0
        let my = 0
        if (mouse.active && magnetGate > 0.7) {
          const push = pushAway(cx, cy, mouse.x, mouse.y, MAGNET_R, MAGNET_PIXEL * magnetGate)
          mx = push.x
          my = push.y
        }
        const mag = pixelMagRef.current[i]
        mag.x += (mx - mag.x) * ease
        mag.y += (my - mag.y) * ease
        const joinRank = (i * 13) % PIXELS.length
        const joinT = introProgress(
          now,
          INTRO_JOIN_START + 140 + joinRank * INTRO_JOIN_STAGGER_PIXEL,
          INTRO_JOIN_FADE_MS
        )
        const scale = 1 + (1 - shrinkT) * INTRO_SCALE_PIXEL
        const radial = 1 + (1 - shrinkT) * INTRO_SPREAD
        const finalCx = px.x + PIXEL_SIZE / 2
        const finalCy = px.y + PIXEL_SIZE / 2
        const spreadCx = INTRO_LOGO_CX + (finalCx - INTRO_LOGO_CX) * radial
        const spreadCy = INTRO_LOGO_CY + (finalCy - INTRO_LOGO_CY) * radial
        // Pixel squares always hide in theme modes.
        const keep = 1 - themeFade
        el.style.left = `${spreadCx - PIXEL_SIZE / 2 + d.x + mag.x}px`
        el.style.top = `${spreadCy - PIXEL_SIZE / 2 + d.y + mag.y}px`
        el.style.opacity = String(joinT * keep)
        el.style.transform = `scale(${scale})`
        el.style.visibility = 'visible'
        el.style.zIndex = shrinkT < 0.88 ? String(Z_BEHIND) : String(Z_PIXEL)
      }

      for (const letter of logoLetterRefs.current) {
        if (!letter) continue
        letter.style.opacity = '1'
      }

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      if (gradientDriftTimer) window.clearTimeout(gradientDriftTimer)
    }
  }, [])

  const themeClass = themeMode ? ` is-${themeMode}` : ''
  const gradientClass = `${gradientIn ? ' is-gradient-in' : ''}${
    gradientDrift ? ' is-gradient-drift' : ''
  }`

  return (
    <div ref={viewportRef} className={`home-viewport${themeClass}${gradientClass}`}>
      {/* src assigned after muted/playsInline attrs — Safari order matters */}
      {THEME_DEFS.map((theme) => (
        <video
          key={theme.id}
          ref={(el) => {
            themeVideoRefs.current[theme.id] = el
          }}
          className={`home-theme-bg home-theme-bg--${theme.id}`}
          muted
          defaultMuted
          loop
          playsInline
          preload="auto"
          aria-hidden
        />
      ))}
      <div className="home-theme-dim" aria-hidden />
      <div
        ref={stageRef}
        className="home-stage"
        style={{
          width: FRAME_W,
          height: FRAME_H,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
      >
        <div className="home-dot-grid" aria-hidden />

        <div className="home-intro-phrase" ref={phraseRootRef} aria-hidden>
          {INTRO_PHRASE_TOKENS.map((token, i) => (
            <canvas
              key={`phrase-${i}`}
              ref={(el) => {
                phraseCanvasRefs.current[i] = el
              }}
              className="home-intro-phrase-word"
              aria-label={token}
            />
          ))}
        </div>

        <canvas
          ref={logoDissolveCanvasRef}
          className="home-logo-dissolve"
          aria-hidden
        />

        {PIXELS.map((px, i) => (
          <div
            key={`px-${i}`}
            ref={(el) => {
              pixelRefs.current[i] = el
            }}
            className={px.circle ? 'home-pixel home-pixel--circle' : 'home-pixel'}
            style={{
              left: px.x,
              top: px.y,
              width: PIXEL_SIZE,
              height: PIXEL_SIZE,
              background: px.color,
              zIndex: Z_PIXEL,
            }}
          />
        ))}

        {SHAPES.map((shape, i) => (
          <FieldShape
            key={`sh-${i}`}
            shape={shape}
            elRef={(el) => {
              shapeRefs.current[i] = el
            }}
          />
        ))}

        <div className="home-wordmark" ref={wordmarkRootRef} style={{ zIndex: Z_LOGO, opacity: 0, visibility: 'hidden' }}>
          <div className="home-wordmark-scale" ref={wordmarkScaleRef}>
          <svg
            ref={wordmarkSvgRef}
            className="home-wordmark-logo"
            viewBox="0 0 456.834 106.628"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="ASYNC"
            overflow="visible"
          >
            <g ref={(el) => (logoLetterRefs.current[0] = el)}>
              <path d="M93.5537 106.014H81.9326L70.376 76.6694H70.2637L65.7598 64.5864L65.6182 64.5873L46.7773 16.7456L46.7041 16.6L46.5596 16.7456L27.6211 64.934L27.5293 64.935L23.04 76.6694H23.0088L11.4766 106.014H0L41.8379 2.00043H51.7158L93.5537 106.014Z" fill="#282828" />
            </g>
            <g ref={(el) => (logoLetterRefs.current[1] = el)}>
              <path d="M136.097 106.628C129.656 106.628 124.112 105.757 119.463 104.013C114.815 102.222 110.892 99.7279 107.696 96.5319C104.5 93.2875 102.103 89.8979 100.505 86.363C98.9559 82.8281 98.1812 81.0607 98.1812 81.0607L108.06 77.2836C108.06 77.2836 108.689 78.7121 109.948 81.5691C111.207 84.3776 112.974 86.9199 115.25 89.1958C117.526 91.4717 120.407 93.336 123.894 94.7887C127.429 96.1929 131.617 96.8951 136.46 96.8951C143.965 96.8951 149.8 95.2245 153.965 91.8833C158.129 88.5421 160.211 83.7724 160.211 77.5742C160.211 71.5697 158.275 67.0663 154.401 64.0641C150.575 61.0618 143.723 58.1322 133.845 55.2752C121.836 51.7888 113.725 47.697 109.512 42.9999C105.299 38.3029 103.193 32.6615 103.193 26.076C103.193 18.4735 106.123 12.2269 111.982 7.33613C117.841 2.44537 125.686 0 135.516 0C141.133 0 145.854 0.653713 149.679 1.96114C153.553 3.26857 156.991 5.32657 159.994 8.13512C162.996 10.9437 165.296 13.8733 166.894 16.924C168.54 19.9746 169.363 21.5 169.363 21.5L159.848 25.5675C159.848 25.5675 159.219 24.3569 157.96 21.9358C156.749 19.4662 155.127 17.2387 153.093 15.2534C151.059 13.268 148.711 11.8637 146.048 11.0405C143.384 10.1689 139.97 9.73308 135.806 9.73308C129.269 9.73308 123.967 11.1374 119.899 13.9459C115.831 16.7545 113.798 20.6283 113.798 25.5675C113.798 29.4898 115.105 32.8794 117.72 35.7364C120.383 38.5934 127.768 41.862 139.874 45.5421C151.786 49.1739 159.945 53.5078 164.352 58.5438C168.758 63.5798 170.961 69.7538 170.961 77.0657C170.961 85.9272 167.717 93.0696 161.228 98.4931C154.788 103.916 146.411 106.628 136.097 106.628Z" fill="#282828" />
            </g>
            <g ref={(el) => (logoLetterRefs.current[2] = el)}>
              <path d="M210.048 60.7618L172.06 2.00007H184.481L210.847 42.5304L214.769 48.777L218.474 42.7483L244.768 2.00007H256.898L219.2 60.7618H210.048ZM209.394 106.013V54.5152H219.999V106.013H209.394Z" fill="#282828" />
            </g>
            <g ref={(el) => (logoLetterRefs.current[3] = el)}>
              <path d="M267.593 106.013V2.00009H278.125L336.597 85.9661V71.4391V2.00009H347.056V106.013H338.122L278.053 20.6673V34.8311V106.013H267.593Z" fill="#282828" />
            </g>
            <g ref={(el) => (logoLetterRefs.current[4] = el)}>
              <path d="M413.108 106.628C397.661 106.628 385.313 101.762 376.064 92.0286C366.815 82.2471 362.191 69.4633 362.191 53.6773C362.191 37.4555 367.057 24.4539 376.791 14.6724C386.572 4.89084 398.968 8.39233e-05 413.98 8.39233e-05C420.517 8.39233e-05 426.061 0.726432 430.613 2.17913C435.165 3.58341 439.232 5.39929 442.816 7.62676C446.399 9.85423 449.28 12.1301 451.459 14.4544C453.687 16.7303 454.801 17.8683 454.801 17.8683L447.247 24.8413C447.247 24.8413 446.302 23.8486 444.414 21.8632C442.574 19.8294 440.249 17.9651 437.441 16.2703C434.632 14.5271 431.339 13.0502 427.562 11.8396C423.834 10.629 419.33 10.0237 414.052 10.0237C402.479 10.0237 392.77 14.0671 384.926 22.1538C377.081 30.192 373.159 40.6999 373.159 53.6773C373.159 66.219 376.887 76.5089 384.345 84.5472C391.802 92.5855 401.535 96.6046 413.544 96.6046C419.161 96.6046 424.076 95.9993 428.289 94.7887C432.55 93.5297 436.133 91.8834 439.039 89.8496C441.993 87.7674 444.341 85.6125 446.084 83.3851C447.876 81.1576 448.772 80.0439 448.772 80.0439L456.834 86.1452C456.834 86.1452 455.672 87.5979 453.348 90.5033C451.024 93.3603 448.021 95.9993 444.341 98.4205C440.661 100.842 436.279 102.827 431.194 104.377C426.11 105.878 420.081 106.628 413.108 106.628Z" fill="#282828" />
            </g>
          </svg>
          </div>
        </div>

        <SiteNav active="home" fit={false} />
      </div>
    </div>
  )
}
