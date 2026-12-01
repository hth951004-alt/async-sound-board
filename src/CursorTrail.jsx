import { useEffect, useRef } from 'react'
import './cursor-trail.css'

const TRAIL_COLORS = ['#f6a8c8', '#f4e48a', '#b7e7c2', '#a7d7f0']
const TRAIL_COUNT = TRAIL_COLORS.length
const EASE = 0.28

export default function CursorTrail() {
  const rootRef = useRef(null)
  const dotsRef = useRef([])
  const pointsRef = useRef(
    Array.from({ length: TRAIL_COUNT + 1 }, () => ({ x: -100, y: -100 })),
  )
  const mouseRef = useRef({ x: -100, y: -100, visible: false })

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduceMotion || coarse) return undefined

    document.documentElement.classList.add('has-cursor-trail')

    const onMove = (e) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY
      mouseRef.current.visible = true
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
      const points = pointsRef.current
      const dots = dotsRef.current

      points[0].x = mouse.x
      points[0].y = mouse.y

      for (let i = 1; i < points.length; i += 1) {
        const prev = points[i - 1]
        const cur = points[i]
        cur.x += (prev.x - cur.x) * EASE
        cur.y += (prev.y - cur.y) * EASE
      }

      const opacity = mouse.visible ? 1 : 0
      for (let i = 0; i < dots.length; i += 1) {
        const el = dots[i]
        if (!el) continue
        const p = points[i]
        el.style.opacity = String(opacity)
        // Tip sits at the pointer: triangle apex is top-center of the 16px shape.
        el.style.transform = `translate3d(${p.x - 8}px, ${p.y}px, 0)`
      }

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
      <span
        ref={(el) => {
          dotsRef.current[0] = el
        }}
        className="cursor-trail-dot cursor-trail-dot--main"
      />
      {TRAIL_COLORS.map((color, i) => (
        <span
          key={color}
          ref={(el) => {
            dotsRef.current[i + 1] = el
          }}
          className="cursor-trail-dot"
          style={{
            background: color,
            zIndex: TRAIL_COUNT - i,
          }}
        />
      ))}
    </div>
  )
}
