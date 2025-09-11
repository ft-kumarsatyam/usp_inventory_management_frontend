import type { NextConfig } from 'next';
import withBundleAnalyzer from '@next/bundle-analyzer';

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig: NextConfig = {
  reactStrictMode: false,
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Prevent File API from being evaluated during SSR
      config.externals = [...(config.externals || []), 'canvas', 'jsdom'];
    }
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'inventory-storage.khelouk.in',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default bundleAnalyzer(nextConfig);
