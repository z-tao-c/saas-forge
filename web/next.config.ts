import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@saas-forge/contracts'],
  devIndicators: {
    buildActivity: false,
  },
  async rewrites() {
    const apiBaseUrl = process.env.API_BASE_URL ?? 'http://localhost:4000';

    return [
      {
        source: '/api/:path*',
        destination: `${apiBaseUrl.replace(/\/$/, '')}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
