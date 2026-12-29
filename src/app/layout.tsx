import type { Metadata, Viewport } from 'next';
import {
  Bricolage_Grotesque,
  Fraunces,
  Newsreader,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import { AppStateProvider } from '@/context/AppStateContext';
import './globals.css';

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
});

const newsreader = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
  weight: ['700', '800'],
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
    images: [{ url: '/images/hero-watercolor-ruta.jpg', width: 1200, height: 675 }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FAF6EE',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${newsreader.variable} ${jakarta.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full w-full max-w-[100vw] overflow-x-clip flex flex-col">
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}
