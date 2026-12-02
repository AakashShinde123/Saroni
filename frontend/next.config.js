/** @type {import('next').NextConfig} */
// Disable Next.js telemetry in all environments
process.env.NEXT_TELEMETRY_DISABLED = '1';

const nextConfig = {
  output: process.env.DOCKER_BUILD === '1' ? 'standalone' : undefined,
  reactStrictMode: true,
  // Never ship browser source maps in production (protects source code)
  productionBrowserSourceMaps: false,
  async headers() {
    return [
      {
        // Keep the admin area out of search indexes
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
        ],
      },
      {
        // Practical hardening headers for all pages.
        // NOTE: script-src allows inline/eval because Next.js hydration and the
        // image optimizer require them in this setup; frame-ancestors and
        // object-src/base-uri still deliver the core injection protection.
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self), interest-cohort=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: blob: https://res.cloudinary.com http://localhost:* https://*.up.railway.app https://*.onrender.com https://api.saroni.life",
              "font-src 'self' https://fonts.gstatic.com data:",
              "connect-src 'self' https://res.cloudinary.com https://api.saroni.life http://localhost:* https://*.up.railway.app https://*.onrender.com",
              "frame-ancestors 'self'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: 'api.saroni.life' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: '*.up.railway.app' },
      { protocol: 'https', hostname: '*.onrender.com' },
      { protocol: 'https', hostname: 'saroni.onrender.com' },
    ],
    unoptimized: true,
  },
  experimental: {
    serverComponentsExternalPackages: ['firebase', '@firebase/auth', 'undici'],
  },
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:4000';
    console.log(`[next.config] BACKEND_URL = ${backendUrl}`);
    return [
      {
        source: '/uploads/:path*',
        destination: `${backendUrl}/uploads/:path*`,
      },
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = config.externals || [];
      config.externals.push({
        'firebase/app': 'commonjs firebase/app',
        'firebase/auth': 'commonjs firebase/auth',
        'undici': 'commonjs undici',
      });
    }
    return config;
  },
};
module.exports = nextConfig;
