/** Resultado después de las preguntas. */
export function Finale({ v }) {
  return (
    <section aria-label="Tu mejor opción" style={{ position: 'absolute', left: '50%', bottom: '28px', zIndex: 41, boxSizing: 'border-box', width: '520px', maxWidth: 'calc(100% - 40px)', padding: '22px 26px 24px', borderRadius: '36px', background: v.card, backdropFilter: v.blur, WebkitBackdropFilter: v.blur, boxShadow: v.c.shadow, textAlign: 'center', transform: v.fin.mv, opacity: v.fin.o, visibility: v.fin.vis, transition: 'transform 0.8s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.5s, visibility 0.8s' }}>
      <p style={{ margin: 0, fontSize: '15px', color: v.c.sub }}>{v.fin.lead}{v.fin.prof}</p>
      <p style={{ margin: '2px 0 6px', fontSize: '46px', lineHeight: 1.1, fontWeight: 700, letterSpacing: '-0.04em' }}>{v.fin.name}</p>
      <p style={{ margin: '0 0 18px', fontSize: '16px' }}>{v.fin.text}</p>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button type="button" data-fin="1" onClick={v.fin.see} style={{ flex: 1, minHeight: '46px', border: 0, borderRadius: '23px', background: v.c.acc, color: v.c.accInk, font: 'inherit', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}>Ver el detalle</button>
        <button type="button" onClick={v.fin.all} style={{ flex: 1, minHeight: '46px', border: 0, borderRadius: '23px', background: v.c.soft, color: v.c.ink, font: 'inherit', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}>Explorar todo el mapa</button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '2px', margin: '12px 0 -8px', fontSize: '14px', color: v.c.sub }}>
        <span style={{ marginRight: '4px' }}>O mira</span>
        {v.fin.more.map((q, i) => (
          <button key={q.id ?? i} type="button" onClick={q.pick} style={{ minHeight: '40px', padding: '0 10px', border: 0, borderRadius: '20px', background: 'transparent', color: v.c.acc, font: 'inherit', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>{q.name}</button>
        ))}
      </div>
    </section>
  );
}
