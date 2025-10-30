import path from 'path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Provide an empty turbopack config to avoid the Turbopack vs webpack error
  turbopack: {},

  experimental: { 
    
  },
  webpack(config: any, { isServer }: { isServer: boolean }) {
    if (!isServer) {
      if (!config.resolve) config.resolve = {};
      if (!config.resolve.alias) config.resolve.alias = {};
      (config.resolve.alias as Record<string, string>)['@xenova/transformers'] =
        path.resolve(__dirname, './node_modules/@xenova/transformers/dist/transformers.js');
    }
    return config;
  },
};

export default nextConfig;
