'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await sendPasswordReset(email);
      setSuccess(true);
    } catch (err: any) {
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email address');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address');
      } else {
        setError(err.message || 'Failed to send reset email');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center px-6 py-16">
      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/">
            <img src="/saroni-wellness-logo.png" alt="Saroni" className="h-10 w-auto mx-auto" />
          </Link>
        </div>

        {success ? (
          /* Success State */
          <div className="bg-white rounded-2xl border border-border shadow-soft p-10 text-center">
            {/* Animated checkmark circle */}
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="w-20 h-20 rounded-full bg-gold/10 border-2 border-gold/30 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center">
                  <Check size={20} className="text-gold" strokeWidth={2.5} />
                </div>
              </div>
              {/* Pulse ring */}
              <div className="absolute inset-0 rounded-full border-2 border-gold/20 animate-ping opacity-40" />
            </div>

            <h1 className="font-serif text-[28px] font-semibold text-charcoal mb-2">
              Check Your Email
            </h1>
            <p className="text-stone text-sm font-sans mb-1">
              We&apos;ve sent a password reset link to
            </p>
            <p className="font-sans font-semibold text-charcoal text-sm mb-5">{email}</p>
            <p className="text-xs font-sans text-muted mb-8 leading-relaxed">
              Didn&apos;t receive the email? Check your spam folder or try again with a different address.
            </p>

            <div className="space-y-3">
              <Button
                onClick={() => { setSuccess(false); setEmail(''); }}
                className="w-full"
              >
                Try Another Email
              </Button>
              <Link
                href="/auth/login"
                className="block w-full py-2.5 text-center font-sans text-sm text-stone hover:text-charcoal transition-colors"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        ) : (
          /* Form State */
          <div className="bg-white rounded-2xl border border-border shadow-soft p-10">
            <h1 className="font-serif text-[36px] font-semibold text-charcoal leading-tight mb-1">
              Reset Password
            </h1>
            <p className="text-stone text-sm font-sans mb-8">
              Enter your email and we&apos;ll send you a reset link
            </p>

            {error && (
              <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-sm text-destructive font-sans">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted z-10 pointer-events-none" style={{ top: '42px' }} />
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={loading}
                  className="pl-11"
                />
              </div>

              <Button
                type="submit"
                disabled={loading || !email}
                loading={loading}
                className="w-full"
              >
                Send Reset Link
              </Button>
            </form>

            {/* Back link */}
            <div className="mt-6 text-center">
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-1.5 text-sm font-sans text-stone hover:text-charcoal transition-colors"
              >
                <ArrowLeft size={14} />
                Back to Sign In
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
