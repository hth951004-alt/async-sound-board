import { useEffect, useRef } from 'react'
import './cursor-trail.css'

const TRAIL_COLORS = [
  // pastel
  '#f6a8c8',
  '#f4e48a',
  '#b7e7c2',
  '#a7d7f0',
  '#e8d5f5',
  '#ffe0c2',
  // vivid
  '#ff4f9a',
  '#ffd400',
  '#2ef0a0',
  '#3bb7ff',
  '#ff6b35',
  '#7c5cff',
]
/* Tip is the only triangle — stamps stay circle/square so the tip never doubles. */
const SHAPES = ['circle', 'square']
const STEP_MIN = 14
const STEP_MAX = 42
/** Keep footprints behind the tip so they never stack under it. */
const TIP_GAP = 18
/** Stay fully opaque, then disappear — no soft fade. */
const LIFE_MS = 720
const POOL = 56
const SIZE_MIN = 3
const SIZE_MAX = 7

function randSize() {
  return SIZE_MIN + Math.random() * (SIZE_MAX - SIZE_MIN)
}

function randStep() {
  return STEP_MIN + Math.random() * (STEP_MAX - STEP_MIN)
}

export default function CursorTrail() {
  const rootRef = useRef(null)
  const mainRef = useRef(null)
  const stampsRef = useRef([])
  const mouseRef = useRef({ x: -100, y: -100, visible: false })
  const lastStampRef = useRef({ x: -100, y: -100 })
  const nextStepRef = useRef(randStep())
  const stampCursorRef = useRef(0)
  const activeRef = useRef([])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduceMotion || coarse) return undefined

    document.documentElement.classList.add('has-cursor-trail')

    const dropStamp = (x, y) => {
      const el = stampsRef.current[stampCursorRef.current]
      if (!el) return
      stampCursorRef.current = (stampCursorRef.current + 1) % POOL

      const color = TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)]
      const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)]
      const size = randSize()
      const half = size / 2

      el.classList.remove('is-triangle', 'is-circle', 'is-square')
      el.classList.add(`is-${shape}`)
      el.style.background = color
      el.style.width = `${size}px`
      el.style.height = `${size}px`
      el.style.opacity = '1'
      el.style.transition = 'none'
      el.style.transform = `translate3d(${x - half}px, ${y - half}px, 0) scale(0.7)`
      requestAnimationFrame(() => {
        el.style.transition = 'transform 140ms ease-out'
        el.style.transform = `translate3d(${x - half}px, ${y - half}px, 0) scale(1)`
      })

      activeRef.current.push({ el, born: performance.now() })
      lastStampRef.current.x = x
      lastStampRef.current.y = y
      nextStepRef.current = randStep()
    }

    const onMove = (e) => {
      const x = e.clientX
      const y = e.clientY
      mouseRef.current.x = x
      mouseRef.current.y = y
      mouseRef.current.visible = true

      const last = lastStampRef.current
      if (last.x < 0) {
        lastStampRef.current.x = x
        lastStampRef.current.y = y
        nextStepRef.current = randStep()
        return
      }

      let dist = Math.hypot(x - last.x, y - last.y)
      if (dist < nextStepRef.current) return

      const dx = (x - last.x) / dist
      const dy = (y - last.y) / dist
      // Walk the path with a fresh irregular gap after each footprint.
      // Stop TIP_GAP short of the cursor so stamps never sit under the tip.
      while (dist >= nextStepRef.current + TIP_GAP) {
        const step = nextStepRef.current
        dropStamp(last.x + dx * step, last.y + dy * step)
        dist = Math.hypot(x - lastStampRef.current.x, y - lastStampRef.current.y)
      }
    }

    const onLeave = () => {
      mouseRef.current.visible = false
    }

    // Capture so page handlers (Shop chips, magnets, etc.) can't change trail cadence.
    window.addEventListener('pointermove', onMove, { passive: true, capture: true })
    window.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)

    let raf = 0
    const loop = () => {
      const mouse = mouseRef.current
      const main = mainRef.current
      if (main) {
        main.style.opacity = mouse.visible ? '1' : '0'
        main.style.transform = `translate3d(${mouse.x - 7}px, ${mouse.y}px, 0)`
      }

      const now = performance.now()
      const next = []
      for (const stamp of activeRef.current) {
        const age = now - stamp.born
        if (age >= LIFE_MS) {
          stamp.el.style.opacity = '0'
          stamp.el.style.transition = 'none'
          continue
        }
        // Stay fully opaque until removal.
        stamp.el.style.opacity = '1'
        next.push(stamp)
      }
      activeRef.current = next

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor-trail')
      window.removeEventListener('pointermove', onMove, { capture: true })
      window.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
    }
  }, [])

  return (
    <div ref={rootRef} className="cursor-trail" aria-hidden>
      {Array.from({ length: POOL }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            stampsRef.current[i] = el
          }}
          className="cursor-trail-dot cursor-trail-dot--stamp"
        />
      ))}
      <span ref={mainRef} className="cursor-trail-dot cursor-trail-dot--main">
        <svg viewBox="0 0 14 16" aria-hidden>
          <polygon points="7,0 14,16 0,16" fill="currentColor" />
        </svg>
      </span>
    </div>
  )
}
