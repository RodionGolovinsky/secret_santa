import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Snow } from '@/components/Snow';

export const metadata: Metadata = {
  title: 'Тайный Санта — Christmas in Colors',
  description: 'Эстетичная рождественская жеребьёвка для своих.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#0b1f17',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <style>{`:root{--font-display:'Cormorant Garamond';--font-sans:'Inter';}`}</style>
      </head>
      <body className="font-sans antialiased">
        <Snow />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
