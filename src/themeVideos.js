/**
 * Safari / GitHub Pages theme-video unlock.
 * Muted autoplay often still needs a prior user gesture on Safari macOS.
 * Call unlockThemeVideos() from the first click / Sound On.
 */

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

function primeOne(video) {
  video.muted = true
  video.defaultMuted = true
  video.setAttribute('muted', '')
  video.setAttribute('playsinline', '')
  video.setAttribute('webkit-playsinline', '')
  video.playsInline = true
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

export function playThemeVideo(video) {
  if (!video) return
  activeVideo = video
  for (const other of registry) {
    if (other !== video && !other.paused) other.pause()
  }
  video.muted = true
  video.defaultMuted = true
  video.setAttribute('muted', '')
  video.playsInline = true

  const start = () => {
    try {
      if (video.readyState >= 2 && video.currentTime < 0.05) video.currentTime = 0.001
    } catch {
      /* ignore */
    }
    const play = video.play()
    if (play?.catch) {
      play.catch(() => {
        if (!unlocked) return
        const retry = () => {
          video.muted = true
          video.play()?.catch?.(() => {})
          video.removeEventListener('canplay', retry)
        }
        video.addEventListener('canplay', retry)
      })
    }
  }

  if (!unlocked) {
    waiters.push(() => {
      if (activeVideo === video) start()
    })
    return
  }

  if (video.readyState >= 2) start()
  else {
    const onReady = () => {
      if (activeVideo === video) start()
      video.removeEventListener('loadeddata', onReady)
    }
    video.addEventListener('loadeddata', onReady)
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
  video.muted = true
  video.defaultMuted = true
  video.setAttribute('muted', '')
  video.setAttribute('playsinline', '')
  video.setAttribute('webkit-playsinline', '')
  video.playsInline = true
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
