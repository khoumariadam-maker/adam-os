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

// Message.exe has somewhere to put messages once the project has a Redis store and an inbox password.
// Only this yes or no reaches the browser, never the values.
const env = process.env;
const mailbox =
  (env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL) &&
  (env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN) &&
  (env.INBOX_PASSWORD || '').length >= 8;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static site: `npm run build` writes plain HTML/JS to ./out (GitHub Pages, Vercel, Netlify...).
  output: 'export',
  basePath,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  env: { NEXT_PUBLIC_LAST_UPDATED: lastUpdated, NEXT_PUBLIC_MAILBOX: mailbox ? '1' : '' },
};

module.exports = nextConfig;
