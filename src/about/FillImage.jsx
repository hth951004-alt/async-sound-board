/** Drop-in for next/image `fill` — absolute cover img under BASE_URL/about. */
export function FillImage({ src, alt = '', className = '', style, priority = false }) {
  const url = `${import.meta.env.BASE_URL}about${src}`
  return (
    <img
      src={url}
      alt={alt}
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        ...style,
      }}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
    />
  )
}
