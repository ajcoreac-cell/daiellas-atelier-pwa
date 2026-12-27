import { Inter, Cormorant_Garamond } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-serif',
});

export const metadata = {
  title: 'DAIELLAS | Atelier & Boutique',
  description: 'Piezas atemporales, confección a medida y accesorios seleccionados.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="font-sans bg-[#FAF8F5] text-[#1C1917] antialiased">
        {children}
      </body>
    </html>
  );
}
