import Link from 'next/link';
import { doc } from '../../lib/db.js';
import styles from './datos.module.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'De dónde salen los datos | Wherely' };

const n = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** "2026-Q4" es un trimestre fiscal: el año fiscal empieza en octubre. */
const month = (quarter, end) => {
  const [y, q] = quarter.split('-Q').map(Number), m = ((q + 2) % 4) * 3 + (end ? 2 : 0);
  return `${MONTHS[m]} de ${q === 1 ? y - 1 : y}`;
};

export default function Datos() {
  const { built, quarters, totals: t } = JSON.parse(doc('meta'));
  const d = new Date(built);
  return (
    <main className={styles.page}>
      <Link href="/?ver=todo" className={styles.back}>Volver al mapa</Link>
      <h1>De dónde salen los datos</h1>
      <p>Wherely usa los archivos que publica el <a href="https://www.dol.gov/agencies/eta/foreign-labor/performance">Departamento de Trabajo de Estados Unidos</a>. Cubren de {month(quarters[0])} a {month(quarters.at(-1), true)}: {n(t.approved)} solicitudes aprobadas de {n(t.firms)} empresas. La base se armó el {d.getUTCDate()} de {MONTHS[d.getUTCMonth()]} de {d.getUTCFullYear()}.</p>

      <h2>Qué cuenta como solicitud</h2>
      <p><strong>Visas H-1B:</strong> {n(t.lca)} solicitudes laborales (LCA) aprobadas. También incluyen la H-1B1 de Chile y Singapur y la E-3 de Australia. Es el primer paso de la empresa, no la visa: después falta el sorteo o la petición ante inmigración. Una misma persona puede tener varias.</p>
      <p><strong>Green cards:</strong> {n(t.perm)} permisos laborales (PERM) aprobados. Es el primer paso de la residencia por trabajo y va a nombre de una persona concreta.</p>
      <p>No contamos las solicitudes negadas ni las que la empresa retiró.</p>

      <h2>El país de origen</h2>
      <p>El Departamento de Trabajo solo publica la ciudadanía en las green cards. Por eso las cifras «de Colombia» o «de México» salen únicamente de ahí. En las H-1B ese dato no existe.</p>
      <p>«Desde fuera de EE. UU.» significa que la persona no estaba en el país cuando la patrocinaron.</p>

      <h2>Los sueldos</h2>
      <p>Son los que la empresa declaró, llevados a un año. El sueldo típico es el de la mitad: tantas personas ganan más como ganan menos. Dejamos por fuera los que son claramente errores de escritura.</p>

      <h2>Lo que estos datos no dicen</h2>
      <ul>
        <li>No son ofertas de trabajo. Que una empresa haya patrocinado antes no garantiza que lo haga ahora.</li>
        <li>No incluyen otras visas, como la TN, la L-1, la O-1 o las H-2 de temporada.</li>
        <li>El lugar es el del puesto que declaró la empresa. El {String(Math.round((1 - t.withState) * 1000) / 10).replace('.', ',')} % no trae estado y solo cuenta en el total del país.</li>
        <li>Wherely no da asesoría legal.</li>
      </ul>

      <h2>Créditos</h2>
      <p>Datos: OFLC, Departamento de Trabajo de EE. UU., y Oficina del Censo, ambos de dominio público. Íconos: Solar, de 480 Design (<a href="https://creativecommons.org/licenses/by/4.0/deed.es">CC BY 4.0</a>). Banderas: circle-flags (MIT). Wherely no tiene relación con el gobierno de Estados Unidos.</p>
    </main>
  );
}
