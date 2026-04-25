/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@dc/ai', '@dc/db', '@dc/shared'],
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', '@anthropic-ai/sdk'],
  },
};

module.exports = nextConfig;
