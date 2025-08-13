// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Disable ESLint during build for deployment
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Enable image optimization
  images: {
    // Add domains for image optimization
    domains: [
      "cdn.playwright.dev",
      "avatars.githubusercontent.com",
      "lh3.googleusercontent.com",
      "platform-lookaside.fbsbx.com",
      "scontent.xx.fbcdn.net"
    ],
    // Set image optimization device sizes
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    // Set image optimization image sizes
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Set minimum cache TTL
    minimumCacheTTL: 60,
  },
  
  // Enable React strict mode
  reactStrictMode: true,
  
  // Configure experimental features
  experimental: {
    // Disable CSS optimization for now to fix build issues
    // optimizeCss: true,
    // Enable scroll restoration
    scrollRestoration: true,
  },
  
  // Configure headers for better caching and security
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on"
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload"
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN"
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff"
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin"
          }
        ]
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable"
          }
        ]
      }
    ];
  },
  
  // Configure webpack for performance optimizations
  webpack: (config, { dev, isServer }) => {
    // Reduce bundle size by ignoring unnecessary modules
    if (!dev && !isServer) {
      // Ignore moment.js locales
      config.plugins.push(
        new (require("webpack").IgnorePlugin)({
          resourceRegExp: /^\.\/locale$/,
          contextRegExp: /moment$/,
        })
      );
    }
    
    return config;
  },
};

export default nextConfig;