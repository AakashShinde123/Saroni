'use client';

/**
 * MAINTENANCE GATE — storefront enforcement for Admin → Settings → Maintenance.
 *
 * While "Enable Maintenance Mode" is on, every STORE route renders a branded
 * maintenance screen instead of the shop. /admin/* is never gated, so the
 * admin can always reach the toggle to switch it off.
 *
 * Data: GET /api/v1/design/config/maintenance (public, fails closed).
 * Refreshed on navigation and every 45 s — flipping the toggle takes effect
 * within a minute, no deploy needed.
 */
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Leaf, Clock } from 'lucide-react';

interface MaintenanceState {
  enabled: boolean;
  message: string;
}

export default function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [maintenance, setMaintenance] = useState<MaintenanceState>({ enabled: false, message: '' });

  const isAdmin = pathname?.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) return;
    let alive = true;
    const check = async () => {
      try {
        const res = await fetch('/api/v1/design/config/maintenance', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (alive && data?.maintenance) {
          setMaintenance({ enabled: Boolean(data.maintenance.enabled), message: data.maintenance.message || '' });
        }
      } catch {
        // Check failed (API down, offline dev) → storefront stays OPEN (fail closed for the gate).
      }
    };
    check();
    const timer = setInterval(check, 45000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [isAdmin, pathname]);

  if (!maintenance.enabled || isAdmin) return <>{children}</>;

  return (
    <div className="min-h-screen bg-forest text-ivory flex flex-col items-center justify-center px-6 text-center relative overflow-hidden">
      {/* organic backdrop shapes */}
      <div aria-hidden className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-botanical/40 blur-3xl" />
      <div aria-hidden className="absolute -bottom-32 -right-16 w-[28rem] h-[28rem] rounded-full bg-champagne/20 blur-3xl" />

      <div className="relative z-10 max-w-xl flex flex-col items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-champagne/15 border border-champagne/30 grid place-items-center">
          <Leaf className="w-9 h-9 text-champagne" />
        </div>

        <p className="font-sans text-xs uppercase tracking-[0.3em] text-champagne/90">Saroni Wellness</p>
        <h1 className="font-serif text-display text-4xl sm:text-5xl leading-tight">
          We&rsquo;re tending the garden
        </h1>
        <p className="font-sans text-ivory/80 text-base sm:text-lg leading-relaxed">
          {maintenance.message || 'We are currently undergoing scheduled maintenance. Please check back soon.'}
        </p>

        <div className="flex items-center gap-2 font-sans text-sm text-ivory/60">
          <Clock className="w-4 h-4" />
          <span>We&rsquo;ll be back shortly — thank you for your patience.</span>
        </div>
      </div>
    </div>
  );
}
