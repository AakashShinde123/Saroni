'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { VaidyaBanner, ConcernGrid, ChatInterface } from '@/components/ai';
import type { ChatMessage, Concern } from '@/components/ai';

const CONCERN_PROMPTS: Record<Concern, string> = {
  Skin: 'I have skin concerns such as acne, dryness, or uneven tone. Can you suggest Ayurvedic remedies and routines?',
  Hair: 'I am experiencing hair fall, dryness, or scalp issues. What does Ayurveda recommend?',
  Digestion: 'I have digestive concerns like bloating, acidity, or irregular digestion. What Ayurvedic approach helps?',
  Immunity: 'I want to boost my immunity naturally. What Ayurvedic herbs and practices would you recommend?',
  Stress: 'I am dealing with stress, anxiety, and poor sleep. What Ayurvedic practices can help me restore balance?',
  'General Wellness': 'I want to understand my dosha and build an Ayurvedic daily routine for overall wellness.',
};

export default function AIConsultantPage() {
  const reduce = useReducedMotion();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [chatStarted, setChatStarted] = useState(false);

  const sendMessage = async (text: string) => {
    if (!text || loading) return;
    setError(null);

    const userMsg: ChatMessage = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setChatStarted(true);

    try {
      const res = await fetch('/api/v1/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversationId: conversationId || undefined,
        }),
      });

      if (res.status === 504) {
        setError('Vaidya is taking longer than expected. Please try again.');
        return;
      }
      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();
      if (data.success) {
        setConversationId(data.conversationId);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.message,
            recommendations: data.recommendations,
          },
        ]);
      } else {
        throw new Error('Chat request failed');
      }
    } catch {
      setError('I apologise — I encountered an issue. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const handleConcernSelect = (concern: Concern) => {
    const prompt = CONCERN_PROMPTS[concern] || `I have concerns related to ${concern}. Please guide me with Ayurvedic wisdom.`;
    sendMessage(prompt);
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#FAF7F2_0%,#F7F5EF_100%)]">
      <VaidyaBanner
        title="What brings you here today?"
        subtitle="Share your concern and receive personalised Ayurvedic guidance from Vaidya, your AI wellness companion."
      />

      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-6 md:py-10 lg:px-8">
        <AnimatePresence mode="wait">
        {!chatStarted ? (
          <motion.div
            key="concerns"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.99 }}
            transition={{ duration: reduce ? 0 : 0.32, ease: 'easeOut' }}
            className="rounded-3xl border border-border/70 bg-white p-5 shadow-[0_20px_60px_rgba(63,81,64,0.08)] sm:p-7 md:p-8"
          >
            {/* Concern tiles */}
            <div>
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
                    Choose a starting point
                  </p>
                  <h2 className="mt-1.5 font-serif text-2xl font-semibold text-charcoal sm:text-3xl">
                    Select your concern
                  </h2>
                </div>
              </div>
              <ConcernGrid onSelect={handleConcernSelect} />
            </div>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4" aria-hidden="true">
              <div className="h-px flex-1 bg-border" />
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                or describe it yourself
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Free-text entry */}
            <div>
              <label className="mb-3 block font-sans text-sm font-semibold text-charcoal">
                What would you like help with?
              </label>
              <ChatInterface
                messages={[]}
                loading={loading}
                onSend={sendMessage}
                error={error}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="chat"
            initial={reduce ? false : { opacity: 0, y: 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }}
          >
            <ChatInterface
              messages={messages}
              loading={loading}
              onSend={sendMessage}
              error={error}
            />
          </motion.div>
        )}
        </AnimatePresence>
      </main>
    </div>
  );
}
