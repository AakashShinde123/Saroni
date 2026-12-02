'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface CartAnimationContextType {
  triggerPulse: () => void;
  isPulsing: boolean;
}

const CartAnimationContext = createContext<CartAnimationContextType>({
  triggerPulse: () => {},
  isPulsing: false,
});

export function useCartAnimation() {
  return useContext(CartAnimationContext);
}

export function CartAnimationProvider({ children }: { children: ReactNode }) {
  const [isPulsing, setIsPulsing] = useState(false);

  const triggerPulse = useCallback(() => {
    setIsPulsing(true);
    setTimeout(() => setIsPulsing(false), 600);
  }, []);

  return (
    <CartAnimationContext.Provider value={{ triggerPulse, isPulsing }}>
      {children}
    </CartAnimationContext.Provider>
  );
}

export function CartIconAnimated({ count, className }: { count: number; className?: string }) {
  const { isPulsing } = useCartAnimation();

  return (
    <div className={`relative ${className || ''}`}>
      <motion.div animate={isPulsing ? { scale: [1, 1.15, 1] } : {}} transition={{ duration: 0.3 }}>
      </motion.div>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute -top-2 -right-2 bg-gold text-white text-[10px] font-sans font-semibold min-w-[18px] h-[18px] rounded-full flex items-center justify-center"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
