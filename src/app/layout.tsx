import type { Metadata, Viewport } from 'next';
import {
  Bricolage_Grotesque,
  Fraunces,
  JetBrains_Mono,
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

const jetbrains = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://farmacias.vercel.app'
  ),
  title: 'Farmacias Las Flores (❀) — Salcoatitán · Red Ruta de las Flores',
  description:
    'Inventario fotográfico con IA, guía de síntomas 24/7, catálogo PDF para WhatsApp y entrega en moto ($1 hasta 5 km / $2 zona extendida) entre Salcoatitán, Santa Catarina Masahuat, Juayúa y Nahuizalco.',
  openGraph: {
    title: 'Farmacias Las Flores — Red Rural de Farmacias · Ruta de las Flores',
    description:
      'Medicinas, suplementos difíciles de encontrar y foto-IMS móvil para farmacias locales en Salcoatitán y Ruta de las Flores, El Salvador.',
    type: 'website',
    images: [{ url: '/images/hero-watercolor-ruta.jpg', width: 1200, height: 675 }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#E8E2D5',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${newsreader.variable} ${jakarta.variable} ${bricolage.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full w-full max-w-[100vw] overflow-x-clip flex flex-col">
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}
