'use client';

import { usePathname } from 'next/navigation';
import { Header } from './Header';
import { Footer } from './Footer';
import CookieConsent from '@/components/CookieConsent';
import ZenAiAssistant from '@/components/ai/ZenAiAssistant';
import FloatingPromoVideo from '@/components/promo/FloatingPromoVideo';
import MaintenanceGate from '@/components/MaintenanceGate';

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
        <main className="flex-1"><MaintenanceGate>{children}</MaintenanceGate></main>
        <Footer />
      </div>
      <CookieConsent />
      <ZenAiAssistant />
      {/* DB-driven floating promotional video (spec V2 §7) — hidden on checkout to avoid obstructing payment controls */}
      {!pathname?.startsWith('/checkout') && <FloatingPromoVideo page={pathname || ''} />}
    </>
  );
}
