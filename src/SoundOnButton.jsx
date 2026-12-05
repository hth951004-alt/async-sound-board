import { useEffect, useState } from 'react'
import {
  getChipAudioSelection,
  isChipAudioMuted,
  setChipAudioMuted,
  subscribeChipAudioMuted,
  syncChipAudio,
  unlockChipAudio,
} from './chipAudio.js'
import { unlockThemeVideos } from './themeVideos.js'

/**
 * Shared “sound on / sound off” control.
 * Starts muted (autoplay policy). Home may unmute via tryAutoplay — this label
 * subscribes so it flips to “sound off” when audible playback starts.
 * Hidden on Experience (SiteNav). Sound Off stops chip loops + AudioContext.
 *
 * @param {{ fit?: boolean, style?: object }} props
 * `fit` matches SiteNav: false = absolute inside home stage; true = fixed via `style`.
 */
export default function SoundOnButton({ fit = true, style }) {
  const [muted, setMuted] = useState(() => isChipAudioMuted())

  useEffect(() => subscribeChipAudioMuted(setMuted), [])

  return (
    <button
      type="button"
      className={`site-sound-on${fit ? ' site-sound-on--fit' : ''}`}
      style={fit ? style : undefined}
      aria-pressed={!muted}
      aria-label={muted ? 'Sound on' : 'Sound off'}
      onClick={() => {
        // Gesture first so unlock/resume is allowed (Safari / GitHub Pages).
        unlockChipAudio()
        unlockThemeVideos()
        const nextMuted = !isChipAudioMuted()
        setChipAudioMuted(nextMuted)
        if (!nextMuted) {
          unlockChipAudio()
          syncChipAudio(getChipAudioSelection())
        }
      }}
    >
      {muted ? 'sound on' : 'sound off'}
    </button>
  )
}
