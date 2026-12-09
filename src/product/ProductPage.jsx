import { useEffect, useRef, useState } from 'react'
import SiteNav from '../SiteNav.jsx'
import '../site-nav.css'
import DotPatternCanvas from './DotPatternCanvas.jsx'
import './product.css'

/** Figma 2211:297 — Slide 16:9 - 456 */
const FRAME_W = 1920
const FRAME_H = 11918
const A = `${import.meta.env.BASE_URL}product/figma2211`

function asset(name) {
  return `${A}/${name}`
}

const MARK_COLORS = ['#ffecf4', '#daecff', '#fffbbc', '#f1e1ff', '#d5ffdd', '#ffd1d1', '#f3ffcd', '#fddfd6']

function nextIn(list, current) {
  const i = list.findIndex((c) => String(c).toLowerCase() === String(current).toLowerCase())
  return list[((i < 0 ? 0 : i) + 1) % list.length]
}

/** Scroll-entrance attrs — `true` = fade+rise; `'fade'` = opacity only (keeps existing transforms). */
function revealAttrs(reveal, delay) {
  if (!reveal) return {}
  const attrs = { 'data-reveal': reveal === true ? 'up' : reveal }
  if (delay != null) attrs['data-reveal-delay'] = String(delay)
  return attrs
}

function Pixel({ x, y, size = 21, color, round = false, className = '' }) {
  const [fill, setFill] = useState(color)
  return (
    <button
      type="button"
      aria-hidden
      className={`product-pixel${round ? ' product-pixel--round' : ''} ${className}`.trim()}
      style={{
        left: `calc(${x} * var(--u))`,
        top: `calc(${y} * var(--u))`,
        width: `calc(${size} * var(--u))`,
        height: `calc(${size} * var(--u))`,
        background: fill,
      }}
      onMouseEnter={() => setFill((c) => nextIn(MARK_COLORS.concat(['#41f89a', '#ffac12', '#8285fc', '#ed84ff', '#bfff00', '#27baf8', '#ff6060', '#7a99ff', '#ff79c5', '#ff6161', '#c6ffd0', '#f57ccc']), c))}
    />
  )
}

function AbsImg({ src, x, y, w, h, className = '', alt = '', style, objectFit = 'cover', reveal, revealDelay }) {
  return (
    <div
      className={`product-abs-img ${className}`.trim()}
      style={{
        left: `calc(${x} * var(--u))`,
        top: `calc(${y} * var(--u))`,
        width: `calc(${w} * var(--u))`,
        height: `calc(${h} * var(--u))`,
        ...style,
      }}
      {...revealAttrs(reveal, revealDelay)}
    >
      <img src={src} alt={alt} draggable={false} style={{ objectFit }} />
    </div>
  )
}

function AbsText({ x, y, w, className = '', children, style, align, reveal, revealDelay }) {
  return (
    <div
      className={`product-abs-text ${className}`.trim()}
      style={{
        left: `calc(${x} * var(--u))`,
        top: `calc(${y} * var(--u))`,
        width: w != null ? `calc(${w} * var(--u))` : undefined,
        textAlign: align,
        ...style,
      }}
      {...revealAttrs(reveal, revealDelay)}
    >
      {children}
    </div>
  )
}

/** Inline highlight under glyphs — Collection (and any phrase that must track wrap). */
function Mark({ color, children }) {
  const [bg, setBg] = useState(color)
  return (
    <mark
      className="product-mark"
      style={{ backgroundColor: bg }}
      onMouseEnter={() => setBg((c) => nextIn(MARK_COLORS, c))}
    >
      {children}
    </mark>
  )
}

/** Absolute highlighter bar — non-Collection body/callout Figma rects. */
function Highlight({ x, y, w, h, color }) {
  const [bg, setBg] = useState(color)
  return (
    <button
      type="button"
      aria-hidden
      className="product-highlight"
      style={{
        left: `calc(${x} * var(--u))`,
        top: `calc(${y} * var(--u))`,
        width: `calc(${w} * var(--u))`,
        height: `calc(${h} * var(--u))`,
        background: bg,
      }}
      onMouseEnter={() => setBg((c) => nextIn(MARK_COLORS, c))}
    />
  )
}

/** Absolute bars retired — Note/Board/How-to use inline Mark. */
const BODY_HIGHLIGHTS = []

/** One period of hero product cards. Loop width = content span + gap for seamless duplicate. */
const HERO_MARQUEE_LOOP_W = 2295
/** Marquee viewport starts above artboard 0 so upward card bleed isn’t clipped. */
const MARQUEE_TOP = -45
/** The Board card top aligned to artboard/page top (Figma y=0) — was -40/-28 above. */
const BOARD_Y = 0
/** Convert artboard Y → Y inside marquee set (set origin = MARQUEE_TOP). */
const my = (y) => y - MARQUEE_TOP

function HeroCardSet() {
  return (
    <div className="product-hero-marquee-set" style={{ width: `calc(${HERO_MARQUEE_LOOP_W} * var(--u))` }}>
      {/* The Board — top flush with page/artboard top; no caption */}
      <div
        className="product-hero-card"
        style={{
          left: 'calc(-116 * var(--u))',
          top: `calc(${my(BOARD_Y)} * var(--u))`,
          width: 'calc(629 * var(--u))',
          height: 'calc(409 * var(--u))',
        }}
      >
        <img src={asset('hero-board-v4.png')} alt="The Board" draggable={false} className="product-hero-card-fill" />
      </div>

      {/* The Note Package */}
      <div
        className="product-hero-card"
        style={{
          left: 'calc(531 * var(--u))',
          top: `calc(${my(-13)} * var(--u))`,
          width: 'calc(321 * var(--u))',
          height: 'calc(290 * var(--u))',
        }}
      />
      <AbsImg src={asset('note-pack-hero.png')} x={535} y={my(9)} w={313} h={189} alt="The Note Package" className="product-hero-photo" />

      {/* The Note (green) */}
      <div
        className="product-hero-card"
        style={{
          left: 'calc(1243 * var(--u))',
          top: `calc(${my(86)} * var(--u))`,
          width: 'calc(269 * var(--u))',
          height: 'calc(290 * var(--u))',
        }}
      />
      <AbsImg src={asset('note-green-hero.png')} x={1275} y={my(130)} w={205} h={172} alt="The Note" className="product-hero-photo" />

      {/* The Note (birds) */}
      <div
        className="product-hero-card"
        style={{
          left: 'calc(1715 * var(--u))',
          top: `calc(${my(-41)} * var(--u))`,
          width: 'calc(321 * var(--u))',
          height: 'calc(290 * var(--u))',
        }}
      />
      <AbsImg
        src={asset('birds-chip.png')}
        x={1773}
        y={my(3)}
        w={202.34}
        h={166.69}
        alt="The Note"
        objectFit="contain"
        className="product-hero-photo"
      />
      <div
        className="product-birds-label"
        style={{ left: 'calc(1844.44 * var(--u))', top: `calc(${my(168.71)} * var(--u))` }}
      >
        <img src={asset('reed-label-v2.png')} alt="" draggable={false} />
        <span>Birds 001</span>
      </div>

      <AbsText x={544} y={my(241)} className="product-hero-caption product-hero-caption--ink">
        The Note Package
      </AbsText>
      <AbsText x={1256} y={my(341)} className="product-hero-caption product-hero-caption--ink">
        The Note
      </AbsText>
      <AbsText x={1723} y={my(216)} className="product-hero-caption product-hero-caption--ink">
        The Note
      </AbsText>
    </div>
  )
}

export default function ProductPage() {
  const pageRef = useRef(null)
  const artboardRef = useRef(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const update = () => {
      // Cap at 1920; below that scale the whole artboard proportionally.
      setScale(Math.min(1, Math.max(0.5, window.innerWidth / FRAME_W)))
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    const root = artboardRef.current
    if (!root) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const nodes = root.querySelectorAll('[data-reveal]')
    if (reduce) {
      nodes.forEach((el) => el.classList.add('is-revealed'))
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    nodes.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [scale])

  return (
    <div className="product-page" ref={pageRef}>
      <SiteNav active="product" />

      <div className="product-scroll">
        <div
          ref={artboardRef}
          className="product-artboard"
          style={{
            ['--u']: `${scale}px`,
            width: FRAME_W * scale,
            height: FRAME_H * scale,
          }}
        >
          {/* —— Hero — Figma 2313:68 cards + infinite marquee. DotPatternCanvas motion unchanged. —— */}
          <section className="product-hero-block">
            <DotPatternCanvas className="product-hero-bg product-hero-dot-canvas" />

            {/* Title nudged down from Figma y=437; hero/DotPattern height tracks title bottom */}
            <AbsText x={1876} y={560} className="product-hero-title">
              Product
            </AbsText>

            <div className="product-hero-marquee" aria-hidden="true" data-reveal="fade">
              <div className="product-hero-marquee-track">
                <HeroCardSet />
                <HeroCardSet />
              </div>
            </div>
          </section>

          {/* Body highlighters — Figma absolute bars under copy (below text z-index) */}
          {BODY_HIGHLIGHTS.map((hl, i) => (
            <Highlight key={`hl-${i}`} {...hl} />
          ))}

          {/* —— Collection (1) — Pic1: inline Marks + pink / orange+green / blue deco only —— */}
          <section className="product-section">
            <Pixel x={65} y={1308} size={21} color="#f57ccc" />

            <AbsText x={44} y={1324} className="product-section-title" reveal>
              Collection
            </AbsText>
            {/* Nudged closer to Collection (rendered title right ≈595; ~15 gap like right-aligned sections) */}
            <AbsText x={610} y={1329} className="product-section-num" reveal revealDelay={1}>
              (1)
            </AbsText>

            {/* Orange square + green rect by (1) */}
            <Pixel x={745.34} y={1435} size={21} color="#ffac12" />
            <div
              className="product-pixel"
              aria-hidden
              style={{
                left: 'calc(766.34 * var(--u))',
                top: 'calc(1414 * var(--u))',
                width: 'calc(42 * var(--u))',
                height: 'calc(21 * var(--u))',
                background: '#41f89a',
              }}
            />

            <AbsText x={186} y={1553} w={916} className="product-copy product-copy--en" reveal revealDelay={1}>
              <strong>The ASYNC Collection </strong>
              <span className="product-copy-muted">
                brings together <Mark color="#f1e1ff">the Sound Board, Object Note, and Ornament,</Mark> each inspired by
                the forms and textures of nature. From the modular structure of the board to the sculptural details of
                the note and the delicate colors of the ornaments, each object reflects ASYNC&apos;s visual identity.
                Together, they extend <Mark color="#daecff">the experience of nature and sound</Mark> into everyday life.
              </span>
            </AbsText>
            <AbsText x={44} y={1763} w={869.72} className="product-copy" reveal revealDelay={2}>
              <strong>ASYNC 컬렉션</strong>
              <span className="product-copy-muted">
                은 자연의 형태와 질감에서 영감을 받은 <Mark color="#ffecf4">사운드 보드, 오브제 노트, 오너먼트</Mark>로
                구성됩니다. 사운드 보드의 모듈형 구조부터 오브제 노트의 조형적 디테일, 오너먼트의 섬세한 색채까지 각
                제품에는 ASYNC만의 시각적 언어가 담겨 있습니다. 이를 통해{' '}
                <Mark color="#d5ffdd">자연과 소리의 감각</Mark>을 일상 속 다양한 오브제로 확장합니다.
              </span>
            </AbsText>

            <Pixel x={914} y={1910} size={21} color="#27baf8" round />

            {/* Dashed Collection frames — Figma exports include border + labels */}
            <AbsImg src={asset('frame-board-v3.png')} x={1028.08} y={1885.4} w={830} h={830} alt="Sound Board" objectFit="cover" className="product-frame-fill" reveal revealDelay={1} />
            <AbsImg src={asset('frame-note.png')} x={352} y={2444.7} w={598} h={598} alt="Object Note" objectFit="cover" className="product-frame-fill" reveal revealDelay={2} />
            <AbsImg src={asset('frame-ornament.png')} x={1124} y={2922.24} w={434.3} h={434.3} alt="Ornament" objectFit="cover" className="product-frame-fill" reveal revealDelay={3} />
          </section>

          {/* —— How to use (2) — title right+(2) tight; EN/KO staggered; yellow inline Marks —— */}
          <section className="product-section">
            <AbsText x={1127} y={3715} className="product-section-title product-section-title--right" align="right" style={{ width: 'calc(658 * var(--u))' }} reveal>
              How to use
            </AbsText>
            <AbsText x={1800} y={3720} className="product-section-num" reveal revealDelay={1}>
              (2)
            </AbsText>

            {/* Dec: blue+red cluster left of title; orange circle + triangle mid-right; green bottom-left */}
            <Pixel x={1062} y={3743.34} size={21} color="#ff6161" />
            <Pixel x={1047.27} y={3764.34} size={21} color="#7a99ff" round />
            <Pixel x={1083} y={3764.34} size={21} color="#ff6161" />
            <Pixel x={1456} y={4054.71} size={22} color="#ffac12" round />
            <img className="product-deco-svg" src={asset('poly81.svg')} alt="" style={{ left: 'calc(1406 * var(--u))', top: 'calc(4083.29 * var(--u))', width: 'calc(30 * var(--u))', height: 'calc(30 * var(--u))' }} />
            <Pixel x={198} y={4260.02} size={21} color="#41f89a" />

            <AbsText x={198} y={3944} w={1048} className="product-copy product-copy--en product-copy--25" reveal revealDelay={1}>
              <strong>Users can</strong>
              <span className="product-copy-muted">
                {' '}
                insert various types of notes into the slots of the sound board to create their{' '}
                <Mark color="#fffbbc">own unique sound</Mark> compositions. Each combination blends different sounds from
                nature, while adding or replacing modules allows users to create new soundscapes. With an intuitive
                insertion system, anyone can easily and freely compose their own sounds.
              </span>
            </AbsText>
            <AbsText x={351.75} y={4124} w={1063.69} className="product-copy product-copy--25" reveal revealDelay={2}>
              <strong>사용자는</strong>
              <span className="product-copy-muted">
                {' '}
                다양한 형태의 노트를 사운드 보드의 슬롯에 삽입하여 <Mark color="#f3ffcd">자신만의 사운드 구성</Mark>을
                완성할 수 있습니다. 노트의 조합에 따라 서로 다른 자연의 소리가 어우러지며, 모듈을 추가하거나 교체하는
                방식으로 새로운 사운드 풍경을 만들어 낼 수 있습니다. 직관적인 삽입 방식으로 누구나 쉽고 자유롭게 소리를
                구성할 수 있습니다.
              </span>
            </AbsText>

            <AbsImg
              src={asset('img2238.png')}
              x={126}
              y={4341}
              w={824}
              h={627}
              alt="Sound board with notes inserted"
              objectFit="cover"
              className="product-usage-shot"
              reveal
              revealDelay={1}
            />
            <div
              className="product-usage-right"
              data-reveal="up"
              data-reveal-delay="2"
              style={{
                left: 'calc(862.73 * var(--u))',
                top: 'calc(4341 * var(--u))',
                width: 'calc(1056.8 * var(--u))',
                height: 'calc(936.32 * var(--u))',
              }}
            >
              {/* Figma crops image 2183: left -88.75%, width 188.75% */}
              <img src={asset('usage-right.png')} alt="Inserting a note into the board" draggable={false} />
            </div>
          </section>

          {/* —— Modular Interface (3) —— */}
          <section className="product-section">
            <AbsText x={768} y={5635} className="product-section-title product-section-title--right" align="right" style={{ width: 'calc(1016 * var(--u))' }} reveal>
              Modular Interface
            </AbsText>
            <AbsText x={1799} y={5640} className="product-section-num" reveal revealDelay={1}>
              (3)
            </AbsText>
            {/* Deco visual AABB (Figma nodes are rotated): mint+pink above M, blue under (3) */}
            <Pixel x={683} y={5614} size={21} color="#41f89a" />
            <Pixel x={725} y={5635} size={21} color="#ed84ff" round />
            <Pixel x={1838} y={5767} size={21} color="#8285fc" />

            {/* Transparent-pad panel (no white box); DOM callouts overlay */}
            <AbsImg src={asset('interface-v5.png')} x={405.54} y={5920} w={1122} h={641} alt="Modular interface" objectFit="contain" className="product-modular-panel" reveal />

            <img className="product-callout-line-img" src={asset('callout-left.svg')} alt="" style={{ left: 'calc(267.54 * var(--u))', top: 'calc(6096 * var(--u))', width: 'calc(197.5 * var(--u))' }} />
            <img className="product-callout-line-img" src={asset('callout-left.svg')} alt="" style={{ left: 'calc(267.54 * var(--u))', top: 'calc(6331 * var(--u))', width: 'calc(197.5 * var(--u))' }} />
            <img className="product-callout-line-img" src={asset('callout-right.svg')} alt="" style={{ left: 'calc(1438.54 * var(--u))', top: 'calc(6154 * var(--u))', width: 'calc(197.5 * var(--u))' }} />
            <img className="product-callout-line-img" src={asset('callout-right.svg')} alt="" style={{ left: 'calc(1438.54 * var(--u))', top: 'calc(6300 * var(--u))', width: 'calc(197.5 * var(--u))' }} />
            <img className="product-callout-curve" src={asset('callout-power.svg')} alt="" style={{ left: 'calc(267.54 * var(--u))', top: 'calc(6526 * var(--u))', width: 'calc(268 * var(--u))', height: 'calc(70 * var(--u))' }} />
            {/* Speaker leader tip on grille, then right to 스피커 */}
            <img
              className="product-callout-curve"
              src={asset('callout-speaker-v3.svg')}
              alt=""
              style={{ left: 'calc(1191 * var(--u))', top: 'calc(6444 * var(--u))', width: 'calc(407 * var(--u))', height: 'calc(181 * var(--u))' }}
            />

            <AbsText x={115.54} y={6058} className="product-callout-ko" reveal="fade" revealDelay={1}>
              전체 볼륨
              <br />
              <Mark color="#daecff">조절 다이얼</Mark>
            </AbsText>
            <AbsText x={1659.54} y={6116} className="product-callout-ko" reveal="fade" revealDelay={1}>
              <Mark color="#f1e1ff">각 층별 볼륨</Mark>
              <br />
              조절 다이얼
            </AbsText>
            <AbsText x={137.54} y={6292} className="product-callout-ko" reveal="fade" revealDelay={2}>
              <Mark color="#ffd1d1">정지/재생</Mark>
              <br />
              버튼
            </AbsText>
            <AbsText x={1659.54} y={6261} className="product-callout-ko" reveal="fade" revealDelay={2}>
              <Mark color="#fffbbc">울림 조절</Mark>
              <br />
              슬라이더 바
            </AbsText>
            <AbsText x={195.54} y={6567} className="product-callout-ko" reveal="fade" revealDelay={3}>
              <Mark color="#d5ffdd">전원</Mark>
              <br />
              버튼
            </AbsText>
            <AbsText x={1620} y={6605} className="product-callout-ko" reveal="fade" revealDelay={3}>
              <Mark color="#fddfd6">스피커</Mark>
            </AbsText>
          </section>

          {/* —— Board Package (4) —— */}
          <section className="product-section">
            <AbsText x={44} y={7091.5} className="product-section-title" reveal>
              Board Package
            </AbsText>
            {/* Nudge (4) left toward title — same tighten as Collection (1) */}
            <AbsText x={898} y={7096.5} className="product-section-num" reveal revealDelay={1}>
              (4)
            </AbsText>
            {/* Mint near (4): Figma 2234:116 rot -90 → visual left; nudge further up-left */}
            <Pixel x={868} y={7055} size={21} color="#c6ffd0" />
            <Pixel x={1053.13} y={7213} size={21} color="#8285fc" />
            <Pixel x={1642} y={7257.5} size={22} color="#ffac12" round />
            <img className="product-deco-svg" src={asset('poly82.svg')} alt="" style={{ left: 'calc(1654 * var(--u))', top: 'calc(7223.5 * var(--u))', width: 'calc(30 * var(--u))', height: 'calc(30 * var(--u))' }} />

            <AbsText x={658} y={7320.5} w={940} className="product-copy product-copy--en product-copy--25" reveal revealDelay={1}>
              <strong>The Sound Board Package</strong>
              <span className="product-copy-muted">
                {' '}
                extends ASYNC’s <Mark color="#fffbbc">signature triangular form</Mark> into its packaging design. Its
                angled opening reveals the sound board while providing secure storage, and the wave-shaped interior
                reflects the organic forms of nature.
              </span>
            </AbsText>
            {/* Pink » = two right-pointing poly84 triangles (Figma 2234:117/118 rot 90°, visual AABB) */}
            <img className="product-deco-svg" src={asset('poly84.svg')} alt="" style={{ left: 'calc(317.47 * var(--u))', top: 'calc(7425.5 * var(--u))', width: 'calc(19.01 * var(--u))', height: 'calc(21.89 * var(--u))' }} />
            <img className="product-deco-svg" src={asset('poly84.svg')} alt="" style={{ left: 'calc(336.48 * var(--u))', top: 'calc(7425.5 * var(--u))', width: 'calc(19.01 * var(--u))', height: 'calc(21.89 * var(--u))' }} />
            <AbsText x={359} y={7465.5} w={1025.8} className="product-copy product-copy--25" reveal revealDelay={2}>
              <strong>사운드 보드 패키지는</strong>
              <span className="product-copy-muted">
                {' '}
                ASYNC의 <Mark color="#daecff">핵심 조형 요소인 삼각형 구조를</Mark> 바탕으로 디자인되었습니다. 사선으로
                열리는 구조를 통해 내부의 사운드 보드를 직관적으로 보여주며, 제품을 안정적으로 보관할 수 있도록
                설계했습니다. 물결 형태의 내부 구조를 통해 자연의 유기적인 흐름을 패키지에 담아냈습니다.
              </span>
            </AbsText>

            <AbsImg src={asset('board-pack-closed.png')} x={53.54} y={7563.5} w={960.24} h={1201.8} alt="Board package closed" objectFit="contain" reveal revealDelay={1} />
            <AbsImg src={asset('board-pack-open.png')} x={995.38} y={8147.28} w={838.81} h={897.75} alt="Board package open" objectFit="contain" reveal revealDelay={2} />
          </section>

          {/* —— Note Package (5) —— */}
          <section className="product-section">
            <AbsText x={955} y={9383} className="product-section-title product-section-title--right" align="right" style={{ width: 'calc(827 * var(--u))' }} reveal>
              Note Package
            </AbsText>
            {/* Tighten (5) toward title e; pink deco sits in the gap (Figma rot -90 AABB) */}
            <AbsText x={1785} y={9388} className="product-section-num" reveal revealDelay={1}>
              (5)
            </AbsText>
            {/* Deco visual AABBs (Figma nodes rotated -90 / -180) */}
            <Pixel x={1761} y={9368} size={21} color="#ed84ff" round />
            <Pixel x={835.78} y={9524.2} size={21} color="#bfff00" />
            <Pixel x={865.78} y={9494} size={21} color="#ff6060" />
            <Pixel x={886.78} y={9494} size={21} color="#ff6060" />
            <Pixel x={279.76} y={9730.64} size={21} color="#8285fc" round />
            <Pixel x={1227} y={9915} size={21} color="#ff79c5" round />
            <img className="product-deco-svg" src={asset('poly83.svg')} alt="" style={{ left: 'calc(1186 * var(--u))', top: 'calc(9902 * var(--u))', width: 'calc(30 * var(--u))', height: 'calc(30 * var(--u))' }} />

            <AbsText x={353} y={9611.64} w={1048} className="product-copy product-copy--en product-copy--25" reveal revealDelay={1}>
              <strong>The Note Package</strong>
              <span className="product-copy-muted">
                {' '}
                <Mark color="#ffeaea">extends ASYNC’s signature triangular form into its packaging design</Mark>, creating
                visual consistency with the sound board. Individual compartments organize various note modules, while the
                unfolding cover reveals their shapes and colors. Layered colors visually represent{' '}
                <Mark color="#ddecff">different sounds coming together</Mark> to create a harmonious soundscape.
              </span>
            </AbsText>
            <AbsText x={53.54} y={9791.64} w={1132.4} className="product-copy product-copy--25" reveal revealDelay={2}>
              <strong>노트 패키지는</strong>
              <span className="product-copy-muted">
                {' '}
                ASYNC의 핵심 조형 요소인 <Mark color="#ffecf4">삼각형 구조를 패키지 디자인으로 확장하여</Mark> 사운드
                보드와의 시각적 일관성을 강조했습니다. 내부에는 다양한 노트를 개별적으로 수납하고, 펼쳐지는 덮개를 통해
                각 모듈의 형태와 색상을 보여줍니다. <Mark color="#daecff">서로 다른 색상의 조화를</Mark> 통해 개별적인
                소리가 하나의 사운드스케이프로 완성되는 과정을 표현합니다.
              </span>
            </AbsText>

            <AbsImg src={asset('note-pack-open.png')} x={660.54} y={10038.74} w={1174} h={982.82} alt="Note package open" objectFit="contain" reveal revealDelay={1} />
            <AbsImg
              src={asset('note-pack-closed.png')}
              x={78.9}
              y={10264.28}
              w={649.61}
              h={391.27}
              alt="Note package closed"
              objectFit="cover"
              style={{ borderRadius: 'calc(24.78 * var(--u))', overflow: 'hidden' }}
              reveal
              revealDelay={2}
            />
          </section>

          {/* —— Footer —— */}
          <footer className="product-footer-block" data-reveal="up">
            <AbsText x={44} y={68.57} className="product-footer-meta">
              Sound Object Project
              <br />
              MODULAR SOUND SYSTEM
            </AbsText>
            <AbsText x={507} y={68.57} className="product-footer-meta">
              Based in Seoul, KR
            </AbsText>
            <AbsText x={507} y={116.91} className="product-footer-meta">
              Email
              <br />
              hello@async.studio
              <br />
              Insta
              <br />
              @async.sound
            </AbsText>
            <AbsText x={1279} y={68.57} w={556.13} className="product-footer-meta">
              ASYNC is a modular sound object project that explores the relationship between nature, sound, and
              interaction. Natural sounds are translated into forms, colors, and textures, allowing each sound chip to
              carry its own rhythm and character.
            </AbsText>
            <AbsText x={1279} y={160.91} w={468.98} className="product-footer-meta">
              Through selecting and combining different sounds, ASYNC creates new soundscapes and expands the way sound
              can be experienced.
            </AbsText>
            <Pixel x={1236.77} y={68.57} size={22} color="#3da3f6" />
            <Pixel x={1214.77} y={90.57} size={22} color="#ed3d86" round />

            <AbsText x={44} y={583} className="product-footer-touch">
              Get in Touch
            </AbsText>
            <AbsText x={1587.09} y={583} className="product-footer-touch">
              ©26
            </AbsText>
            <img className="product-deco-svg" src={asset('footer-tri.svg')} alt="" style={{ left: 'calc(820 * var(--u))', top: 'calc(597.82 * var(--u))', width: 'calc(22 * var(--u))', height: 'calc(17.98 * var(--u))' }} />
            <Pixel x={1545} y={712} size={22} color="#bfff00" />
          </footer>
        </div>
      </div>
    </div>
  )
}
