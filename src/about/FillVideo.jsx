/** Absolute cover video under BASE_URL/about — muted loop for sticky cards. */
export function FillVideo({ src, className = '', style, 'aria-label': ariaLabel }) {
  const url = `${import.meta.env.BASE_URL}about${src}`
  return (
    <video
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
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
