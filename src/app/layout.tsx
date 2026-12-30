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
  title: 'Farmacias Las Flores — Western El Salvador Regional Pharmacy Network',
  description:
    'Regional pharmacy network, mobile photo inventory, 24/7 symptom guidance, and specialty order relay for Salcoatitán, Ruta de las Flores, Sonsonate, Acajutla, Ahuachapán, and Santa Ana.',
  openGraph: {
    title: 'Farmacias Las Flores — Western El Salvador Regional Pharmacy Network',
    description:
      'Live regional medicine stock, mobile shelf photo inventory, 24/7 symptom guidance, and same-day local delivery across Western El Salvador.',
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
