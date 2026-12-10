import { useEffect } from 'react'
import SiteFooter from '../SiteFooter.jsx'
import SiteNav from '../SiteNav.jsx'
import { ActiveCardProvider } from './CardStackContext'
import { Hero } from './Hero'
import { OurValues } from './sections/OurValues'
import { Section01 } from './sections/Section01'
import { Section02 } from './sections/Section02'
import { Section03 } from './sections/Section03'
import './about.css'

// Snap markers across the whole 820svh stage (see about.css
// .cards-stage-wrap). Keep in sync with OurValues STEP_BOUNDARIES.
const ENTRANCE_SVH = 400
const PIN_SVH = 420
const PIN_BOUNDARIES = [0.2, 0.37, 0.54]
const STAGE_TOTAL_SVH = ENTRANCE_SVH + PIN_SVH
const SNAP_OFFSETS_SVH = [
  0,
  100,
  200,
  300,
  ENTRANCE_SVH,
  ...PIN_BOUNDARIES.map((b) => ENTRANCE_SVH + b * PIN_SVH),
  STAGE_TOTAL_SVH,
]

export default function AboutPage() {
  useEffect(() => {
    const root = document.documentElement
    const { body } = document
    root.classList.add('about-route')
    body.classList.add('about-route')
    window.scrollTo(0, 0)
    return () => {
      root.classList.remove('about-route')
      body.classList.remove('about-route')
    }
  }, [])

  const dotGridUrl = `${import.meta.env.BASE_URL}about/dot-grid.png`

  return (
    <div className="about-page">
      <div
        className="about-dot-grid"
        aria-hidden
        style={{ backgroundImage: `url(${dotGridUrl})` }}
      />
      <SiteNav active="about" />
      <ActiveCardProvider>
        <main className="about-page__content relative">
          <div className="cards-stage-wrap">
            <div className="cards-stage">
              <Hero />
              <Section01 />
              <Section02 />
              <Section03 />
              <OurValues />
            </div>
            <div className="snap-point-layer" aria-hidden="true">
              {SNAP_OFFSETS_SVH.map((offset) => (
                <div
                  key={offset}
                  className="snap-point"
                  style={{ top: `${(offset / STAGE_TOTAL_SVH) * 100}%` }}
                />
              ))}
            </div>
          </div>
        </main>
        <SiteFooter page className="snap-footer about-page__content" />
      </ActiveCardProvider>
    </div>
  )
}
