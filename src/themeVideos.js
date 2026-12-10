/**
 * Safari / muted theme-video unlock.
 * Try muted play on hover first (Chrome/local Vite). If the browser blocks
 * (Safari), queue until unlockThemeVideos() runs from a user gesture
 * (first click / Sound On).
 */

const themeVideoBase = `${import.meta.env.BASE_URL}theme-videos`
const landingVideoBase = `${import.meta.env.BASE_URL}landing`

/**
 * Home hover theme mp4s — chip shapes 1–9.
 * Keep prior landing clips (whale/wave/leaf/stone); do not overwrite them.
 */
export const THEME_VIDEOS = {
  bird: `${themeVideoBase}/bird.mp4`,
  stone: `${landingVideoBase}/stone-bg.mp4`,
  wave: `${landingVideoBase}/wave-bg.mp4`,
  soil: `${themeVideoBase}/soil.mp4`,
  leaf: `${landingVideoBase}/leaf-bg.mp4`,
  bamboo: `${themeVideoBase}/bamboo.mp4`,
  reed: `${themeVideoBase}/reed.mp4`,
  whale: `${landingVideoBase}/whale-bg.mp4`,
  drop: `${themeVideoBase}/water.mp4`,
}

/** @type {Set<HTMLVideoElement>} */
const registry = new Set()

/** @type {HTMLVideoElement | null} */
let activeVideo = null

let unlocked = false

/** @type {Array<() => void>} */
const waiters = []

export function isThemeVideoUnlocked() {
  return unlocked
}

export function registerThemeVideo(video) {
  if (!video) return () => {}
  registry.add(video)
  return () => {
    registry.delete(video)
    if (activeVideo === video) activeVideo = null
  }
}

function ensureMutedInline(video) {
  video.muted = true
  video.defaultMuted = true
  video.setAttribute('muted', '')
  video.setAttribute('playsinline', '')
  video.setAttribute('webkit-playsinline', '')
  video.playsInline = true
}

function primeOne(video) {
  ensureMutedInline(video)
  const play = video.play()
  if (play?.then) {
    return play
      .then(() => {
        video.pause()
        try {
          video.currentTime = 0
        } catch {
          /* ignore */
        }
      })
      .catch(() => {})
  }
  return Promise.resolve()
}

/** Must run inside a user-gesture handler (click / Sound On). */
export function unlockThemeVideos() {
  unlocked = true
  const jobs = [...registry].map((video) => primeOne(video))
  return Promise.all(jobs).then(() => {
    for (const w of waiters.splice(0)) w()
    if (activeVideo) playThemeVideo(activeVideo)
  })
}

function startPlayback(video) {
  ensureMutedInline(video)
  try {
    if (video.readyState >= 2 && video.currentTime < 0.05) video.currentTime = 0.001
  } catch {
    /* ignore */
  }
  const play = video.play()
  if (play?.then) {
    return play
      .then(() => {
        // Browser allowed muted autoplay (typical on Chrome / local Vite).
        unlocked = true
      })
      .catch(() => {
        // Safari (and some policies): wait for a real user gesture.
        if (unlocked) {
          const retry = () => {
            ensureMutedInline(video)
            video.play()?.catch?.(() => {})
            video.removeEventListener('canplay', retry)
          }
          video.addEventListener('canplay', retry)
          return
        }
        waiters.push(() => {
          if (activeVideo === video) startPlayback(video)
        })
      })
  }
  unlocked = true
  return Promise.resolve()
}

export function playThemeVideo(video) {
  if (!video) return
  activeVideo = video
  for (const other of registry) {
    if (other !== video && !other.paused) other.pause()
  }

  ensureMutedInline(video)

  const kick = () => {
    if (activeVideo !== video) return
    startPlayback(video)
  }

  // Opacity/visibility:0 can stall decode on Pages/Safari — nudge load if empty.
  if (video.readyState < 1 && video.getAttribute('src')) {
    try {
      video.load()
    } catch {
      /* ignore */
    }
  }

  if (video.readyState >= 2) kick()
  else {
    const onReady = () => {
      kick()
      video.removeEventListener('loadeddata', onReady)
    }
    video.addEventListener('loadeddata', onReady)
    // Also try immediately — some browsers already have enough data.
    kick()
  }
}

export function pauseThemeVideo(video) {
  if (!video) return
  if (activeVideo === video) activeVideo = null
  video.pause()
}

/**
 * Safari-safe attach: muted / playsInline attributes BEFORE src assignment.
 * @param {HTMLVideoElement} video
 * @param {string} src
 */
export function attachThemeVideoSrc(video, src) {
  if (!video || !src) return
  ensureMutedInline(video)
  video.loop = true
  video.preload = 'auto'
  // Do not set crossOrigin — Safari Range requests are pickier with CORS on media.
  if (video.getAttribute('src') !== src && video.src !== src) {
    video.setAttribute('src', src)
    try {
      video.load()
    } catch {
      /* ignore */
    }
  }
}
