import { ICON } from '../../lib/icons.js';
import { Chevron, Icon } from '../ui.jsx';

/** Paneles que se mueven, se acomodan y cambian de tamaño. */
function FirmList({ v, list }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {list.map((e, i) => (
        <li key={e.id ?? i} onPointerEnter={e.show} onPointerLeave={e.hide} style={{ borderRadius: '20px', background: e.bg, transition: 'background 0.25s', padding: '0 4px 0 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button type="button" onClick={e.toggle} onFocus={e.show} onBlur={e.hide} aria-expanded={e.open} style={{ flex: 1, minWidth: 0, minHeight: '62px', padding: '8px 0', border: 0, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '16px', fontWeight: 600 }}>{e.name}</span>
                <span style={{ fontSize: '13px', color: v.c.sub }}>{e.place}</span>
              </span>
              <span style={{ fontSize: '16px', fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', textAlign: 'right' }}>{e.pay}<span style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: v.c.sub }}>{e.unit}</span></span>
            </button>
            <button type="button" onClick={e.save} aria-label={e.saveLabel} onFocus={e.show} onBlur={e.hide} aria-pressed={e.saved} style={{ opacity: e.heartO, transition: 'opacity 0.25s', width: '44px', height: '44px', flex: 'none', border: 0, background: 'transparent', color: v.c.acc, cursor: 'pointer', display: 'grid', placeItems: 'center' }}><Icon of={e.heart} size={22} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateRows: e.rows, transition: 'grid-template-rows 0.45s cubic-bezier(0.32, 0.72, 0, 1)' }}>
            <div style={{ overflow: 'hidden', visibility: e.vis }}>
              <dl style={{ margin: 0, padding: '2px 8px 14px 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 14px', fontSize: '13px', color: v.c.sub }}>
                {e.facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: v.c.ink }}>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Resumen({ v }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <button type="button" data-menu="st" onClick={v.bar.st.tap} onPointerEnter={v.bar.st.over} onPointerLeave={v.bar.st.out} onFocus={v.bar.st.over} onBlur={v.bar.st.out} aria-label={v.bar.st.aria} aria-haspopup="listbox" aria-expanded={v.bar.st.open} style={{ minWidth: 0, maxWidth: '100%', height: '44px', padding: '0 12px 0 14px', border: 0, borderRadius: '22px', background: v.bar.st.bg, boxShadow: v.bar.st.ring, color: v.c.ink, font: 'inherit', fontSize: '17px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', transition: 'background 0.3s', alignSelf: 'flex-start', marginLeft: '-14px' }}>
        <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.bar.st.text}</span>
        <Chevron style={{ flex: 'none', transform: v.bar.st.turn, transition: 'transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)' }} color={v.c.acc} />
      </button>
      <div>
        <span style={{ display: 'block', fontSize: '46px', lineHeight: 1, fontWeight: 700, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums' }}>{v.salary}</span>
        <span style={{ display: 'block', marginTop: '7px', fontSize: '14px', color: v.c.sub }}>al año. La mitad gana entre {v.low} y {v.high}</span>
      </div>
      <div role="img" aria-label={v.trendLabel} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', alignItems: 'end' }}>
        {v.years.map((y) => (
          <div key={y.id} style={{ fontSize: '12px', color: v.c.sub }}>
            <strong style={{ fontSize: '15px', fontWeight: 600, color: v.c.ink, fontVariantNumeric: 'tabular-nums' }}>{y.n}</strong>
            <span style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '48px', margin: '4px 0 5px' }}>
              {y.bars.map((b, i) => <span key={i} style={{ flex: 1, height: b.h, borderRadius: '6px', background: b.bg, transition: 'height 0.6s cubic-bezier(0.32, 0.72, 0, 1)' }} />)}
            </span>
            {y.y}
          </div>
        ))}
      </div>
      <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5, color: v.c.sub }}>{v.sentence} {v.own && <strong style={{ fontWeight: 600, color: v.c.ink }}>{v.own}</strong>}</p>
    </div>
  );
}

function Empresas({ v }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '0 -10px' }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '44px', margin: '0 4px', padding: '0 14px', borderRadius: '22px', background: v.c.soft, color: v.c.sub }}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" style={{ flex: 'none' }}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
        <input type="search" value={v.find.q} onChange={v.find.set} placeholder="Busca una empresa" aria-label="Busca una empresa" autoComplete="off" spellCheck="false" style={{ flex: 1, minWidth: 0, height: '44px', padding: 0, border: 0, background: 'transparent', color: v.c.ink, font: 'inherit', fontSize: '16px' }} />
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 6px', whiteSpace: 'nowrap', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {v.sorts.map((r, i) => (
          <button key={r.id ?? i} type="button" onClick={r.pick} aria-pressed={r.on} style={{ minHeight: '44px', padding: '0 6px', border: 0, background: 'transparent', color: r.ink, font: 'inherit', fontSize: '14px', fontWeight: 600, cursor: 'pointer', transition: 'background 0.3s, color 0.3s' }}>{r.label}</button>
        ))}
      </div>
      {v.cityName && (
        <div style={{ padding: '0 6px' }}>
          <button type="button" onClick={v.dropCity} style={{ minHeight: '44px', padding: '0 14px', border: 0, borderRadius: '22px', background: v.c.tint, color: v.c.ink, font: 'inherit', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>Solo {v.cityName} ✕</button>
        </div>
      )}
      {v.wider && <p style={{ margin: '0 12px', fontSize: '14px', lineHeight: 1.5, color: v.c.sub }}>{v.wider}</p>}
      <div aria-busy={v.busy} style={{ opacity: v.busy ? 0.5 : 1, transition: 'opacity 0.2s' }}>
        <FirmList v={v} list={v.companies} />
      </div>
      {v.noFirms && <p role="status" style={{ margin: '8px 12px', fontSize: '15px', lineHeight: 1.5, color: v.c.sub }}>{v.noFirms}</p>}
      {v.more.on && <button type="button" onClick={v.more.go} disabled={v.busy} style={{ minHeight: '44px', border: 0, background: 'transparent', color: v.c.acc, font: 'inherit', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>{v.more.text}</button>}
    </div>
  );
}

function Ciudades({ v }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', margin: '0 -8px' }}>
      {v.cities.map((q, i) => (
        <button key={q.id ?? i} type="button" onClick={q.fly} onPointerEnter={q.show} onPointerLeave={q.hide} style={{ minHeight: '52px', padding: '6px 8px', border: 0, borderRadius: '18px', background: q.back, color: 'inherit', font: 'inherit', fontSize: '15px', textAlign: 'left', cursor: 'pointer', transition: 'background 0.25s' }}>
          <span style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
            <span>{q.name}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{q.n}</span>
          </span>
          <span aria-hidden="true" style={{ display: 'block', height: '6px', marginTop: '7px', borderRadius: '3px', background: v.c.soft }}>
            <span style={{ display: 'block', height: '6px', width: q.w, borderRadius: '3px', background: q.bg, transition: 'width 0.6s cubic-bezier(0.32, 0.72, 0, 1)' }} />
          </span>
        </button>
      ))}
      {v.noCities && (
        <p style={{ margin: '8px', fontSize: '15px', lineHeight: 1.5, color: v.c.sub }}>Aquí las solicitudes están repartidas, sin una ciudad que sobresalga.</p>
      )}
    </div>
  );
}

function Sueldo({ v }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '30px', fontWeight: 700, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>{v.minText}</span>
        <span style={{ fontSize: '14px', color: v.c.sub }}>{v.minNote}</span>
      </div>
      <div aria-hidden="true" style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '62px' }}>
        {v.hist.map((h, i) => (
          <span key={h.id ?? i} style={{ flex: 1, height: h.h, borderRadius: '4px', background: h.bg, transition: 'background 0.3s' }} />
        ))}
      </div>
      <input type="range" aria-label="Sueldo mínimo" min="0" max="18" step="1" value={v.minStep} onChange={v.setMin} style={{ width: '100%', height: '32px', margin: 0, accentColor: v.c.acc, cursor: 'pointer' }} />
    </div>
  );
}

function Comparar({ v }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <button type="button" data-menu="cmpA" onClick={v.bar.cmpA.tap} onPointerEnter={v.bar.cmpA.over} onPointerLeave={v.bar.cmpA.out} onFocus={v.bar.cmpA.over} onBlur={v.bar.cmpA.out} aria-label={v.bar.cmpA.aria} aria-haspopup="listbox" aria-expanded={v.bar.cmpA.open} style={{ minWidth: 0, maxWidth: '100%', height: '44px', padding: '0 12px 0 14px', border: 0, borderRadius: '22px', background: v.bar.cmpA.bg, boxShadow: v.bar.cmpA.ring, color: v.c.ink, font: 'inherit', fontSize: '16px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', transition: 'background 0.3s', justifySelf: 'start' }}>
          <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.bar.cmpA.text}</span>
          <Chevron style={{ flex: 'none', transform: v.bar.cmpA.turn, transition: 'transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)' }} color={v.c.acc} />
        </button>
        <button type="button" data-menu="cmpB" onClick={v.bar.cmpB.tap} onPointerEnter={v.bar.cmpB.over} onPointerLeave={v.bar.cmpB.out} onFocus={v.bar.cmpB.over} onBlur={v.bar.cmpB.out} aria-label={v.bar.cmpB.aria} aria-haspopup="listbox" aria-expanded={v.bar.cmpB.open} style={{ minWidth: 0, maxWidth: '100%', height: '44px', padding: '0 12px 0 14px', border: 0, borderRadius: '22px', background: v.bar.cmpB.bg, boxShadow: v.bar.cmpB.ring, color: v.c.ink, font: 'inherit', fontSize: '16px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', transition: 'background 0.3s', justifySelf: 'start' }}>
          <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.bar.cmpB.text}</span>
          <Chevron style={{ flex: 'none', transform: v.bar.cmpB.turn, transition: 'transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)' }} color={v.c.acc} />
        </button>
      </div>
      {v.cmpRows.map((r, i) => (
        <div key={r.id ?? i}>
          <span style={{ fontSize: '13px', color: v.c.sub }}>{r.label}</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '3px', fontSize: '18px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
            <span style={{ paddingLeft: '14px', color: r.ai }}>
              {r.a}
              <span aria-hidden="true" style={{ display: 'block', height: '5px', width: r.aw, marginTop: '5px', borderRadius: '3px', background: r.ab, transition: 'width 0.6s cubic-bezier(0.32, 0.72, 0, 1)' }} />
            </span>
            <span style={{ paddingLeft: '14px', color: r.bi }}>
              {r.b}
              <span aria-hidden="true" style={{ display: 'block', height: '5px', width: r.bw, marginTop: '5px', borderRadius: '3px', background: r.bb, transition: 'width 0.6s cubic-bezier(0.32, 0.72, 0, 1)' }} />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Guardadas({ v }) {
  return (
    <div style={{ margin: '0 -10px' }}>
      <FirmList v={v} list={v.savedList} />
      {v.noSaved && (
        <p style={{ margin: '8px 12px', fontSize: '15px', lineHeight: 1.5, color: v.c.sub }}>Toca el corazón de una empresa y la encuentras aquí.</p>
      )}
    </div>
  );
}

const BODY = { resumen: Resumen, empresas: Empresas, ciudades: Ciudades, sueldo: Sueldo, comparar: Comparar, guardadas: Guardadas };

export function Panels({ v }) {
  return (
    <>
    {v.panels.map((p, i) => (
      <section key={p.id ?? i} aria-label={p.title} data-panel={p.id} tabIndex={-1} onPointerEnter={p.warm} onPointerLeave={p.cool} onPointerDown={p.front} style={{ outline: 'none', position: 'absolute', left: 0, top: 0, zIndex: p.z, boxSizing: 'border-box', width: p.w, height: p.h, borderRadius: '30px', background: v.card, backdropFilter: v.blur, WebkitBackdropFilter: v.blur, boxShadow: v.c.shadow, display: 'flex', flexDirection: 'column', overflow: 'hidden', transformOrigin: '50% 100%', transform: p.t, opacity: p.o, visibility: p.vis, transition: p.move }}>
        <div onPointerDown={p.grab} style={{ position: 'relative', flex: 'none', display: 'flex', alignItems: 'center', height: '52px', padding: '6px 6px 0 20px', cursor: p.cur, touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: '50%', top: '7px', width: '34px', height: '4px', marginLeft: '-17px', borderRadius: '2px', background: v.c.grip }} />
          <h2 style={{ flex: 1, minWidth: 0, margin: 0, fontSize: '17px', fontWeight: 600, letterSpacing: '-0.01em' }}>{p.title}</h2>
          <button type="button" onClick={p.swap} aria-label={p.swapLabel} title={p.swapLabel} onFocus={p.warm} onBlur={p.cool} style={{ opacity: p.swapO, transition: 'opacity 0.25s', width: '40px', height: '44px', border: 0, background: 'transparent', color: v.c.sub, cursor: 'pointer', display: p.swapV, placeItems: 'center' }}><Icon of={ICON.swap} size={19} /></button>
          <button type="button" onClick={p.close} aria-label={p.closeLabel} style={{ width: '44px', height: '44px', border: 0, background: 'transparent', color: v.c.sub, cursor: 'pointer', display: 'grid', placeItems: 'center' }}><Icon of={ICON.x} size={21} /></button>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', scrollbarWidth: 'none', WebkitMaskImage: 'linear-gradient(to bottom, #000 calc(100% - 22px), transparent)', maskImage: 'linear-gradient(to bottom, #000 calc(100% - 22px), transparent)' }}>
          <div data-fit={p.id} style={{ boxSizing: 'border-box', padding: '2px 20px 20px', zoom: p.zoom }}>{BODY[p.id]({ v })}</div>
        </div>
        <span aria-hidden="true" onPointerDown={p.size} style={{ display: v.ph ? 'none' : 'block', position: 'absolute', bottom: 0, left: p.hl, right: p.hr, width: '30px', height: '30px', cursor: p.hc, touchAction: 'none', color: v.c.grip }}>
          <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" style={{ transform: p.hf }}><path d="M21.5 10.500a13 13 0 0 1-11 11" /></svg>
        </span>
      </section>
    ))}
    </>
  );
}
