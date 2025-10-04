import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'x-frame-options',
            value: 'DENY',
          },
        ],
      },
    ]
  },
  webpack: (config) => {
    config.resolve.modules = [
      ...(config.resolve.modules || []),
    ];

    config.resolve.fallback = {
      ...(config.resolve.fallback || {}),
      fs: false,
      path: false,
      crypto: false,
    };

    return config;
  },
};

export default nextConfig;
