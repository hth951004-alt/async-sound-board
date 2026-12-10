/**
 * Absolute cover video under BASE_URL/about — muted loop for sticky cards.
 * `cropScale` > 1 zooms in so edge watermarks (e.g. Gemini) fall outside the box.
 */
export function FillVideo({
  src,
  className = '',
  style,
  cropScale = 1,
  'aria-label': ariaLabel,
}) {
  const url = `${import.meta.env.BASE_URL}about${src}`
  const zoom = cropScale > 1
  return (
    <video
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        // Bias crop toward bottom-right corner where Gemini marks sit.
        ...(zoom
          ? {
              transform: `scale(${cropScale})`,
              transformOrigin: '28% 28%',
            }
          : null),
        ...style,
      }}
      src={url}
      muted
      defaultMuted
      autoPlay
      loop
      playsInline
      preload="auto"
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      disablePictureInPicture
      controls={false}
    />
  )
}
