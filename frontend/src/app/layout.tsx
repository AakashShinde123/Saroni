import type { Metadata } from 'next';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/inter';
import './globals.css';
import { Providers } from './providers';
import ClientLayout from '@/components/layout/ClientLayout';
import { OrganicDefs } from '@/components/organic';
import { MotionEngine } from '@/components/MotionEngine';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.saroni.life'),
  title: 'Saroni - Premium Ayurvedic Care',
  description: 'Discover authentic Ayurvedic healthcare products by Saroni. Ancient wisdom meets modern science. HIPAA & GDPR compliant.',
  keywords: 'ayurveda, ayurvedic, healthcare, natural, herbal, supplements, skin care, saroni',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/saroni-wellness-icon.png',
  },
  openGraph: {
    title: 'Saroni - Premium Ayurvedic Care',
    description: 'Discover authentic Ayurvedic healthcare products by Saroni. Ancient wisdom meets modern science.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Saroni Wellness Logo' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Saroni - Premium Ayurvedic Care',
    description: 'Discover authentic Ayurvedic healthcare products by Saroni.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <OrganicDefs />
        <Providers>
          <ClientLayout>{children}</ClientLayout>
        </Providers>
        <MotionEngine />
      </body>
    </html>
  );
}
