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
  'chip-003',
  'chip-004',
]

const USER_MUTE_KEY = 'async-chip-audio-user-mute'

/** @type {Map<string, HTMLAudioElement>} */
const players = new Map()

/** @type {AudioContext | null} */
let audioCtx = null

/**
 * Effective mute. Defaults to Sound On (unmuted) for first load / refresh.
 * Explicit Sound Off sets `userChoseMute` and bumps `muteEpoch` so in-flight
 * autoplay cannot unmute afterward. Session preference still sticks Off.
 */
let muted = false
/** True only after the user clicks Sound Off (not a failed-autoplay silence). */
let userChoseMute = false
try {
  if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(USER_MUTE_KEY) === '1') {
    userChoseMute = true
    muted = true
  }
} catch {
  /* ignore */
}

let currentSelection = [...DEFAULT_CHIP_MIX]
/** Bumped on every explicit mute/unmute so async autoplay can abort. */
let muteEpoch = 0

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

function persistUserMute() {
  try {
    if (typeof sessionStorage === 'undefined') return
    if (userChoseMute) sessionStorage.setItem(USER_MUTE_KEY, '1')
    else sessionStorage.removeItem(USER_MUTE_KEY)
  } catch {
    /* ignore */
  }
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

/** Hard silence: pause chips, mute DOM media (theme videos stay muted loops). */
function hardSilence() {
  stopAllChipAudio()
  for (const audio of players.values()) {
    audio.muted = true
    audio.volume = 0
  }
  silenceDomMedia()
  suspendAudioContext()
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
  if (userChoseMute || muted) return false
  const audio = getOrCreatePlayer(chipId)
  if (!audio) return false
  audio.muted = true
  audio.volume = 1
  await waitCanPlay(audio, 2000)
  if (userChoseMute || muted) {
    stopChipAudio(chipId)
    return false
  }
  try {
    await raceTimeout(Promise.resolve(audio.play()).then(() => true).catch(() => false), 2000, false)
    return !audio.paused
  } catch {
    return false
  }
}

export function startChipAudio(chipId) {
  if (muted || userChoseMute) return
  unlockChipAudio()
  const audio = getOrCreatePlayer(chipId)
  if (!audio) return
  audio.volume = 1
  audio.muted = false
  const play = audio.play()
  if (play?.catch) {
    play.catch(() => {
      if (muted || userChoseMute) return
      unlockChipAudio()
      audio.muted = false
      waitCanPlay(audio, 3000).then((ok) => {
        if (!ok || muted || userChoseMute) return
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
  audio.muted = true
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
  if (muted || userChoseMute) {
    hardSilence()
    return
  }
  for (const id of active) startChipAudio(id)
}

export function hasChipAudio(chipId) {
  return Boolean(AUDIO_FILES[chipId])
}

export function setChipAudioMuted(nextMuted) {
  muteEpoch += 1
  muted = Boolean(nextMuted)
  // Explicit Off sticks; explicit On clears the preference.
  userChoseMute = muted
  persistUserMute()

  if (muted) {
    hardSilence()
  } else {
    for (const audio of players.values()) {
      audio.volume = 1
      audio.muted = false
    }
    resumeAudioContext()
    for (const id of currentSelection) {
      const audio = getOrCreatePlayer(id)
      if (!audio) continue
      audio.volume = 1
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
 * Aborts if the user hits Sound Off mid-flight (`muteEpoch` / `userChoseMute`).
 * @returns {Promise<boolean>} true if at least one unmuted loop is running
 */
export async function tryAutoplayChipAudio(activeChipIds = currentSelection) {
  if (userChoseMute) {
    muted = true
    hardSilence()
    emitMute()
    return false
  }

  const epoch = muteEpoch
  currentSelection = [...(activeChipIds?.length ? activeChipIds : DEFAULT_CHIP_MIX)]
  const active = new Set(currentSelection)
  const light = currentSelection.filter((id) => !isHeavyChip(id))
  const heavy = currentSelection.filter((id) => isHeavyChip(id))

  for (const id of players.keys()) {
    if (!active.has(id)) stopChipAudio(id)
  }

  await Promise.all(light.map((id) => playMuted(id)))
  for (const id of heavy) playMuted(id)

  // User turned Off (or toggled) while we were warming — stay silent.
  if (userChoseMute || epoch !== muteEpoch) {
    muted = true
    hardSilence()
    emitMute()
    return false
  }

  unlockChipAudio()
  resumeAudioContext()

  const outcomes = await Promise.all(
    light.map(async (id) => {
      if (userChoseMute || epoch !== muteEpoch) return false
      const audio = getOrCreatePlayer(id)
      if (!audio) return false
      audio.volume = 1
      audio.muted = false
      try {
        const ok = await raceTimeout(
          Promise.resolve(audio.play()).then(() => true).catch(() => false),
          2500,
          false,
        )
        if (!ok || userChoseMute || epoch !== muteEpoch) {
          audio.muted = true
          audio.pause()
          return false
        }
        return true
      } catch {
        audio.muted = true
        return false
      }
    }),
  )

  if (userChoseMute || epoch !== muteEpoch) {
    muted = true
    hardSilence()
    emitMute()
    return false
  }

  const anyAudible = outcomes.some(Boolean)

  if (!anyAudible) {
    // Keep desired Sound On; browsers blocking unmuted autoplay stay silent
    // until the next user gesture (unlockAudibleChipAudio / Sound button).
    muted = false
    hardSilence()
    emitMute()
    return false
  }

  muted = false
  userChoseMute = false
  persistUserMute()
  light.forEach((id, i) => {
    const audio = players.get(id)
    if (!audio) return
    if (outcomes[i]) {
      audio.volume = 1
      audio.muted = false
    } else {
      stopChipAudio(id)
    }
  })
  if (!muted && !userChoseMute) {
    for (const id of heavy) startChipAudio(id)
  }
  emitMute()
  return true
}

/**
 * First user gesture when autoplay unmute was blocked.
 * Never overrides explicit Sound Off. No-op if already audible.
 */
export function unlockAudibleChipAudio() {
  if (userChoseMute) {
    muted = true
    hardSilence()
    emitMute()
    return false
  }
  if (!muted) {
    // Already audible — just ensure players are going.
    for (const id of currentSelection) startChipAudio(id)
    return true
  }
  unlockChipAudio()
  muted = false
  userChoseMute = false
  persistUserMute()
  resumeAudioContext()
  for (const id of currentSelection) {
    const audio = getOrCreatePlayer(id)
    if (!audio) continue
    audio.volume = 1
    audio.muted = false
    audio.play()?.catch?.(() => {})
  }
  emitMute()
  return true
}
