'use client';

/**
 * ZEN AI — Saroni's AI wellness assistant.
 * Visual identity: the Saroni 3D robot (transparent artwork, never inside a
 * white square, never a generic WhatsApp icon). Chat UI: navy/violet premium
 * panel with cream content area per the final design direction.
 *
 * Preserved behaviour: same /api/v1/ai/chat contract, human-support handoff
 * (WhatsApp escape kept as an explicit support link, not as the identity),
 * quick replies, product/order routing.
 */

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Icon } from '@/components/ui/Icon';

type Message = { id: string; role: 'user' | 'assistant'; content: string; timestamp: Date };

const GREETING =
  "Hello! I'm Saroni's wellness companion. How can I help you today?";

const QUICK_REPLIES = [
  { id: 'products', label: 'Find products' },
  { id: 'ingredients', label: 'Explain an ingredient' },
  { id: 'orders', label: 'Track my order' },
  { id: 'human', label: 'Talk to a human' },
];

const ROBOT_SRC = '/ai/saroni-ai-companion.png';

export function ZenAiAssistant() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [showTeaser, setShowTeaser] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'greeting', role: 'assistant', content: GREETING, timestamp: new Date() },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [supportLink, setSupportLink] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const firstOpen = useRef(true);

  // Gentle teaser after a delay (skipped once opened); respects reduced motion
  // by simply fading text in — no pulsing.
  useEffect(() => {
    const seen = window.sessionStorage.getItem('zen-ai-teaser');
    if (seen) return;
    const t = setTimeout(() => setShowTeaser(true), 4000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setShowTeaser(false);
      window.sessionStorage.setItem('zen-ai-teaser', '1');
      if (firstOpen.current) firstOpen.current = false;
    }
  }, [isOpen]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading, isOpen]);

  const addBotMessage = (content: string) => {
    setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content, timestamp: new Date() }]);
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setMessages((prev) => [...prev, { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() }]);
    setInput('');
    setLoading(true);
    try {
      const response = await fetch('/api/v1/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, context: 'zen_ai_widget' }),
      });
      const data = await response.json().catch(() => null);
      if (data?.success && data.message) {
        addBotMessage(data.message);
      } else if (response.status === 503) {
        addBotMessage('The wellness advisor is offline for a moment. Please try again shortly, or browse the collection in the meantime.');
      } else {
        addBotMessage("I couldn't process that just now. Please try again, or visit the Zen AI Consultant page for a full consultation.");
      }
    } catch {
      addBotMessage('I seem to be offline. Please try again in a moment — or reach our human team via the support link below.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickReply = (id: string, label: string) => {
    if (id === 'human') {
      setSupportLink(`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919876543210'}`);
      addBotMessage('Of course — connecting you with our human wellness team. You can also continue here, I am happy to help.');
      return;
    }
    if (id === 'products') {
      setIsOpen(false);
      router.push('/products');
      return;
    }
    if (id === 'orders') {
      setIsOpen(false);
      router.push('/track-order');
      return;
    }
    sendMessage(label);
  };

  return (
    <>
      {/* ── Launcher: the actual robot character, transparent, floating ── */}
      {!isOpen && (
        <div className="fixed bottom-5 right-4 z-[70] md:bottom-6 md:right-6">
          {showTeaser && (
            <button
              onClick={() => setIsOpen(true)}
              className="absolute bottom-[calc(100%+10px)] right-0 max-w-[220px] rounded-2xl rounded-br-sm border border-violet/20 bg-white px-4 py-2.5 text-left text-[0.8rem] font-medium text-navy shadow-violet-glow"
            >
              Hi! I&apos;m <span className="font-semibold">Zen AI</span> — ask me anything wellness.
            </button>
          )}
          <button
            onClick={() => setIsOpen(true)}
            aria-label="Open Zen AI wellness assistant"
            className="group relative block focus:outline-none"
          >
            {/* violet aura (no box, no white square) */}
            <span aria-hidden className="absolute inset-0 -m-2 rounded-full bg-violet/25 blur-xl transition group-hover:bg-violet/40 motion-reduce:hidden" />
            <Image
              src={ROBOT_SRC}
              alt="Zen AI — Saroni wellness assistant robot"
              width={72}
              height={89}
              priority
              className="relative h-14 w-auto drop-shadow-[0_10px_20px_rgba(23,43,73,0.35)] transition duration-300 group-hover:scale-105 motion-safe:animate-zen-float md:h-16"
            />
          </button>
        </div>
      )}

      {/* ── Chat panel ── */}
      {isOpen && (
        <div className="fixed inset-x-3 bottom-3 z-[80] flex max-h-[76dvh] flex-col overflow-hidden rounded-[1.6rem] border border-navy/40 bg-ivory shadow-[0_32px_80px_-20px_rgba(15,29,51,0.6)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[600px] sm:max-h-[calc(100dvh-3rem)] sm:w-[380px]">
          {/* header — navy with robot identity */}
          <div className="relative flex items-center gap-3 bg-navy px-4 py-3 text-ivory">
            <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-violet/40 via-transparent to-transparent" />
            <Image src={ROBOT_SRC} alt="" width={40} height={49} className="relative h-10 w-auto drop-shadow-[0_4px_10px_rgba(220,211,238,0.35)]" />
            <div className="relative min-w-0 flex-1">
              <p className="flex items-center gap-1.5 font-serif text-[1.05rem] leading-tight">
                Zen AI
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300" aria-label="Online" />
              </p>
              <p className="truncate text-[0.7rem] text-lavender/90">Saroni Wellness Companion</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="relative grid h-9 w-9 place-items-center rounded-full text-ivory/80 transition hover:bg-white/15 hover:text-ivory"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          {/* messages — cream content area */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#F7F3E9] px-4 py-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[0.86rem] leading-relaxed shadow-sm ${
                    m.role === 'user'
                      ? 'rounded-br-md bg-violet text-white'
                      : 'rounded-bl-md border border-lavender/70 bg-white text-charcoal'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-lavender/70 bg-white px-4 py-3">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet/70" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
              </div>
            )}
            {supportLink && (
              <a
                href={supportLink}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-2xl border border-sage bg-white px-4 py-3 text-center text-[0.82rem] font-medium text-forest transition hover:bg-lilac"
              >
                Continue to human support <Icon name="arrow" size={14} className="inline" />
              </a>
            )}
          </div>

          {/* quick replies */}
          <div className="flex gap-2 overflow-x-auto border-t border-lavender/60 bg-[#F7F3E9] px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK_REPLIES.map((r) => (
              <button
                key={r.id}
                onClick={() => handleQuickReply(r.id, r.label)}
                disabled={loading}
                className="whitespace-nowrap rounded-full border border-violet/30 bg-white px-3 py-1.5 text-[0.72rem] font-medium text-violet-dark transition hover:bg-lavender/60 disabled:opacity-50"
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* input */}
          <form
            onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
            className="flex items-center gap-2 border-t border-lavender/60 bg-white px-3 py-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, ingredients, orders…"
              aria-label="Message Zen AI"
              className="min-w-0 flex-1 bg-transparent text-[0.86rem] outline-none placeholder:text-charcoal/40"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy text-ivory transition hover:bg-violet disabled:opacity-40"
            >
              <Icon name="arrow" size={16} />
            </button>
          </form>
          <p className="bg-white px-3 pb-2 text-center text-[0.62rem] text-charcoal/45">
            Zen AI offers wellness guidance — not medical diagnoses. Consult a professional for medical concerns.
          </p>
        </div>
      )}
    </>
  );
}

/* Back-compat alias: ClientLayout previously mounted WhatsAppChatWidget. */
export default ZenAiAssistant;
