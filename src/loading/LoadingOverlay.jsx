import { useEffect, useState } from 'react'
import DotPatternCanvas from './DotPatternCanvas.jsx'
import './loading.css'

const LOADING_TEXT = 'loading...'
const TYPE_MS = 95

export default function LoadingOverlay({ visible, leaving }) {
  const [mounted, setMounted] = useState(visible)
  const [typed, setTyped] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (visible) {
      setMounted(true)
      return undefined
    }
    if (!mounted) return undefined
    const t = window.setTimeout(() => setMounted(false), 320)
    return () => window.clearTimeout(t)
  }, [visible, mounted])

  useEffect(() => {
    if (!visible || leaving) return undefined

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      setTyped(LOADING_TEXT)
      setDone(true)
      return undefined
    }

    setTyped('')
    setDone(false)
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setTyped(LOADING_TEXT.slice(0, i))
      if (i >= LOADING_TEXT.length) {
        window.clearInterval(id)
        setDone(true)
      }
    }, TYPE_MS)

    return () => window.clearInterval(id)
  }, [visible, leaving])

  if (!mounted) return null

  return (
    <div
      className={`loading-overlay${visible ? ' is-visible' : ''}${leaving ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="loading"
    >
      <DotPatternCanvas active={visible && !leaving} />
      <p className={`loading-label${done ? ' is-typed' : ''}`}>
        <span className="loading-label-text">{typed}</span>
        <span className="loading-label-caret" aria-hidden />
      </p>
    </div>
  )
}
