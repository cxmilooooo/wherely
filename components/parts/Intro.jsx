/** Entrada: los puntos de la W, el naranja al final y la palabra. Se salta con un clic. */
export function Intro({ v }) {
  return (
    <button type="button" onClick={v.hello.skip} aria-label="Wherely. Saltar la entrada" style={{ position: 'absolute', inset: 0, zIndex: 90, width: '100%', padding: 0, border: 0, background: v.c.bg, color: v.c.ink, font: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: v.hello.o, visibility: v.hello.vis, transition: 'opacity 0.6s, visibility 0.6s' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: '30px', zoom: v.ph ? 0.55 : 1, transform: v.hello.shift, transition: 'transform 0.75s cubic-bezier(0.32, 0.72, 0, 1) 1.18s' }}>
        <svg aria-hidden="true" width="164" height="164" viewBox="0 0 100 100" style={{ flex: 'none', overflow: 'visible' }}>
          {v.hello.dots.map((m, i) => (
            <circle key={m.id ?? i} cx={m.x} cy={m.y} r={m.r} fill={m.c} style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: m.t, opacity: m.o, transition: m.tr }} />
          ))}
        </svg>
        <span aria-hidden="true" style={{ fontSize: '98px', lineHeight: 1.2, fontWeight: 600, whiteSpace: 'nowrap' }}>
          {v.hello.word.map((q, i) => (
            <span key={q.id ?? i} style={{ display: 'inline-block', letterSpacing: q.k, opacity: q.o, transform: q.t, transition: `opacity 0.4s ${q.d}, transform 0.6s cubic-bezier(0.32, 0.72, 0, 1) ${q.d}` }}>{q.ch}</span>
          ))}
        </span>
      </span>
    </button>
  );
}
