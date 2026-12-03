'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Loader2, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setIsLoading(true);

    try {
      const res = await fetch('/api/v1/admin/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || data.message || 'Failed to send reset link. Please try again.');
        return;
      }

      setSuccess(true);
      setEmail('');
    } catch (err) {
      setError('An error occurred. Please try again later.');
      console.error('Forgot password error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <img src="/saroni-wellness-icon.png" alt="Saroni" className="w-10 h-10" />
            <h1 className="font-serif text-3xl font-bold text-charcoal">Saroni</h1>
          </div>
          <h2 className="font-serif text-2xl font-bold text-charcoal mb-2">Reset Password</h2>
          <p className="font-sans text-stone">Enter your email to receive a password reset link</p>
        </div>

        <div className="bg-white border border-border rounded-card shadow-card overflow-hidden">
          <div className="p-8">
            {success ? (
              <div className="text-center py-6">
                <div className="flex justify-center mb-4">
                  <CheckCircle className="w-16 h-16 text-zinc-800" />
                </div>
                <h3 className="font-serif text-xl font-bold text-charcoal mb-2">Check Your Email</h3>
                <p className="font-sans text-stone mb-6">
                  We've sent a password reset link to <span className="font-medium text-charcoal">{email}</span>
                </p>
                <p className="font-sans text-sm text-muted mb-8">
                  The link will expire in 24 hours. If you don't see the email, check your spam folder.
                </p>
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-2 font-sans text-zinc-800 hover:text-zinc-900 font-medium transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-sans font-medium text-charcoal mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 w-5 h-5 text-stone" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@saroni.life"
                      required
                      className="w-full pl-12 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal placeholder:text-muted outline-none transition-shadow"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex gap-3 p-4 bg-destructive/5 border border-destructive/20 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                    <p className="font-sans text-sm text-destructive">{error}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isLoading}
                  className="w-full"
                >
                  {isLoading ? 'Sending Reset Link...' : 'Send Reset Link'}
                </Button>

                <div className="text-center pt-4 border-t border-border">
                  <Link
                    href="/admin/login"
                    className="font-sans text-zinc-800 hover:text-zinc-900 text-sm font-medium inline-flex items-center gap-1 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Login
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
