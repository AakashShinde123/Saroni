'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { CartAnimationProvider } from '@/components/animations';
import { MediaProvider } from '@/components/media/MediaProvider';
import { DesignProvider } from '@/components/design/DesignProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60 * 1000, refetchOnWindowFocus: false } } }));
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <CartProvider>
            <MediaProvider>
              <DesignProvider>
                <CartAnimationProvider>{children}</CartAnimationProvider>
              </DesignProvider>
            </MediaProvider>
          </CartProvider>
        </AuthProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}
