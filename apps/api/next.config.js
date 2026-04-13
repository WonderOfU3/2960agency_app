/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@2960/db', '@2960/shared'],
  experimental: {
    serverComponentsExternalPackages: ['@neondatabase/serverless'],
  },
};

module.exports = nextConfig;
