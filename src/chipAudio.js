/** Chip id → audio file under public/chip-audio. */
const AUDIO_FILES = {
  'chip-001': 'chip-001.mp3',
  'chip-002': 'chip-002.mp3',
  'chip-003': 'chip-003.mp3',
  'chip-004': 'chip-004.mp3',
  'chip-005': 'chip-005.mp3',
  'chip-006': 'chip-006.mp3',
  'chip-007': 'chip-007.mp3',
  'chip-008': 'chip-008.mp3',
  'chip-009': 'chip-009.mp3',
  'chip-010': 'chip-010.mp3',
  'chip-011': 'chip-011.mp3',
  'chip-012': 'chip-012.mp3',
  'chip-013': 'chip-013.mp3',
  'chip-014': 'chip-014.mp3',
  'chip-015': 'chip-015.mp3',
  'chip-016': 'chip-016.mp3',
  'chip-017': 'chip-017.mp3',
  'chip-018': 'chip-018.mp3',
  'chip-019': 'chip-019.mp3',
  'chip-020': 'chip-020.mp3',
  'chip-021': 'chip-021.mp3',
  'chip-022': 'chip-022.wav',
  'chip-023': 'chip-023.wav',
  'chip-024': 'chip-024.mp3',
  'chip-025': 'chip-025.wav',
  'chip-026': 'chip-026.mp3',
  'chip-027': 'chip-027.mp3',
}

/**
 * Default home / board mix — small mp3s only.
 * (chip-022/023/025 wavs are 40–87MB and block Pages autoplay.)
 */
export const DEFAULT_CHIP_MIX = [
  'chip-011',
  'chip-014',
  'chip-006',
  'chip-003',
  'chip-004',
]

/** @type {Map<string, HTMLAudioElement>} */
const players = new Map()

/** @type {AudioContext | null} */
let audioCtx = null
/**
 * Effective mute. Starts true for autoplay policy — home tries muted play then unmute.
 * Explicit Sound Off sets `userChoseMute` so remounts stay silent.
 */
let muted = true
/** True only after the user clicks Sound Off (not the initial policy mute). */
let userChoseMute = false
let currentSelection = [...DEFAULT_CHIP_MIX]

/** @type {Set<(muted: boolean) => void>} */
const muteListeners = new Set()

function emitMute() {
  for (const fn of muteListeners) {
    try {
      fn(muted)
    } catch {
      /* ignore */
    }
  }
}

/** Subscribe to mute changes (Sound On button label sync). */
export function subscribeChipAudioMuted(listener) {
  muteListeners.add(listener)
  listener(muted)
  return () => muteListeners.delete(listener)
}

function audioBaseUrl() {
  const base = import.meta.env.BASE_URL || '/'
  return base.endsWith('/') ? base : `${base}/`
}

function urlForChip(chipId) {
  const file = AUDIO_FILES[chipId]
  if (!file) return null
  return `${audioBaseUrl()}chip-audio/${file}`
}

function getOrCreatePlayer(chipId) {
  const existing = players.get(chipId)
  if (existing) return existing
  const url = urlForChip(chipId)
  if (!url) return null
  const audio = new Audio()
  audio.preload = 'auto'
  audio.loop = true
  audio.volume = 1
  audio.muted = true
  // Assign src after muted so Safari treats it like muted media when possible.
  audio.src = url
  players.set(chipId, audio)
  return audio
}

function raceTimeout(promise, ms, fallback) {
  return Promise.race([
    promise,
    new Promise((resolve) => {
      window.setTimeout(() => resolve(fallback), ms)
    }),
  ])
}

function waitCanPlay(audio, ms = 2500) {
  if (audio.readyState >= 2) return Promise.resolve(true)
  return raceTimeout(
    new Promise((resolve) => {
      const ok = () => {
        cleanup()
        resolve(true)
      }
      const fail = () => {
        cleanup()
        resolve(false)
      }
      const cleanup = () => {
        audio.removeEventListener('canplay', ok)
        audio.removeEventListener('loadeddata', ok)
        audio.removeEventListener('error', fail)
      }
      audio.addEventListener('canplay', ok)
      audio.addEventListener('loadeddata', ok)
      audio.addEventListener('error', fail)
      try {
        audio.load()
      } catch {
        /* ignore */
      }
    }),
    ms,
    false,
  )
}

/** Pause + rewind every tracked chip player. */
export function stopAllChipAudio() {
  for (const id of players.keys()) stopChipAudio(id)
}

/**
 * Hard stop for anything audible on the page: chip players, AudioContext,
 * and any other &lt;audio&gt;/&lt;video&gt; that isn't a decorative muted theme loop.
 */
function silenceDomMedia() {
  if (typeof document === 'undefined') return
  for (const el of document.querySelectorAll('audio, video')) {
    try {
      el.muted = true
      if (el.tagName === 'AUDIO' || !el.classList.contains('home-theme-bg')) {
        el.pause()
        if (el.tagName === 'AUDIO') {
          try {
            el.currentTime = 0
          } catch {
            /* ignore */
          }
        }
      }
    } catch {
      /* ignore */
    }
  }
}

function suspendAudioContext() {
  if (!audioCtx) return
  if (audioCtx.state === 'running') {
    audioCtx.suspend().catch(() => {})
  }
}

function resumeAudioContext() {
  if (!audioCtx) return
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
}

/** Must run inside a user-gesture handler (click). */
export function unlockChipAudio() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (AC) {
    if (!audioCtx) audioCtx = new AC()
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {})
    }
  }
}

async function playMuted(chipId) {
  const audio = getOrCreatePlayer(chipId)
  if (!audio) return false
  audio.muted = true
  await waitCanPlay(audio, 2000)
  try {
    await raceTimeout(Promise.resolve(audio.play()).then(() => true).catch(() => false), 2000, false)
    return !audio.paused
  } catch {
    return false
  }
}

export function startChipAudio(chipId) {
  if (muted) return
  unlockChipAudio()
  const audio = getOrCreatePlayer(chipId)
  if (!audio) return
  audio.muted = false
  const play = audio.play()
  if (play?.catch) {
    play.catch(() => {
      unlockChipAudio()
      audio.muted = false
      waitCanPlay(audio, 3000).then((ok) => {
        if (!ok || muted) return
        audio.muted = false
        audio.play()?.catch?.(() => {})
      })
    })
  }
}

export function stopChipAudio(chipId) {
  const audio = players.get(chipId)
  if (!audio) return
  audio.pause()
  try {
    audio.currentTime = 0
  } catch {
    /* ignore */
  }
}

/** Keep looping audio in sync with chips currently seated on the board. */
export function syncChipAudio(activeChipIds) {
  currentSelection = [...activeChipIds]
  const active = new Set(activeChipIds)
  for (const id of players.keys()) {
    if (!active.has(id)) stopChipAudio(id)
  }
  if (muted) {
    // Stay muted but do not tear down warm players on every sync —
    // only pause ones that left the selection (above). Keep others paused+muted.
    for (const id of active) {
      const audio = players.get(id)
      if (audio && !audio.paused) {
        audio.muted = true
      }
    }
    return
  }
  for (const id of active) startChipAudio(id)
}

export function hasChipAudio(chipId) {
  return Boolean(AUDIO_FILES[chipId])
}

export function setChipAudioMuted(nextMuted) {
  muted = Boolean(nextMuted)
  userChoseMute = muted
  for (const audio of players.values()) {
    audio.muted = muted
  }
  if (muted) {
    stopAllChipAudio()
    silenceDomMedia()
    suspendAudioContext()
  } else {
    resumeAudioContext()
    for (const audio of players.values()) audio.muted = false
    // Play inside the caller's gesture stack whenever possible.
    for (const id of currentSelection) {
      const audio = getOrCreatePlayer(id)
      if (!audio) continue
      audio.muted = false
      audio.play()?.catch?.(() => startChipAudio(id))
    }
  }
  emitMute()
  return muted
}

export function toggleChipAudioMuted() {
  return setChipAudioMuted(!muted)
}

export function isChipAudioMuted() {
  return muted
}

export function didUserMuteChipAudio() {
  return userChoseMute
}

export function getChipAudioSelection() {
  return [...currentSelection]
}

function isHeavyChip(chipId) {
  return Boolean(AUDIO_FILES[chipId]?.endsWith('.wav'))
}

/**
 * Home `#/` entry: try audible mix ASAP.
 * Partial success counts — one slow/missing file must not silence the rest.
 * Heavy wavs (40–87MB) warm in the background and must not gate success.
 * Skips when the user previously clicked Sound Off.
 * @returns {Promise<boolean>} true if at least one unmuted loop is running
 */
export async function tryAutoplayChipAudio(activeChipIds = currentSelection) {
  if (userChoseMute) return false

  currentSelection = [...(activeChipIds?.length ? activeChipIds : DEFAULT_CHIP_MIX)]
  const active = new Set(currentSelection)
  const light = currentSelection.filter((id) => !isHeavyChip(id))
  const heavy = currentSelection.filter((id) => isHeavyChip(id))

  for (const id of players.keys()) {
    if (!active.has(id)) stopChipAudio(id)
  }

  // Step 1 — muted warm-up for light mp3s only (policy-friendly, fast).
  await Promise.all(light.map((id) => playMuted(id)))
  // Kick heavy wavs without awaiting — they must not block home sound.
  for (const id of heavy) playMuted(id)

  // Step 2 — attempt unmute on light chips; keep whatever succeeds.
  unlockChipAudio()
  resumeAudioContext()

  const outcomes = await Promise.all(
    light.map(async (id) => {
      const audio = getOrCreatePlayer(id)
      if (!audio) return false
      audio.muted = false
      try {
        const ok = await raceTimeout(
          Promise.resolve(audio.play()).then(() => true).catch(() => false),
          2500,
          false,
        )
        if (!ok) {
          audio.muted = true
          return false
        }
        return true
      } catch {
        audio.muted = true
        return false
      }
    }),
  )

  const anyAudible = outcomes.some(Boolean)

  if (!anyAudible) {
    muted = true
    for (const id of light) {
      const audio = players.get(id)
      if (!audio) continue
      audio.muted = true
      if (audio.paused) audio.play()?.catch?.(() => {})
    }
    emitMute()
    return false
  }

  muted = false
  userChoseMute = false
  light.forEach((id, i) => {
    const audio = players.get(id)
    if (!audio) return
    audio.muted = !outcomes[i]
  })
  // Start heavy chips unmuted only after light mix is already audible.
  if (!muted) {
    for (const id of heavy) startChipAudio(id)
  }
  emitMute()
  return true
}

/**
 * First user gesture on home when autoplay unmute was blocked.
 * No-op if the user chose Sound Off.
 */
export function unlockAudibleChipAudio() {
  if (userChoseMute) return false
  unlockChipAudio()
  muted = false
  userChoseMute = false
  resumeAudioContext()
  for (const id of currentSelection) {
    const audio = getOrCreatePlayer(id)
    if (!audio) continue
    audio.muted = false
    audio.play()?.catch?.(() => {})
  }
  emitMute()
  return true
}
