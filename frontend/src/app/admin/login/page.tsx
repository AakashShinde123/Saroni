'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Lock, Mail, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui';

export default function AdminLoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      verifyToken(token);
    }
  }, []);

  const verifyToken = async (token: string) => {
    try {
      const res = await fetch('/api/v1/admin/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        router.push('/admin');
      } else {
        localStorage.removeItem('adminToken');
      }
    } catch {
      localStorage.removeItem('adminToken');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let res: Response;
      try {
        res = await fetch('/api/v1/admin/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
      } catch {
        // Network-level failure: the API server is unreachable (down, or the proxy has no upstream).
        throw new Error(
          'Cannot reach the API server. The backend is down or unreachable — start it (npm run backend) or check the deployment URL.'
        );
      }

      let data: { error?: string; message?: string; code?: string; token?: string; user?: unknown } = {};
      try {
        data = await res.json();
      } catch {
        // Non-JSON body: happens when the API is restarting/unreachable through the proxy
        throw new Error(
          'The API returned an invalid response (non-JSON). The backend may be restarting — if this persists, check the backend logs.'
        );
      }

      if (!res.ok) {
        if (data.code === 'AUTH_MISCONFIGURED') {
          throw new Error(
            'Authentication is misconfigured on the server: the JWT secret is missing or invalid. '
            + 'Set JWT_ACCESS_SECRET in the backend environment (see docs/audit/ADMIN_AUTH_ROOT_CAUSE.md).'
          );
        }
        if (res.status >= 500) {
          throw new Error(data.message || 'The API server encountered an internal error. Check the backend logs.');
        }
        throw new Error(data.error || data.message || 'Login failed');
      }
      if (!data.token) {
        throw new Error('Login response was invalid. Please try again.');
      }

      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('adminUser', JSON.stringify(data.user ?? null));

      router.push('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-zinc-50">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-zinc-900 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="leaves" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M10 0C10 0 15 5 15 10C15 15 10 20 10 20C10 20 5 15 5 10C5 5 10 0 10 0Z" fill="white"/>
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#leaves)"/>
          </svg>
        </div>

        <div className="relative z-10 flex flex-col justify-center items-center w-full px-12 text-white">
          <div className="flex items-center gap-3 mb-8">
            <img
              src="/saroni-wellness-icon.png"
              alt="Saroni"
              className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur p-2"
            />
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight">Saroni</h1>
              <p className="text-white/70 text-sm font-sans">Admin Portal</p>
            </div>
          </div>

          <div className="max-w-md text-center space-y-6">
            <h2 className="font-serif text-2xl font-semibold">Ayurvedic Excellence, Modern Management</h2>
            <p className="text-white/80 font-sans leading-relaxed">
              Manage your pharmaceutical e-commerce platform with powerful tools for products, orders, inventory, and analytics.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-8">
              <div className="bg-white/10 backdrop-blur rounded-card p-4">
                <div className="font-serif text-3xl font-bold">37+</div>
                <div className="text-white/70 font-sans text-sm">Products</div>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-card p-4">
                <div className="font-serif text-3xl font-bold">7</div>
                <div className="text-white/70 font-sans text-sm">Categories</div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-8 text-white/50 font-sans text-sm">
            © 2024 Saroni Wellness
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-zinc-50">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <img
              src="/saroni-wellness-logo.png"
              alt="Saroni"
              className="h-12 w-auto"
            />
          </div>

          <div className="bg-white border border-border rounded-card shadow-card p-8">
            <div className="text-center mb-8">
              <h2 className="font-serif text-2xl font-bold text-charcoal">Welcome Back</h2>
              <p className="font-sans text-stone mt-2">Sign in to your admin account</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-destructive/5 border border-destructive/20 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-destructive font-sans font-medium text-sm">Login Failed</p>
                  <p className="text-destructive/80 font-sans text-sm">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-sans font-medium text-charcoal mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="admin@saroni.life"
                    required
                    className="w-full pl-12 pr-4 py-3.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal placeholder:text-muted transition-shadow"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-sans font-medium text-charcoal mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-12 pr-12 py-3.5 border border-border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-sans text-charcoal placeholder:text-muted transition-shadow"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-stone hover:text-charcoal transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-border text-zinc-800 focus:ring-indigo-500"
                  />
                  <span className="font-sans text-sm text-stone">Remember me</span>
                </label>
                <Link
                  href="/admin/forgot-password"
                  className="font-sans text-sm text-zinc-800 hover:text-zinc-900 font-medium transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isLoading}
                className="w-full"
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </div>

          <div className="text-center mt-6">
            <Link
              href="/"
              className="font-sans text-stone hover:text-zinc-800 text-sm transition-colors"
            >
              ← Back to Store
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
