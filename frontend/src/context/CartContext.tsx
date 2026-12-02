'use client';
import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

interface CartItem {
  id: string;
  slug?: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
  image?: string;
}

interface AddToCartItem {
  id: string;
  slug?: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  quantity?: number;
  image?: string;
  images?: { url: string }[];
}

interface CartContextType {
  items: CartItem[];
  isLoading: boolean;
  itemCount: number;
  subtotal: number;
  addItem: (product: AddToCartItem, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const CART_KEY = 'saroni_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(CART_KEY);
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse cart:', e);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    }
  }, [items, isLoading]);

  const addItem = useCallback((product: AddToCartItem, quantity = 1) => {
    const productQuantity = product.quantity || quantity;
    const productImage = product.image || product.images?.[0]?.url;

    setItems(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i =>
          i.id === product.id
            ? { ...i, quantity: i.quantity + productQuantity }
            : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          quantity: productQuantity,
          image: productImage,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((id: string) => setItems(prev => prev.filter(i => i.id !== id)), []);
  const updateQuantity = useCallback((id: string, quantity: number) => quantity <= 0 ? removeItem(id) : setItems(prev => prev.map(i => i.id === id ? { ...i, quantity } : i)), [removeItem]);
  const clearCart = useCallback(() => { setItems([]); localStorage.removeItem(CART_KEY); }, []);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return <CartContext.Provider value={{ items, isLoading, itemCount, subtotal, addItem, removeItem, updateQuantity, clearCart }}>{children}</CartContext.Provider>;
}

export function useCart() { const ctx = useContext(CartContext); if (!ctx) throw new Error('useCart must be within CartProvider'); return ctx; }
