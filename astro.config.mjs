import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { tratarGuias } from './src/lib/markdown.ts';

// O endereço vem da publicação: o deploy.yml lê-o do GitHub Pages (actions/configure-pages) e passa-o
// em SITE_URL e BASE_PATH. Sem SITE_URL (em casa, npm run dev/build), vale o endereço provisório.
// Para mudar de domínio basta configurá-lo em Settings → Pages → Custom domain: ver README.
// No GitHub Actions o SITE_URL tem de chegar: sem ele, a build sairia para o endereço provisório e,
// com domínio próprio, o site publicado ficava sem imagens nem ligações.
if (process.env.GITHUB_ACTIONS === 'true' && !process.env.SITE_URL) {
  throw new Error('SITE_URL vazio no GitHub Actions: o deploy.yml tem de ter o passo actions/configure-pages (id "pages") antes do withastro/action.');
}
const site = (process.env.SITE_URL || 'https://wakenac.github.io').replace(/^http:/, 'https:');
const base = process.env.SITE_URL ? process.env.BASE_PATH || '/' : '/dantejo_website';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  // Um guia com o nome de uma página que já existe pára a build. Sem isto, o Astro só avisava e não o publicava.
  prerenderConflictBehavior: 'error',
  build: { inlineStylesheets: 'always' },
  markdown: {
    // Os guias saem com a pontuação com que foram aprovados, sem aspas nem travessões "inteligentes".
    processor: satteri({ features: { smartPunctuation: false }, hastPlugins: [tratarGuias(base.replace(/\/+$/, ''))] }),
  },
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
