'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Search, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  price: number;
  image?: string;
}

const concernLinks = [
  { label: 'Skin', href: '/categories/skin' },
  { label: 'Hair', href: '/categories/hair' },
  { label: 'Digestion', href: '/categories/digestion' },
  { label: 'Immunity', href: '/categories/immunity' },
  { label: 'Sleep', href: '/categories/sleep' },
  { label: 'Stress', href: '/categories/stress' },
];

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  // Load recent searches from localStorage
  useEffect(() => {
    if (isOpen) {
      try {
        const stored = localStorage.getItem('recentSearches');
        if (stored) setRecentSearches(JSON.parse(stored));
      } catch {
        // ignore
      }
      // Focus input after animation
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
      setResults([]);
      setHasSearched(false);
    }
  }, [isOpen]);

  const saveRecentSearch = useCallback((term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const updated = [trimmed, ...prev.filter((s) => s !== trimmed)].slice(0, 5);
      try { localStorage.setItem('recentSearches', JSON.stringify(updated)); } catch { /* ignore */ }
      return updated;
    });
  }, []);

  const searchProducts = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    try {
      const res = await fetch(`/api/v1/products?search=${encodeURIComponent(searchQuery)}&limit=6`);
      if (res.ok) {
        const data = await res.json();
        const products = data.data?.products || data.products || data.data || [];
        setResults(
          products.map((p: any) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            price: p.price,
            image: p.images?.[0]?.url || p.image,
          }))
        );
      } else {
        setResults([]);
      }
    } catch {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleInputChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchProducts(value), 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      saveRecentSearch(query);
      searchProducts(query);
    }
  };

  const handleResultClick = () => {
    if (query.trim()) saveRecentSearch(query);
    onClose();
  };

  const handleRecentClick = (term: string) => {
    setQuery(term);
    searchProducts(term);
  };

  // Close on Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-charcoal/30 z-[45]"
            onClick={onClose}
          />

          {/* Overlay panel below header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed left-0 right-0 top-14 sm:top-16 bg-white z-[50] border-b border-border shadow-soft"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
              {/* Search input */}
              <form onSubmit={handleSubmit} className="relative">
                <Search size={22} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder="Search products, concerns, remedies..."
                  className="w-full pl-12 pr-12 py-3.5 font-sans text-lg text-charcoal placeholder:text-muted bg-ivory border border-border rounded-lg outline-none focus:border-gold focus:ring-1 focus:ring-gold/30 transition-all"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => { setQuery(''); setResults([]); setHasSearched(false); inputRef.current?.focus(); }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal transition-colors"
                  >
                    <X size={20} />
                  </button>
                )}
              </form>

              {/* Results area */}
              <div className="mt-4 max-h-[60vh] overflow-y-auto">
                {/* Loading state */}
                {isLoading && (
                  <div className="flex items-center gap-3 py-8 justify-center">
                    <div className="w-5 h-5 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
                    <span className="font-sans text-sm text-muted">Searching...</span>
                  </div>
                )}

                {/* Results */}
                {!isLoading && results.length > 0 && (
                  <div className="space-y-1">
                    {results.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        onClick={handleResultClick}
                        className="flex items-center gap-4 px-3 py-3 rounded-lg hover:bg-ivory transition-colors group"
                      >
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-md bg-ivory"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-md bg-ivory flex items-center justify-center">
                            <Search size={16} className="text-muted" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-sans text-sm font-medium text-charcoal truncate group-hover:text-forest transition-colors">
                            {product.name}
                          </p>
                          <p className="font-sans text-sm text-gold font-medium">
                            ₹{product.price?.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <ArrowRight size={16} className="text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    ))}
                  </div>
                )}

                {/* Zero results */}
                {!isLoading && hasSearched && results.length === 0 && query.trim() && (
                  <div className="py-8 text-center">
                    <p className="font-sans text-sm text-stone">
                      No results for "<span className="font-medium text-charcoal">{query}</span>"
                    </p>
                    <p className="font-sans text-xs text-muted mt-1 mb-4">Browse by concern instead:</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {concernLinks.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={onClose}
                          className="px-3 py-1.5 text-xs font-sans font-medium text-forest bg-ivory border border-border rounded-full hover:border-gold hover:text-gold transition-colors"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent searches (when no query) */}
                {!query && !hasSearched && recentSearches.length > 0 && (
                  <div>
                    <p className="font-sans text-xs font-medium text-muted uppercase tracking-wider mb-2 px-1">
                      Recent Searches
                    </p>
                    <div className="space-y-0.5">
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          onClick={() => handleRecentClick(term)}
                          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-sans text-stone hover:text-charcoal hover:bg-ivory rounded-lg transition-colors text-left"
                        >
                          <Search size={14} className="text-muted shrink-0" />
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty state - no query, no recent */}
                {!query && !hasSearched && recentSearches.length === 0 && (
                  <div className="py-6 text-center">
                    <p className="font-sans text-sm text-muted">
                      Start typing to search products and remedies
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
