import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google';
import { AppStateProvider } from '@/context/AppStateContext';
import './globals.css';

// Two variable font files total (down from four families) — faster first paint on rural 3G/4G.
const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  display: 'swap',
});

const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://farmacias-kohl.vercel.app'
  ),
  title: 'Farmacias Las Flores (❀) — Occidente de El Salvador · Red Regional',
  description:
    'Red regional de farmacias, clínicas y encargos especiales para Salcoatitán, Ruta de las Flores, Sonsonate Norte, Acajutla, Ahuachapán y Santa Ana.',
  openGraph: {
    title: 'Farmacias Las Flores — Red de Farmacias y Salud en Occidente de El Salvador',
    description:
      'Inventario por foto en celular, guía de síntomas 24/7, encargos especiales sin riesgo de capital y mapa de salud pública para médicos y clínicas.',
    type: 'website',
    images: [{ url: '/images/shelf-supplements.jpg', width: 1152, height: 864 }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FCFAF6',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full w-full max-w-[100vw] overflow-x-clip flex flex-col">
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}
