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
let currentSelection = ['chip-011', 'chip-014', 'chip-025', 'chip-003', 'chip-004']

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

function urlForChip(chipId) {
  const file = AUDIO_FILES[chipId]
  if (!file) return null
  return `${import.meta.env.BASE_URL}chip-audio/${file}`
}

function getOrCreatePlayer(chipId) {
  const existing = players.get(chipId)
  if (existing) return existing
  const url = urlForChip(chipId)
  if (!url) return null
  const audio = new Audio(url)
  audio.loop = true
  audio.preload = 'auto'
  audio.volume = 1
  audio.muted = muted
  players.set(chipId, audio)
  return audio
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
      // Theme background videos stay muted+looping visually; pause others.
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

function playMuted(chipId) {
  const audio = getOrCreatePlayer(chipId)
  if (!audio) return Promise.resolve(false)
  audio.muted = true
  const play = audio.play()
  if (play?.then) {
    return play.then(() => true).catch(() => false)
  }
  return Promise.resolve(!audio.paused)
}

export function startChipAudio(chipId) {
  if (muted) return
  unlockChipAudio()
  const audio = getOrCreatePlayer(chipId)
  if (!audio) return
  audio.muted = false
  if (!audio.paused && !audio.ended) return
  const play = audio.play()
  if (play?.catch) {
    play.catch(() => {
      // Retry once after unlock — common on GitHub Pages / Safari.
      unlockChipAudio()
      audio.muted = false
      audio.play()?.catch?.(() => {})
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
    stopAllChipAudio()
    return
  }
  for (const id of active) startChipAudio(id)
}

export function hasChipAudio(chipId) {
  return Boolean(AUDIO_FILES[chipId])
}

export function setChipAudioMuted(nextMuted) {
  muted = Boolean(nextMuted)
  // Explicit Sound Off sticks across remounts; Sound On clears the preference.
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
    // Theme videos stay muted; only chip players should speak.
    for (const audio of players.values()) audio.muted = false
    syncChipAudio(currentSelection)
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

/**
 * Home `#/` entry: try audible mix ASAP.
 * 1) Muted autoplay (usually allowed) to warm players.
 * 2) Unmute + play — if the browser blocks, keep muted loops and return false
 *    so the first gesture can finish unlock.
 * Skips when the user previously clicked Sound Off.
 * @returns {Promise<boolean>} true if audible playback is running
 */
export async function tryAutoplayChipAudio(activeChipIds = currentSelection) {
  if (userChoseMute) return false

  currentSelection = [...activeChipIds]
  const active = new Set(currentSelection)

  for (const id of players.keys()) {
    if (!active.has(id)) stopChipAudio(id)
  }

  // Step 1 — muted play (policy-friendly warm-up).
  await Promise.all(currentSelection.map((id) => playMuted(id)))

  // Step 2 — attempt unmute without a gesture.
  unlockChipAudio()
  muted = false
  userChoseMute = false
  resumeAudioContext()

  let audible = true
  for (const id of currentSelection) {
    const audio = getOrCreatePlayer(id)
    if (!audio) continue
    audio.muted = false
    try {
      await audio.play()
    } catch {
      audible = false
      audio.muted = true
    }
  }

  if (!audible) {
    // Keep muted loops warm; gesture path will unmute.
    muted = true
    for (const id of currentSelection) {
      const audio = players.get(id)
      if (!audio) continue
      audio.muted = true
      if (audio.paused) {
        audio.play()?.catch?.(() => {})
      }
    }
    emitMute()
    return false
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
  for (const audio of players.values()) audio.muted = false
  syncChipAudio(currentSelection)
  emitMute()
  return true
}
