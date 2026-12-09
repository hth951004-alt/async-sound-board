

// Scroll-linked movement was removed per feedback; this now just lays
// out its children so every call site keeps working unchanged.
export function Parallax({ children, className }) {
  return <div className={className}>{children}</div>;
}
