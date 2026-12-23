import { Fragment } from 'react';
import { Icon } from '../ui.jsx';

/** El único menú desplegable de la app; lo usan todos los filtros. */
export function Menu({ v }) {
  return (
    <div data-pop="1" role={v.pop.role} aria-label={v.pop.label} style={{ position: 'absolute', left: v.pop.x, top: v.pop.top, bottom: v.pop.bottom, zIndex: 60, boxSizing: 'border-box', width: v.pop.w, maxHeight: v.pop.h, overflowY: 'auto', overscrollBehavior: 'contain', scrollbarWidth: 'none', padding: '6px', borderRadius: '26px', background: v.pop.bg, backdropFilter: v.blurT, WebkitBackdropFilter: v.blurT, boxShadow: v.c.shadow, transformOrigin: v.pop.from, transform: v.pop.t, opacity: v.pop.o, visibility: v.pop.vis, transition: 'transform 0.32s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.18s, visibility 0.18s' }}>
      {v.pop.items.map((t, i) => (
        <Fragment key={t.id ?? i}>
        {t.head && (
          <div style={{ padding: '12px 12px 5px', fontSize: '13px', fontWeight: 500, color: v.c.sub }}>{t.head}</div>
        )}
        <button type="button" data-opt="1" role={t.role} aria-selected={t.on} tabIndex={-1} onClick={t.pick} onPointerEnter={t.over} onFocus={t.over} style={{ outline: 'none', width: '100%', minHeight: '44px', padding: '4px 12px 4px 7px', border: 0, borderRadius: '20px', background: t.bg, color: t.ink, font: 'inherit', fontSize: '15px', fontWeight: t.fw, textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}>
          {t.icon && (
            <span aria-hidden="true" style={{ flex: 'none', width: '32px', height: '32px', borderRadius: '50%', color: v.c.acc, display: 'grid', placeItems: 'center' }}><Icon of={t.icon} size={21} /></span>
          )}
          {t.flag && (
            <span aria-hidden="true" style={{ flex: 'none', width: '26px', height: '26px', margin: '0 3px', borderRadius: '50%', background: t.flag, boxShadow: '0 0 0 1px rgba(16,25,43,.14)' }} />
          )}
          <span style={{ flex: 1, minWidth: 0, paddingLeft: t.gap }}>{t.label}</span>
          <span style={{ flex: 'none', fontSize: '13px', fontWeight: 500, color: v.c.sub, fontVariantNumeric: 'tabular-nums' }}>{t.note}</span>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={v.c.acc} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', display: t.tick }}><path d="M5 12.5l4.5 4.500L19 7.5" /></svg>
        </button>
        </Fragment>
      ))}
    </div>
  );
}
