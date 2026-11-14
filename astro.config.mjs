import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Para passar para um domínio próprio: indicar o domínio em Settings → Pages →
// Custom domain (é o que conta com GitHub Actions), definir SITE_URL com esse
// domínio (ex.: https://recrutamento.dantejo.com) e BASE_PATH como "/".
// O ficheiro public/CNAME é opcional.
const site = process.env.SITE_URL || 'https://wakenac.github.io';
const base = process.env.BASE_PATH || '/dantejo_website';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  vite: {
    build: {
      // Sem isto, o minificador reescreve `(min-width: 48rem)` como `(width>=48rem)`,
      // que o Safari anterior ao 16.4 não entende: o menu móvel deixava de abrir.
      cssTarget: ['chrome90', 'edge90', 'firefox90', 'safari14'],
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/dev-') && !/\/404\/?$/.test(page),
    }),
  ],
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Sora',
      cssVariable: '--font-sora',
      weights: ['100 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
  ],
});
