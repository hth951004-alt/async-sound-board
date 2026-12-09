import { useState } from 'react'
import SiteNav from '../SiteNav.jsx'
import '../site-nav.css'
import './product.css'

/** Assets from Figma 2211:297 */
const A = `${import.meta.env.BASE_URL}product/figma2211`

function asset(name) {
  return `${A}/${name}`
}

const MARK_COLORS = [
  '#ffecf4',
  '#daecff',
  '#fffbbc',
  '#f1e1ff',
  '#d5ffdd',
  '#ffd1d1',
  '#f3ffcd',
  '#fddfd6',
  '#ffeaea',
  '#ddecff',
]

function nextIn(list, current) {
  const i = list.findIndex((c) => String(c).toLowerCase() === String(current).toLowerCase())
  return list[((i < 0 ? 0 : i) + 1) % list.length]
}

/** Inline highlighter — background sits under the glyphs (box-decoration-break). */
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

function Pixel({ color, round = false, className = '' }) {
  const [fill, setFill] = useState(color)
  return (
    <button
      type="button"
      aria-hidden
      className={`product-pixel${round ? ' is-round' : ''}${className ? ` ${className}` : ''}`}
      style={{ background: fill }}
      onMouseEnter={() =>
        setFill((c) =>
          nextIn(
            [
              ...MARK_COLORS,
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
            ],
            c,
          ),
        )
      }
    />
  )
}

const CALLOUTS = [
  { side: 'left', label: '전체 볼륨\n조절 다이얼', color: '#daecff' },
  { side: 'left', label: '정지/재생\n버튼', color: '#ffd1d1' },
  { side: 'left', label: '전원\n버튼', color: '#d5ffdd' },
  { side: 'right', label: '각 층별 볼륨\n조절 다이얼', color: '#f1e1ff' },
  { side: 'right', label: '울림 조절\n슬라이더 바', color: '#fffbbc' },
  { side: 'right', label: '스피커', color: '#fddfd6' },
]

function Callout({ label, color, side }) {
  const [first, ...rest] = label.split('\n')
  return (
    <div className={`product-callout product-callout--${side}`}>
      <p className="product-callout-text">
        <Mark color={color}>{first}</Mark>
        {rest.length ? (
          <>
            <br />
            {rest.join('\n')}
          </>
        ) : null}
      </p>
    </div>
  )
}

export default function ProductPage() {
  const leftCallouts = CALLOUTS.filter((c) => c.side === 'left')
  const rightCallouts = CALLOUTS.filter((c) => c.side === 'right')

  return (
    <div className="product-page">
      <SiteNav active="product" />

      {/* —— Hero —— */}
      <header className="product-hero">
        <img className="product-hero-bg" src={asset('hero-bg.png')} alt="" draggable={false} />
        <h1 className="product-hero-title">Product</h1>

        <div className="product-hero-cards">
          <figure className="product-hero-card product-hero-card--board">
            <img src={asset('hero-board.png')} alt="The Board" draggable={false} />
            <figcaption>The Board</figcaption>
          </figure>
          <figure className="product-hero-card product-hero-card--pack">
            <img src={asset('note-pack-closed.png')} alt="The Note Package" draggable={false} />
            <figcaption>The Note Package</figcaption>
          </figure>
          <figure className="product-hero-card product-hero-card--note">
            <img src={asset('hero-note.png')} alt="The Note" draggable={false} />
            <figcaption>The Note</figcaption>
          </figure>
          <figure className="product-hero-card product-hero-card--birds">
            <img src={asset('birds-chip.png')} alt="The Note" draggable={false} />
            <div className="product-chip-label">
              <img src={asset('reed-label.png')} alt="" draggable={false} />
              <span>Birds 001</span>
            </div>
            <figcaption>The Note</figcaption>
          </figure>
        </div>
      </header>

      <main className="product-main">
        {/* —— Collection (1) —— */}
        <section className="product-section product-collection">
          <div className="product-section-head product-section-head--left">
            <div className="product-deco-row">
              <img src={asset('ellipse290.svg')} alt="" className="product-deco-svg product-deco-svg--circle" />
              <img src={asset('poly79.svg')} alt="" className="product-deco-svg product-deco-svg--tri" />
              <Pixel color="#fffbbc" />
            </div>
            <div className="product-title-row">
              <h2 className="product-section-title">Collection</h2>
              <span className="product-section-num">(1)</span>
              <Pixel color="#ffecf4" className="product-pixel--title-mark" />
            </div>
            <div className="product-pixel-cluster">
              <Pixel color="#ffac12" />
              <Pixel color="#41f89a" />
              <Pixel color="#41f89a" />
            </div>
          </div>

          <div className="product-copy-block">
            <p className="product-copy product-copy--en">
              <strong>The ASYNC Collection </strong>
              brings together the Sound Board, <Mark color="#f1e1ff">Object Note, and Ornament</Mark>, each inspired by
              the forms and textures of <Mark color="#f1e1ff">nature</Mark>. From the modular structure of the board to
              the sculptural details of the note and the delicate colors of the ornaments, each object reflects ASYNC&apos;s{' '}
              <Mark color="#daecff">visual identity</Mark>. Together, they extend the experience of nature and sound into
              everyday life.
            </p>
            <p className="product-copy">
              <strong>ASYNC 컬렉션</strong>은 자연의 형태와 질감에서 영감을 받은{' '}
              <Mark color="#f1e1ff">사운드 보드, 오브제 노트, 오너먼트</Mark>로 구성됩니다. 사운드 보드의 모듈형 구조부터
              오브제 노트의 조형적 디테일, 오너먼트의 섬세한 색채까지 각 제품에는 ASYNC만의{' '}
              <Mark color="#daecff">시각적 언어</Mark>가 담겨 있습니다. 이를 통해 자연과 소리의 감각을 일상 속 다양한
              오브제로 확장합니다.
            </p>
          </div>

          <div className="product-modules">
            <article className="product-module product-module--board">
              <div className="product-module-frame">
                <p className="product-module-label product-module-label--br">
                  보드
                  <br />
                  Sound Board
                </p>
                <img src={asset('board-module.png')} alt="Sound Board" draggable={false} />
              </div>
            </article>
            <article className="product-module product-module--note">
              <div className="product-module-frame">
                <p className="product-module-label">
                  노트
                  <br />
                  Object Note
                </p>
                <img src={asset('note-module.png')} alt="Object Note" draggable={false} />
                <div className="product-chip-label product-chip-label--reed">
                  <img src={asset('reed-label.png')} alt="" draggable={false} />
                  <img className="product-reed-icon" src={asset('reed-icon.png')} alt="" draggable={false} />
                  <span>Reed field 001</span>
                </div>
              </div>
            </article>
            <article className="product-module product-module--ornament">
              <div className="product-module-frame">
                <p className="product-module-label">
                  오너먼트
                  <br />
                  Ornament
                </p>
                <div className="product-ornament-media">
                  <img src={asset('ornament-a.png')} alt="" draggable={false} />
                  <img src={asset('ornament-b.png')} alt="Ornament" draggable={false} />
                </div>
              </div>
            </article>
            <Pixel color="#27baf8" round className="product-pixel--float" />
          </div>
        </section>

        {/* —— How to use (2) —— */}
        <section className="product-section product-usage">
          <div className="product-section-head product-section-head--right">
            <div className="product-pixel-cluster product-pixel-cluster--usage">
              <Pixel color="#ff6161" />
              <Pixel color="#7a99ff" round />
              <Pixel color="#ff6161" />
            </div>
            <div className="product-title-row product-title-row--right">
              <h2 className="product-section-title">How to use</h2>
              <span className="product-section-num">(2)</span>
            </div>
          </div>

          <div className="product-copy-block product-copy-block--center">
            <p className="product-copy product-copy--en">
              <strong>
                <Mark color="#fffbbc">Users can</Mark>
              </strong>{' '}
              insert various types of notes into the slots of the sound board to create their own unique{' '}
              <Mark color="#fffbbc">sound compositions</Mark>. Each combination blends different sounds from nature,
              while adding or replacing modules allows users to create new soundscapes. With an intuitive insertion
              system, anyone can easily and freely compose their own sounds.
            </p>
            <p className="product-copy">
              <strong>사용자는</strong> 다양한 형태의 노트를 사운드 보드의 슬롯에 삽입하여 자신만의{' '}
              <Mark color="#fffbbc">사운드 구성</Mark>을 완성할 수 있습니다. 노트의 조합에 따라 서로 다른 자연의 소리가
              어우러지며, 모듈을 추가하거나 교체하는 방식으로 새로운 사운드 풍경을 만들어 낼 수 있습니다. 직관적인 삽입
              방식으로 누구나 쉽고 자유롭게 소리를 구성할 수 있습니다.
            </p>
            <div className="product-pixel-cluster">
              <Pixel color="#ffac12" round />
              <img src={asset('poly81.svg')} alt="" className="product-deco-svg product-deco-svg--tri" />
              <Pixel color="#41f89a" />
            </div>
          </div>

          <div className="product-usage-media">
            <figure className="product-usage-shot product-usage-shot--left">
              <img src={asset('usage-left.png')} alt="Inserting notes into the board" draggable={false} />
            </figure>
            <figure className="product-usage-shot product-usage-shot--right">
              <img src={asset('usage-right.png')} alt="Notes seated in the sound board" draggable={false} />
            </figure>
          </div>
        </section>

        {/* —— Modular Interface (3) —— */}
        <section className="product-section product-interface">
          <div className="product-section-head product-section-head--right">
            <div className="product-pixel-cluster">
              <Pixel color="#41f89a" />
              <Pixel color="#ed84ff" round />
            </div>
            <div className="product-title-row product-title-row--right">
              <h2 className="product-section-title">Modular Interface</h2>
              <span className="product-section-num">(3)</span>
            </div>
            <Pixel color="#8285fc" className="product-pixel--end" />
          </div>

          <div className="product-interface-stage">
            <div className="product-callouts product-callouts--left">
              {leftCallouts.map((c) => (
                <Callout key={c.label} {...c} />
              ))}
            </div>
            <figure className="product-interface-media">
              <img src={asset('interface.png')} alt="Sound board modular interface" draggable={false} />
            </figure>
            <div className="product-callouts product-callouts--right">
              {rightCallouts.map((c) => (
                <Callout key={c.label} {...c} />
              ))}
            </div>
          </div>
        </section>

        {/* —— Board Package (4) —— */}
        <section className="product-section product-pack">
          <div className="product-section-head product-section-head--left">
            <div className="product-title-row">
              <h2 className="product-section-title">Board Package</h2>
              <span className="product-section-num">(4)</span>
            </div>
            <div className="product-pixel-cluster">
              <Pixel color="#c6ffd0" />
              <Pixel color="#8285fc" />
              <Pixel color="#ffac12" round />
              <img src={asset('poly82.svg')} alt="" className="product-deco-svg product-deco-svg--tri" />
            </div>
          </div>

          <div className="product-copy-block product-copy-block--center">
            <p className="product-copy product-copy--en">
              <strong>The Sound Board Package</strong> extends ASYNC’s signature{' '}
              <Mark color="#fffbbc">triangular form</Mark> into its packaging design. Its angled opening reveals the
              sound board while providing secure storage, and the <Mark color="#fffbbc">wave-shaped interior</Mark>{' '}
              reflects the organic forms of nature.
            </p>
            <p className="product-copy">
              <strong>사운드 보드 패키지</strong>는 ASYNC의 핵심 조형 요소인 <Mark color="#fffbbc">삼각형 구조</Mark>를
              바탕으로 디자인되었습니다. 사선으로 열리는 구조를 통해 내부의 사운드 보드를 직관적으로 보여주며, 제품을
              안정적으로 보관할 수 있도록 설계했습니다. <Mark color="#fffbbc">물결 형태의 내부 구조</Mark>를 통해 자연의
              유기적인 흐름을 패키지에 담아냈습니다.
            </p>
            <div className="product-pixel-cluster">
              <img src={asset('poly84.svg')} alt="" className="product-deco-svg product-deco-svg--tri-sm" />
              <img src={asset('poly84.svg')} alt="" className="product-deco-svg product-deco-svg--tri-sm" />
            </div>
          </div>

          <div className="product-pack-media product-pack-media--board">
            <figure>
              <img src={asset('board-pack-closed.png')} alt="Board package closed" draggable={false} />
            </figure>
            <figure>
              <img src={asset('board-pack-open.png')} alt="Board package open" draggable={false} />
            </figure>
          </div>
        </section>

        {/* —— Note Package (5) —— */}
        <section className="product-section product-pack product-pack--note">
          <div className="product-section-head product-section-head--right">
            <div className="product-pixel-cluster">
              <Pixel color="#ed84ff" round />
              <Pixel color="#bfff00" />
              <Pixel color="#ff6060" />
              <Pixel color="#ff6060" />
            </div>
            <div className="product-title-row product-title-row--right">
              <h2 className="product-section-title">Note Package</h2>
              <span className="product-section-num">(5)</span>
            </div>
          </div>

          <div className="product-copy-block product-copy-block--center">
            <p className="product-copy product-copy--en">
              <strong>The Note Package</strong> extends ASYNC’s signature triangular form into its packaging design,
              creating <Mark color="#ffeaea">visual consistency</Mark> with the sound board. Individual compartments
              organize various note modules, while the unfolding cover reveals their shapes and colors. Layered colors
              visually represent different sounds coming together to create a{' '}
              <Mark color="#ddecff">harmonious soundscape</Mark>.
            </p>
            <p className="product-copy">
              <strong>노트 패키지</strong>는 ASYNC의 핵심 조형 요소인 삼각형 구조를 패키지 디자인으로 확장하여 사운드
              보드와의 <Mark color="#ffeaea">시각적 일관성</Mark>을 강조했습니다. 내부에는 다양한 노트를 개별적으로
              수납하고, 펼쳐지는 덮개를 통해 각 모듈의 형태와 색상을 보여줍니다. 서로 다른 색상의 조화를 통해 개별적인
              소리가 하나의 <Mark color="#ddecff">사운드스케이프</Mark>로 완성되는 과정을 표현합니다.
            </p>
            <div className="product-pixel-cluster">
              <Pixel color="#8285fc" round />
              <Pixel color="#ff79c5" round />
              <img src={asset('poly83.svg')} alt="" className="product-deco-svg product-deco-svg--tri" />
            </div>
          </div>

          <div className="product-pack-media product-pack-media--note">
            <figure className="product-pack-note-closed">
              <img src={asset('note-pack-closed.png')} alt="Note package closed" draggable={false} />
            </figure>
            <figure className="product-pack-note-open">
              <img src={asset('note-pack-open.png')} alt="Note package open" draggable={false} />
            </figure>
          </div>
        </section>
      </main>

      <footer className="product-footer">
        <div className="product-footer-inner">
          <div className="product-footer-top">
            <p>
              Sound Object Project
              <br />
              MODULAR SOUND SYSTEM
            </p>
            <div>
              <p>Based in Seoul, KR</p>
              <p>
                Email
                <br />
                hello@async.studio
                <br />
                Insta
                <br />
                @async.sound
              </p>
            </div>
            <div className="product-footer-about">
              <p>
                ASYNC is a modular sound object project that explores the relationship between nature, sound, and
                interaction. Natural sounds are translated into forms, colors, and textures, allowing each sound chip to
                carry its own rhythm and character.
              </p>
              <p>
                Through selecting and combining different sounds, ASYNC creates new soundscapes and expands the way sound
                can be experienced.
              </p>
              <div className="product-footer-pixels">
                <Pixel color="#3da3f6" />
                <Pixel color="#ed3d86" round />
              </div>
            </div>
          </div>
          <div className="product-footer-bottom">
            <p className="product-footer-touch">Get in Touch</p>
            <img src={asset('footer-tri.svg')} alt="" className="product-footer-tri" />
            <div className="product-footer-year">
              <p className="product-footer-touch">©26</p>
              <Pixel color="#bfff00" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
