/** @type {import('next').NextConfig} */
const { execSync } = require('child_process');

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

// "Last updated": the date of the last commit (YYYY-MM-DD), or today's date where git isn't available.
const lastUpdated = (() => {
  try {
    return execSync('git log -1 --format=%cs', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
})() || new Date().toISOString().slice(0, 10);

const nextConfig = {
  // Fully static site: `npm run build` writes plain HTML/JS to ./out (GitHub Pages, Vercel, Netlify...).
  output: 'export',
  basePath,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  env: { NEXT_PUBLIC_LAST_UPDATED: lastUpdated },
};

module.exports = nextConfig;
