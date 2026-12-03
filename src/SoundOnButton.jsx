import { useState } from 'react'
import {
  isChipAudioMuted,
  toggleChipAudioMuted,
  unlockChipAudio,
} from './chipAudio.js'

/**
 * Shared “sound on / sound off” control — wires chipAudio mute.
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
        unlockChipAudio()
        setMuted(toggleChipAudioMuted())
      }}
    >
      {muted ? 'sound off' : 'sound on'}
    </button>
  )
}
