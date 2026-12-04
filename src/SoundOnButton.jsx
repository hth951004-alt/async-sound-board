import { useState } from 'react'
import {
  getChipAudioSelection,
  isChipAudioMuted,
  setChipAudioMuted,
  syncChipAudio,
  unlockChipAudio,
} from './chipAudio.js'
import { unlockThemeVideos } from './themeVideos.js'

/**
 * Shared “sound on / sound off” control.
 * Sound Off stops every chip loop + suspends AudioContext.
 * Sound On unlocks audio (user gesture) and restores the active chip mix.
 *
 * @param {{ fit?: boolean, style?: object }} props
 * `fit` matches SiteNav: false = absolute inside home stage; true = fixed via `style`.
 */
export default function SoundOnButton({ fit = true, style }) {
  const [muted, setMuted] = useState(() => isChipAudioMuted())

  return (
    <button
      type="button"
      className={`site-sound-on${fit ? ' site-sound-on--fit' : ''}`}
      style={fit ? style : undefined}
      aria-pressed={!muted}
      aria-label={muted ? 'Sound off' : 'Sound on'}
      onClick={() => {
        // Gesture first so unlock/resume is allowed by the browser (Safari theme videos too).
        unlockChipAudio()
        unlockThemeVideos()
        const nextMuted = !isChipAudioMuted()
        setChipAudioMuted(nextMuted)
        setMuted(nextMuted)
        if (!nextMuted) {
          unlockChipAudio()
          syncChipAudio(getChipAudioSelection())
        }
      }}
    >
      {muted ? 'sound off' : 'sound on'}
    </button>
  )
}
