'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Send, AlertCircle, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useCart } from '@/context/CartContext';
import { AIDisclaimer } from './AIDisclaimer';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  recommendations?: any[];
}

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSend: (message: string) => void;
  loading: boolean;
  error?: string | null;
}

/** Parse **bold** and _italic_ within a string into React nodes */
function renderContent(text: string) {
  // Split on **bold** and _italic_ markers
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('_') && part.endsWith('_')) {
      return <em key={i} className="font-serif italic">{part.slice(1, -1)}</em>;
    }
    return <span key={i}>{part}</span>;
  });
}

/** Three gold dots typing indicator */
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-5 py-3">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block w-2 h-2 rounded-full bg-gold"
          animate={{ scale: [1, 1.5, 1] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.18 }}
        />
      ))}
    </div>
  );
}

/** Inline mini product card inside chat */
function MiniProductCard({ product, onAdd }: { product: any; onAdd: () => void }) {
  return (
    <div className="flex items-center gap-3 bg-forest-muted/10 rounded-xl p-3 border border-border">
      {product.images?.[0]?.url && (
        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-ivory">
          <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <Link
          href={`/products/${product.slug}`}
          className="font-sans font-medium text-sm text-charcoal hover:text-forest transition-colors block truncate"
        >
          {product.name}
        </Link>
        <p className="font-sans text-xs text-stone mt-0.5">
          &#8377;{product.price?.toLocaleString('en-IN')}
        </p>
      </div>
      <button
        onClick={onAdd}
        className="p-2 rounded-lg bg-gold/10 hover:bg-gold/20 text-gold transition-colors flex-shrink-0"
        aria-label={`Add ${product.name} to cart`}
      >
        <ShoppingBag size={14} />
      </button>
    </div>
  );
}

export function ChatInterface({ messages, onSend, loading, error }: ChatInterfaceProps) {
  const reduce = useReducedMotion();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { addItem } = useCart();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = () => {
    const msg = input.trim();
    if (!msg || loading) return;
    onSend(msg);
    setInput('');
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-forest-muted/30 bg-white shadow-[0_12px_40px_rgba(63,81,64,0.08)]">
      {/* Message list */}
      <div className={`${messages.length === 0 ? 'h-[168px]' : 'h-[480px]'} flex-1 overflow-y-auto p-5 space-y-4`}>
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: reduce ? 0 : 0.25, ease: 'easeOut' }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'user' ? (
                /* User bubble — right-aligned, sage green */
                <div className="max-w-[78%] bg-forest-muted/20 text-charcoal rounded-2xl rounded-br-sm px-4 py-3">
                  <p className="font-sans text-sm leading-relaxed whitespace-pre-wrap">
                    {renderContent(msg.content)}
                  </p>
                </div>
              ) : (
                /* Vaidya card — left-aligned, white with warm border */
                <div className="max-w-[82%] bg-white border border-border rounded-2xl rounded-bl-sm px-4 py-3 shadow-soft">
                  <p className="font-sans text-sm leading-relaxed whitespace-pre-wrap text-charcoal">
                    {renderContent(msg.content)}
                  </p>

                  {/* Inline product recommendations */}
                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="font-sans text-xs font-medium text-stone uppercase tracking-wider">
                        Recommended for You
                      </p>
                      {msg.recommendations.map((product: any) => (
                        <MiniProductCard
                          key={product.id}
                          product={product}
                          onAdd={() => addItem({ ...product, image: product.images?.[0]?.url })}
                        />
                      ))}
                    </div>
                  )}

                  <AIDisclaimer />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-white border border-border rounded-2xl rounded-bl-sm shadow-soft">
              <TypingIndicator />
            </div>
          </motion.div>
        )}

        {/* Error state */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-destructive text-sm font-sans bg-destructive/5 border border-destructive/20 rounded-xl px-4 py-3"
          >
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div className="border-t border-forest-muted/20 bg-[linear-gradient(90deg,#FAF7F2,#F4F1EA)] px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Describe your health concern..."
            aria-label="Describe your health concern"
            disabled={loading}
            className={[
              'flex-1 bg-white border border-border rounded-xl px-4 py-2.5',
              'font-sans text-sm text-charcoal placeholder:text-muted',
              'focus:outline-none focus:border-forest transition-colors',
              'disabled:opacity-60 disabled:cursor-not-allowed',
            ].join(' ')}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className={[
              'w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center',
              'bg-[linear-gradient(135deg,#A16207,#7C4A00)] text-white shadow-md transition-all duration-200',
              'hover:bg-gold-dark active:scale-95',
              'disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none',
            ].join(' ')}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
