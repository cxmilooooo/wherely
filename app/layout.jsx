import { Onest } from 'next/font/google';
import './globals.css';

const onest = Onest({ subsets: ['latin'], variable: '--font-onest', display: 'swap' });

export const metadata = {
  title: 'Wherely: quién patrocina tu visa de trabajo en EE. UU.',
  description: 'Mira en un mapa qué empresas de Estados Unidos patrocinan visas H-1B y green cards en tu profesión, dónde están y cuánto pagan. Con datos oficiales del Departamento de Trabajo.',
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#F4F6FB' };

export default function Layout({ children }) {
  return (
    <html lang="es" className={onest.variable}>
      <body>{children}</body>
    </html>
  );
}
