import { Icon } from '../ui.jsx';

/** Barra de abajo: abre y cierra paneles. */
export function Dock({ v }) {
  return (
    <nav aria-label="Paneles" style={{ position: 'absolute', left: '50%', bottom: '14px', zIndex: 30, padding: '4px 6px', borderRadius: '28px', background: v.glass, backdropFilter: v.blurT, WebkitBackdropFilter: v.blurT, boxShadow: v.c.soft2, display: 'flex', alignItems: 'center', gap: '2px', transform: v.dockMove, opacity: v.appOp, visibility: v.appVis, transition: 'transform 0.6s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.4s, visibility 0.6s' }}>
      {v.dock.map((d, i) => (
        <button key={d.id ?? i} type="button" data-dock={d.id} data-menu={d.menu} onClick={d.pick} onPointerEnter={d.over} onPointerLeave={d.out} onFocus={d.over} onBlur={d.out} aria-label={d.label} aria-pressed={d.on} style={{ position: 'relative', width: '46px', height: '46px', padding: 0, border: 0, borderRadius: '23px', background: 'transparent', color: d.ink, font: 'inherit', cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: '50%', bottom: '60px', padding: '6px 13px', borderRadius: '15px', background: v.c.tipBg, color: v.c.tipInk, fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', pointerEvents: 'none', opacity: d.tip, transform: d.tipMv, transition: 'opacity 0.2s, transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)' }}>{d.label}</span>
          <span style={{ display: 'grid', transformOrigin: '50% 100%', transform: d.grow, transition: 'transform 0.35s cubic-bezier(0.32, 0.72, 0, 1), color 0.3s' }}><Icon of={d.icon} size={25} /></span>
          <span aria-hidden="true" style={{ position: 'absolute', bottom: '1px', left: '50%', width: '4px', height: '4px', marginLeft: '-2px', borderRadius: '50%', background: 'currentColor', opacity: d.dot, transition: 'opacity 0.3s' }} />
        </button>
      ))}
    </nav>
  );
}
