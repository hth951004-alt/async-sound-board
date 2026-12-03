import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import LoadingOverlay from './LoadingOverlay.jsx'

const PageTransitionContext = createContext({
  navigateWithLoading: () => {},
  markPageReady: () => {},
})

const MIN_MS = 1800
const FADE_MS = 280
const BOARD_MAX_MS = 8000
const HOME_HOLD_MS = 1800

export function usePageTransition() {
  return useContext(PageTransitionContext)
}

export function PageTransitionProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [overlayVisible, setOverlayVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const pendingRef = useRef(null)
  const readyRef = useRef(null)
  const timersRef = useRef([])

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id)
    timersRef.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const markPageReady = () => {
    readyRef.current?.()
    readyRef.current = null
  }

  const waitForReady = (timeoutMs) =>
    new Promise((resolve) => {
      let settled = false
      const finish = () => {
        if (settled) return
        settled = true
        readyRef.current = null
        resolve()
      }
      readyRef.current = finish
      const t = window.setTimeout(finish, timeoutMs)
      timersRef.current.push(t)
    })

  const fadeOut = () => {
    setLeaving(true)
    const done = window.setTimeout(() => {
      setOverlayVisible(false)
      setLeaving(false)
      pendingRef.current = null
    }, FADE_MS)
    timersRef.current.push(done)
  }

  const navigateWithLoading = (to) => {
    const target = typeof to === 'string' ? to : '/'
    if (target === location.pathname) return
    if (pendingRef.current) return

    clearTimers()
    pendingRef.current = target
    setLeaving(false)
    setOverlayVisible(true)

    // Navigate immediately so the board chunk / GLBs can start loading under the overlay.
    navigate(target)

    const minWait = new Promise((resolve) => {
      const t = window.setTimeout(resolve, MIN_MS)
      timersRef.current.push(t)
    })

    const readyWait =
      target === '/board'
        ? waitForReady(BOARD_MAX_MS)
        : new Promise((resolve) => {
            const t = window.setTimeout(resolve, HOME_HOLD_MS)
            timersRef.current.push(t)
          })

    Promise.all([minWait, readyWait]).then(() => {
      if (pendingRef.current !== target) return
      fadeOut()
    })
  }

  return (
    <PageTransitionContext.Provider value={{ navigateWithLoading, markPageReady }}>
      {children}
      <LoadingOverlay visible={overlayVisible} leaving={leaving} />
    </PageTransitionContext.Provider>
  )
}

export function TransitionLink({ to, className, children, ...rest }) {
  const { navigateWithLoading } = usePageTransition()
  const location = useLocation()

  return (
    <a
      {...rest}
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        e.preventDefault()
        if (to === location.pathname) return
        navigateWithLoading(to)
      }}
    >
      {children}
    </a>
  )
}
