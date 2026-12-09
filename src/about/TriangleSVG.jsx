// Plain SVGs — no animation library. Each stroked edge is a `.tri-path`
// in outer-to-inner order (the array order below) and each corner marker
// is a `.tri-dot` circle; OurValues.tsx measures every path's length via
// getTotalLength() once it mounts and drives stroke-dashoffset straight
// off this card's own scroll progress, drawing the outer path first and
// the innermost last, then revealing the dots — see its DRAW_WINDOWS.
function renderPaths(paths) {
  return paths.map((d, i) => <path key={i} className="tri-path" d={d} />);
}

export function TriangleOne({ className }) {
  const paths = [
    "M165.54 2.71875L308.902 251.029H22.1782L165.54 2.71875Z",
    "M165.314 37.5586L278.896 234.289H51.7314L165.314 37.5586Z",
    "M165.299 73.7656L247.513 216.164H83.0857L165.299 73.7656Z",
    "M165.229 105.875L219.575 200.004H110.884L165.229 105.875Z",
  ];
  const dots = [
    [165.336, 2.875],
    [22.527, 251.029],
    [308.834, 251.029],
  ];

  return (
    <svg viewBox="0 0 331.08 333.799" className={className} fill="none">
      {renderPaths(paths)}
      {dots.map(([cx, cy], i) => (
        <circle key={i} className="tri-dot" cx={cx} cy={cy} r={2.875} />
      ))}
    </svg>
  );
}

export function TriangleTwo({ className }) {
  const paths = [
    "M207.614 2.87504L350.976 251.185H64.2524L207.614 2.87504Z",
    "M143.192 38.0893L288.298 212.869L64.3814 251.145L143.192 38.0893Z",
    "M97.972 89.9579L220.621 199.473L64.4534 250.933L97.972 89.9579Z",
    "M49.6252 143.478L150.216 184.652L64.2623 251.179L49.6252 143.478Z",
  ];
  const dots = [
    [207.701, 2.875],
    [64.839, 251.185],
    [351.049, 251.185],
  ];

  return (
    <svg viewBox="0 0 373.154 333.955" className={className} fill="none">
      {renderPaths(paths)}
      {dots.map(([cx, cy], i) => (
        <circle key={i} className="tri-dot" cx={cx} cy={cy} r={2.875} />
      ))}
    </svg>
  );
}

export function TriangleThree({ className }) {
  const paths = [
    "M58.4113 174.891L108.997 262.508H7.82563L58.4113 174.891Z",
    "M158.962 174.891L209.548 262.508H108.376L158.962 174.891Z",
    "M108.966 87.4453L159.552 175.062H58.3803L108.966 87.4453Z",
    "M259.946 174.891L310.532 262.508H209.361L259.946 174.891Z",
    "M209.954 87.4453L260.54 175.062H159.369L209.954 87.4453Z",
    "M159.521 0L210.106 87.6169H108.935L159.521 0Z",
  ];
  const dots = [
    [159.521, 2.875],
    [7.898, 262.508],
    [310.46, 262.508],
  ];

  return (
    <svg viewBox="0 0 318.358 291.713" className={className} fill="none">
      {renderPaths(paths)}
      {dots.map(([cx, cy], i) => (
        <circle key={i} className="tri-dot" cx={cx} cy={cy} r={2.875} />
      ))}
    </svg>
  );
}
