import { useEffect, useState } from 'react'
import {
  isChipAudioMuted,
  setChipAudioMuted,
  subscribeChipAudioMuted,
  unlockChipAudio,
} from './chipAudio.js'
import { unlockThemeVideos } from './themeVideos.js'

/**
 * Shared sound control — label shows current state (on / off), not the next action.
 * When off/muted, chipAudio hard-silences; autoplay must not override Off.
 * Hidden on Experience (SiteNav).
 *
 * @param {{ fit?: boolean, style?: object }} props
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
      aria-label={muted ? 'Sound off' : 'Sound on'}
      data-sound={muted ? 'off' : 'on'}
      onClick={(event) => {
        // Own this gesture — home capture unlock must not race us.
        event.stopPropagation()
        unlockChipAudio()
        unlockThemeVideos()
        // Toggle: Off → hard silence + sticky preference; On → audible play.
        setChipAudioMuted(!isChipAudioMuted())
      }}
    >
      {muted ? 'sound off' : 'sound on'}
    </button>
  )
}
