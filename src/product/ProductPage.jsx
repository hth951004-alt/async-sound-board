import { useEffect, useRef, useState } from 'react'
import SiteNav from '../SiteNav.jsx'
import DotPatternCanvas from '../loading/DotPatternCanvas.jsx'
import heroDotState from './hero-dot-pattern-state.json'
import '../site-nav.css'
import './product.css'

function useProductScrollReveal(rootRef) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const nodes = [...root.querySelectorAll('[data-reveal]')]
    if (!nodes.length) return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      for (const el of nodes) el.classList.add('is-revealed')
      return undefined
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-revealed')
          io.unobserve(entry.target)
        }
      },
      { root: null, rootMargin: '0px 0px -10% 0px', threshold: 0.14 },
    )

    for (const el of nodes) io.observe(el)
    return () => io.disconnect()
  }, [])
}

const MAGNETIC_SELECTOR = [
  '.product-intro-media > img',
  '.product-frame-media > img',
  '.product-usage-media > img',
  '.product-interface-media > img',
  '.product-pack-photo > img',
].join(', ')

const MAGNET_MAX = 10
const MAGNET_RADIUS = 220
const MAGNET_STRENGTH = 14
const MAGNET_EASE = 10

/** Subtle cursor pull on Product photos; uses CSS `translate` so it composes with transform animations. */
function useProductMagneticImages(rootRef) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduceMotion || coarse) return undefined

    const nodes = [...root.querySelectorAll(MAGNETIC_SELECTOR)]
    if (!nodes.length) return undefined

    const state = nodes.map((el) => {
      el.classList.add('product-magnetic')
      return { el, x: 0, y: 0, tx: 0, ty: 0 }
    })

    let pointer = null
    let frame = 0

    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      pointer = { x: e.clientX, y: e.clientY }
    }

    const onLeave = () => {
      pointer = null
    }

    const tick = () => {
      frame = requestAnimationFrame(tick)
      const dt = 1 / 60
      const ease = 1 - Math.exp(-MAGNET_EASE * dt)

      for (const item of state) {
        let tx = 0
        let ty = 0
        if (pointer) {
          const rect = item.el.getBoundingClientRect()
          const cx = rect.left + rect.width / 2
          const cy = rect.top + rect.height / 2
          const dx = pointer.x - cx
          const dy = pointer.y - cy
          const dist = Math.hypot(dx, dy)
          if (dist > 0.001 && dist < MAGNET_RADIUS) {
            const falloff = 1 - dist / MAGNET_RADIUS
            const w = falloff * falloff * MAGNET_STRENGTH
            tx = (dx / dist) * w
            ty = (dy / dist) * w
            const len = Math.hypot(tx, ty)
            if (len > MAGNET_MAX) {
              tx = (tx / len) * MAGNET_MAX
              ty = (ty / len) * MAGNET_MAX
            }
          }
        }
        item.tx = tx
        item.ty = ty
        item.x += (item.tx - item.x) * ease
        item.y += (item.ty - item.y) * ease
        if (Math.abs(item.x) < 0.02 && Math.abs(item.y) < 0.02 && !item.tx && !item.ty) {
          item.x = 0
          item.y = 0
          item.el.style.removeProperty('translate')
        } else {
          item.el.style.translate = `${item.x.toFixed(2)}px ${item.y.toFixed(2)}px`
        }
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('blur', onLeave)
    document.addEventListener('mouseleave', onLeave)
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('blur', onLeave)
      document.removeEventListener('mouseleave', onLeave)
      for (const item of state) {
        item.el.classList.remove('product-magnetic')
        item.el.style.removeProperty('translate')
      }
    }
  }, [])
}

const A = `${import.meta.env.BASE_URL}product`

function asset(name) {
  return `${A}/${name}`
}

/** Figma 2091:144 — masked gradient plates under the title, dissolve crossfade loop. */
const HERO_DISSOLVE = [
  { mid: '#f7dfc7', edge: '#ffcf9f' }, // peach
  { mid: '#f7c7de', edge: '#ff9fcd' }, // pink
  { mid: '#cff7c7', edge: '#b1ff9f' }, // green
  { mid: '#c7e4f7', edge: '#9fdaff' }, // blue
]

const HERO_HOLD_MS = 900
const HERO_FADE_MS = 500

function HeroDissolve() {
  const [active, setActive] = useState(3) // start on blue (Figma screenshot)
  const reduceRef = useRef(false)

  useEffect(() => {
    reduceRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceRef.current) return undefined
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % HERO_DISSOLVE.length)
    }, HERO_HOLD_MS + HERO_FADE_MS)
    return () => window.clearInterval(id)
  }, [])

  const mask = `url(${asset('hero-mask.png')})`

  return (
    <div
      className="product-hero-dissolve"
      aria-hidden
      style={{
        WebkitMaskImage: mask,
        maskImage: mask,
      }}
    >
      {HERO_DISSOLVE.map((tone, i) => (
        <div
          key={`${tone.edge}-${i}`}
          className={`product-hero-dissolve-layer${i === active ? ' is-active' : ''}`}
          style={{
            background: `radial-gradient(ellipse at 50% 48%, #eeeeee 0%, ${tone.mid} 50%, ${tone.edge} 100%)`,
            transitionDuration: `${HERO_FADE_MS}ms`,
          }}
        />
      ))}
    </div>
  )
}

const MARK_COLORS = ['#ffecf4', '#daecff', '#fffbbc', '#f1e1ff', '#d5ffdd', '#ffd1d1', '#f3ffcd', '#fddfd6']
const SHAPE_COLORS = ['#fffbbc', '#f1e1ff', '#daecff', '#ffecf4', '#d5ffdd', '#ffd1d1', '#f3ffcd', '#fddfd6', '#3da3f6', '#ed3d86', '#bfff00']
const SHAPE_HUES = [0, 150, 40, 220, 280, 90, 320]

function nextIn(list, current) {
  const i = list.findIndex((c) => String(c).toLowerCase() === String(current).toLowerCase())
  return list[((i < 0 ? 0 : i) + 1) % list.length]
}

/** Bold the first two words of a paragraph lead. */
function Lead({ children }) {
  const text = typeof children === 'string' ? children : ''
  if (!text) return children
  const match = text.match(/^(\S+\s+\S+)([\s\S]*)$/) || text.match(/^(\S+)([\s\S]*)$/)
  if (!match) return children
  return (
    <>
      <strong className="product-lead">{match[1]}</strong>
      {match[2]}
    </>
  )
}

/** Highlight under a key phrase (regular weight). Each hover advances color. */
function Mark({ children, color = '#ffecf4' }) {
  const [bg, setBg] = useState(color)
  return (
    <span
      className="product-mark"
      style={{ background: bg }}
      onMouseEnter={() => setBg((c) => nextIn(MARK_COLORS, c))}
    >
      {children}
    </span>
  )
}

function ColorShape({ kind = 'square', color, style, className = '' }) {
  const [fill, setFill] = useState(color)
  return (
    <button
      type="button"
      aria-label="color swatch"
      className={`product-shape product-shape--${kind} ${className}`.trim()}
      style={{ ...style, background: fill }}
      onMouseEnter={() => setFill((c) => nextIn(SHAPE_COLORS, c))}
    />
  )
}

function ShapeImg({ src, size = 23 }) {
  const [hue, setHue] = useState(0)
  return (
    <button
      type="button"
      aria-label="shape"
      className="product-shape"
      style={{ width: size, height: size }}
      onMouseEnter={() => setHue((h) => nextIn(SHAPE_HUES, h))}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        style={{ filter: hue ? `hue-rotate(${hue}deg) saturate(1.35)` : 'none' }}
      />
    </button>
  )
}

/** Modular Interface callouts — horizontal dotted leaders beside labels (ref screenshot). */
const CALLOUTS = [
  {
    side: 'left',
    label: '전체 볼륨\n조절 다이얼',
    color: '#daecff',
    line: 'callout-line-left.svg',
  },
  {
    side: 'left',
    label: '정지/재생\n버튼',
    color: '#ffd1d1',
    line: 'callout-line-left.svg',
  },
  {
    side: 'left',
    label: '전원\n버튼',
    color: '#d5ffdd',
    line: 'callout-line-left.svg',
  },
  {
    side: 'right',
    label: '각 층별 볼륨\n조절 다이얼',
    color: '#f1e1ff',
    line: 'callout-line-right.svg',
  },
  {
    side: 'right',
    label: '울림 조절\n슬라이더 바',
    color: '#f3ffcd',
    line: 'callout-line-right.svg',
  },
  {
    side: 'right',
    label: '스피커',
    color: '#fddfd6',
    line: 'callout-line-right.svg',
  },
]

function Callout({ label, color, line, showLine = true, side = 'left' }) {
  const lines = label.split('\n')
  const [first, ...rest] = lines
  const text = (
    <p className={`product-callout-text product-callout-text--${side}`}>
      <Mark color={color}>{first}</Mark>
      {rest.length > 0 ? (
        <>
          <br />
          {rest.join('\n')}
        </>
      ) : null}
    </p>
  )
  const guide =
    showLine && line ? (
      <img className="product-callout-line" src={asset(line)} alt="" draggable={false} />
    ) : null

  // Left: text | line→ ; Right: ←line | text
  return (
    <div className={`product-callout product-callout--${side}`}>
      {side === 'left' ? (
        <>
          {text}
          {guide}
        </>
      ) : (
        <>
          {guide}
          {text}
        </>
      )}
    </div>
  )
}

export default function ProductPage() {
  const pageRef = useRef(null)
  useProductScrollReveal(pageRef)
  useProductMagneticImages(pageRef)
  const leftCallouts = CALLOUTS.filter((c) => c.side === 'left')
  const rightCallouts = CALLOUTS.filter((c) => c.side === 'right')

  return (
    <div className="product-page" ref={pageRef}>
      <SiteNav active="product" />

      <header className="product-hero" data-reveal="fade">
        <DotPatternCanvas
          active
          state={heroDotState}
          className="product-hero-dot"
        />
        <div className="product-hero-stage">
          <HeroDissolve />
          <div className="product-hero-title">
            <img src={asset('hero-async.svg')} alt="ASYNC" />
            <h1>Product</h1>
          </div>
        </div>
      </header>

      <div className="product-shell">
        <section className="product-intro">
          <div className="product-intro-copy" data-reveal="up">
            <div className="product-kicker">
              <ShapeImg src={asset('shape-circle.svg')} />
              <ShapeImg src={asset('shape-triangle.svg')} size={29} />
              <ColorShape kind="square" color="#fffbbc" style={{ width: 22, height: 22 }} />
            </div>
            <p className="product-copy product-copy--en">
              <Lead>The triangular structure separates the notebook storage area from the control interface using two </Lead>
              <Mark color="#ffecf4">inclined surfaces</Mark>
              . The grooved surface features a <Mark color="#ffecf4">wave-shaped design</Mark> that highlights the
              notebooks’ three-dimensional form and shape. On the opposite inclined surface,{' '}
              <Mark color="#daecff">buttons and dials</Mark> for adjusting volume and sound are arranged for
              intuitive operation. Translucent materials create a soft, cohesive aesthetic throughout the design.
            </p>
            <p className="product-copy">
              <Lead>삼각형 구조의 경사면을 활용해 노트를 꽂는 공간과 조작부를 분리했습니다. 칸막이가 배치된 면에는 </Lead>
              <Mark color="#ffecf4">물결형 경사면</Mark>을 통해 노트의 입체감과 형태가 돋보이도록 했으며, 반대편
              경사면에는 <Mark color="#daecff">볼륨과 사운드</Mark>를 조절하는 버튼과 다이얼을 배치해 직관적인
              조작이 가능하도록 구성했습니다. 반투명 소재를 사용해 전체적으로 부드럽고 통일감 있는 디자인을
              완성했습니다.
            </p>
          </div>
          <figure className="product-intro-media" data-reveal="right" style={{ '--reveal-delay': '120ms' }}>
            <img src={asset('board-hero.png')} alt="ASYNC sound board" />
          </figure>
        </section>

        <section className="product-modules">
          <div className="product-kicker" data-reveal="up">
            <ShapeImg src={asset('shape-circle.svg')} />
            <h2>
              <Lead>A Modular </Lead>
              <Mark color="#ffecf4">Sound System</Mark>
            </h2>
          </div>
          <div className="product-modules-scroll">
            <div className="product-module-track">
              <div className="product-module-card" data-reveal="up" style={{ '--reveal-delay': '0ms' }}>
                <div className="product-frame product-frame--board">
                  <p className="product-frame-label">
                    보드
                    <br />
                    Sound Board
                  </p>
                  <div className="product-frame-media">
                    <img src={asset('board-module.png')} alt="Sound Board module" />
                  </div>
                </div>
              </div>
              <div className="product-module-card" data-reveal="up" style={{ '--reveal-delay': '100ms' }}>
                <div className="product-frame product-frame--note">
                  <p className="product-frame-label">
                    노트
                    <br />
                    Object Note
                  </p>
                  <div className="product-frame-media">
                    <img src={asset('note-module.png')} alt="Object Note module" />
                  </div>
                  <p className="product-frame-caption">Reed field 001</p>
                </div>
              </div>
              <div className="product-module-card" data-reveal="up" style={{ '--reveal-delay': '200ms' }}>
                <div className="product-frame product-frame--empty">
                  <p className="product-frame-label">
                    오너먼트
                    <br />
                    ornament
                  </p>
                  <div className="product-frame-media">
                    <img
                      src={asset('ornament-module.png')}
                      alt="Ornament module"
                      onError={(e) => {
                        e.currentTarget.dataset.empty = '1'
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="product-usage">
          <p className="product-copy product-copy--en" data-reveal="up">
            <Lead>Users can insert various types of notes into the slots of the sound board to create their own unique </Lead>
            <Mark color="#f3ffcd">sound compositions</Mark>
            . Each combination blends different sounds from nature, while adding or replacing modules allows users
            to create <Mark color="#f3ffcd">new soundscapes</Mark>. With an intuitive insertion system, anyone can
            easily and freely compose their own sounds.
          </p>
          <p className="product-copy" data-reveal="up" style={{ '--reveal-delay': '80ms' }}>
            <Lead>사용자는 다양한 형태의 노트를 사운드 보드의 슬롯에 삽입하여 자신만의 </Lead>
            <Mark color="#daecff">사운드 구성</Mark>을 완성할 수 있습니다. 노트의 조합에 따라 서로 다른 자연의
            소리가 어우러지며, 모듈을 추가하거나 교체하는 방식으로 새로운{' '}
            <Mark color="#daecff">사운드 풍경</Mark>을 만들어 낼 수 있습니다. 직관적인 삽입 방식으로 누구나 쉽고
            자유롭게 소리를 구성할 수 있습니다.
          </p>
          <figure className="product-usage-media" data-reveal="up" style={{ '--reveal-delay': '120ms' }}>
            <img src={asset('usage.png')} alt="Using notes on the sound board" />
          </figure>
        </section>

        <section className="product-interface">
          <div className="product-kicker" data-reveal="up">
            <ColorShape kind="square" color="#fddfd6" style={{ width: 22, height: 22 }} />
            <h2>
              <Lead>Sound Board – </Lead>
              <Mark color="#fffbbc">Modular Interface</Mark>
            </h2>
          </div>
          <div className="product-interface-stage" data-reveal="up" style={{ '--reveal-delay': '100ms' }}>
            <div className="product-callouts-side product-callouts-side--left">
              {leftCallouts.map((c) => (
                <Callout key={c.label} {...c} />
              ))}
            </div>
            <figure className="product-interface-media">
              <img src={asset('interface.png')} alt="Control interface" />
            </figure>
            <div className="product-callouts-side product-callouts-side--right">
              {rightCallouts.map((c) => (
                <Callout key={c.label} {...c} />
              ))}
            </div>
          </div>
          <div className="product-callouts-mobile" data-reveal="up">
            {CALLOUTS.map((c) => (
              <Callout key={`m-${c.label}`} {...c} showLine={false} />
            ))}
          </div>
        </section>

        <section className="product-pack product-pack--board">
          <p className="product-copy product-copy--en" data-reveal="up">
            <Lead>The Sound Board Package extends ASYNC’s signature </Lead>
            <Mark color="#f3ffcd">triangular form</Mark> into its packaging design. Its angled opening reveals the
            sound board while providing secure storage, and the <Mark color="#f3ffcd">wave-shaped interior</Mark>{' '}
            reflects the organic forms of nature.
          </p>
          <p className="product-copy" data-reveal="up" style={{ '--reveal-delay': '80ms' }}>
            <Lead>사운드 보드 패키지는 ASYNC의 핵심 조형 요소인 </Lead>
            <Mark color="#daecff">삼각형 구조</Mark>를 바탕으로 디자인되었습니다. 사선으로 열리는 구조를 통해
            내부의 사운드 보드를 직관적으로 보여주며, 제품을 안정적으로 보관할 수 있도록 설계했습니다.{' '}
            <Mark color="#daecff">물결 형태의 내부 구조</Mark>를 통해 자연의 유기적인 흐름을 패키지에 담아냈습니다.
          </p>
          <div className="product-pack-stage product-pack-stage--board" data-reveal="up" style={{ '--reveal-delay': '120ms' }}>
            <div className="product-pack-frame" aria-hidden />
            <figure className="product-pack-photo product-pack-photo--board-closed">
              <img src={asset('board-pack-closed.png')} alt="Sound board package closed" />
            </figure>
            <figure className="product-pack-photo product-pack-photo--board-open">
              <img src={asset('board-pack-open.png')} alt="Sound board package open" />
            </figure>
            <div className="product-pack-hinge product-pack-hinge--board">
              <img src={asset('hinge-board.svg')} alt="" draggable={false} />
              <span>Hinge</span>
            </div>
          </div>
        </section>

        <section className="product-pack product-pack--notes">
          <p className="product-copy product-copy--en" data-reveal="up">
            <Lead>The Note Package extends ASYNC’s signature triangular form into its packaging design, creating </Lead>
            <Mark color="#ffd1d1">visual consistency</Mark> with the sound board. Individual compartments organize
            various note modules, while the unfolding cover reveals their shapes and colors. Layered colors visually
            represent different sounds coming together to create a{' '}
            <Mark color="#ffd1d1">harmonious soundscape</Mark>.
          </p>
          <p className="product-copy" data-reveal="up" style={{ '--reveal-delay': '80ms' }}>
            <Lead>노트 패키지는 ASYNC의 핵심 조형 요소인 삼각형 구조를 패키지 디자인으로 확장하여 사운드 보드와의 </Lead>
            <Mark color="#f1e1ff">시각적 일관성</Mark>을 강조했습니다. 내부에는 다양한 노트를 개별적으로 수납하고,
            펼쳐지는 덮개를 통해 각 모듈의 형태와 색상을 보여줍니다. 서로 다른 색상의 조화를 통해 개별적인 소리가
            하나의 <Mark color="#f1e1ff">사운드스케이프</Mark>로 완성되는 과정을 표현합니다.
          </p>
          <div className="product-pack-stage product-pack-stage--notes" data-reveal="up" style={{ '--reveal-delay': '120ms' }}>
            <figure className="product-pack-photo product-pack-photo--note-closed">
              <img src={asset('note-pack-closed.png')} alt="Note package closed" />
            </figure>
            <figure className="product-pack-photo product-pack-photo--note-combined">
              <img src={asset('note-pack.png')} alt="Note package open with hinge" />
            </figure>
          </div>
        </section>
      </div>

      <footer className="product-footer">
        <div className="product-footer-inner" data-reveal="up">
          <div className="product-footer-top">
            <p>
              Sound Object Project
              {'\n'}
              MODULAR SOUND SYSTEM
            </p>
            <p>
              Based in Seoul, KR
              {'\n\n'}
              Email
              {'\n'}
              hello@async.studio
              {'\n'}
              Insta
              {'\n'}
              @async.sound
            </p>
            <div>
              <p>
                ASYNC is a modular sound object project that explores the relationship between nature, sound,
                and interaction. Natural sounds are translated into forms, colors, and textures, allowing each
                sound chip to carry its own rhythm and character.
              </p>
              <p style={{ marginTop: 12 }}>
                Through selecting and combining different sounds, ASYNC creates new soundscapes and expands the
                way sound can be experienced.
              </p>
              <div className="product-footer-shapes">
                <ColorShape kind="square" color="#3da3f6" style={{ width: 22, height: 22 }} />
                <ColorShape kind="circle" color="#ed3d86" style={{ width: 22, height: 22 }} />
              </div>
            </div>
          </div>
          <div className="product-footer-bottom">
            <p>Get in Touch</p>
            <div className="product-footer-year">
              <p>©26</p>
              <ColorShape kind="square" color="#bfff00" style={{ width: 22, height: 22 }} />
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
