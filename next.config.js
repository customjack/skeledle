const basePath = process.env.NODE_ENV === "production" ? "/skeledle" : "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  pageExtensions: process.env.NODE_ENV === 'development' ? ['dev.tsx', 'tsx'] : ['tsx'],
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: {
    unoptimized: true,
  },
  basePath,
}

module.exports = nextConfig
