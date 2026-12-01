import { useEffect, useState } from 'react'
import './loading.css'

const A = `${import.meta.env.BASE_URL}landing/loading`

export default function LoadingOverlay({ visible, leaving }) {
  const [mounted, setMounted] = useState(visible)

  useEffect(() => {
    if (visible) {
      setMounted(true)
      return undefined
    }
    if (!mounted) return undefined
    const t = window.setTimeout(() => setMounted(false), 320)
    return () => window.clearTimeout(t)
  }, [visible, mounted])

  if (!mounted) return null

  return (
    <div
      className={`loading-overlay${visible ? ' is-visible' : ''}${leaving ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="loading"
    >
      <div className="loading-stage" aria-hidden>
        <figure className="loading-shape loading-shape--circle">
          <img src={`${A}/circle.svg`} alt="" width={276} height={276} draggable={false} />
        </figure>
        <figure className="loading-shape loading-shape--square">
          <img src={`${A}/square.svg`} alt="" width={298} height={298} draggable={false} />
        </figure>
        <figure className="loading-shape loading-shape--triangle">
          <div className="loading-shape-triangle-frame">
            <img
              src={`${A}/triangle.svg`}
              alt=""
              width={318.697}
              height={276}
              draggable={false}
            />
          </div>
        </figure>
        <p className="loading-label">loading...</p>
      </div>
    </div>
  )
}
