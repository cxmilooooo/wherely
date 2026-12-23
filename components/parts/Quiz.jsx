import { ICON } from '../../lib/icons.js';
import { Icon, Mark } from '../ui.jsx';

/** Las cuatro preguntas del comienzo. */
export function Quiz({ v }) {
  return (
    <>
      <div role="img" aria-label="Wherely" style={{ position: 'absolute', right: v.ph ? '14px' : '22px', top: v.ph ? '12px' : '20px', zIndex: 6, display: 'flex', alignItems: 'center', gap: '9px', pointerEvents: 'none', opacity: v.brandO, transition: 'opacity 0.5s' }}>
        <Mark dots={v.logo} width={46} />
        <span style={{ fontSize: '27px', lineHeight: 1.2, fontWeight: 600 }}>
          <span style={{ letterSpacing: '-0.0465em' }}>w</span>
          <span style={{ letterSpacing: '-0.075em' }}>h</span>
          <span style={{ letterSpacing: '-0.079em' }}>e</span>
          <span style={{ letterSpacing: '-0.0521em' }}>r</span>
          <span style={{ letterSpacing: '-0.079em' }}>e</span>
          <span style={{ letterSpacing: '-0.093em' }}>l</span>
          <span style={{ letterSpacing: '0em' }}>y</span>
        </span>
      </div>
      <section aria-label="Cuestionario" style={{ position: 'absolute', left: v.ph ? '8px' : '32px', right: v.ph ? '8px' : 'auto', top: v.ph ? 'auto' : '50%', bottom: v.ph ? '8px' : 'auto', zIndex: 40, boxSizing: 'border-box', width: v.ph ? 'auto' : '452px', maxWidth: v.ph ? 'none' : 'calc(100% - 64px)', maxHeight: v.ph ? '58%' : 'calc(100% - 24px)', overflowY: 'auto', scrollbarWidth: 'none', padding: v.dens.p, borderRadius: v.ph ? '30px' : '36px', background: v.card, backdropFilter: v.blur, WebkitBackdropFilter: v.blur, boxShadow: v.c.shadow, transform: v.quizMove, opacity: v.quizOp, visibility: v.quizVis, transition: 'transform 0.6s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.4s, visibility 0.6s' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button type="button" onClick={v.back} disabled={v.first} aria-label="Atrás" style={{ width: '44px', height: '44px', flex: 'none', border: 0, borderRadius: '50%', background: v.c.soft, color: v.c.ink, opacity: v.backOp, cursor: 'pointer', display: 'grid', placeItems: 'center' }}><Icon of={ICON.back} size={24} /></button>
          <div role="img" aria-label={v.stepLabel} style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '5px' }}>
            {v.bars.map((b, i) => (
              <span key={b.id ?? i} style={{ height: '5px', borderRadius: '3px', background: b.bg, transition: 'background 0.4s' }} />
            ))}
          </div>
          <button type="button" onClick={v.skip} style={{ minHeight: '44px', padding: '0 4px', border: 0, background: 'transparent', color: v.c.acc, font: 'inherit', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}>Saltar</button>
        </div>
        <h1 data-ask="1" tabIndex={-1} style={{ outline: 'none', margin: v.dens.m, fontSize: v.dens.f, lineHeight: 1.1, fontWeight: 600, letterSpacing: '-0.03em', textWrap: 'balance' }}>{v.question}</h1>
        <div style={{ display: 'grid', gridTemplateColumns: v.quizCols, gap: v.dens.g }}>
          {v.options.map((o, i) => (
            <button key={o.id ?? i} type="button" onClick={o.pick} onPointerEnter={o.peek} onPointerLeave={o.unpeek} onFocus={o.peek} onBlur={o.unpeek} aria-pressed={o.on} style={{ minWidth: 0, minHeight: v.dens.h, padding: '5px 16px 5px 7px', border: 0, borderRadius: '29px', background: o.bg, color: o.ink, font: 'inherit', fontSize: '17px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', transition: 'background 0.3s, color 0.3s' }}>
              {o.icon && (
                <span aria-hidden="true" style={{ flex: 'none', width: v.dens.i, height: v.dens.i, borderRadius: '50%', background: o.disc, color: v.c.acc, display: 'grid', placeItems: 'center' }}><Icon of={o.icon} size={25} /></span>
              )}
              {o.flag && (
                <span aria-hidden="true" style={{ flex: 'none', width: '34px', height: '34px', margin: '0 0 0 5px', borderRadius: '50%', background: o.flag, boxShadow: '0 0 0 1px rgba(16,25,43,.14)' }} />
              )}
              <span style={{ flex: 1, minWidth: 0, paddingLeft: o.gap }}>{o.label}</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
