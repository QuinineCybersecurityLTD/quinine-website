/** @type {import('tailwindcss').Config} */
// Tailwind config for the Quinine Cybersecurity site.
// This produces a STATIC, self-hosted stylesheet (public/styles.css) so the site
// renders fully even when third-party CDNs are blocked by ad-blockers, Brave
// Shields, or corporate security proxies. Build with:  npm run build:css
module.exports = {
  content: ['./public/index.html', './public/privacy.html'],
  // Classes added at runtime via JS that may not appear literally in markup.
  safelist: ['text-electric'],
  theme: {
    extend: {
      colors: {
        navy: '#0A2463',
        deepnavy: '#061439',
        electric: '#2E6FF2',
        glow: '#4A8BFF',
        offwhite: '#F7F8FA',
        cream: '#FAFBFE',
        slate: '#202834'
      },
      fontFamily: {
        syne: ['Arial', 'sans-serif'],
        jakarta: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      }
    }
  },
  plugins: []
};
