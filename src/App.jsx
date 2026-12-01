import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { ROW_COUNT, pickChipX } from './boardLayout.js'
import { TransitionLink, usePageTransition } from './loading/PageTransition.jsx'
import {
  startChipAudio,
  stopChipAudio,
  syncChipAudio,
  unlockChipAudio,
} from './chipAudio.js'
import './landing/home.css'

const BoardModel = lazy(() => import('./BoardModel.jsx'))

const FRAME_W = 1920
const FRAME_H = 1080
const NAV_ASYNC = `${import.meta.env.BASE_URL}landing/slide44/nav-async.svg`
const PLACEMENTS_STORAGE_KEY = 'async-board-placements'

// URL-only imports keep the JS chunk light; browser fetches SVGs as needed.
const chipModules = import.meta.glob('../image/chip-reed-*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** Full chip collection in rail order (27). */
const CHIP_CATALOG = [
  {
    id: 'chip-001',
    label: 'Whale 001',
    source: 'whale',
    texture: 'organic',
    sound: 'deep pulse',
    descriptionEn:
      'A whale-inspired chip with a deep organic pulse. It anchors the board with a soft, low body.',
    descriptionKo:
      '고래에서 영감을 받은 딥한 유기적 펄스의 칩입니다. 보드에 부드럽고 낮은 무게감을 더합니다.',
  },
  {
    id: 'chip-002',
    label: 'Whale 002',
    source: 'whale',
    texture: 'glass',
    sound: 'pink wash',
    descriptionEn:
      'A glossy pink glass whale chip that adds a bright wash and smooth high-frequency shimmer.',
    descriptionKo:
      '핑크 글라스 질감의 웨일 칩으로, 밝은 워시와 부드러운 고역 쉬머를 더합니다.',
  },
  {
    id: 'chip-003',
    label: 'Whale 003',
    source: 'whale',
    texture: 'frosted',
    sound: 'pastel haze',
    descriptionEn:
      'A frosted pastel whale chip. Soft and hazy, it fills empty space without taking over.',
    descriptionKo:
      '서리 낀 파스텔 웨일 칩입니다. 공간을 부드럽게 채우면서도 과하지 않습니다.',
  },
  {
    id: 'chip-004',
    label: 'Stone 001',
    source: 'stone',
    texture: 'granular',
    sound: 'dry resonance',
    descriptionEn:
      'A grounded stone chip with a dry mineral texture. It adds weight and low, dusty resonance to the board.',
    descriptionKo:
      '건조한 광물성 질감을 가진 스톤 칩입니다. 보드 위에 묵직한 무게감과 낮고 드라이한 울림을 더합니다.',
  },
  {
    id: 'chip-005',
    label: 'Stone 002',
    source: 'stone',
    texture: 'speckled',
    sound: 'grain pulse',
    descriptionEn:
      'A terrazzo-like stone surface that brings scattered grain and subtle pulse into the composition.',
    descriptionKo:
      '테라조 같은 표면이 흩어진 입자감과 은은한 펄스를 더해주는 스톤 칩입니다.',
  },
  {
    id: 'chip-006',
    label: 'Stone 003',
    source: 'stone',
    texture: 'soft sand',
    sound: 'muted tap',
    descriptionEn:
      'A soft sandy chip that blends in gently and leaves a muted percussive trace behind.',
    descriptionKo:
      '부드러운 샌드 질감이 은은하게 섞이며, 잔잔한 퍼커시브 흔적을 남기는 칩입니다.',
  },
  {
    id: 'chip-007',
    label: 'Bamboo 001',
    source: 'bamboo',
    texture: 'natural reed',
    sound: 'hollow knock',
    descriptionEn:
      'A natural bamboo chip with hollow knock and organic spacing between hits.',
    descriptionKo:
      '비어 있는 대나무의 타격감과 유기적인 간격감을 느낄 수 있는 칩입니다.',
  },
  {
    id: 'chip-008',
    label: 'Bamboo 002',
    source: 'bamboo',
    texture: 'soft',
    sound: 'gentle repeat',
    descriptionEn:
      'A softer bamboo surface with repeated motion. It keeps the rhythm calm and even.',
    descriptionKo:
      '더 부드러운 결의 대나무 질감으로, 차분하고 일정한 반복 리듬을 만들어주는 칩입니다.',
  },
  {
    id: 'chip-009',
    label: 'Bamboo 003',
    source: 'bamboo',
    texture: 'soft',
    sound: 'organic rhythm',
    descriptionEn:
      'A sound chip inspired by the subtle movement and rhythm of bamboo. Its soft, repetitive texture adds a calm and organic flow to your composition.',
    descriptionKo:
      '대나무의 미세한 움직임과 리듬에서 영감을 받은 사운드 칩입니다. 부드럽고 반복적인 질감이 사운드 조합에 잔잔하고 유기적인 흐름을 더합니다.',
  },
  {
    id: 'chip-010',
    label: 'Waves 001',
    source: 'waves',
    texture: 'swirl glass',
    sound: 'rolling wash',
    descriptionEn:
      'A swirling wave texture with rolling movement that widens the stereo feeling of the board.',
    descriptionKo:
      '소용돌이치는 파도 질감으로, 보드 전체의 공간감을 넓혀주는 롤링 무브먼트가 특징입니다.',
  },
  {
    id: 'chip-011',
    label: 'Waves 002',
    source: 'waves',
    texture: 'gloss',
    sound: 'liquid echo',
    descriptionEn:
      'A glossy wave chip that leaves behind liquid reflections and smooth echoing tails.',
    descriptionKo:
      '유리 같은 파도 광택감과 함께, 액체 같은 잔향을 남기는 웨이브 칩입니다.',
  },
  {
    id: 'chip-012',
    label: 'Waves 003',
    source: 'waves',
    texture: 'clear blue',
    sound: 'clean ripple',
    descriptionEn:
      'A pale blue translucent wave sound that creates clean ripples and an open, cool tone.',
    descriptionKo:
      '맑은 블루 계열의 투명한 파동감으로, 시원하고 깨끗한 리플을 만드는 칩입니다.',
  },
  {
    id: 'chip-013',
    label: 'Leaf 001',
    source: 'leaf',
    texture: 'iridescent',
    sound: 'light rustle',
    descriptionEn:
      'An iridescent leaf chip with light rustle and delicate movement across the mid range.',
    descriptionKo:
      '오묘한 잎 질감과 가벼운 rustle로 중역에 섬세한 움직임을 더하는 칩입니다.',
  },
  {
    id: 'chip-014',
    label: 'Leaf 002',
    source: 'leaf',
    texture: 'jade marble',
    sound: 'soft brush',
    descriptionEn:
      'A cream-and-sage leaf surface that brushes softly through the mix.',
    descriptionKo:
      '크림과 세이지 마블 잎 표면이 믹스 속을 부드럽게 스쳐 지나가는 칩입니다.',
  },
  {
    id: 'chip-015',
    label: 'Leaf 003',
    source: 'leaf',
    texture: 'pebbled olive',
    sound: 'dry flutter',
    descriptionEn:
      'An olive pebbled leaf chip with dry flutter and outdoor airiness.',
    descriptionKo:
      '올리브 입자감의 잎 칩으로, 건조한 flutter와 야외 공기감을 더합니다.',
  },
  {
    id: 'chip-016',
    label: 'Soil 001',
    source: 'soil',
    texture: 'cloud earth',
    sound: 'low rumble',
    descriptionEn:
      'A clouded soil chip that grounds the composition with a soft low rumble.',
    descriptionKo:
      '구름 낀 흙 질감으로, 낮은 럼블과 함께 구성을 바닥에서 잡아주는 칩입니다.',
  },
  {
    id: 'chip-017',
    label: 'Soil 002',
    source: 'soil',
    texture: 'smooth clay',
    sound: 'warm thump',
    descriptionEn:
      'A smooth reddish clay chip with a warm, rounded thump.',
    descriptionKo:
      '부드러운 붉은 점토 질감과 따뜻하고 둥근 타격감이 특징인 칩입니다.',
  },
  {
    id: 'chip-018',
    label: 'Soil 003',
    source: 'soil',
    texture: 'cracked earth',
    sound: 'dusty crack',
    descriptionEn:
      'Cracked dry earth texture that adds dusty cracks and brittle detail.',
    descriptionKo:
      '갈라진 마른 흙 질감으로, 먼지 같은 crack과 바삭한 디테일을 더합니다.',
  },
  {
    id: 'chip-019',
    label: 'Reed 001',
    source: 'reed',
    texture: 'lime glass',
    sound: 'bright shimmer',
    descriptionEn:
      'A glossy lime reed chip with bright shimmer and quick reflective edges.',
    descriptionKo:
      '라임 글라스 갈대 칩으로, 밝은 쉬머와 빠른 반사감을 더합니다.',
  },
  {
    id: 'chip-020',
    label: 'Reed 002',
    source: 'reed',
    texture: 'frosted lime',
    sound: 'soft sparkle',
    descriptionEn:
      'A frosted lime reed tone that sparkles softly without sharp peaks.',
    descriptionKo:
      '서리 낀 라임 톤으로, 날카롭지 않게 부드럽게 반짝이는 갈대 칩입니다.',
  },
  {
    id: 'chip-021',
    label: 'Reed 003',
    source: 'reed',
    texture: 'green glass',
    sound: 'clear bloom',
    descriptionEn:
      'A clear green glass reed chip that blooms openly in the upper mids.',
    descriptionKo:
      '맑은 그린 글라스 질감으로 상중역이 환하게 피어나는 갈대 칩입니다.',
  },
  {
    id: 'chip-022',
    label: 'Water 001',
    source: 'water',
    texture: 'icy light',
    sound: 'crystalline hush',
    descriptionEn:
      'A water chip with crystalline hush and cool, quiet sparkle.',
    descriptionKo:
      '수정 같은 고요함과 차가운 반짝임이 있는 워터 칩입니다.',
  },
  {
    id: 'chip-023',
    label: 'Water 002',
    source: 'water',
    texture: 'deep frost',
    sound: 'blue glow',
    descriptionEn:
      'A deep blue water chip that glows softly and cools the whole board.',
    descriptionKo:
      '딥 블루 워터 질감으로 보드 전체를 차갑게 식혀주는 칩입니다.',
  },
  {
    id: 'chip-024',
    label: 'Water 003',
    source: 'water',
    texture: 'clear ice',
    sound: 'glass drip',
    descriptionEn:
      'Clear water glass with delicate drip-like accents and open air.',
    descriptionKo:
      '맑은 워터 글라스와 섬세한 drip 액센트, 열린 공기감이 특징인 칩입니다.',
  },
  {
    id: 'chip-025',
    label: 'Birds 001',
    source: 'birds',
    texture: 'frosted',
    sound: 'airy chirp',
    descriptionEn:
      'A frosted pink shard with airy brightness. Good for light, quick bird-like accents.',
    descriptionKo:
      '서리 낀 핑크 샤드 질감으로 가볍고 밝은 새소리 같은 액센트를 만드는 칩입니다.',
  },
  {
    id: 'chip-026',
    label: 'Birds 002',
    source: 'birds',
    texture: 'glass',
    sound: 'clear flutter',
    descriptionEn:
      'A clearer shard voice with crisp flutter. It cuts through softly without feeling harsh.',
    descriptionKo:
      '맑은 샤드 톤과 또렷한 flutter가 특징이며, 강하지 않게 선명도를 더해주는 칩입니다.',
  },
  {
    id: 'chip-027',
    label: 'Birds 003',
    source: 'birds',
    texture: 'iridescent',
    sound: 'shimmer trill',
    descriptionEn:
      'An iridescent shard that adds a shimmering trill and colorful upper harmonics.',
    descriptionKo:
      '오묘한 반짝임과 함께 화려한 고역 배음을 더해주는 새소리 계열 칩입니다.',
  },
]

function chipArtUrl(number) {
  const match = Object.entries(chipModules).find(([key]) =>
    key.includes(`chip-reed-${number}.svg`),
  )
  return match?.[1] ?? ''
}

const FEATURED_CHIPS = CHIP_CATALOG.map((chip) => {
  const number = chip.id.match(/(\d+)$/)?.[1]
  return {
    ...chip,
    src: chipArtUrl(number),
  }
})

const DEFAULT_PLACEMENTS = [
  { chipId: 'chip-011', slot: 0, x: 0.08 },
  { chipId: 'chip-014', slot: 1, x: -0.16 },
  { chipId: 'chip-025', slot: 2, x: -0.02 },
  { chipId: 'chip-003', slot: 4, x: -0.2 },
  { chipId: 'chip-004', slot: 5, x: 0.22 },
]

function loadSavedPlacements() {
  if (typeof window === 'undefined') return DEFAULT_PLACEMENTS
  try {
    const raw = window.sessionStorage.getItem(PLACEMENTS_STORAGE_KEY)
    if (!raw) return DEFAULT_PLACEMENTS
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEFAULT_PLACEMENTS
    return parsed
  } catch {
    return DEFAULT_PLACEMENTS
  }
}

export default function App() {
  const { markPageReady } = usePageTransition()
  const [placements, setPlacements] = useState(loadSavedPlacements)
  const [selectedChipId, setSelectedChipId] = useState(null)
  const [navScale, setNavScale] = useState(1)

  const usedIds = useMemo(
    () => new Set(placements.map((item) => item.chipId)),
    [placements],
  )
  const selectedChip = FEATURED_CHIPS.find((chip) => chip.id === selectedChipId) ?? null
  const railChips = useMemo(() => [...FEATURED_CHIPS, ...FEATURED_CHIPS], [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const { preloadBoardAssets } = await import('./BoardModel.jsx')
      if (cancelled) return
      preloadBoardAssets(placements.map((item) => item.chipId))
    })()
    return () => {
      cancelled = true
    }
    // Initial seated chips only — avoid re-preloading the whole catalog on every change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const update = () => {
      setNavScale(Math.min(window.innerWidth / FRAME_W, window.innerHeight / FRAME_H))
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // Play while seated; stop as soon as eject starts.
  useEffect(() => {
    const active = placements
      .filter((item) => !item.exiting)
      .map((item) => item.chipId)
    syncChipAudio(active)
  }, [placements])

  useEffect(() => {
    try {
      const persist = placements.filter((item) => !item.exiting)
      window.sessionStorage.setItem(PLACEMENTS_STORAGE_KEY, JSON.stringify(persist))
    } catch {
      /* ignore persistence errors */
    }
  }, [placements])

  /** Prefer the least-filled row so several chips can share a line with random X. */
  const nextRow = (current) => {
    const active = current.filter((item) => !item.exiting)
    const counts = Array.from({ length: ROW_COUNT }, () => 0)
    for (const item of active) counts[item.slot] += 1
    let best = 0
    for (let row = 1; row < ROW_COUNT; row += 1) {
      if (counts[row] < counts[best]) best = row
    }
    return best
  }

  const requestRemove = (chipId) => {
    // Stop in the click gesture so audio never waits on useEffect.
    stopChipAudio(chipId)
    setPlacements((current) =>
      current.map((item) =>
        item.chipId === chipId && !item.exiting ? { ...item, exiting: true } : item,
      ),
    )
  }

  const finishRemove = (chipId) => {
    stopChipAudio(chipId)
    setPlacements((current) => current.filter((item) => item.chipId !== chipId))
  }

  const toggleChipOnBoard = (chipId) => {
    unlockChipAudio()
    if (usedIds.has(chipId)) {
      requestRemove(chipId)
      return
    }

    // Start inside the user-gesture stack (useEffect play is blocked by autoplay policy).
    startChipAudio(chipId)
    setPlacements((current) => {
      const active = current.filter((item) => !item.exiting)
      const slot = nextRow(current)
      const x = pickChipX(slot, active)
      return [...current, { chipId, slot, x }]
    })
  }

  return (
    <main className="experience-page">
      <div className="experience-bg" aria-hidden />

      <nav
        className="home-nav-pills"
        aria-label="Primary"
        style={{
          transform: `translateX(-50%) scale(${navScale})`,
          transformOrigin: 'top center',
        }}
      >
        <TransitionLink className="home-pill home-pill--brand" to="/" aria-label="ASYNC">
          <img src={NAV_ASYNC} alt="" draggable={false} />
        </TransitionLink>
        <a className="home-pill home-pill--about" href="#about">
          about
        </a>
        <TransitionLink className="home-pill home-pill--experience home-pill--active" to="/board">
          Experience
        </TransitionLink>
        <a className="home-pill home-pill--shop" href="#shop">
          shop
        </a>
      </nav>

      <section className="experience-layout">
        <aside className="experience-copy">
          <h2 className="experience-copy-title">HOW TO EXPERIENCE</h2>
          <p className="experience-copy-text">
            Select sound chips from the
            <br />
            collection and combine them on
            <br />
            the board. Each chip carries a
            <br />
            different sound, texture, and rhythm.
          </p>
          <p className="experience-copy-text">
            컬렉션에서 원하는 사운드 칩을 선택해 보드
            <br />
            위에 조합해보세요. 각 칩은 서로 다른 소리와
            <br />
            질감, 리듬을 담고 있으며, 다양한 조합을 통해
            <br />
            나만의 사운드 구성을 만들 수 있습니다.
          </p>
        </aside>

        <section className="experience-board" aria-label="Board">
          <div className="board-stage">
            <Suspense fallback={null}>
              <BoardModel
                view="board"
                placements={placements}
                onRequestRemove={requestRemove}
                onExited={finishRemove}
                onReady={markPageReady}
              />
            </Suspense>
          </div>
        </section>

        <aside className={`experience-info${selectedChip ? ' is-visible' : ''}`}>
          {selectedChip ? (
            <>
              <h1 className="experience-chip-title">{selectedChip.label}</h1>
              <p className="experience-chip-body">{selectedChip.descriptionEn}</p>
              <p className="experience-chip-body experience-chip-body--ko">
                {selectedChip.descriptionKo}
              </p>

              <dl className="experience-chip-meta">
                <div>
                  <dt>source</dt>
                  <dd>{selectedChip.source}</dd>
                </div>
                <span aria-hidden="true">+</span>
                <div>
                  <dt>texture</dt>
                  <dd>{selectedChip.texture}</dd>
                </div>
                <span aria-hidden="true">+</span>
                <div>
                  <dt>sound</dt>
                  <dd>{selectedChip.sound}</dd>
                </div>
              </dl>

              <div className="experience-actions">
                <button type="button" className="experience-button experience-button--ghost">
                  BUY THIS NOTE
                </button>
                <button
                  type="button"
                  className="experience-button experience-button--solid"
                  onClick={() => toggleChipOnBoard(selectedChip.id)}
                >
                  {usedIds.has(selectedChip.id) ? 'REMOVE FROM BOARD' : 'ADD TO BOARD'}
                </button>
              </div>
            </>
          ) : null}
        </aside>
      </section>

      <section
        className={`chip-rail${selectedChip ? ' is-paused' : ''}`}
        aria-label="Sound chips"
        onMouseLeave={() => setSelectedChipId(null)}
      >
        <div className="chip-rail-track">
          {railChips.map((chip, index) => {
            const active = chip.id === selectedChipId
            const used = usedIds.has(chip.id)
            return (
              <button
                key={`${chip.id}-${index}`}
                type="button"
                className={`chip-tile${active ? ' is-active' : ''}${used ? ' is-used' : ''}`}
                onMouseEnter={() => setSelectedChipId(chip.id)}
                onFocus={() => setSelectedChipId(chip.id)}
                onClick={() => toggleChipOnBoard(chip.id)}
                aria-pressed={used}
                aria-label={used ? `Remove ${chip.label}` : `Add ${chip.label}`}
              >
                <div className="chip-tile-art">
                  <img src={chip.src} alt="" draggable={false} />
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </main>
  )
}
