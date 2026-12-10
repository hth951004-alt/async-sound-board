import { useEffect, useState } from 'react'
import SiteNav from '../SiteNav.jsx'
import './shop.css'
/* CursorTrail mounts once in main.jsx — Shop must not add a second trail. */

const A = `${import.meta.env.BASE_URL}shop`

function asset(name) {
  return `${A}/${name}`
}

/** Soft pastels — All cluster + footer accents. */
const PASTEL_FILLS = [
  '#f6c4d8',
  '#b7daf0',
  '#b8e5cb',
  '#d7ccec',
  '#f5d4b8',
  '#fff1b8',
  '#c5ebe3',
  '#e8d4f0',
]

/** Sidebar category → shape/color shown only while that item is active. */
const CATEGORIES = [
  { id: 'all', label: 'all', marker: 'cluster' },
  { id: 'life', label: 'Life', shape: 'triangle', color: '#f6c4d8' },
  { id: 'water', label: 'water', shape: 'circle', color: '#b7daf0' },
  { id: 'forest', label: 'Forest', shape: 'square', color: '#b8e5cb' },
  { id: 'earth', label: 'Earth', shape: 'triangle', color: '#f5d4b8' },
]

const ALL_CLUSTER_SHAPES = ['circle', 'triangle', 'square']

/** Fisher–Yates shuffle (pastel palette for All cluster). */
function shufflePastels(count = 3) {
  const pool = [...PASTEL_FILLS]
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}

/** Includes original footer accents so hover advances from the starting color. */
const SHAPE_HOVER_FILLS = ['#3da3f6', '#ed3d86', '#bfff00', '#FFAC12', ...PASTEL_FILLS]

function nextPastel(current) {
  const i = SHAPE_HOVER_FILLS.findIndex((c) => c.toLowerCase() === String(current).toLowerCase())
  return SHAPE_HOVER_FILLS[((i < 0 ? 0 : i) + 1) % SHAPE_HOVER_FILLS.length]
}

/**
 * Circle / square / triangle mark.
 * Footer accents cycle pastel on hover; category markers stay fixed (`cycle={false}`).
 */
function ShapeMark({
  shape = 'square',
  color = PASTEL_FILLS[0],
  cycle = true,
  className = '',
  style,
  ...rest
}) {
  const [fill, setFill] = useState(color)
  useEffect(() => {
    setFill(color)
  }, [color])
  return (
    <span
      className={`shop-shape-mark shop-shape-mark--${shape}${className ? ` ${className}` : ''}`}
      style={{ ...style, background: fill }}
      onMouseEnter={cycle ? () => setFill((c) => nextPastel(c)) : undefined}
      {...rest}
    />
  )
}

/** All menu: 동그라미·세모·네모 with shuffled pastel colors (remount to reshuffle). */
function AllClusterMark() {
  const [colors] = useState(() => shufflePastels(3))
  return (
    <span className="shop-filter-cluster" aria-hidden>
      {ALL_CLUSTER_SHAPES.map((shape, i) => (
        <ShapeMark
          key={shape}
          shape={shape}
          color={colors[i]}
          cycle={false}
          className={`shop-filter-cluster-piece shop-filter-cluster-piece--${i} shop-filter-cluster-piece--${shape}`}
        />
      ))}
    </span>
  )
}

/**
 * Rows from Figma 2110:166 / 2059:8016.
 * Hover shape color+form are shared across the 3 chips in each row.
 */
const ROWS = [
  {
    id: 'birds',
    category: 'life',
    shape: 'circle',
    color: 'pink',
    items: [
      { id: 'birds-001', name: 'Birds 001', image: 'chip-birds-001.png', w: 206, h: 202 },
      { id: 'birds-002', name: 'Birds 002', image: 'chip-birds-002.png', w: 206, h: 203 },
      { id: 'birds-003', name: 'Birds 003', image: 'chip-birds-003.png', w: 216, h: 202 },
    ],
  },
  {
    id: 'soil',
    category: 'earth',
    shape: 'triangle',
    color: 'amber',
    shapeSrc: 'shape-soil.svg',
    items: [
      { id: 'soil-001', name: 'Soil 001', image: 'chip-soil-001.png', w: 215, h: 143 },
      { id: 'soil-002', name: 'Soil 002', image: 'chip-soil-002.png', w: 219, h: 145 },
      { id: 'soil-003', name: 'Soil 003', image: 'chip-soil-003.png', w: 222, h: 141 },
    ],
  },
  {
    id: 'bamboo',
    category: 'forest',
    shape: 'square',
    color: 'green',
    items: [
      { id: 'bamboo-001', name: 'Bamboo 001', image: 'chip-bamboo-001.png', w: 134, h: 259 },
      { id: 'bamboo-002', name: 'Bamboo 002', image: 'chip-bamboo-002.png', w: 130, h: 262 },
      { id: 'bamboo-003', name: 'Bamboo 003', image: 'chip-bamboo-003.png', w: 139, h: 265 },
    ],
  },
  {
    id: 'water',
    category: 'water',
    shape: 'circle',
    color: 'blue',
    items: [
      { id: 'water-001', name: 'Water drop 001', image: 'chip-water-001.png', w: 138, h: 236 },
      { id: 'water-002', name: 'Water drop 002', image: 'chip-water-002.png', w: 132, h: 244 },
      { id: 'water-003', name: 'Water drop 003', image: 'chip-water-003.png', w: 146, h: 234 },
    ],
  },
  {
    id: 'leaf',
    category: 'forest',
    shape: 'triangle',
    color: 'green',
    shapeSrc: 'shape-leaf.svg',
    items: [
      { id: 'leaf-001', name: 'Leaf 001', image: 'chip-leaf-001.png', w: 151, h: 215 },
      { id: 'leaf-002', name: 'Leaf 002', image: 'chip-leaf-002.png', w: 152, h: 217 },
      { id: 'leaf-003', name: 'Leaf 003', image: 'chip-leaf-003.png', w: 155, h: 219 },
    ],
  },
  {
    id: 'stone',
    category: 'earth',
    shape: 'square',
    color: 'amber',
    items: [
      { id: 'stone-001', name: 'Stone 001', image: 'chip-stone-001.png', w: 158, h: 222 },
      { id: 'stone-002', name: 'Stone 002', image: 'chip-stone-002.png', w: 159, h: 220 },
      { id: 'stone-003', name: 'Stone 003', image: 'chip-stone-003.png', w: 160, h: 217 },
    ],
  },
  {
    id: 'whale',
    category: 'life',
    shape: 'circle',
    color: 'pink',
    items: [
      { id: 'whale-001', name: 'Whale 001', image: 'chip-whale-001.png', w: 245, h: 228 },
      { id: 'whale-002', name: 'Whale 002', image: 'chip-whale-002.png', w: 243, h: 228 },
      { id: 'whale-003', name: 'Whale 003', image: 'chip-whale-003.png', w: 239, h: 203 },
    ],
  },
  {
    id: 'reed',
    category: 'forest',
    shape: 'triangle',
    color: 'green',
    /* Same triangle geometry as leaf hover */
    shapeSrc: 'shape-leaf.svg',
    items: [
      { id: 'reed-001', name: 'Reed field 001', image: 'chip-reed-001.png', w: 208, h: 211 },
      { id: 'reed-002', name: 'Reed field 002', image: 'chip-reed-002.png', w: 215, h: 222 },
      { id: 'reed-003', name: 'Reed field 003', image: 'chip-reed-003.png', w: 220, h: 219 },
    ],
  },
  // Figma 2059:8016 / Groups 388–386 — Waves 001–003; hover Frame 315 = blue square
  {
    id: 'waves',
    category: 'water',
    shape: 'square',
    color: 'blue',
    items: [
      { id: 'waves-001', name: 'Waves 001', image: 'chip-waves-001.png', w: 230, h: 175 },
      { id: 'waves-002', name: 'Waves 002', image: 'chip-waves-002.png', w: 233, h: 174 },
      { id: 'waves-003', name: 'Waves 003', image: 'chip-waves-003.png', w: 238, h: 179 },
    ],
  },
]

function HoverShape({ row, name }) {
  if (row.shapeSrc) {
    return (
      <div className={`shop-hover shop-hover--${row.shape} shop-hover--${row.color}`}>
        <img className="shop-hover-asset" src={asset(row.shapeSrc)} alt="" draggable={false} />
        <div className="shop-hover-copy">
          <p className="shop-hover-name">{name}</p>
          <p className="shop-hover-detail">view detail</p>
        </div>
      </div>
    )
  }
  return (
    <div className={`shop-hover shop-hover--${row.shape} shop-hover--${row.color}`}>
      <div className="shop-hover-copy">
        <p className="shop-hover-name">{name}</p>
        <p className="shop-hover-detail">view detail</p>
      </div>
    </div>
  )
}

function ChipCell({ row, item }) {
  /* CSS :hover/:focus-within drives chip↔shape swap — avoids React re-renders
     on every mouse move that can make the site-wide CursorTrail feel different. */
  return (
    <button type="button" className="shop-cell" aria-label={`${item.name}, view detail`}>
      <div className="shop-chip">
        {/* Figma 2110:166 image fills already include object + label chip */}
        <img
          className="shop-chip-object"
          src={asset(item.image)}
          alt={item.name}
          width={item.w}
          height={item.h}
          style={{ width: `calc(${item.w} * var(--shop-u))`, height: `calc(${item.h} * var(--shop-u))` }}
          draggable={false}
        />
      </div>
      <div className="shop-hover-wrap" aria-hidden>
        <HoverShape row={row} name={item.name} />
      </div>
    </button>
  )
}

export default function ShopPage() {
  const [category, setCategory] = useState('all')
  /** Bumps when (re)selecting All so cluster pastels reshuffle. */
  const [allSeed, setAllSeed] = useState(0)
  const rows = ROWS.filter((row) => category === 'all' || row.category === category)

  return (
    <div className="shop-page">
      <SiteNav active="shop" />

      <div className="shop-dotgrid" aria-hidden />

      <div className="shop-stage">
        <aside className="shop-filters" aria-label="Categories">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                className={`shop-filter${active ? ' is-active' : ''}`}
                onClick={() => {
                  if (cat.id === 'all') {
                    setCategory('all')
                    setAllSeed((n) => n + 1)
                    return
                  }
                  if (cat.id === category) return
                  setCategory(cat.id)
                }}
              >
                {active ? (
                  cat.marker === 'cluster' ? (
                    <AllClusterMark key={`all-${allSeed}`} />
                  ) : (
                    <ShapeMark
                      key={cat.id}
                      shape={cat.shape}
                      color={cat.color}
                      cycle={false}
                      className="shop-filter-marker"
                      aria-hidden
                    />
                  )
                ) : null}
                <span className="shop-filter-label">{cat.label}</span>
              </button>
            )
          })}
        </aside>

        <main className="shop-main">
          {rows.map((row) => (
            <section
              key={row.id}
              className={`shop-row${row.id === 'waves' ? ' shop-row--waves' : ''}`}
              aria-label={row.id}
            >
              {row.items.map((item) => (
                <ChipCell key={item.id} row={row} item={item} />
              ))}
            </section>
          ))}
        </main>
      </div>

      <footer className="shop-footer">
        <div className="shop-footer-inner">
          <div className="shop-footer-top">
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
            <div className="shop-footer-about">
              <div className="shop-footer-accents" aria-hidden>
                <ShapeMark shape="square" color="#3da3f6" className="shop-footer-accent" />
                <ShapeMark shape="circle" color="#ed3d86" className="shop-footer-accent" />
              </div>
              <div className="shop-footer-copy">
                <p>
                  ASYNC is a modular sound object project that explores the relationship between
                  nature, sound, and interaction. Natural sounds are translated into forms, colors,
                  and textures, allowing each sound chip to carry its own rhythm and character.
                </p>
                <p>
                  Through selecting and combining different sounds, ASYNC creates new soundscapes
                  and expands the way sound can be experienced.
                </p>
              </div>
            </div>
          </div>

          <div className="shop-footer-bottom">
            <p className="shop-footer-touch">
              Get in Touch
              <ShapeMark
                shape="triangle"
                color="#FFAC12"
                className="shop-footer-touch-mark"
                aria-hidden
              />
            </p>
            <div className="shop-footer-year">
              <ShapeMark shape="square" color="#bfff00" className="shop-footer-accent" aria-hidden />
              <p>©26</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
