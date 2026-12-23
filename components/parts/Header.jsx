import { ICON } from '../../lib/icons.js';
import { Chevron, Icon, Mark } from '../ui.jsx';

/** Logo, preguntas, filtros y aviso de sueldo mínimo. */
export function Header({ v }) {
  return (
    <>
      <button type="button" onClick={v.home} aria-label="Wherely: volver a todo el país" title="Wherely" style={{ position: 'absolute', left: v.ph ? '12px' : '18px', top: v.ph ? '8px' : '16px', zIndex: 30, width: '56px', height: '48px', padding: 0, border: 0, borderRadius: '16px', background: 'transparent', cursor: 'pointer', display: 'grid', placeItems: 'center', opacity: v.appOp, visibility: v.appVis, transition: 'opacity 0.4s, visibility 0.6s' }}><Mark dots={v.logo} width={50} /></button>
      <div style={{ position: 'absolute', left: v.ph ? 'auto' : '86px', right: v.ph ? '8px' : 'auto', top: v.ph ? '8px' : '16px', zIndex: 30, borderRadius: '24px', background: v.glass, backdropFilter: v.blurT, WebkitBackdropFilter: v.blurT, boxShadow: v.c.soft2, opacity: v.appOp, visibility: v.appVis, transition: 'opacity 0.4s, visibility 0.6s' }}>
        <button type="button" onClick={v.restart} onPointerEnter={v.ask.over} onPointerLeave={v.ask.out} onFocus={v.ask.over} onBlur={v.ask.out} aria-label="Repetir las preguntas" style={{ position: 'relative', width: '48px', height: '48px', padding: 0, border: 0, borderRadius: '24px', background: v.ask.bg, color: v.c.ink, font: 'inherit', cursor: 'pointer', display: 'grid', placeItems: 'center', transition: 'background 0.3s' }}>
          <Icon of={ICON.ask} size={24} />
          <span aria-hidden="true" style={{ position: 'absolute', left: v.ph ? 'auto' : 0, right: v.ph ? 0 : 'auto', top: '56px', padding: '6px 13px', borderRadius: '15px', background: v.c.tipBg, color: v.c.tipInk, fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', pointerEvents: 'none', opacity: v.ask.o, transition: 'opacity 0.2s' }}>Repetir preguntas</span>
        </button>
      </div>
      <div role="group" aria-label="Filtros" style={{ position: 'absolute', left: '50%', top: v.ph ? '64px' : '14px', zIndex: 30, boxSizing: 'border-box', width: v.ph ? 'calc(100% - 16px)' : '800px', maxWidth: v.ph ? 'none' : 'calc(100% - 290px)', overflowX: v.ph ? 'auto' : 'visible', scrollbarWidth: 'none', margin: 0, padding: '4px', borderRadius: '26px', background: v.glass, backdropFilter: v.blurT, WebkitBackdropFilter: v.blurT, boxShadow: v.c.soft2, display: 'grid', gridTemplateColumns: v.ph ? 'repeat(4, max-content)' : '1.3fr 0.88fr 1fr 0.98fr', gap: '4px', fontWeight: 600, transform: v.topMove, opacity: v.appOp, visibility: v.appVis, transition: 'transform 0.6s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.4s, visibility 0.6s' }}>
        <button type="button" data-menu="prof" onClick={v.bar.prof.tap} onPointerEnter={v.bar.prof.over} onPointerLeave={v.bar.prof.out} onFocus={v.bar.prof.over} onBlur={v.bar.prof.out} aria-label={v.bar.prof.aria} aria-haspopup="listbox" aria-expanded={v.bar.prof.open} style={{ border: 0, color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer', position: 'relative', minWidth: 0, height: '44px', boxSizing: 'border-box', padding: '0 11px 0 6px', borderRadius: '22px', background: v.bar.prof.bg, boxShadow: v.bar.prof.ring, display: 'flex', alignItems: 'center', gap: '9px', transition: 'background 0.3s' }}>
          <span aria-hidden="true" style={{ flex: 'none', width: '32px', height: '32px', borderRadius: '50%', background: v.c.tint, color: v.c.acc, display: 'grid', placeItems: 'center' }}><Icon of={v.bar.prof.icon} size={19} /></span>
          <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1px' }}>
            <span style={{ fontSize: '12px', lineHeight: 1.2, fontWeight: 500, whiteSpace: 'nowrap', color: v.c.sub }}>Tu profesión</span>
            <span style={{ fontSize: '14px', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.bar.prof.text}</span>
          </span>
          <Chevron style={{ flex: 'none', opacity: v.bar.prof.op, transform: v.bar.prof.mv, transition: 'opacity 0.25s, transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)' }} color={v.c.acc} />
        </button>
        <button type="button" data-menu="country" onClick={v.bar.country.tap} onPointerEnter={v.bar.country.over} onPointerLeave={v.bar.country.out} onFocus={v.bar.country.over} onBlur={v.bar.country.out} aria-label={v.bar.country.aria} aria-haspopup="listbox" aria-expanded={v.bar.country.open} style={{ border: 0, color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer', position: 'relative', minWidth: 0, height: '44px', boxSizing: 'border-box', padding: '0 11px 0 6px', borderRadius: '22px', background: v.bar.country.bg, boxShadow: v.bar.country.ring, display: 'flex', alignItems: 'center', gap: '9px', transition: 'background 0.3s' }}>
          <span aria-hidden="true" style={{ flex: 'none', width: '28px', height: '28px', margin: '0 2px', borderRadius: '50%', background: v.bar.country.icon, boxShadow: '0 0 0 1px rgba(16,25,43,.14)' }} />
          <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1px' }}>
            <span style={{ fontSize: '12px', lineHeight: 1.2, fontWeight: 500, whiteSpace: 'nowrap', color: v.c.sub }}>Vienes de</span>
            <span style={{ fontSize: '14px', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.bar.country.text}</span>
          </span>
          <Chevron style={{ flex: 'none', opacity: v.bar.country.op, transform: v.bar.country.mv, transition: 'opacity 0.25s, transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)' }} color={v.c.acc} />
        </button>
        <button type="button" data-menu="region" onClick={v.bar.region.tap} onPointerEnter={v.bar.region.over} onPointerLeave={v.bar.region.out} onFocus={v.bar.region.over} onBlur={v.bar.region.out} aria-label={v.bar.region.aria} aria-haspopup="listbox" aria-expanded={v.bar.region.open} style={{ border: 0, color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer', position: 'relative', minWidth: 0, height: '44px', boxSizing: 'border-box', padding: '0 11px 0 6px', borderRadius: '22px', background: v.bar.region.bg, boxShadow: v.bar.region.ring, display: 'flex', alignItems: 'center', gap: '9px', transition: 'background 0.3s' }}>
          <span aria-hidden="true" style={{ flex: 'none', width: '32px', height: '32px', borderRadius: '50%', background: v.c.tint, color: v.c.acc, display: 'grid', placeItems: 'center' }}><Icon of={ICON.pin} size={19} /></span>
          <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1px' }}>
            <span style={{ fontSize: '12px', lineHeight: 1.2, fontWeight: 500, whiteSpace: 'nowrap', color: v.c.sub }}>Vivirías en</span>
            <span style={{ fontSize: '14px', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.bar.region.text}</span>
          </span>
          <Chevron style={{ flex: 'none', opacity: v.bar.region.op, transform: v.bar.region.mv, transition: 'opacity 0.25s, transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)' }} color={v.c.acc} />
        </button>
        <button type="button" data-menu="metric" onClick={v.bar.metric.tap} onPointerEnter={v.bar.metric.over} onPointerLeave={v.bar.metric.out} onFocus={v.bar.metric.over} onBlur={v.bar.metric.out} aria-label={v.bar.metric.aria} aria-haspopup="listbox" aria-expanded={v.bar.metric.open} style={{ border: 0, color: 'inherit', font: 'inherit', textAlign: 'left', cursor: 'pointer', position: 'relative', minWidth: 0, height: '44px', boxSizing: 'border-box', padding: '0 11px 0 6px', borderRadius: '22px', background: v.bar.metric.bg, boxShadow: v.bar.metric.ring, display: 'flex', alignItems: 'center', gap: '9px', transition: 'background 0.3s' }}>
          <span aria-hidden="true" style={{ flex: 'none', width: '32px', height: '32px', borderRadius: '50%', background: v.c.tint, color: v.c.acc, display: 'grid', placeItems: 'center' }}><Icon of={ICON.resumen} size={18} /></span>
          <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1px' }}>
            <span style={{ fontSize: '12px', lineHeight: 1.2, fontWeight: 500, whiteSpace: 'nowrap', color: v.c.sub }}>El mapa muestra</span>
            <span style={{ fontSize: '14px', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.bar.metric.text}</span>
          </span>
          <Chevron style={{ flex: 'none', opacity: v.bar.metric.op, transform: v.bar.metric.mv, transition: 'opacity 0.25s, transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)' }} color={v.c.acc} />
        </button>
      </div>
      <div style={{ position: 'absolute', left: '50%', top: v.ph ? '122px' : '74px', zIndex: 29, borderRadius: '20px', background: v.glass, backdropFilter: v.blurT, WebkitBackdropFilter: v.blurT, boxShadow: v.c.soft2, transform: 'translateX(-50%)', opacity: v.chip.o, visibility: v.chip.vis, transition: 'opacity 0.35s, visibility 0.35s' }}>
        <button type="button" onClick={v.dropMin} aria-label="Quitar el sueldo mínimo" style={{ minHeight: '40px', padding: '0 10px 0 16px', border: 0, borderRadius: '20px', background: 'transparent', color: v.c.ink, font: 'inherit', fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {v.minChip}
          <Icon of={ICON.x} size={18} />
        </button>
      </div>
    </>
  );
}
