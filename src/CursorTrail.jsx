import { useEffect, useRef } from 'react'
import './cursor-trail.css'

const TRAIL_COLORS = ['#f6a8c8', '#f4e48a', '#b7e7c2', '#a7d7f0']
const STEP = 14
const LIFE_MS = 480
const POOL = 48

export default function CursorTrail() {
  const rootRef = useRef(null)
  const mainRef = useRef(null)
  const stampsRef = useRef([])
  const mouseRef = useRef({ x: -100, y: -100, visible: false })
  const lastStampRef = useRef({ x: -100, y: -100 })
  const colorIndexRef = useRef(0)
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

      const color = TRAIL_COLORS[colorIndexRef.current % TRAIL_COLORS.length]
      colorIndexRef.current += 1

      el.style.background = color
      el.style.transform = `translate3d(${x - 8}px, ${y}px, 0)`
      el.style.opacity = '1'
      el.style.transition = 'none'

      activeRef.current.push({ el, born: performance.now() })
      lastStampRef.current.x = x
      lastStampRef.current.y = y
    }

    const onMove = (e) => {
      const x = e.clientX
      const y = e.clientY
      mouseRef.current.x = x
      mouseRef.current.y = y
      mouseRef.current.visible = true

      const last = lastStampRef.current
      const dist = Math.hypot(x - last.x, y - last.y)
      if (dist >= STEP || last.x < 0) {
        // Walk along the segment so fast moves still leave evenly spaced stamps.
        if (last.x >= 0 && dist > STEP) {
          const steps = Math.floor(dist / STEP)
          const dx = (x - last.x) / dist
          const dy = (y - last.y) / dist
          for (let i = 1; i <= steps; i += 1) {
            dropStamp(last.x + dx * STEP * i, last.y + dy * STEP * i)
          }
        } else {
          dropStamp(x, y)
        }
      }
    }

    const onLeave = () => {
      mouseRef.current.visible = false
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)

    let raf = 0
    const loop = () => {
      const mouse = mouseRef.current
      const main = mainRef.current
      if (main) {
        main.style.opacity = mouse.visible ? '1' : '0'
        main.style.transform = `translate3d(${mouse.x - 8}px, ${mouse.y}px, 0)`
      }

      const now = performance.now()
      const next = []
      for (const stamp of activeRef.current) {
        const age = now - stamp.born
        if (age >= LIFE_MS) {
          stamp.el.style.opacity = '0'
          continue
        }
        const t = age / LIFE_MS
        stamp.el.style.opacity = String(1 - t)
        next.push(stamp)
      }
      activeRef.current = next

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor-trail')
      window.removeEventListener('pointermove', onMove)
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
      <span ref={mainRef} className="cursor-trail-dot cursor-trail-dot--main" />
    </div>
  )
}
