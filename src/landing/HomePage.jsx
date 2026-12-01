import { TransitionLink } from '../loading/PageTransition.jsx'
import { useEffect, useRef, useState } from 'react'
import {
  getChipAudioSelection,
  isChipAudioMuted,
  syncChipAudio,
  toggleChipAudioMuted,
} from '../chipAudio.js'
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

function asset(name) {
  return `${A}/${name}`
}

/**
 * Organic / blob shapes — Figma 1855:2.
 * Almost every cluster shape is painted AFTER the ASYNC wordmark → above letters.
 * `inset` = glow overflow matching Figma.
 */
const SHAPES = [
  { kind: 'circle', src: 'ellipse3.svg', size: 104.259, x: 994, y: 555, front: true, inset: '-22.83%' },
  { kind: 'img', src: 'union1.svg', w: 79.478, h: 99.465, x: 971, y: 415, front: true },
  { kind: 'img', src: 'union2.svg', w: 91.004, h: 155.999, x: 679, y: 542, front: true, inset: '-17.8% -30.51%' },
  { kind: 'tri', src: 'polygon1.svg', size: 70.924, x: 1153.48, y: 539.15, front: true, inset: '-33.56% -26.86% -8.56% -26.86%' },
  { kind: 'grad', variant: 'sand', size: 44.682, x: 1244.91, y: 593.1, front: true },
  { kind: 'grad', variant: 'pink', size: 34.753, x: 1267.61, y: 520.04, front: true },
  { kind: 'tri', src: 'polygon3.svg', w: 79, h: 77, x: 807, y: 388, front: true, inset: '-30.91% -23.43% -5.91% -23.43%' },
  { kind: 'tri', src: 'polygon9.svg', size: 21.986, x: 1086.81, y: 400.84, front: true, inset: '-108.25% -101.55% -83.25% -101.55%' },
  { kind: 'tri', src: 'polygon5.svg', size: 46.101, x: 728.64, y: 338.43, front: true, inset: '-51.63% -44.93% -26.63% -44.93%' },
  { kind: 'tri', src: 'polygon6.svg', size: 46.101, x: 1201, y: 515.74, front: true, inset: '-51.63% -44.93% -26.63% -44.93%' },
  { kind: 'tri', src: 'polygon2.svg', size: 149.65, x: 1093.19, y: 618.58, front: true, inset: '-15.9% -9.21% 9.1% -9.21%' },
  { kind: 'circle', src: 'ellipse5.svg', size: 98.239, x: 918, y: 243, front: true, inset: '-14.91%' },
  { kind: 'circle', src: 'ellipse4.svg', size: 51.775, x: 971.91, y: 828.52, front: true, inset: '-45.97%' },
  { kind: 'circle', src: 'ellipse7.png', size: 35.462, x: 661.97, y: 687.38, front: true, inset: '-67.11%' },
  { kind: 'circle', src: 'ellipse9.png', size: 20.568, x: 887.51, y: 651.21, front: true, inset: '-115.71%' },
  { kind: 'circle', src: 'ellipse12.png', size: 20.568, x: 1197.45, y: 312.19, front: true, inset: '-115.71%' },
  { kind: 'circle', src: 'ellipse13.svg', size: 20.568, x: 1178.3, y: 291.62, front: true, inset: '-115.71%' },
  { kind: 'circle', src: 'ellipse14.svg', size: 20.568, x: 1247.1, y: 671.77, front: true, inset: '-115.71%' },
  { kind: 'circle', src: 'ellipse15.png', size: 20.568, x: 1082, y: 666, front: true, inset: '-115.71%' },
  { kind: 'circle', src: 'ellipse12.png', size: 20.568, x: 908.08, y: 301.55, front: true, inset: '-115.71%' },
  { kind: 'circle', src: 'ellipse17.svg', size: 20.568, x: 761.27, y: 292.33, front: true, inset: '-115.71%' },
  { kind: 'circle', src: 'ellipse13.svg', size: 20.568, x: 718.71, y: 353.32, front: true, inset: '-115.71%' },
  { kind: 'grad', variant: 'pink', size: 20.568, x: 1037.87, y: 373.89, glow: true, front: true },
  { kind: 'img', src: 'union3.svg', w: 194, h: 145.083, x: 1091, y: 340.92, front: true },
  { kind: 'img', src: 'union4.svg', w: 159.036, h: 75.973, x: 619, y: 430, front: true },
  { kind: 'img', src: 'union5.svg', w: 199.918, h: 157.999, x: 771.61, y: 698, front: true, inset: '-19.79% -15.64%' },
  { kind: 'circle', src: 'ellipse8.svg', size: 20.568, x: 780.42, y: 446.94, front: true, inset: '-115.71%' },
  { kind: 'circle', src: 'ellipse18.svg', size: 20.568, x: 1038, y: 776, front: true, inset: '-115.71%' },
  { kind: 'img', src: 'union6.svg', w: 78, h: 89.662, x: 1063, y: 282.93, front: true },
  { kind: 'img', src: 'union7.svg', w: 153.342, h: 86.759, x: 1015, y: 756, front: true, inset: '-27.43% -15.52%' },
  { kind: 'img', src: 'union8.svg', w: 95.001, h: 147.773, x: 937, y: 618, front: true },
]

/** Colored 22px squares — Figma 1855:336…380 */
const PIXELS = [
  { color: '#41f89a', x: 206.47, y: 160, group: 'left-top-h' },
  { color: '#41f89a', x: 284.01, y: 196.08 },
  { color: '#41f89a', x: 579.01, y: 218.08 },
  { color: '#41f89a', x: 556.62, y: 487.72 },
  { color: '#8285fc', x: 421, y: 582.49, group: 'left-mid-stack' },
  { color: '#6055fc', x: 243.66, y: 545.66 },
  { color: '#6055fc', x: 1679.65, y: 229.19, group: 'right-top-h' },
  { color: '#f48f5f', x: 104.79, y: 816.09, group: 'left-low-h' },
  { color: '#e6fc5a', x: 616.81, y: 932.5, group: 'low-center-h' },
  { color: '#f34a86', x: 126.79, y: 816.09, group: 'left-low-h' },
  { color: '#e6fc5a', x: 638.81, y: 932.5, group: 'low-center-h' },
  { color: '#37fec4', x: 733.96, y: 950.5 },
  { color: '#4f45ff', x: 1206.15, y: 951.99 },
  { color: '#36cdff', x: 1608.87, y: 400.84, group: 'right-mid-v' },
  { color: '#51fcd0', x: 1499, y: 875.25 },
  { color: '#51fcd0', x: 1500.25, y: 739 },
  { color: '#f98d5b', x: 1676.59, y: 564.34 },
  { color: '#f98d5b', x: 601, y: 867 },
  { color: '#5a51f8', x: 1698.59, y: 564.34 },
  { color: '#5a51f8', x: 801, y: 243 },
  { color: '#e7fa4b', x: 1303.27, y: 621, group: 'center-right-h3' },
  { color: '#e7fa4b', x: 1701.65, y: 229.19, group: 'right-top-h' },
  { color: '#ef196d', x: 1325.27, y: 621, group: 'center-right-h3' },
  { color: '#ef196d', x: 1679.65, y: 251.19 },
  { color: '#27baf8', x: 1347.27, y: 621, group: 'center-right-h3' },
  { color: '#27baf8', x: 1381.82, y: 487.58 },
  { color: '#3df4c6', x: 1381.82, y: 274.51 },
  { color: '#ed3d86', x: 1241, y: 149 },
  { color: '#f0915d', x: 1207.02, y: 127 },
  { color: '#3efa9d', x: 1499, y: 133 },
  { color: '#27baf8', x: 1302, y: 410.02 },
  { color: '#3bc7fa', x: 1697.88, y: 812.28, group: 'right-low-h4' },
  { color: '#34fba1', x: 1758, y: 812.28, group: 'right-low-h4' },
  { color: '#46facb', x: 1758, y: 834.28, group: 'right-low-v' },
  { color: '#46facb', x: 830, y: 272 },
  { color: '#f14a86', x: 1719.88, y: 812.28, group: 'right-low-h4' },
  { color: '#5b58fe', x: 1780, y: 812.28, group: 'right-low-h4' },
  { color: '#fb9762', x: 1619.87, y: 970.86 },
  { color: '#ecfe7f', x: 1608.87, y: 422.84, group: 'right-mid-v' },
  { color: '#e6fc5a', x: 1087, y: 856.28 },
  { color: '#f77938', x: 493, y: 838.09, group: 'left-low-v' },
  { color: '#f77938', x: 493, y: 860.09, group: 'left-low-v' },
  { color: '#eafd87', x: 421, y: 604.49, group: 'left-mid-stack' },
  { color: '#41f89a', x: 228.47, y: -11 },
  { color: '#41f89a', x: 284.01, y: 218.08, group: 'left-top-h3' },
  { color: '#f53b7b', x: 184.47, y: 160, group: 'left-top-h' },
  { color: '#f53b7b', x: 262.01, y: 218.08, group: 'left-top-h3' },
  { color: '#4d48f6', x: 240.01, y: 218.08, group: 'left-top-h3' },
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
  if (shape.kind === 'img' || shape.kind === 'tri' || shape.kind === 'circle') {
    const cls =
      shape.kind === 'tri' ? 'home-tri' : shape.kind === 'circle' ? 'home-circle' : 'home-blob'
    const media = <img src={asset(shape.src)} alt="" draggable={false} />
    return (
      <div
        ref={elRef}
        className={cls}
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
      className={`home-grad home-grad--${shape.variant}${shape.glow ? ' home-grad--glow' : ''}`}
      style={{ left: shape.x, top: shape.y, width: w, height: h, zIndex }}
    />
  )
}

export default function HomePage() {
  const [scale, setScale] = useState(1)
  const [muted, setMuted] = useState(() => isChipAudioMuted())
  const scaleRef = useRef(1)
  const stageRef = useRef(null)
  const logoLetterRefs = useRef([])
  const shapeRefs = useRef([])
  const pixelRefs = useRef([])
  const mouseRef = useRef({ x: FRAME_W / 2, y: FRAME_H / 2, active: false })
  const logoMagRef = useRef(Array.from({ length: 5 }, () => ({ x: 0, y: 0 })))
  const shapeMagRef = useRef(SHAPES.map(() => ({ x: 0, y: 0 })))
  const pixelMagRef = useRef(PIXELS.map(() => ({ x: 0, y: 0 })))

  useEffect(() => {
    syncChipAudio(getChipAudioSelection())
  }, [muted])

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
    const onLeave = () => {
      mouseRef.current.active = false
    }

    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', onLeave)
    return () => {
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useEffect(() => {
    let raf = 0
    let last = performance.now()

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
      for (let i = 0; i < logoLetterRefs.current.length; i++) {
        const letter = logoLetterRefs.current[i]
        if (!letter) continue
        let mx = 0
        let my = 0
        if (mouse.active) {
          const box = letter.getBBox()
          const pull = pullToward(
            FRAME_W / 2 - 227.934 + 1.34 + box.x + box.width / 2,
            FRAME_H / 2 - 39.745 + 14.85 + box.y + box.height / 2,
            mouse.x,
            mouse.y,
            LOGO_MAGNET_R,
            LOGO_MAGNET_FORCE
          )
          mx = pull.x
          my = pull.y
        }
        const mag = logoMagRef.current[i]
        mag.x += (mx - mag.x) * ease
        mag.y += (my - mag.y) * ease
        letter.setAttribute('transform', `translate(${mag.x} ${mag.y})`)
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
        if (mouse.active) {
          const push = pushAway(cx, cy, mouse.x, mouse.y, MAGNET_R, MAGNET_FORCE)
          mx = push.x
          my = push.y
        }
        const mag = shapeMagRef.current[i]
        mag.x += (mx - mag.x) * ease
        mag.y += (my - mag.y) * ease
        el.style.left = `${s.x + d.x + mag.x}px`
        el.style.top = `${s.y + d.y + mag.y}px`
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
        if (mouse.active) {
          const push = pushAway(cx, cy, mouse.x, mouse.y, MAGNET_R, MAGNET_PIXEL)
          mx = push.x
          my = push.y
        }
        const mag = pixelMagRef.current[i]
        mag.x += (mx - mag.x) * ease
        mag.y += (my - mag.y) * ease
        el.style.left = `${px.x + d.x + mag.x}px`
        el.style.top = `${px.y + d.y + mag.y}px`
        el.style.visibility = 'visible'
      }

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="home-viewport">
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
        <div className="home-axis home-axis--h" aria-hidden />
        <div className="home-axis home-axis--v" aria-hidden />

        {PIXELS.map((px, i) => (
          <div
            key={`px-${i}`}
            ref={(el) => {
              pixelRefs.current[i] = el
            }}
            className="home-pixel"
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

        <div className="home-wordmark" style={{ zIndex: Z_LOGO }}>
          <svg
            className="home-wordmark-logo"
            viewBox="0 0 456.834 106.628"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="ASYNC"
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

        <nav className="home-nav-pills" aria-label="Primary">
          <TransitionLink className="home-pill home-pill--brand home-pill--active" to="/" aria-label="ASYNC">
            <img src={asset('nav-async.svg')} alt="" draggable={false} />
          </TransitionLink>
          <a className="home-pill home-pill--about" href="#about">
            about
          </a>
          <TransitionLink className="home-pill home-pill--experience" to="/board">
            Experience
          </TransitionLink>
          <a className="home-pill home-pill--shop" href="#shop">
            shop
          </a>
        </nav>

        <button
          type="button"
          className="home-sound-on"
          onClick={() => {
            setMuted(toggleChipAudioMuted())
          }}
        >
          {muted ? 'sound off' : 'sound on'}
        </button>
      </div>
    </div>
  )
}
