'use client';

import { usePathname } from 'next/navigation';
import { Header } from './Header';
import { Footer } from './Footer';
import CookieConsent from '@/components/CookieConsent';
import WhatsAppChatWidget from '@/components/WhatsAppChatWidget';
import FloatingPromoVideo from '@/components/promo/FloatingPromoVideo';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Check if current path is admin
  const isAdminRoute = pathname?.startsWith('/admin');

  // For admin routes, render children directly without store header/footer
  if (isAdminRoute) {
    return <>{children}</>;
  }

  // For store routes, render with header and footer
  return (
    <>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <CookieConsent />
      <WhatsAppChatWidget />
      {/* DB-driven floating promotional video (spec V2 §7) — hidden on checkout to avoid obstructing payment controls */}
      {!pathname?.startsWith('/checkout') && <FloatingPromoVideo page={pathname || ''} />}
    </>
  );
}
