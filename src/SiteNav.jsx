import { useEffect, useState } from 'react'
import {
  getChipAudioSelection,
  isChipAudioMuted,
  syncChipAudio,
} from './chipAudio.js'
import { TransitionLink } from './loading/PageTransition.jsx'
import SoundOnButton from './SoundOnButton.jsx'
import './site-nav.css'

/** Figma 2430:3551 wordmark — stroke 0.95 for optical weight; black inactive / white active */
const NAV_ASYNC_BLACK = `${import.meta.env.BASE_URL}nav/async-wordmark-black-v5.svg`
const NAV_ASYNC_WHITE = `${import.meta.env.BASE_URL}nav/async-wordmark-white-v5.svg`

/** Same 16:9 frame the home stage uses — source of truth for nav size + position. */
const FRAME_W = 1920
const FRAME_H = 1080
/** `.site-nav { top }` — Figma Group 290 @ y≈36.3 */
const NAV_TOP_IN_FRAME = 36
/** Former `.home-sound-on { top }` inside the home stage */
const SOUND_TOP_IN_FRAME = 1004

function viewportNavScale() {
  return Math.min(window.innerWidth / FRAME_W, window.innerHeight / FRAME_H)
}

/** Screen Y matching home: stage centered, layer at `frameTop` from stage top. */
function viewportFrameTop(scale, frameTop) {
  return window.innerHeight / 2 - (FRAME_H / 2 - frameTop) * scale
}

/**
 * ASYNC | about | product | Experience | shop
 * @param {{ active?: string, style?: object, className?: string, fit?: boolean }} props
 * `fit` (default true) matches home’s on-screen size + position.
 * Pass `fit={false}` only when rendered inside the scaled home-stage.
 * Sound On is shown on every page except Experience (`active === 'experience'`).
 */
export default function SiteNav({ active = 'home', style, className = '', fit = true }) {
  const [layout, setLayout] = useState({ scale: 1, top: NAV_TOP_IN_FRAME, soundTop: SOUND_TOP_IN_FRAME })

  useEffect(() => {
    if (!fit) return undefined
    const update = () => {
      const scale = viewportNavScale()
      setLayout({
        scale,
        top: viewportFrameTop(scale, NAV_TOP_IN_FRAME),
        soundTop: viewportFrameTop(scale, SOUND_TOP_IN_FRAME),
      })
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [fit])

  // Keep Experience chip mix playing after navigating to other pages.
  useEffect(() => {
    if (isChipAudioMuted()) return undefined
    syncChipAudio(getChipAudioSelection())
    return undefined
  }, [active])

  const fittedStyle = fit
    ? {
        position: 'fixed',
        // 50vw (not 50%) so scrollable pages match home’s viewport center
        top: layout.top,
        left: '50vw',
        transform: `translateX(-50%) scale(${layout.scale})`,
        transformOrigin: 'top center',
        zIndex: 200,
        ...style,
      }
    : style

  const soundStyle = fit
    ? {
        position: 'fixed',
        top: layout.soundTop,
        left: '50vw',
        transform: `translateX(-50%) scale(${layout.scale})`,
        transformOrigin: 'top center',
        zIndex: 200,
      }
    : undefined

  const showSound = active !== 'experience'
  const homeActive = active === 'home'

  return (
    <>
      <nav
        className={`site-nav${fit ? ' site-nav--fit' : ''} ${className}`.trim()}
        aria-label="Primary"
        style={fittedStyle}
      >
        <TransitionLink
          className={`site-pill site-pill--brand${homeActive ? ' is-active' : ''}`}
          to="/"
          aria-label="ASYNC"
          aria-current={homeActive ? 'page' : undefined}
        >
          <img
            src={homeActive ? NAV_ASYNC_WHITE : NAV_ASYNC_BLACK}
            alt=""
            draggable={false}
          />
        </TransitionLink>
        <TransitionLink
          className={`site-pill site-pill--about${active === 'about' ? ' is-active' : ''}`}
          to="/about"
          aria-current={active === 'about' ? 'page' : undefined}
        >
          about
        </TransitionLink>
        <TransitionLink
          className={`site-pill site-pill--product${active === 'product' ? ' is-active' : ''}`}
          to="/product"
          aria-current={active === 'product' ? 'page' : undefined}
        >
          product
        </TransitionLink>
        <TransitionLink
          className={`site-pill site-pill--experience${active === 'experience' ? ' is-active' : ''}`}
          to="/board"
          aria-current={active === 'experience' ? 'page' : undefined}
        >
          Experience
        </TransitionLink>
        <TransitionLink
          className={`site-pill site-pill--shop${active === 'shop' ? ' is-active' : ''}`}
          to="/shop"
          aria-current={active === 'shop' ? 'page' : undefined}
        >
          shop
        </TransitionLink>
      </nav>
      {showSound ? <SoundOnButton fit={fit} style={soundStyle} /> : null}
    </>
  )
}
