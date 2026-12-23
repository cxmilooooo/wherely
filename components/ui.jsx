/** Ícono Solar de dos tonos: una lista de trazos con su opacidad. */
export function Icon({ of, size = 22, style }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{ flex: 'none', ...style }}>
      {of.map((g, i) => <path key={i} d={g.d} fillRule={g.r} opacity={g.o} />)}
    </svg>
  );
}

export function Chevron({ color, style }) {
  return (
    <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="M5 9l7 7 7-7" />
    </svg>
  );
}

/** La W de puntos. */
export function Mark({ dots, width }) {
  return (
    <svg aria-hidden="true" width={width} height={Math.round(width * 0.62)} viewBox="0 20 100 62" style={{ flex: 'none', display: 'block' }}>
      {dots.map((m, i) => <circle key={i} cx={m.x} cy={m.y} r={m.r} fill={m.c} />)}
    </svg>
  );
}
