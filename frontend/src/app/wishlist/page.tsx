'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Trash2, ShoppingCart, Loader2, Package, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { wishlistApi } from '@/lib/api';
import { AccountSidebar } from '@/components/account/AccountSidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface WishlistProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  shortDescription?: string;
  stock: number;
  images: { url: string; alt?: string }[];
  category?: { name: string; slug: string };
}

interface WishlistItem {
  id: string;
  productId: string;
  createdAt: string;
  product: WishlistProduct;
}

export default function WishlistPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { addItem } = useCart();

  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/auth/login?redirect=/wishlist');
      } else {
        fetchWishlist();
      }
    }
  }, [isAuthenticated, authLoading, router]);

  const fetchWishlist = async () => {
    try {
      const res = await wishlistApi.getAll();
      if (res.data.success) setItems(res.data.items);
    } catch (err) {
      console.error('Fetch wishlist error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId: string) => {
    setRemoving(productId);
    try {
      await wishlistApi.remove(productId);
      setItems(items.filter((item) => item.productId !== productId));
    } catch (err) {
      console.error('Remove from wishlist error:', err);
    } finally {
      setRemoving(null);
    }
  };

  const handleAddToCart = async (item: WishlistItem) => {
    setAddingToCart(item.productId);
    try {
      addItem({
        id: item.product.id,
        slug: item.product.slug,
        name: item.product.name,
        price: item.product.price,
        image: item.product.images[0]?.url,
        quantity: 1,
      });
    } catch (err) {
      console.error('Add to cart error:', err);
    } finally {
      setAddingToCart(null);
    }
  };

  const handleMoveAllToCart = async () => {
    for (const item of items) {
      if (item.product.stock > 0) {
        addItem({
          id: item.product.id,
          slug: item.product.slug,
          name: item.product.name,
          price: item.product.price,
          image: item.product.images[0]?.url,
          quantity: 1,
        });
      }
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-gold border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-ivory py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-8 items-start">
          <AccountSidebar />

          <main className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="font-serif text-2xl text-charcoal font-semibold">My Wishlist</h1>
                <p className="text-stone text-sm mt-1">
                  {items.length} item{items.length !== 1 ? 's' : ''} saved
                </p>
              </div>
              {items.length > 0 && (
                <Button onClick={handleMoveAllToCart} size="sm">
                  <ShoppingCart size={15} />
                  Add All to Bag
                </Button>
              )}
            </div>

            {items.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-5">
                  <Heart size={36} className="text-gold" />
                </div>
                <h2 className="font-serif text-lg font-semibold text-charcoal mb-2">Your wishlist is empty</h2>
                <p className="text-stone text-sm mb-6">Save products you love to buy later</p>
                <Link href="/products">
                  <Button>
                    Explore Products
                    <ArrowRight size={15} />
                  </Button>
                </Link>
              </Card>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <Card key={item.id} className="p-5">
                    <div className="flex gap-4">
                      {/* Product Image */}
                      <Link href={`/products/${item.product.slug}`} className="shrink-0">
                        <div className="w-24 h-24 bg-ivory rounded-lg overflow-hidden">
                          {item.product.images[0] ? (
                            <img
                              src={item.product.images[0].url}
                              alt={item.product.images[0].alt || item.product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package size={24} className="text-muted" />
                            </div>
                          )}
                        </div>
                      </Link>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                          <div className="min-w-0">
                            {item.product.category && (
                              <Link
                                href={`/categories/${item.product.category.slug}`}
                                className="text-xs text-gold-dark hover:underline font-sans"
                              >
                                {item.product.category.name}
                              </Link>
                            )}
                            <Link href={`/products/${item.product.slug}`} className="block mt-0.5">
                              <h3 className="font-sans font-semibold text-charcoal hover:text-forest transition-colors line-clamp-2">
                                {item.product.name}
                              </h3>
                            </Link>
                            {item.product.shortDescription && (
                              <p className="text-xs text-stone mt-1 line-clamp-2 hidden sm:block">
                                {item.product.shortDescription}
                              </p>
                            )}
                          </div>
                          {/* Price */}
                          <div className="text-right shrink-0">
                            <p className="font-sans font-semibold text-charcoal">
                              ₹{Number(item.product.price).toLocaleString('en-IN')}
                            </p>
                            {item.product.compareAtPrice && item.product.compareAtPrice > item.product.price && (
                              <p className="text-xs text-stone line-through">
                                ₹{Number(item.product.compareAtPrice).toLocaleString('en-IN')}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Stock + Actions */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-3">
                          <Badge variant={item.product.stock > 0 ? 'forest' : 'destructive'}>
                            {item.product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                          </Badge>

                          <div className="flex gap-2 sm:ml-auto">
                            <Button
                              size="sm"
                              onClick={() => handleAddToCart(item)}
                              disabled={item.product.stock === 0 || addingToCart === item.productId}
                              loading={addingToCart === item.productId}
                            >
                              <ShoppingCart size={14} />
                              Move to Bag
                            </Button>
                            <button
                              onClick={() => handleRemove(item.productId)}
                              disabled={removing === item.productId}
                              className="p-2 text-muted hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                              title="Remove"
                            >
                              {removing === item.productId
                                ? <Loader2 size={16} className="animate-spin" />
                                : <Trash2 size={16} />
                              }
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}

                <div className="text-center pt-4">
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-1.5 text-sm font-sans font-medium text-gold-dark hover:text-gold transition-colors"
                  >
                    Continue Shopping
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
