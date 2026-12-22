/**
 * Configuração central do site.
 *
 * Tudo o que depende da marca, dos contactos ou de integrações externas vive
 * aqui. O domínio e o caminho base ficam em `astro.config.mjs`.
 */

const mainSite = 'https://www.dantejo.com';

export const site = {
  name: 'Dantejo Prime',
  ami: '20941',
  foundingYear: 2021,
  lang: 'pt-PT',
  ogLocale: 'pt_PT',

  mainSite: { url: `${mainSite}/` },

  phone: { display: '+351 265 099 102', e164: '+351265099102' },
  email: 'geral@dantejo.com',

  address: {
    street: 'Avenida da República da Guiné-Bissau, 13C',
    postalCode: '2900-590',
    locality: 'Setúbal',
    region: 'Setúbal',
    country: 'PT',
    /** Abre a ficha da agência no Google Maps (perfil da empresa). */
    mapsUrl: 'https://www.google.com/maps?cid=17449692799396557486',
    geo: { lat: 38.53063195837084, lng: -8.8875736025285 },
  },

  /** Dados da empresa para o rodapé e os dados estruturados, confirmados pelo cliente. */
  legal: {
    name: 'Dantejo Prime, Lda.',
    nipc: '516 632 493',
    vatId: 'PT516632493',
    capital: '5 000 €',
    registry: 'Conservatória do Registo Comercial de Setúbal',
    amiIssuer: 'IMPIC',
  },

  /** Concelhos usados em `areaServed` nos dados estruturados. */
  areaServed: ['Setúbal', 'Palmela', 'Sesimbra', 'Seixal', 'Almada', 'Barreiro', 'Montijo'],

  social: [
    { label: 'Facebook', url: 'https://www.facebook.com/dantejoprime' },
    { label: 'Instagram', url: 'https://www.instagram.com/dantejo.prime/' },
    { label: 'YouTube', url: 'https://www.youtube.com/channel/UCWD7pY81qCDEVpfjpSW0rwA' },
  ],

  /** Páginas do site principal para onde esta landing page liga. */
  links: {
    imoveis: `${mainSite}/lista-propriedades`,
    sobre: `${mainSite}/detalhe/relacoes-duradouras-compra-e-venda-imoveis-investimentos-imobiliarios-satisfacao-do-cliente-experiencia-personalizada/68695`,
    equipa: `${mainSite}/equipa`,
    guia: `${mainSite}/blog`,
    contactos: `${mainSite}/contacte-nos`,
    credito: `${mainSite}/mediador-de-credito`,
    privacidade: `${mainSite}/politica-de-privacidade`,
    termos: `${mainSite}/termos-e-condicoes`,
    cookies: `${mainSite}/politica-de-cookies`,
    litigios: `${mainSite}/resolucao-de-litigios`,
    livroReclamacoes: 'https://www.livroreclamacoes.pt/inicio',
  },

  form: {
    /**
     * URL da aplicação Web do Google Apps Script (termina em `/exec`).
     * Enquanto estiver vazio, o formulário não envia e mostra os contactos diretos.
     * Ver README → "Ligar o formulário ao Google Sheets".
     */
    endpoint: '',
  },

  seo: {
    title: 'Recrutamento de Consultores Imobiliários em Setúbal | Dantejo',
    description:
      'Recrutamos consultores imobiliários com experiência em Setúbal: comissão até 100% por escalões, sem mensalidade nem taxa de entrada. Simula os teus ganhos.',
    ogTitle: 'Até 100% de comissão para consultores imobiliários em Setúbal | Dantejo Prime',
    ogDescription:
      'Plano de comissões por escalões até 100%, sem mensalidade nem taxa de entrada, com autonomia profissional e acompanhamento processual, jurídico e financeiro. Marca uma conversa sem compromisso.',
    /** Imagem de partilha (1200×630), em `public/`. */
    ogImage: '/og-image.jpg',
    ogImageAlt:
      'Dantejo Prime: recrutamento de consultores imobiliários em Setúbal. Podes chegar aos 100% de comissão, sem mensalidade nem taxa de entrada; formação e espaço da agência sem custos. Fotografia da sala da loja, com o logótipo na parede',
    /** Data de publicação da oferta (dados estruturados JobPosting), AAAA-MM-DD. */
    jobPostedOn: '2026-11-14',
    /** Código de verificação da Google Search Console (só o valor de `content`). */
    googleSiteVerification: '',
  },
};

export type Site = typeof site;
