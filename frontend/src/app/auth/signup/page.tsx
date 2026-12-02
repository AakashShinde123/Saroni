'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Phone, Mail, ArrowRight, Eye, EyeOff, User, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type SignupMethod = 'social' | 'phone' | 'email';
type SignupStep = 'method' | 'details' | 'otp' | 'password';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#1877F2">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

export default function SignupPage() {
  const router = useRouter();
  const {
    loginWithGoogle,
    loginWithApple,
    signupWithEmail,
    sendPhoneOtp,
    verifyPhoneOtp,
    isLoading: authLoading,
    isAuthenticated,
  } = useAuth();

  const [method, setMethod] = useState<SignupMethod>('social');
  const [step, setStep] = useState<SignupStep>('method');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [otp, setOtp] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleGoogleSignup = async () => {
    try {
      setLoading(true);
      setError('');
      await loginWithGoogle();
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Failed to sign up with Google');
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookSignup = async () => {
    try {
      setLoading(true);
      setError('');
      await loginWithApple();
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Failed to sign up with Facebook');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!formData.phone) {
      setError('Please enter your phone number');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const formattedPhone = formData.phone.startsWith('+')
        ? formData.phone
        : `+91${formData.phone.replace(/\D/g, '')}`;
      await sendPhoneOtp(formattedPhone);
      setMessage('OTP sent to your phone');
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    try {
      setLoading(true);
      setError('');
      await verifyPhoneOtp(otp);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await signupWithEmail(formData.email, formData.password);
      setMessage('Account created! Please check your email to verify your account.');
      router.push('/');
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError('An account with this email already exists. Please sign in.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password is too weak. Please use a stronger password.');
      } else {
        setError(err.message || 'Failed to create account');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep('method');
    setError('');
    setMessage('');
    setOtp('');
  };

  const isDisabled = loading || authLoading;

  return (
    <div className="min-h-screen flex">
      {/* Left Panel — Botanical (desktop only) */}
      <div
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-end bg-forest-pale"
      >
        {/* Pattern overlay */}
        <div className="absolute inset-0 opacity-15">
          <svg width="100%" height="100%" viewBox="0 0 600 800" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="300" cy="400" rx="280" ry="380" stroke="#556B51" strokeWidth="0.5" />
            <ellipse cx="300" cy="400" rx="200" ry="280" stroke="#556B51" strokeWidth="0.5" />
            <path d="M150 200 Q300 100 450 200 Q300 350 150 200Z" stroke="#556B51" strokeWidth="0.8" fill="none" />
            <path d="M100 400 Q300 250 500 400 Q300 600 100 400Z" stroke="#556B51" strokeWidth="0.8" fill="none" />
            <path d="M150 600 Q300 500 450 600 Q300 750 150 600Z" stroke="#556B51" strokeWidth="0.8" fill="none" />
            <circle cx="300" cy="400" r="3" fill="#E8D5A3" opacity="0.6" />
            <circle cx="200" cy="250" r="2" fill="#E8D5A3" opacity="0.4" />
            <circle cx="400" cy="250" r="2" fill="#E8D5A3" opacity="0.4" />
            <circle cx="200" cy="550" r="2" fill="#E8D5A3" opacity="0.4" />
            <circle cx="400" cy="550" r="2" fill="#E8D5A3" opacity="0.4" />
          </svg>
        </div>

        {/* Central illustration */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-12">
            <div
              className="w-32 h-32 rounded-full mx-auto mb-8 flex items-center justify-center border border-gold/30 bg-white/70"
            >
              <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
                <path d="M40 10 C40 10 20 30 20 50 C20 65 30 72 40 72 C50 72 60 65 60 50 C60 30 40 10 40 10Z" stroke="#7C4A00" strokeWidth="1.5" fill="rgba(232,213,163,0.1)" />
                <path d="M40 25 L40 65" stroke="#7C4A00" strokeWidth="1" strokeDasharray="3,4" />
                <path d="M40 40 C40 40 28 32 22 38" stroke="#7C4A00" strokeWidth="1" />
                <path d="M40 50 C40 50 52 42 58 48" stroke="#7C4A00" strokeWidth="1" />
              </svg>
            </div>
            <h2 className="font-serif text-3xl text-charcoal font-semibold mb-3 leading-snug">
              Your Wellness<br />Journey Begins
            </h2>
            <p className="text-stone text-sm leading-relaxed max-w-xs mx-auto">
              Discover personalised Ayurvedic remedies and expert guidance tailored to your unique constitution.
            </p>
          </div>
        </div>

        {/* Bottom quote */}
        <div className="relative z-10 p-10 w-full">
          <p className="text-stone text-xs font-serif italic">
            "Let food be thy medicine and medicine be thy food."
          </p>
          <p className="text-gold-dark text-xs mt-1">— Hippocrates</p>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-ivory relative overflow-y-auto">
        <div className="w-full max-w-md relative">
          {/* Logo */}
          <div className="mb-8">
            <Link href="/">
              <img src="/saroni-wellness-logo.png" alt="Saroni" className="h-10 w-auto" />
            </Link>
          </div>

          {/* Heading */}
          <h1 className="font-serif text-[36px] font-semibold text-charcoal leading-tight mb-1">
            Begin Your Journey
          </h1>
          <p className="text-stone text-sm mb-8">Join Saroni for a healthier you</p>

          {/* Error / Message */}
          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-sm text-destructive">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-green-50 border border-green-100 text-sm text-success">
              {message}
            </div>
          )}

          {/* Social method */}
          {method === 'social' && step === 'method' && (
            <div className="space-y-3">
              <button
                onClick={handleGoogleSignup}
                disabled={isDisabled}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-border rounded-lg bg-white hover:bg-ivory transition-colors disabled:opacity-50 font-sans text-sm font-medium text-charcoal"
              >
                <GoogleIcon />
                Continue with Google
              </button>

              <button
                onClick={handleFacebookSignup}
                disabled={isDisabled}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-border rounded-lg bg-white hover:bg-ivory transition-colors disabled:opacity-50 font-sans text-sm font-medium text-charcoal"
              >
                <FacebookIcon />
                Continue with Facebook
              </button>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gold/30" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-4 bg-ivory text-stone text-xs font-sans tracking-wide">
                    or sign up with
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => { setMethod('phone'); setStep('details'); setError(''); }}
                  className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg bg-white hover:bg-ivory transition-colors font-sans text-sm font-medium text-charcoal"
                >
                  <Phone size={16} className="text-forest" />
                  Phone
                </button>
                <button
                  onClick={() => { setMethod('email'); setStep('details'); setError(''); }}
                  className="flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg bg-white hover:bg-ivory transition-colors font-sans text-sm font-medium text-charcoal"
                >
                  <Mail size={16} className="text-forest" />
                  Email
                </button>
              </div>
            </div>
          )}

          {/* Phone Signup */}
          {method === 'phone' && (
            <>
              {step === 'details' && (
                <form onSubmit={handleSendOTP} className="space-y-4">
                  <button
                    type="button"
                    onClick={() => { setMethod('social'); resetForm(); }}
                    className="text-xs text-stone hover:text-charcoal mb-1 font-sans"
                  >
                    &larr; Back to all options
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="First Name"
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="Priya"
                      disabled={isDisabled}
                    />
                    <Input
                      label="Last Name"
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Sharma"
                      disabled={isDisabled}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-sans font-medium text-charcoal mb-1.5">
                      Phone Number <span className="text-destructive">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone text-sm font-sans">+91</span>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        placeholder="98765 43210"
                        className="w-full border border-border rounded-lg pl-14 pr-4 py-3 font-sans text-base text-charcoal placeholder:text-muted bg-white focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-shadow"
                        disabled={isDisabled}
                      />
                    </div>
                    <p className="text-xs text-muted mt-1.5 font-sans">We&apos;ll send an OTP to verify your number</p>
                  </div>

                  {/* Terms */}
                  <label className="flex items-start gap-3 cursor-pointer">
                    <div
                      onClick={() => setTermsAccepted(!termsAccepted)}
                      className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border flex-shrink-0 transition-colors cursor-pointer ${termsAccepted ? 'bg-gold border-gold' : 'border-border bg-white'}`}
                    >
                      {termsAccepted && <Check size={12} className="text-white" strokeWidth={3} />}
                    </div>
                    <span className="text-xs font-sans text-stone leading-relaxed">
                      I agree to Saroni&apos;s{' '}
                      <Link href="/terms" className="text-gold-dark hover:underline">Terms of Service</Link>
                      {' '}and{' '}
                      <Link href="/privacy" className="text-gold-dark hover:underline">Privacy Policy</Link>
                    </span>
                  </label>

                  <Button
                    type="submit"
                    disabled={isDisabled || formData.phone.replace(/\D/g, '').length < 10 || !termsAccepted}
                    loading={loading}
                    className="w-full"
                  >
                    Continue <ArrowRight size={16} />
                  </Button>
                </form>
              )}

              {step === 'otp' && (
                <div className="space-y-4">
                  <div className="text-center mb-2">
                    <p className="text-stone text-sm font-sans">Enter the 6-digit code sent to</p>
                    <p className="font-sans font-medium text-charcoal">+91 {formData.phone}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-sans font-medium text-charcoal mb-1.5">
                      Verification Code
                    </label>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      maxLength={6}
                      className="w-full border border-border rounded-lg px-4 py-3 font-sans text-2xl text-center tracking-widest text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-shadow"
                      disabled={isDisabled}
                    />
                  </div>

                  <Button
                    onClick={handleVerifyOTP}
                    disabled={isDisabled || otp.length !== 6}
                    loading={loading}
                    className="w-full"
                  >
                    Verify & Create Account <ArrowRight size={16} />
                  </Button>

                  <div className="text-center space-y-2">
                    <button
                      onClick={() => handleSendOTP()}
                      disabled={isDisabled}
                      className="text-gold-dark text-sm font-sans hover:underline underline-offset-4"
                    >
                      Resend OTP
                    </button>
                    <button
                      onClick={() => setStep('details')}
                      className="block w-full text-stone text-xs font-sans hover:text-charcoal"
                    >
                      &larr; Back to details
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Email Signup */}
          {method === 'email' && step === 'details' && (
            <form onSubmit={handleEmailSignup} className="space-y-4">
              <button
                type="button"
                onClick={() => { setMethod('social'); resetForm(); }}
                className="text-xs text-stone hover:text-charcoal mb-1 font-sans"
              >
                &larr; Back to all options
              </button>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="First Name"
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Priya"
                  disabled={isDisabled}
                />
                <Input
                  label="Last Name"
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Sharma"
                  disabled={isDisabled}
                />
              </div>

              <Input
                label="Email Address"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                disabled={isDisabled}
              />

              <div>
                <label className="block text-sm font-sans font-medium text-charcoal mb-1.5">
                  Phone <span className="text-muted font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="w-full border border-border rounded-lg pl-11 pr-4 py-3 font-sans text-base text-charcoal placeholder:text-muted bg-white focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-shadow"
                    disabled={isDisabled}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-sans font-medium text-charcoal mb-1.5">
                  Password <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Min 8 characters"
                    className="w-full border border-border rounded-lg px-4 pr-11 py-3 font-sans text-base text-charcoal placeholder:text-muted bg-white focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent transition-shadow"
                    disabled={isDisabled}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-stone transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <Input
                label="Confirm Password"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Confirm your password"
                disabled={isDisabled}
              />

              {/* Terms checkbox */}
              <label className="flex items-start gap-3 cursor-pointer">
                <div
                  onClick={() => setTermsAccepted(!termsAccepted)}
                  className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border flex-shrink-0 transition-colors cursor-pointer ${termsAccepted ? 'bg-gold border-gold' : 'border-border bg-white'}`}
                >
                  {termsAccepted && <Check size={12} className="text-white" strokeWidth={3} />}
                </div>
                <span className="text-xs font-sans text-stone leading-relaxed">
                  I agree to Saroni&apos;s{' '}
                  <Link href="/terms" className="text-gold-dark hover:underline">Terms of Service</Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="text-gold-dark hover:underline">Privacy Policy</Link>
                </span>
              </label>

              <Button
                type="submit"
                disabled={isDisabled || !formData.email || !formData.password || !formData.confirmPassword || !termsAccepted}
                loading={loading}
                className="w-full"
              >
                Create Account
              </Button>
            </form>
          )}

          {/* reCAPTCHA container */}
          <div id="recaptcha-container" />

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-sm font-sans text-stone">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-gold-dark font-medium hover:underline underline-offset-4">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
