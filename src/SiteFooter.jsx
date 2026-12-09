import { useState } from 'react'
import './site-footer.css'

const TRI = `${import.meta.env.BASE_URL}product/figma2211/footer-tri.svg`

const PIXEL_COLORS = [
  '#3da3f6',
  '#ed3d86',
  '#41f89a',
  '#ffac12',
  '#8285fc',
  '#ed84ff',
  '#bfff00',
  '#27baf8',
  '#ff6060',
  '#7a99ff',
  '#ff79c5',
  '#ff6161',
  '#c6ffd0',
  '#f57ccc',
]

function nextColor(current) {
  const i = PIXEL_COLORS.findIndex((c) => c.toLowerCase() === String(current).toLowerCase())
  return PIXEL_COLORS[((i < 0 ? 0 : i) + 1) % PIXEL_COLORS.length]
}

function Abs({ x, y, w, className = '', children, style }) {
  return (
    <div
      className={`site-footer-abs ${className}`.trim()}
      style={{
        left: `calc(${x} * var(--u))`,
        top: `calc(${y} * var(--u))`,
        width: w != null ? `calc(${w} * var(--u))` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

function Pixel({ x, y, size = 22, color, round = false }) {
  const [fill, setFill] = useState(color)
  return (
    <button
      type="button"
      aria-hidden
      className={`site-footer-pixel${round ? ' site-footer-pixel--round' : ''}`}
      style={{
        left: `calc(${x} * var(--u))`,
        top: `calc(${y} * var(--u))`,
        width: `calc(${size} * var(--u))`,
        height: `calc(${size} * var(--u))`,
        background: fill,
      }}
      onMouseEnter={() => setFill((c) => nextColor(c))}
    />
  )
}

/**
 * Shared site footer — same layout/copy as Product (Figma 2211 footer).
 * Inside Product artboard, inherit `--u` and pass `className="product-footer-block"`.
 * On other routes, renders as a standalone block with its own `--u`.
 */
export default function SiteFooter({ className = '', style, reveal = false, page = false }) {
  return (
    <footer
      id="contact"
      className={`site-footer${page ? ' site-footer--page' : ''} ${className}`.trim()}
      style={style}
      {...(reveal ? { 'data-reveal': 'up' } : {})}
    >
      <Abs x={44} y={68.57} className="site-footer-meta">
        Sound Object Project
        <br />
        MODULAR SOUND SYSTEM
      </Abs>
      <Abs x={507} y={68.57} className="site-footer-meta">
        Based in Seoul, KR
      </Abs>
      <Abs x={507} y={116.91} className="site-footer-meta">
        Email
        <br />
        hello@async.studio
        <br />
        Insta
        <br />
        @async.sound
      </Abs>
      <Abs x={1279} y={68.57} w={556.13} className="site-footer-meta">
        ASYNC is a modular sound object project that explores the relationship between nature, sound, and
        interaction. Natural sounds are translated into forms, colors, and textures, allowing each sound chip to
        carry its own rhythm and character.
      </Abs>
      <Abs x={1279} y={160.91} w={468.98} className="site-footer-meta">
        Through selecting and combining different sounds, ASYNC creates new soundscapes and expands the way sound
        can be experienced.
      </Abs>
      <Pixel x={1236.77} y={68.57} size={22} color="#3da3f6" />
      <Pixel x={1214.77} y={90.57} size={22} color="#ed3d86" round />

      <Abs x={44} y={583} className="site-footer-touch">
        Get in Touch
      </Abs>
      <Abs x={1587.09} y={583} className="site-footer-touch">
        ©26
      </Abs>
      <img
        className="site-footer-tri"
        src={TRI}
        alt=""
        style={{
          left: 'calc(820 * var(--u))',
          top: 'calc(597.82 * var(--u))',
          width: 'calc(22 * var(--u))',
          height: 'calc(17.98 * var(--u))',
        }}
      />
      <Pixel x={1545} y={712} size={22} color="#bfff00" />
    </footer>
  )
}
